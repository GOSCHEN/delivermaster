const { Transaction } = require('../models');

module.exports = {
  Query: {
    transactions: async (_, { page = 1, limit = 10, userType: filterUserType }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const query = {};
      if (filterUserType) {
        query.userType = filterUserType;
      }

      const [transactions, totalCount] = await Promise.all([
        Transaction.find(query)
          .populate('order')
          .populate('rider')
          .populate('store')
          .populate('user')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        Transaction.countDocuments(query)
      ]);

      return {
        transactions,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    },

    transaction: async (_, { id }) => {
      return Transaction.findById(id)
        .populate('order')
        .populate('rider')
        .populate('store')
        .populate('user');
    },

    riderTransactions: async (_, { riderId: inputRiderId, page = 1, limit = 10 }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetRiderId = inputRiderId || riderId;
      if (!targetRiderId) throw new Error('Rider ID required');

      const query = { rider: targetRiderId };

      const [transactions, totalCount] = await Promise.all([
        Transaction.find(query)
          .populate('order')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        Transaction.countDocuments(query)
      ]);

      return {
        transactions,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    },

    storeTransactions: async (_, { storeId, page = 1, limit = 10 }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const query = { store: storeId };

      const [transactions, totalCount] = await Promise.all([
        Transaction.find(query)
          .populate('order')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        Transaction.countDocuments(query)
      ]);

      return {
        transactions,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    }
  }
};
