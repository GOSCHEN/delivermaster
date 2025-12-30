const { Review } = require('../models');

module.exports = {
  Query: {
    reviews: async (_, { restaurant }) => {
      return Review.find({ restaurant, isActive: true })
        .populate('user')
        .populate('order')
        .sort({ createdAt: -1 });
    },

    review: async (_, { id }) => {
      return Review.findById(id)
        .populate('user')
        .populate('order')
        .populate('restaurant');
    },

    reviewsPaginated: async (_, { restaurant, page = 1, limit = 10 }) => {
      const query = { isActive: true };
      if (restaurant) {
        query.restaurant = restaurant;
      }

      const [reviews, totalCount] = await Promise.all([
        Review.find(query)
          .populate('user')
          .populate('order')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        Review.countDocuments(query)
      ]);

      return {
        reviews,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    }
  }
};
