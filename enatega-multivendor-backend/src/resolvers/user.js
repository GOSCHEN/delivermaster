const { User, Restaurant } = require('../models');

module.exports = {
  Query: {
    userFavourite: async (_, { latitude, longitude }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const user = await User.findById(userId).populate('favourite');
      if (!user || !user.favourite) return [];

      // If location provided, filter by nearby
      if (latitude && longitude) {
        const nearbyIds = await Restaurant.find({
          _id: { $in: user.favourite.map(f => f._id) },
          location: {
            $near: {
              $geometry: { type: 'Point', coordinates: [longitude, latitude] },
              $maxDistance: 10000 // 10km
            }
          }
        }).select('_id');
        
        return user.favourite.filter(f => 
          nearbyIds.some(n => n._id.toString() === f._id.toString())
        );
      }

      return user.favourite;
    }
  },

  Mutation: {
    updateUser: async (_, { updateUserInput }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const updateData = { ...updateUserInput };
      if (updateUserInput.email) {
        updateData.email = updateUserInput.email.toLowerCase();
      }

      return User.findByIdAndUpdate(userId, updateData, { new: true });
    },

    updateNotificationStatus: async (_, { offerNotification, orderNotification }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const updateData = {};
      if (offerNotification !== undefined) updateData.isOfferNotification = offerNotification;
      if (orderNotification !== undefined) updateData.isOrderNotification = orderNotification;

      return User.findByIdAndUpdate(userId, updateData, { new: true });
    },

    deactivateUser: async (_, __, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      await User.findByIdAndUpdate(userId, { isActive: false });
      return true;
    },

    // Address management
    createAddress: async (_, { addressInput }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const address = {
        label: addressInput.label,
        deliveryAddress: addressInput.deliveryAddress,
        details: addressInput.details,
        location: {
          type: 'Point',
          coordinates: [addressInput.longitude, addressInput.latitude]
        },
        selected: true
      };

      // Deselect all other addresses
      await User.findByIdAndUpdate(userId, {
        $set: { 'addresses.$[].selected': false }
      });

      return User.findByIdAndUpdate(
        userId,
        { $push: { addresses: address } },
        { new: true }
      );
    },

    editAddress: async (_, { addressInput }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const updateData = {
        'addresses.$.label': addressInput.label,
        'addresses.$.deliveryAddress': addressInput.deliveryAddress,
        'addresses.$.details': addressInput.details
      };

      if (addressInput.longitude && addressInput.latitude) {
        updateData['addresses.$.location'] = {
          type: 'Point',
          coordinates: [addressInput.longitude, addressInput.latitude]
        };
      }

      return User.findOneAndUpdate(
        { _id: userId, 'addresses._id': addressInput._id },
        { $set: updateData },
        { new: true }
      );
    },

    deleteAddress: async (_, { id }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      return User.findByIdAndUpdate(
        userId,
        { $pull: { addresses: { _id: id } } },
        { new: true }
      );
    },

    selectAddress: async (_, { id }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      // Deselect all addresses
      await User.findByIdAndUpdate(userId, {
        $set: { 'addresses.$[].selected': false }
      });

      // Select the specified address
      return User.findOneAndUpdate(
        { _id: userId, 'addresses._id': id },
        { $set: { 'addresses.$.selected': true } },
        { new: true }
      );
    },

    // Favorites
    addFavourite: async (_, { id }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const user = await User.findById(userId);
      const isFavourite = user.favourite.includes(id);

      if (isFavourite) {
        return User.findByIdAndUpdate(
          userId,
          { $pull: { favourite: id } },
          { new: true }
        ).populate('favourite');
      }

      return User.findByIdAndUpdate(
        userId,
        { $addToSet: { favourite: id } },
        { new: true }
      ).populate('favourite');
    },

    // Notification tokens
    pushToken: async (_, { token }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return User.findByIdAndUpdate(
        userId,
        { notificationToken: token },
        { new: true }
      );
    },

    saveNotificationTokenWeb: async (_, { token }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return User.findByIdAndUpdate(
        userId,
        { notificationTokenWeb: token },
        { new: true }
      );
    }
  }
};
