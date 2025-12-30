const { gql } = require('graphql-tag');

module.exports = gql`
  type ShopType {
    _id: ID!
    title: String!
    description: String
    image: String
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type Cuisine {
    _id: ID!
    name: String!
    description: String
    image: String
    shopType: ShopType
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  input ShopTypeInput {
    _id: ID
    title: String!
    description: String
    image: String
  }

  input CuisineInput {
    _id: ID
    name: String!
    description: String
    image: String
    shopType: String
  }

  extend type Query {
    shopTypes: [ShopType]
    shopType(id: String!): ShopType
    cuisines: [Cuisine]
    cuisine(id: String!): Cuisine
    cuisinesByShopType(shopType: String!): [Cuisine]
  }

  extend type Mutation {
    createShopType(shopTypeInput: ShopTypeInput!): ShopType
    editShopType(shopTypeInput: ShopTypeInput!): ShopType
    deleteShopType(id: String!): Boolean
    
    createCuisine(cuisineInput: CuisineInput!): Cuisine
    editCuisine(cuisineInput: CuisineInput!): Cuisine
    deleteCuisine(id: String!): Boolean
  }
`;
