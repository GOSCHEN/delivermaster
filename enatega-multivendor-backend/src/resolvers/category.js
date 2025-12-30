const { Category, Restaurant, Food } = require('../models');

module.exports = {
  Query: {
    categories: async (_, { restaurant }) => {
      return Category.find({ restaurant, isActive: true })
        .populate('foods')
        .sort({ order: 1 });
    },

    category: async (_, { id }) => {
      return Category.findById(id).populate('foods');
    }
  },

  Mutation: {
    createCategory: async (_, { category }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const newCategory = new Category({
        title: category.title,
        description: category.description,
        image: category.image,
        restaurant: category.restaurant
      });

      await newCategory.save();

      // Add category to restaurant
      await Restaurant.findByIdAndUpdate(category.restaurant, {
        $push: { categories: newCategory._id }
      });

      return newCategory;
    },

    editCategory: async (_, { category }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      return Category.findByIdAndUpdate(
        category._id,
        {
          title: category.title,
          description: category.description,
          image: category.image
        },
        { new: true }
      ).populate('foods');
    },

    deleteCategory: async (_, { id, restaurant }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      // Soft delete category
      await Category.findByIdAndUpdate(id, { isActive: false });

      // Soft delete all foods in category
      await Food.updateMany({ category: id }, { isActive: false });

      // Remove from restaurant
      await Restaurant.findByIdAndUpdate(restaurant, {
        $pull: { categories: id }
      });

      return Restaurant.findById(restaurant)
        .populate({
          path: 'categories',
          match: { isActive: true },
          populate: { path: 'foods', match: { isActive: true } }
        });
    }
  }
};
