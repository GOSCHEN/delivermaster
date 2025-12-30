const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Restaurant, User, Category, Food, Addon, Option, Order } = require('../models');
const config = require('../config');

const generateRestaurantToken = (restaurantId) => {
  return jwt.sign(
    { restaurantId, userType: 'RESTAURANT' },
    config.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = {
  Query: {
    restaurant: async (_, { id, slug }) => {
      if (id) {
        return Restaurant.findById(id)
          .populate('owner')
          .populate('zone')
          .populate('shopType')
          .populate('cuisines')
          .populate({
            path: 'categories',
            populate: { path: 'foods', populate: { path: 'variations.addons' } }
          })
          .populate('options')
          .populate({ path: 'addons', populate: 'options' });
      }
      if (slug) {
        return Restaurant.findOne({ slug })
          .populate('owner')
          .populate('zone')
          .populate('shopType')
          .populate('cuisines')
          .populate({
            path: 'categories',
            populate: { path: 'foods', populate: { path: 'variations.addons' } }
          })
          .populate('options')
          .populate({ path: 'addons', populate: 'options' });
      }
      throw new Error('Either id or slug is required');
    },

    restaurants: async () => {
      return Restaurant.find({ isActive: true })
        .populate('owner')
        .populate('zone')
        .populate('shopType')
        .populate('cuisines')
        .sort({ createdAt: -1 });
    },

    restaurantList: async () => {
      return Restaurant.find({ isActive: true })
        .select('name slug image address location deliveryTime minimumOrder reviewData shopType isActive isAvailable openingTimes')
        .populate('shopType')
        .sort({ createdAt: -1 });
    },

    restaurantsPaginated: async (_, { page = 1, limit = 10, search }) => {
      const query = { isActive: true };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } }
        ];
      }

      const [restaurants, totalCount] = await Promise.all([
        Restaurant.find(query)
          .populate('owner')
          .populate('zone')
          .populate('shopType')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        Restaurant.countDocuments(query)
      ]);

      return {
        restaurants,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    },

    restaurantByOwner: async (_, { id }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      const ownerId = id || userId;
      return Restaurant.findOne({ owner: ownerId })
        .populate('owner')
        .populate('zone')
        .populate('shopType')
        .populate('cuisines')
        .populate({
          path: 'categories',
          populate: { path: 'foods' }
        });
    },

    restaurantsByOwner: async (_, { id }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      const ownerId = id || userId;
      return Restaurant.find({ owner: ownerId })
        .populate('owner')
        .populate('zone')
        .populate('shopType');
    },

    nearByRestaurants: async (_, { latitude, longitude, shopType }) => {
      const query = {
        isActive: true,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [longitude, latitude] },
            $maxDistance: 10000 // 10km
          }
        }
      };

      if (shopType) {
        query.shopType = shopType;
      }

      return Restaurant.find(query)
        .populate('shopType')
        .populate('cuisines')
        .limit(50);
    },

    nearByRestaurantsPreview: async (_, { latitude, longitude, shopType }) => {
      const query = {
        isActive: true,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [longitude, latitude] },
            $maxDistance: 10000
          }
        }
      };

      if (shopType) {
        query.shopType = shopType;
      }

      return Restaurant.find(query)
        .select('name slug image address location deliveryTime minimumOrder reviewData shopType isActive isAvailable openingTimes')
        .populate('shopType')
        .limit(50);
    },

    mostOrderedRestaurants: async (_, { latitude, longitude }) => {
      const pipeline = [
        { $match: { orderStatus: 'DELIVERED' } },
        { $group: { _id: '$restaurant', orderCount: { $sum: 1 } } },
        { $sort: { orderCount: -1 } },
        { $limit: 20 }
      ];

      const topRestaurants = await Order.aggregate(pipeline);
      const restaurantIds = topRestaurants.map(r => r._id);

      const query = {
        _id: { $in: restaurantIds },
        isActive: true
      };

      if (latitude && longitude) {
        query.location = {
          $near: {
            $geometry: { type: 'Point', coordinates: [longitude, latitude] },
            $maxDistance: 15000
          }
        };
      }

      return Restaurant.find(query)
        .select('name slug image address location deliveryTime minimumOrder reviewData shopType isActive isAvailable openingTimes')
        .populate('shopType');
    },

    topRatedRestaurants: async (_, { latitude, longitude }) => {
      const query = {
        isActive: true,
        'reviewData.ratings': { $gte: 4 }
      };

      if (latitude && longitude) {
        query.location = {
          $near: {
            $geometry: { type: 'Point', coordinates: [longitude, latitude] },
            $maxDistance: 15000
          }
        };
      }

      return Restaurant.find(query)
        .select('name slug image address location deliveryTime minimumOrder reviewData shopType isActive isAvailable openingTimes')
        .populate('shopType')
        .sort({ 'reviewData.ratings': -1 })
        .limit(20);
    },

    getRestaurantProfile: async (_, { id }) => {
      return Restaurant.findById(id)
        .populate('owner')
        .populate('zone')
        .populate('shopType')
        .populate('cuisines');
    },

    getRestaurantDeliveryZoneInfo: async (_, { id }) => {
      return Restaurant.findById(id)
        .select('name location deliveryBounds deliveryInfo');
    },

    getCommissionRatesPaginated: async (_, { page = 1, limit = 10, search }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const query = { isActive: true };
      if (search) {
        query.name = { $regex: search, $options: 'i' };
      }

      const [restaurants, totalCount] = await Promise.all([
        Restaurant.find(query)
          .select('name commissionRate')
          .skip((page - 1) * limit)
          .limit(limit),
        Restaurant.countDocuments(query)
      ]);

      return {
        restaurants,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    }
  },

  Mutation: {
    createRestaurant: async (_, { restaurant, owner }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'VENDOR'].includes(userType)) throw new Error('Unauthorized');

      // Generate slug from name
      const slug = restaurant.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      // Check for duplicate slug
      const existingSlug = await Restaurant.findOne({ slug });
      const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

      // Hash password if provided
      const hashedPassword = restaurant.password 
        ? await bcrypt.hash(restaurant.password, 12) 
        : null;

      const newRestaurant = new Restaurant({
        ...restaurant,
        slug: finalSlug,
        password: hashedPassword,
        owner
      });

      await newRestaurant.save();

      // Add restaurant to owner's restaurants array
      await User.findByIdAndUpdate(owner, {
        $push: { restaurants: newRestaurant._id }
      });

      return newRestaurant.populate(['owner', 'zone', 'shopType', 'cuisines']);
    },

    editRestaurant: async (_, { restaurant }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'VENDOR'].includes(userType)) throw new Error('Unauthorized');

      const updateData = { ...restaurant };
      
      if (restaurant.password) {
        updateData.password = await bcrypt.hash(restaurant.password, 12);
      }

      return Restaurant.findByIdAndUpdate(restaurant._id, updateData, { new: true })
        .populate(['owner', 'zone', 'shopType', 'cuisines']);
    },

    deleteRestaurant: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'VENDOR'].includes(userType)) throw new Error('Unauthorized');
      return Restaurant.findByIdAndUpdate(id, { isActive: false }, { new: true });
    },

    hardDeleteRestaurant: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      
      const restaurant = await Restaurant.findById(id);
      if (!restaurant) throw new Error('Restaurant not found');

      // Delete related data
      await Promise.all([
        Category.deleteMany({ restaurant: id }),
        Food.deleteMany({ restaurant: id }),
        Addon.deleteMany({ restaurant: id }),
        Option.deleteMany({ restaurant: id })
      ]);

      await Restaurant.findByIdAndDelete(id);
      return true;
    },

    duplicateRestaurant: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'VENDOR'].includes(userType)) throw new Error('Unauthorized');

      const original = await Restaurant.findById(id);
      if (!original) throw new Error('Restaurant not found');

      const duplicate = new Restaurant({
        ...original.toObject(),
        _id: undefined,
        name: `${original.name} (Copy)`,
        slug: `${original.slug}-copy-${Date.now()}`,
        unique_restaurant_id: undefined,
        createdAt: undefined,
        updatedAt: undefined
      });

      await duplicate.save();
      return duplicate;
    },

    updateDeliveryBoundsAndLocation: async (_, { id, location, deliveryBounds }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const updateData = {};
      
      if (location) {
        updateData.location = {
          type: 'Point',
          coordinates: [location.longitude, location.latitude]
        };
      }

      if (deliveryBounds) {
        updateData.deliveryBounds = {
          type: 'Polygon',
          coordinates: deliveryBounds.coordinates
        };
      }

      return Restaurant.findByIdAndUpdate(id, updateData, { new: true });
    },

    updateRestaurantDelivery: async (_, { id, deliveryInfo }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return Restaurant.findByIdAndUpdate(id, { deliveryInfo }, { new: true });
    },

    updateRestaurantBussinessDetails: async (_, { id, bussinessDetails }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return Restaurant.findByIdAndUpdate(id, { bussinessDetails }, { new: true });
    },

    updateTimings: async (_, { id, openingTimes }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return Restaurant.findByIdAndUpdate(id, { openingTimes }, { new: true });
    },

    toggleAvailability: async (_, { id }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const restaurant = await Restaurant.findById(id);
      if (!restaurant) throw new Error('Restaurant not found');

      return Restaurant.findByIdAndUpdate(
        id,
        { isAvailable: !restaurant.isAvailable },
        { new: true }
      );
    },

    restaurantLogin: async (_, { username, password, notificationToken }) => {
      const restaurant = await Restaurant.findOne({ username });
      if (!restaurant) throw new Error('Restaurant not found');
      if (!restaurant.isActive) throw new Error('Restaurant is deactivated');

      const isValid = await bcrypt.compare(password, restaurant.password);
      if (!isValid) throw new Error('Invalid credentials');

      if (notificationToken) {
        restaurant.notificationToken = notificationToken;
        await restaurant.save();
      }

      return {
        token: generateRestaurantToken(restaurant._id),
        restaurantId: restaurant._id
      };
    }
  }
};
