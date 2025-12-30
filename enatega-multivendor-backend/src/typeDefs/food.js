const { gql } = require('graphql-tag');

module.exports = gql`
  type Variation {
    _id: ID
    title: String
    price: Float
    discounted: Float
    addons: [Addon]
  }

  type Food {
    _id: ID!
    title: String!
    description: String
    image: String
    restaurant: Restaurant
    category: Category
    variations: [Variation]
    isActive: Boolean
    isOutOfStock: Boolean
    order: Int
    createdAt: DateTime
    updatedAt: DateTime
  }

  input VariationInput {
    _id: ID
    title: String!
    price: Float!
    discounted: Float
    addons: [String]
  }

  input FoodInput {
    _id: ID
    title: String!
    description: String
    image: String
    restaurant: String!
    category: String!
    variations: [VariationInput]!
  }

  extend type Query {
    foods(restaurant: String!, category: String): [Food]
    food(id: String!): Food
  }

  extend type Mutation {
    createFood(foodInput: FoodInput!): Restaurant
    editFood(foodInput: FoodInput!): Restaurant
    deleteFood(id: String!, restaurant: String!, category: String!): Restaurant
    toggleFoodAvailability(id: String!): Food
  }
`;
