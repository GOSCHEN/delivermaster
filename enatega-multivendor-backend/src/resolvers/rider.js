const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Rider, Order, WithdrawRequest, Transaction } = require('../models');
const { pubsub, EVENTS } = require('../utils/pubsub');
const config = require('../config');

const generateRiderToken = (riderId) => {
  return jwt.sign(
    { riderId, userType: 'RIDER' },
    config.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = {
  Query: {
    rider: async (_, { id }) => {
      return Rider.findById(id).populate('zone').populate('currentOrder');
    },

    riders: async (_, __, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      return Rider.find({ isActive: true }).populate('zone').sort({ createdAt: -1 });
    },

    ridersByZone: async (_, { zone }) => {
      return Rider.find({ zone, isActive: true }).populate('zone');
    },

    ridersPaginated: async (_, { page = 1, limit = 10, search }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const query = { isActive: true };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } }
        ];
      }

      const [riders, totalCount] = await Promise.all([
        Rider.find(query)
          .populate('zone')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        Rider.countDocuments(query)
      ]);

      return {
        riders,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    },

    availableRiders: async () => {
      return Rider.find({ 
        isActive: true, 
        available: true,
        currentOrder: null
      }).populate('zone');
    },

    getAvailableRiders: async (_, { latOrigin, lonOrigin }) => {
      return Rider.find({
        isActive: true,
        available: true,
        currentOrder: null,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [lonOrigin, latOrigin] },
            $maxDistance: 10000 // 10km
          }
        }
      }).populate('zone').limit(20);
    },

    riderProfile: async (_, __, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');
      return Rider.findById(riderId).populate('zone').populate('currentOrder');
    },

    riderEarnings: async (_, { riderId: inputRiderId }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetRiderId = inputRiderId || riderId;
      if (!targetRiderId) throw new Error('Rider ID required');

      const rider = await Rider.findById(targetRiderId);
      if (!rider) throw new Error('Rider not found');

      const pendingWithdrawal = await WithdrawRequest.findOne({
        rider: targetRiderId,
        status: 'PENDING'
      });

      const completedOrders = await Order.countDocuments({
        rider: targetRiderId,
        orderStatus: 'DELIVERED'
      });

      return {
        totalEarnings: rider.totalWalletAmount || 0,
        currentBalance: rider.currentWalletAmount || 0,
        withdrawnAmount: rider.withdrawnWalletAmount || 0,
        pendingWithdrawal: pendingWithdrawal?.requestAmount || 0,
        completedOrders,
        averagePerOrder: completedOrders > 0 
          ? (rider.totalWalletAmount || 0) / completedOrders 
          : 0
      };
    },

    riderOrdersHistory: async (_, { riderId: inputRiderId, page = 1, limit = 10 }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetRiderId = inputRiderId || riderId;
      if (!targetRiderId) throw new Error('Rider ID required');

      const query = { rider: targetRiderId };

      const [orders, totalCount] = await Promise.all([
        Order.find(query)
          .populate('restaurant')
          .populate('user')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        Order.countDocuments(query)
      ]);

      return {
        orders,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    }
  },

  Mutation: {
    riderLogin: async (_, { username, password, notificationToken, timeZone }) => {
      const rider = await Rider.findOne({ username });
      if (!rider) throw new Error('Rider not found');
      if (!rider.isActive) throw new Error('Account is deactivated');

      const isValid = await bcrypt.compare(password, rider.password);
      if (!isValid) throw new Error('Invalid credentials');

      rider.notificationToken = notificationToken;
      rider.timeZone = timeZone;
      await rider.save();

      return {
        userId: rider._id,
        token: generateRiderToken(rider._id)
      };
    },

    createRider: async (_, { riderInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const existingUsername = await Rider.findOne({ username: riderInput.username });
      if (existingUsername) throw new Error('Username already taken');

      const hashedPassword = await bcrypt.hash(riderInput.password, 12);

      const rider = new Rider({
        ...riderInput,
        password: hashedPassword
      });

      await rider.save();
      return rider.populate('zone');
    },

    editRider: async (_, { riderInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = { ...riderInput };
      if (riderInput.password) {
        updateData.password = await bcrypt.hash(riderInput.password, 12);
      }

      return Rider.findByIdAndUpdate(riderInput._id, updateData, { new: true })
        .populate('zone');
    },

    deleteRider: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      await Rider.findByIdAndUpdate(id, { isActive: false });
      return true;
    },

    toggleAvailablity: async (_, { id }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetId = id || riderId;
      const rider = await Rider.findById(targetId);
      if (!rider) throw new Error('Rider not found');

      rider.available = !rider.available;
      await rider.save();

      return rider.populate('zone');
    },

    updateRiderLocation: async (_, { latitude, longitude }, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');

      const rider = await Rider.findByIdAndUpdate(
        riderId,
        {
          location: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          }
        },
        { new: true }
      ).populate('zone');

      // Publish location update for subscriptions
      if (rider.currentOrder) {
        pubsub.publish(EVENTS.RIDER_LOCATION, {
          subscriptionRiderLocation: rider,
          orderId: rider.currentOrder.toString()
        });
      }

      return rider;
    },

    updateRiderLicenseDetails: async (_, { id, licenseDetails }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetId = id || riderId;
      return Rider.findByIdAndUpdate(
        targetId,
        { licenseDetails },
        { new: true }
      ).populate('zone');
    },

    updateRiderVehicleDetails: async (_, { id, vehicleDetails }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetId = id || riderId;
      return Rider.findByIdAndUpdate(
        targetId,
        { vehicleDetails },
        { new: true }
      ).populate('zone');
    },

    updateRiderBussinessDetails: async (_, { id, bussinessDetails }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetId = id || riderId;
      return Rider.findByIdAndUpdate(
        targetId,
        { bussinessDetails },
        { new: true }
      ).populate('zone');
    },

    updateWorkSchedule: async (_, { riderId: inputRiderId, workSchedule, timeZone }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const targetId = inputRiderId || riderId;
      return Rider.findByIdAndUpdate(
        targetId,
        { workSchedule, timeZone },
        { new: true }
      ).populate('zone');
    }
  },

  Subscription: {
    subscriptionRiderLocation: {
      subscribe: (_, { oderId }) => pubsub.asyncIterator([EVENTS.RIDER_LOCATION]),
      resolve: (payload, { oderId }) => {
        if (payload.orderId === oderId) {
          return payload.subscriptionRiderLocation;
        }
        return null;
      }
    },
    subscriptionZoneOrders: {
      subscribe: (_, { oderId }) => pubsub.asyncIterator([EVENTS.ZONE_ORDERS])
    }
  }
};
