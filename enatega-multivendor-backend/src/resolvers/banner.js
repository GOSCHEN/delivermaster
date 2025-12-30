const { Banner } = require('../models');

module.exports = {
  Query: {
    banners: async () => {
      return Banner.find({ isActive: true }).sort({ order: 1 });
    },

    banner: async (_, { id }) => {
      return Banner.findById(id);
    }
  },

  Mutation: {
    createBanner: async (_, { bannerInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const banner = new Banner(bannerInput);
      await banner.save();
      return banner;
    },

    editBanner: async (_, { bannerInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return Banner.findByIdAndUpdate(bannerInput._id, bannerInput, { new: true });
    },

    deleteBanner: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      await Banner.findByIdAndUpdate(id, { isActive: false });
      return true;
    }
  }
};
