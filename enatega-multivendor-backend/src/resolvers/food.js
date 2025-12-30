const { Food, Category, Restaurant } = require('../models');

module.exports = {
  Query: {
    foods: async (_, { restaurant, category }) => {
      const query = { restaurant, isActive: true };
      if (category) {
        query.category = category;
      }
      return Food.find(query)
        .populate('category')
        .populate('variations.addons')
        .sort({ order: 1 });
    },

    food: async (_, { id }) => {
      return Food.findById(id)
        .populate('category')
        .populate('variations.addons');
    }
  },

  Mutation: {
    createFood: async (_, { foodInput }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const food = new Food({
        title: foodInput.title,
        description: foodInput.description,
        image: foodInput.image,
        restaurant: foodInput.restaurant,
        category: foodInput.category,
        variations: foodInput.variations.map(v => ({
          title: v.title,
          price: v.price,
          discounted: v.discounted || 0,
          addons: v.addons || []
        }))
      });

      await food.save();

      // Add food to category
      await Category.findByIdAndUpdate(foodInput.category, {
        $push: { foods: food._id }
      });

      return Restaurant.findById(foodInput.restaurant)
        .populate({
          path: 'categories',
          populate: { path: 'foods', populate: { path: 'variations.addons' } }
        })
        .populate('options')
        .populate({ path: 'addons', populate: 'options' });
    },

    editFood: async (_, { foodInput }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const updateData = {
        title: foodInput.title,
        description: foodInput.description,
        image: foodInput.image
      };

      if (foodInput.variations) {
        updateData.variations = foodInput.variations.map(v => ({
          _id: v._id,
          title: v.title,
          price: v.price,
          discounted: v.discounted || 0,
          addons: v.addons || []
        }));
      }

      // Check if category changed
      const existingFood = await Food.findById(foodInput._id);
      if (existingFood && existingFood.category.toString() !== foodInput.category) {
        // Remove from old category
        await Category.findByIdAndUpdate(existingFood.category, {
          $pull: { foods: foodInput._id }
        });
        // Add to new category
        await Category.findByIdAndUpdate(foodInput.category, {
          $push: { foods: foodInput._id }
        });
        updateData.category = foodInput.category;
      }

      await Food.findByIdAndUpdate(foodInput._id, updateData);

      return Restaurant.findById(foodInput.restaurant)
        .populate({
          path: 'categories',
          populate: { path: 'foods', populate: { path: 'variations.addons' } }
        })
        .populate('options')
        .populate({ path: 'addons', populate: 'options' });
    },

    deleteFood: async (_, { id, restaurant, category }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      // Soft delete food
      await Food.findByIdAndUpdate(id, { isActive: false });

      // Remove from category
      await Category.findByIdAndUpdate(category, {
        $pull: { foods: id }
      });

      return Restaurant.findById(restaurant)
        .populate({
          path: 'categories',
          match: { isActive: true },
          populate: { path: 'foods', match: { isActive: true } }
        })
        .populate('options')
        .populate({ path: 'addons', populate: 'options' });
    },

    toggleFoodAvailability: async (_, { id }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const food = await Food.findById(id);
      if (!food) throw new Error('Food not found');

      food.isOutOfStock = !food.isOutOfStock;
      await food.save();

      return food.populate('category').populate('variations.addons');
    }
  }
};
