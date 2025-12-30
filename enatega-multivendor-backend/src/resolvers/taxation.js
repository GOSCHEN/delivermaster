const { Taxation, Tipping } = require('../models');

module.exports = {
  Query: {
    taxes: async () => {
      return Taxation.find({ isActive: true });
    },

    tips: async () => {
      let tipping = await Tipping.findOne({ isActive: true });
      if (!tipping) {
        tipping = new Tipping({
          tipVariations: [5, 10, 15, 20],
          enabled: true
        });
        await tipping.save();
      }
      return tipping;
    }
  },

  Mutation: {
    createTaxation: async (_, { taxationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const taxation = new Taxation(taxationInput);
      await taxation.save();
      return taxation;
    },

    editTaxation: async (_, { taxationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return Taxation.findByIdAndUpdate(taxationInput._id, taxationInput, { new: true });
    },

    deleteTaxation: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      await Taxation.findByIdAndUpdate(id, { isActive: false });
      return true;
    },

    createTipping: async (_, { tippingInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      // Only one tipping config should exist
      const existing = await Tipping.findOne();
      if (existing) {
        return Tipping.findByIdAndUpdate(existing._id, tippingInput, { new: true });
      }

      const tipping = new Tipping(tippingInput);
      await tipping.save();
      return tipping;
    },

    editTipping: async (_, { tippingInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return Tipping.findByIdAndUpdate(tippingInput._id, tippingInput, { new: true });
    }
  }
};
