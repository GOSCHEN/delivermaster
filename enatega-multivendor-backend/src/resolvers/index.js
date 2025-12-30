const { GraphQLDateTime } = require('graphql-scalars');
const GraphQLJSON = require('graphql-type-json');

const authResolvers = require('./auth');
const userResolvers = require('./user');
const restaurantResolvers = require('./restaurant');
const orderResolvers = require('./order');
const riderResolvers = require('./rider');
const zoneResolvers = require('./zone');
const categoryResolvers = require('./category');
const foodResolvers = require('./food');
const addonResolvers = require('./addon');
const couponResolvers = require('./coupon');
const bannerResolvers = require('./banner');
const configurationResolvers = require('./configuration');
const supportResolvers = require('./support');
const withdrawResolvers = require('./withdraw');
const transactionResolvers = require('./transaction');
const shopTypeResolvers = require('./shopType');
const taxationResolvers = require('./taxation');
const reviewResolvers = require('./review');

// Merge all resolvers
const mergeResolvers = (...resolvers) => {
  const merged = {
    Query: {},
    Mutation: {},
    Subscription: {}
  };

  resolvers.forEach(resolver => {
    if (resolver.Query) {
      Object.assign(merged.Query, resolver.Query);
    }
    if (resolver.Mutation) {
      Object.assign(merged.Mutation, resolver.Mutation);
    }
    if (resolver.Subscription) {
      Object.assign(merged.Subscription, resolver.Subscription);
    }
  });

  return merged;
};

const resolvers = mergeResolvers(
  authResolvers,
  userResolvers,
  restaurantResolvers,
  orderResolvers,
  riderResolvers,
  zoneResolvers,
  categoryResolvers,
  foodResolvers,
  addonResolvers,
  couponResolvers,
  bannerResolvers,
  configurationResolvers,
  supportResolvers,
  withdrawResolvers,
  transactionResolvers,
  shopTypeResolvers,
  taxationResolvers,
  reviewResolvers
);

// Add scalar resolvers
resolvers.DateTime = GraphQLDateTime;
resolvers.JSON = GraphQLJSON;

module.exports = resolvers;
