const { Order, Restaurant, User, Rider, Review, Transaction, Coupon } = require('../models');
const { pubsub, EVENTS } = require('../utils/pubsub');
const { sendPushNotification } = require('../utils/notifications');

module.exports = {
  Query: {
    order: async (_, { id }) => {
      return Order.findById(id)
        .populate('restaurant')
        .populate('user')
        .populate('rider')
        .populate('review');
    },

    orders: async (_, __, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      return Order.find()
        .populate('restaurant')
        .populate('user')
        .populate('rider')
        .sort({ createdAt: -1 });
    },

    ordersByUser: async (_, __, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return Order.find({ user: userId })
        .populate('restaurant')
        .populate('rider')
        .sort({ createdAt: -1 });
    },

    restaurantOrders: async (_, __, { restaurantId, isAuth }) => {
      if (!isAuth || !restaurantId) throw new Error('Unauthorized');
      return Order.find({ restaurant: restaurantId })
        .populate('user')
        .populate('rider')
        .sort({ createdAt: -1 });
    },

    ordersByRestaurant: async (_, { restaurant, page = 1, rows = 10, search }) => {
      const query = { restaurant };
      
      if (search) {
        query.$or = [
          { orderId: { $regex: search, $options: 'i' } },
          { orderStatus: { $regex: search, $options: 'i' } }
        ];
      }

      const [orders, totalCount] = await Promise.all([
        Order.find(query)
          .populate('user')
          .populate('rider')
          .skip((page - 1) * rows)
          .limit(rows)
          .sort({ createdAt: -1 }),
        Order.countDocuments(query)
      ]);

      return {
        orders,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / rows)
      };
    },

    riderOrders: async (_, __, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');
      return Order.find({ 
        rider: riderId,
        orderStatus: { $in: ['ACCEPTED', 'ASSIGNED', 'PICKED'] }
      })
        .populate('restaurant')
        .populate('user')
        .sort({ createdAt: -1 });
    },

    riderCompletedOrders: async (_, __, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');
      return Order.find({ 
        rider: riderId,
        orderStatus: 'DELIVERED'
      })
        .populate('restaurant')
        .populate('user')
        .sort({ createdAt: -1 });
    },

    getActiveOrders: async (_, { restaurantId }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      
      const query = {
        orderStatus: { $in: ['PENDING', 'ACCEPTED', 'ASSIGNED', 'PICKED'] }
      };
      
      if (restaurantId) {
        query.restaurant = restaurantId;
      }

      return Order.find(query)
        .populate('restaurant')
        .populate('user')
        .populate('rider')
        .sort({ createdAt: -1 });
    },

    allOrdersPaginated: async (_, { page = 1, limit = 10, search, status }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const query = {};
      if (search) {
        query.$or = [
          { orderId: { $regex: search, $options: 'i' } }
        ];
      }
      if (status) {
        query.orderStatus = status;
      }

      const [orders, totalCount] = await Promise.all([
        Order.find(query)
          .populate('restaurant')
          .populate('user')
          .populate('rider')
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
    },

    allOrdersWithoutPagination: async (_, { search, status }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const query = {};
      if (search) {
        query.orderId = { $regex: search, $options: 'i' };
      }
      if (status) {
        query.orderStatus = status;
      }

      return Order.find(query)
        .populate('restaurant')
        .populate('user')
        .populate('rider')
        .sort({ createdAt: -1 });
    },

    getDashboardOrdersByType: async (_, { starting_date, ending_date, restaurant }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const query = {};
      if (starting_date && ending_date) {
        query.createdAt = {
          $gte: new Date(starting_date),
          $lte: new Date(ending_date)
        };
      }
      if (restaurant) {
        query.restaurant = restaurant;
      }

      const [totalOrders, totalPending, totalAccepted, totalDelivered, totalCancelled] = await Promise.all([
        Order.countDocuments(query),
        Order.countDocuments({ ...query, orderStatus: 'PENDING' }),
        Order.countDocuments({ ...query, orderStatus: 'ACCEPTED' }),
        Order.countDocuments({ ...query, orderStatus: 'DELIVERED' }),
        Order.countDocuments({ ...query, orderStatus: 'CANCELLED' })
      ]);

      return { totalOrders, totalPending, totalAccepted, totalDelivered, totalCancelled };
    },

    getDashboardSalesByType: async (_, { starting_date, ending_date, restaurant }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const matchQuery = { orderStatus: 'DELIVERED' };
      if (starting_date && ending_date) {
        matchQuery.createdAt = {
          $gte: new Date(starting_date),
          $lte: new Date(ending_date)
        };
      }
      if (restaurant) {
        matchQuery.restaurant = restaurant;
      }

      const result = await Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$orderAmount' },
            totalCOD: {
              $sum: {
                $cond: [{ $eq: ['$paymentMethod', 'COD'] }, '$orderAmount', 0]
              }
            },
            totalCard: {
              $sum: {
                $cond: [{ $ne: ['$paymentMethod', 'COD'] }, '$orderAmount', 0]
              }
            }
          }
        }
      ]);

      return result[0] || { totalSales: 0, totalCOD: 0, totalCard: 0 };
    },

    getDashboardRestaurantOrders: async (_, { restaurant, starting_date, ending_date }) => {
      const matchQuery = { restaurant };
      if (starting_date && ending_date) {
        matchQuery.createdAt = {
          $gte: new Date(starting_date),
          $lte: new Date(ending_date)
        };
      }

      const [totalOrders, deliveredOrders, cancelledOrders] = await Promise.all([
        Order.countDocuments(matchQuery),
        Order.find({ ...matchQuery, orderStatus: 'DELIVERED' }),
        Order.countDocuments({ ...matchQuery, orderStatus: 'CANCELLED' })
      ]);

      const totalSales = deliveredOrders.reduce((sum, order) => sum + (order.orderAmount || 0), 0);

      return {
        totalOrders,
        totalSales,
        totalDelivered: deliveredOrders.length,
        totalCancelled: cancelledOrders
      };
    },

    getVendorDashboardStatsCardDetails: async (_, { restaurant, starting_date, ending_date }) => {
      const matchQuery = { restaurant };
      if (starting_date && ending_date) {
        matchQuery.createdAt = {
          $gte: new Date(starting_date),
          $lte: new Date(ending_date)
        };
      }

      const orders = await Order.find(matchQuery);
      const deliveredOrders = orders.filter(o => o.orderStatus === 'DELIVERED');
      const cancelledOrders = orders.filter(o => o.orderStatus === 'CANCELLED');

      const totalSales = deliveredOrders.reduce((sum, o) => sum + (o.orderAmount || 0), 0);
      const totalEarnings = deliveredOrders.reduce((sum, o) => sum + (o.restaurantEarnings || 0), 0);

      return {
        totalOrders: orders.length,
        totalSales,
        totalDelivered: deliveredOrders.length,
        totalCancelled: cancelledOrders.length,
        averageOrderValue: deliveredOrders.length > 0 ? totalSales / deliveredOrders.length : 0,
        totalEarnings
      };
    },

    getVendorLiveMonitor: async (_, { restaurant }) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [pendingOrders, preparingOrders, deliveredToday, cancelledToday] = await Promise.all([
        Order.countDocuments({ restaurant, orderStatus: 'PENDING' }),
        Order.countDocuments({ restaurant, orderStatus: 'ACCEPTED' }),
        Order.countDocuments({ restaurant, orderStatus: 'DELIVERED', deliveredAt: { $gte: today } }),
        Order.countDocuments({ restaurant, orderStatus: 'CANCELLED', cancelledAt: { $gte: today } })
      ]);

      return { pendingOrders, preparingOrders, deliveredToday, cancelledToday };
    },

    lastOrderCreds: async () => {
      const lastOrder = await Order.findOne()
        .populate('restaurant')
        .populate('rider')
        .sort({ createdAt: -1 });

      if (!lastOrder) return null;

      return {
        restaurantUsername: lastOrder.restaurant?.username,
        restaurantPassword: 'Use the password set during restaurant creation',
        riderUsername: lastOrder.rider?.username,
        riderPassword: 'Use the password set during rider creation'
      };
    }
  },

  Mutation: {
    placeOrder: async (_, args, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const {
        restaurant,
        orderInput,
        paymentMethod,
        couponCode,
        tipping,
        taxationAmount,
        address,
        orderDate,
        isPickedUp,
        deliveryCharges,
        instructions
      } = args;

      // Get restaurant details
      const restaurantDoc = await Restaurant.findById(restaurant);
      if (!restaurantDoc) throw new Error('Restaurant not found');

      // Calculate order amount
      let orderAmount = 0;
      const items = [];

      for (const item of orderInput) {
        const food = await require('../models/Food').findById(item.food);
        if (!food) continue;

        const variation = food.variations.id(item.variation);
        if (!variation) continue;

        let itemTotal = (variation.discounted || variation.price) * item.quantity;

        const itemAddons = [];
        if (item.addons) {
          for (const addonInput of item.addons) {
            const addon = await require('../models/Addon').findById(addonInput._id).populate('options');
            if (!addon) continue;

            const selectedOptions = addon.options.filter(opt => 
              addonInput.options.includes(opt._id.toString())
            );

            itemAddons.push({
              _id: addon._id,
              title: addon.title,
              description: addon.description,
              quantityMinimum: addon.quantityMinimum,
              quantityMaximum: addon.quantityMaximum,
              options: selectedOptions.map(opt => ({
                _id: opt._id,
                title: opt.title,
                price: opt.price
              }))
            });

            itemTotal += selectedOptions.reduce((sum, opt) => sum + opt.price, 0) * item.quantity;
          }
        }

        items.push({
          food: food._id,
          title: food.title,
          description: food.description,
          image: food.image,
          quantity: item.quantity,
          variation: {
            _id: variation._id,
            title: variation.title,
            price: variation.price,
            discounted: variation.discounted
          },
          addons: itemAddons,
          specialInstructions: item.specialInstructions
        });

        orderAmount += itemTotal;
      }

      // Apply coupon if provided
      let discount = 0;
      if (couponCode) {
        const coupon = await Coupon.findOne({ 
          code: couponCode.toUpperCase(),
          isActive: true,
          $or: [
            { restaurants: { $size: 0 } },
            { restaurants: restaurant }
          ]
        });

        if (coupon) {
          if (coupon.discountType === 'PERCENTAGE') {
            discount = (orderAmount * coupon.discount) / 100;
            if (coupon.maximumDiscount && discount > coupon.maximumDiscount) {
              discount = coupon.maximumDiscount;
            }
          } else {
            discount = coupon.discount;
          }

          // Update coupon usage
          await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });
        }
      }

      const finalAmount = orderAmount - discount + deliveryCharges + taxationAmount + (tipping || 0);

      // Calculate earnings
      const commissionRate = restaurantDoc.commissionRate || 10;
      const platformCommission = (orderAmount * commissionRate) / 100;
      const restaurantEarnings = orderAmount - platformCommission;

      const order = new Order({
        restaurant,
        user: userId,
        items,
        deliveryAddress: {
          label: address.label,
          deliveryAddress: address.deliveryAddress,
          details: address.details,
          location: {
            type: 'Point',
            coordinates: [address.longitude, address.latitude]
          }
        },
        paymentMethod,
        orderAmount: finalAmount,
        deliveryCharges,
        tipping: tipping || 0,
        taxationAmount,
        couponCode,
        orderDate: new Date(orderDate),
        isPickedUp,
        instructions,
        orderStatus: 'PENDING',
        restaurantEarnings,
        platformEarnings: platformCommission,
        riderEarnings: deliveryCharges * 0.8 // 80% to rider
      });

      await order.save();

      // Populate and return
      const populatedOrder = await Order.findById(order._id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');

      // Publish subscription event
      pubsub.publish(EVENTS.ORDER_PLACED, {
        subscriptionPlaceOrder: populatedOrder,
        restaurant
      });

      pubsub.publish(EVENTS.NEW_ORDER, {
        subscriptionNewOrder: populatedOrder
      });

      // Send notification to restaurant
      if (restaurantDoc.notificationToken) {
        await sendPushNotification(
          restaurantDoc.notificationToken,
          'New Order',
          `New order #${order.orderId} received`
        );
      }

      return populatedOrder;
    },

    acceptOrder: async (_, { _id, time }, { restaurantId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const order = await Order.findById(_id);
      if (!order) throw new Error('Order not found');

      order.orderStatus = 'ACCEPTED';
      order.acceptedAt = new Date();
      order.preparationTime = time;
      
      if (time) {
        order.expectedTime = new Date(Date.now() + parseInt(time) * 60000);
      }

      await order.save();

      const populatedOrder = await Order.findById(_id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');

      // Publish subscription
      pubsub.publish(EVENTS.ORDER_STATUS_CHANGED, {
        orderStatusChanged: populatedOrder,
        userId: order.user.toString()
      });

      // Notify user
      const user = await User.findById(order.user);
      if (user?.notificationToken) {
        await sendPushNotification(
          user.notificationToken,
          'Order Accepted',
          `Your order #${order.orderId} has been accepted`
        );
      }

      return populatedOrder;
    },

    cancelOrder: async (_, { _id, reason }, { userId, restaurantId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const order = await Order.findById(_id);
      if (!order) throw new Error('Order not found');

      order.orderStatus = 'CANCELLED';
      order.reason = reason;
      order.cancelledAt = new Date();
      await order.save();

      const populatedOrder = await Order.findById(_id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');

      pubsub.publish(EVENTS.ORDER_STATUS_CHANGED, {
        orderStatusChanged: populatedOrder,
        userId: order.user.toString()
      });

      return populatedOrder;
    },

    orderPickedUp: async (_, { _id }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const order = await Order.findById(_id);
      if (!order) throw new Error('Order not found');

      order.orderStatus = 'PICKED';
      order.pickedAt = new Date();
      await order.save();

      const populatedOrder = await Order.findById(_id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');

      pubsub.publish(EVENTS.ORDER_STATUS_CHANGED, {
        orderStatusChanged: populatedOrder,
        userId: order.user.toString()
      });

      return populatedOrder;
    },

    updateOrderStatusRider: async (_, { id, status }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const order = await Order.findById(id);
      if (!order) throw new Error('Order not found');

      order.orderStatus = status;
      
      if (status === 'DELIVERED') {
        order.deliveredAt = new Date();
        order.completionTime = new Date();

        // Update rider wallet
        await Rider.findByIdAndUpdate(riderId, {
          $inc: {
            totalWalletAmount: order.riderEarnings || 0,
            currentWalletAmount: order.riderEarnings || 0,
            completedOrders: 1
          }
        });

        // Update restaurant wallet
        await Restaurant.findByIdAndUpdate(order.restaurant, {
          $inc: {
            totalWalletAmount: order.restaurantEarnings || 0,
            currentWalletAmount: order.restaurantEarnings || 0
          }
        });

        // Create transactions
        await Transaction.create([
          {
            order: order._id,
            rider: riderId,
            userType: 'RIDER',
            type: 'CREDIT',
            amount: order.riderEarnings || 0,
            description: `Delivery earnings for order #${order.orderId}`
          },
          {
            order: order._id,
            store: order.restaurant,
            userType: 'STORE',
            type: 'CREDIT',
            amount: order.restaurantEarnings || 0,
            description: `Order earnings for order #${order.orderId}`
          }
        ]);
      }

      await order.save();

      const populatedOrder = await Order.findById(id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');

      pubsub.publish(EVENTS.ORDER_STATUS_CHANGED, {
        orderStatusChanged: populatedOrder,
        userId: order.user.toString()
      });

      return populatedOrder;
    },

    updateStatus: async (_, { id, orderStatus }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const order = await Order.findByIdAndUpdate(
        id,
        { orderStatus },
        { new: true }
      )
        .populate('restaurant')
        .populate('user')
        .populate('rider');

      pubsub.publish(EVENTS.ORDER_STATUS_CHANGED, {
        orderStatusChanged: order,
        userId: order.user._id.toString()
      });

      return order;
    },

    assignRider: async (_, { id, riderId }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'RESTAURANT'].includes(userType)) throw new Error('Unauthorized');

      const order = await Order.findById(id);
      if (!order) throw new Error('Order not found');

      order.rider = riderId;
      order.orderStatus = 'ASSIGNED';
      order.assignedAt = new Date();
      await order.save();

      // Update rider's current order
      await Rider.findByIdAndUpdate(riderId, { currentOrder: id });

      const populatedOrder = await Order.findById(id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');

      // Notify rider
      const rider = await Rider.findById(riderId);
      if (rider?.notificationToken) {
        await sendPushNotification(
          rider.notificationToken,
          'New Order Assigned',
          `Order #${order.orderId} has been assigned to you`
        );
      }

      pubsub.publish(EVENTS.ORDER_STATUS_CHANGED, {
        orderStatusChanged: populatedOrder,
        userId: order.user.toString()
      });

      return populatedOrder;
    },

    assignOrder: async (_, { id }, { riderId, isAuth }) => {
      if (!isAuth || !riderId) throw new Error('Unauthorized');

      const order = await Order.findById(id);
      if (!order) throw new Error('Order not found');
      if (order.rider) throw new Error('Order already assigned');

      order.rider = riderId;
      order.orderStatus = 'ASSIGNED';
      order.assignedAt = new Date();
      await order.save();

      await Rider.findByIdAndUpdate(riderId, { currentOrder: id });

      return Order.findById(id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');
    },

    abortOrder: async (_, { id }, { riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const order = await Order.findById(id);
      if (!order) throw new Error('Order not found');

      order.rider = null;
      order.orderStatus = 'ACCEPTED';
      order.assignedAt = null;
      await order.save();

      if (riderId) {
        await Rider.findByIdAndUpdate(riderId, { currentOrder: null });
      }

      return Order.findById(id)
        .populate('restaurant')
        .populate('user')
        .populate('rider');
    },

    muteRing: async (_, { orderId }) => {
      await Order.findByIdAndUpdate(orderId, { isRinged: true });
      return true;
    },

    reviewOrder: async (_, { reviewInput }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const order = await Order.findById(reviewInput.order);
      if (!order) throw new Error('Order not found');
      if (order.user.toString() !== userId) throw new Error('Unauthorized');

      const review = new Review({
        order: reviewInput.order,
        restaurant: order.restaurant,
        user: userId,
        rating: reviewInput.rating,
        description: reviewInput.description,
        comments: reviewInput.comments
      });

      await review.save();

      order.review = review._id;
      await order.save();

      return Order.findById(reviewInput.order)
        .populate('restaurant')
        .populate('user')
        .populate('review');
    },

    sendChatMessage: async (_, { orderId, messageInput }, { userId, riderId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const order = await Order.findById(orderId);
      if (!order) throw new Error('Order not found');

      const message = {
        message: messageInput.message,
        user: userId || null,
        rider: riderId || null,
        createdAt: new Date()
      };

      order.chat.push(message);
      await order.save();

      return Order.findById(orderId)
        .populate('restaurant')
        .populate('user')
        .populate('rider');
    }
  },

  Subscription: {
    subscriptionOrder: {
      subscribe: (_, { id }) => pubsub.asyncIterator([`ORDER_${id}`])
    },
    subscriptionOrders: {
      subscribe: (_, { restaurant }) => pubsub.asyncIterator([`ORDERS_${restaurant}`])
    },
    subscriptionPlaceOrder: {
      subscribe: (_, { restaurant }) => pubsub.asyncIterator([EVENTS.ORDER_PLACED]),
      resolve: (payload, { restaurant }) => {
        if (payload.restaurant === restaurant) {
          return payload.subscriptionPlaceOrder;
        }
        return null;
      }
    },
    subscriptionDispatchOrder: {
      subscribe: () => pubsub.asyncIterator([EVENTS.DISPATCH_ORDER])
    },
    subscriptionNewOrder: {
      subscribe: () => pubsub.asyncIterator([EVENTS.NEW_ORDER])
    },
    orderStatusChanged: {
      subscribe: (_, { userId }) => pubsub.asyncIterator([EVENTS.ORDER_STATUS_CHANGED]),
      resolve: (payload, { userId }) => {
        if (payload.userId === userId) {
          return payload.orderStatusChanged;
        }
        return null;
      }
    }
  }
};
