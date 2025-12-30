const { WithdrawRequest, Rider, Restaurant, Transaction } = require('../models');

module.exports = {
  Query: {
    withdrawRequests: async (_, { page = 1, limit = 10, status }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const query = {};
      if (status) {
        query.status = status;
      }

      const [requests, totalCount] = await Promise.all([
        WithdrawRequest.find(query)
          .populate('rider')
          .populate('store')
          .populate('processedBy')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        WithdrawRequest.countDocuments(query)
      ]);

      return {
        requests,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    },

    withdrawRequest: async (_, { id }) => {
      return WithdrawRequest.findById(id)
        .populate('rider')
        .populate('store')
        .populate('processedBy');
    },

    riderWithdrawRequests: async (_, __, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');
      return WithdrawRequest.find({ rider: riderId }).sort({ createdAt: -1 });
    },

    riderCurrentWithdrawRequest: async (_, __, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');
      return WithdrawRequest.findOne({ 
        rider: riderId, 
        status: 'PENDING' 
      });
    },

    storeWithdrawRequests: async (_, { storeId }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return WithdrawRequest.find({ store: storeId }).sort({ createdAt: -1 });
    },

    storeCurrentWithdrawRequest: async (_, { storeId }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return WithdrawRequest.findOne({ 
        store: storeId, 
        status: 'PENDING' 
      });
    }
  },

  Mutation: {
    createRiderWithdrawRequest: async (_, { withdrawInput }, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');

      // Check for existing pending request
      const existingRequest = await WithdrawRequest.findOne({
        rider: riderId,
        status: 'PENDING'
      });
      if (existingRequest) {
        throw new Error('You already have a pending withdrawal request');
      }

      // Check rider balance
      const rider = await Rider.findById(riderId);
      if (!rider) throw new Error('Rider not found');
      if (rider.currentWalletAmount < withdrawInput.requestAmount) {
        throw new Error('Insufficient balance');
      }

      const request = new WithdrawRequest({
        ...withdrawInput,
        rider: riderId,
        userType: 'RIDER'
      });

      await request.save();
      return request;
    },

    createStoreWithdrawRequest: async (_, { storeId, withdrawInput }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      // Check for existing pending request
      const existingRequest = await WithdrawRequest.findOne({
        store: storeId,
        status: 'PENDING'
      });
      if (existingRequest) {
        throw new Error('Store already has a pending withdrawal request');
      }

      // Check store balance
      const store = await Restaurant.findById(storeId);
      if (!store) throw new Error('Store not found');
      if (store.currentWalletAmount < withdrawInput.requestAmount) {
        throw new Error('Insufficient balance');
      }

      const request = new WithdrawRequest({
        ...withdrawInput,
        store: storeId,
        userType: 'STORE'
      });

      await request.save();
      return request;
    },

    approveWithdrawRequest: async (_, { id }, { userId, isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const request = await WithdrawRequest.findById(id);
      if (!request) throw new Error('Request not found');
      if (request.status !== 'PENDING') throw new Error('Request is not pending');

      request.status = 'APPROVED';
      request.processedBy = userId;
      request.processedAt = new Date();
      await request.save();

      return request.populate(['rider', 'store', 'processedBy']);
    },

    rejectWithdrawRequest: async (_, { id, remarks }, { userId, isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const request = await WithdrawRequest.findById(id);
      if (!request) throw new Error('Request not found');
      if (request.status !== 'PENDING') throw new Error('Request is not pending');

      request.status = 'REJECTED';
      request.processedBy = userId;
      request.processedAt = new Date();
      request.remarks = remarks;
      await request.save();

      return request.populate(['rider', 'store', 'processedBy']);
    },

    transferWithdrawRequest: async (_, { id }, { userId, isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const request = await WithdrawRequest.findById(id);
      if (!request) throw new Error('Request not found');
      if (request.status !== 'APPROVED') throw new Error('Request must be approved first');

      // Update wallet balances
      if (request.userType === 'RIDER') {
        await Rider.findByIdAndUpdate(request.rider, {
          $inc: {
            withdrawnWalletAmount: request.requestAmount,
            currentWalletAmount: -request.requestAmount
          }
        });

        // Create transaction
        await Transaction.create({
          rider: request.rider,
          userType: 'RIDER',
          type: 'WITHDRAW',
          amount: request.requestAmount,
          description: `Withdrawal request #${request.requestId}`
        });
      } else if (request.userType === 'STORE') {
        await Restaurant.findByIdAndUpdate(request.store, {
          $inc: {
            withdrawnWalletAmount: request.requestAmount,
            currentWalletAmount: -request.requestAmount
          }
        });

        // Create transaction
        await Transaction.create({
          store: request.store,
          userType: 'STORE',
          type: 'WITHDRAW',
          amount: request.requestAmount,
          description: `Withdrawal request #${request.requestId}`
        });
      }

      request.status = 'TRANSFERRED';
      request.processedBy = userId;
      request.processedAt = new Date();
      await request.save();

      return request.populate(['rider', 'store', 'processedBy']);
    }
  }
};
