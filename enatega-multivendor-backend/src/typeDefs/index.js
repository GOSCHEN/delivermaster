const { gql } = require('graphql-tag');

const scalars = require('./scalars');
const user = require('./user');
const restaurant = require('./restaurant');
const order = require('./order');
const rider = require('./rider');
const zone = require('./zone');
const category = require('./category');
const food = require('./food');
const addon = require('./addon');
const coupon = require('./coupon');
const banner = require('./banner');
const configuration = require('./configuration');
const support = require('./support');
const withdraw = require('./withdraw');
const transaction = require('./transaction');
const shopType = require('./shopType');
const taxation = require('./taxation');
const review = require('./review');

// Base type definitions
const baseTypeDefs = gql`
  type Query {
    _empty: String
  }

  type Mutation {
    _empty: String
  }

  type Subscription {
    _empty: String
  }
`;

module.exports = [
  baseTypeDefs,
  scalars,
  user,
  restaurant,
  order,
  rider,
  zone,
  category,
  food,
  addon,
  coupon,
  banner,
  configuration,
  support,
  withdraw,
  transaction,
  shopType,
  taxation,
  review
];
