const { PubSub } = require('graphql-subscriptions');

const pubsub = new PubSub();

const EVENTS = {
  ORDER_PLACED: 'ORDER_PLACED',
  ORDER_STATUS_CHANGED: 'ORDER_STATUS_CHANGED',
  NEW_ORDER: 'NEW_ORDER',
  DISPATCH_ORDER: 'DISPATCH_ORDER',
  RIDER_LOCATION: 'RIDER_LOCATION',
  ZONE_ORDERS: 'ZONE_ORDERS'
};

module.exports = { pubsub, EVENTS };
