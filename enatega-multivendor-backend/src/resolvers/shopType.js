const { ShopType, Cuisine } = require('../models');

module.exports = {
  Query: {
    shopTypes: async () => {
      return ShopType.find({ isActive: true });
    },

    shopType: async (_, { id }) => {
      return ShopType.findById(id);
    },

    cuisines: async () => {
      return Cuisine.find({ isActive: true }).populate('shopType');
    },

    cuisine: async (_, { id }) => {
      return Cuisine.findById(id).populate('shopType');
    },

    cuisinesByShopType: async (_, { shopType }) => {
      return Cuisine.find({ shopType, isActive: true }).populate('shopType');
    }
  },

  Mutation: {
    createShopType: async (_, { shopTypeInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const shopType = new ShopType(shopTypeInput);
      await shopType.save();
      return shopType;
    },

    editShopType: async (_, { shopTypeInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return ShopType.findByIdAndUpdate(shopTypeInput._id, shopTypeInput, { new: true });
    },

    deleteShopType: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      await ShopType.findByIdAndUpdate(id, { isActive: false });
      return true;
    },

    createCuisine: async (_, { cuisineInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const cuisine = new Cuisine(cuisineInput);
      await cuisine.save();
      return cuisine.populate('shopType');
    },

    editCuisine: async (_, { cuisineInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return Cuisine.findByIdAndUpdate(cuisineInput._id, cuisineInput, { new: true })
        .populate('shopType');
    },

    deleteCuisine: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      await Cuisine.findByIdAndUpdate(id, { isActive: false });
      return true;
    }
  }
};
