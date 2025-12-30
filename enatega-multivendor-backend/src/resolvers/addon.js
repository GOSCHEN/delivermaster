const { Addon, Option, Restaurant } = require('../models');

module.exports = {
  Query: {
    addons: async (_, { restaurant }) => {
      return Addon.find({ restaurant, isActive: true }).populate('options');
    },

    addon: async (_, { id }) => {
      return Addon.findById(id).populate('options');
    },

    options: async (_, { restaurant }) => {
      return Option.find({ restaurant, isActive: true });
    },

    option: async (_, { id }) => {
      return Option.findById(id);
    }
  },

  Mutation: {
    // Addon mutations
    createAddon: async (_, { addonInput }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const addon = new Addon({
        title: addonInput.title,
        description: addonInput.description,
        restaurant: addonInput.restaurant,
        options: addonInput.options || [],
        quantityMinimum: addonInput.quantityMinimum || 0,
        quantityMaximum: addonInput.quantityMaximum || 1
      });

      await addon.save();

      // Add addon to restaurant
      await Restaurant.findByIdAndUpdate(addonInput.restaurant, {
        $push: { addons: addon._id }
      });

      return Restaurant.findById(addonInput.restaurant)
        .populate({ path: 'addons', populate: 'options' })
        .populate('options');
    },

    editAddon: async (_, { addonInput }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      await Addon.findByIdAndUpdate(addonInput._id, {
        title: addonInput.title,
        description: addonInput.description,
        options: addonInput.options || [],
        quantityMinimum: addonInput.quantityMinimum,
        quantityMaximum: addonInput.quantityMaximum
      });

      return Restaurant.findById(addonInput.restaurant)
        .populate({ path: 'addons', populate: 'options' })
        .populate('options');
    },

    deleteAddon: async (_, { id, restaurant }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      await Addon.findByIdAndUpdate(id, { isActive: false });

      await Restaurant.findByIdAndUpdate(restaurant, {
        $pull: { addons: id }
      });

      return Restaurant.findById(restaurant)
        .populate({ path: 'addons', match: { isActive: true }, populate: 'options' })
        .populate('options');
    },

    // Option mutations
    createOption: async (_, { optionInput }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const option = new Option({
        title: optionInput.title,
        description: optionInput.description,
        price: optionInput.price,
        restaurant: optionInput.restaurant
      });

      await option.save();

      // Add option to restaurant
      await Restaurant.findByIdAndUpdate(optionInput.restaurant, {
        $push: { options: option._id }
      });

      return Restaurant.findById(optionInput.restaurant)
        .populate({ path: 'addons', populate: 'options' })
        .populate('options');
    },

    editOption: async (_, { optionInput }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      await Option.findByIdAndUpdate(optionInput._id, {
        title: optionInput.title,
        description: optionInput.description,
        price: optionInput.price
      });

      return Restaurant.findById(optionInput.restaurant)
        .populate({ path: 'addons', populate: 'options' })
        .populate('options');
    },

    deleteOption: async (_, { id, restaurant }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      await Option.findByIdAndUpdate(id, { isActive: false });

      await Restaurant.findByIdAndUpdate(restaurant, {
        $pull: { options: id }
      });

      // Also remove from all addons
      await Addon.updateMany(
        { restaurant },
        { $pull: { options: id } }
      );

      return Restaurant.findById(restaurant)
        .populate({ path: 'addons', match: { isActive: true }, populate: 'options' })
        .populate({ path: 'options', match: { isActive: true } });
    }
  }
};
