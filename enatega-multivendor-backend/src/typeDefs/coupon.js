const { gql } = require('graphql-tag');

module.exports = gql`
  type Coupon {
    _id: ID!
    code: String!
    title: String!
    description: String
    discount: Float!
    discountType: String
    minimumOrder: Float
    maximumDiscount: Float
    usageLimit: Int
    usedCount: Int
    startDate: DateTime
    endDate: DateTime
    restaurants: [Restaurant]
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  input CouponInput {
    _id: ID
    code: String!
    title: String!
    description: String
    discount: Float!
    discountType: String
    minimumOrder: Float
    maximumDiscount: Float
    usageLimit: Int
    startDate: String
    endDate: String
    restaurants: [String]
  }

  extend type Query {
    coupons: [Coupon]
    coupon(id: String!): Coupon
    couponByCode(code: String!): Coupon
  }

  extend type Mutation {
    createCoupon(couponInput: CouponInput!): Coupon
    editCoupon(couponInput: CouponInput!): Coupon
    deleteCoupon(id: String!): Boolean
  }
`;
