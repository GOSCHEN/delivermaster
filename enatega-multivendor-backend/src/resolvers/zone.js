const { Zone } = require('../models');

module.exports = {
  Query: {
    zones: async () => {
      return Zone.find({ isActive: true });
    },

    zone: async (_, { id }) => {
      return Zone.findById(id);
    }
  },

  Mutation: {
    createZone: async (_, { zone }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const newZone = new Zone({
        title: zone.title,
        description: zone.description,
        location: {
          type: 'Polygon',
          coordinates: zone.coordinates
        }
      });

      await newZone.save();
      return newZone;
    },

    editZone: async (_, { zone }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        title: zone.title,
        description: zone.description
      };

      if (zone.coordinates) {
        updateData.location = {
          type: 'Polygon',
          coordinates: zone.coordinates
        };
      }

      return Zone.findByIdAndUpdate(zone._id, updateData, { new: true });
    },

    deleteZone: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      return Zone.findByIdAndUpdate(id, { isActive: false }, { new: true });
    }
  }
};
