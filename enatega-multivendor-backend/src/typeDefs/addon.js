const { gql } = require('graphql-tag');

module.exports = gql`
  type Addon {
    _id: ID!
    title: String!
    description: String
    restaurant: Restaurant
    options: [Option]
    quantityMinimum: Int
    quantityMaximum: Int
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type Option {
    _id: ID!
    title: String!
    description: String
    price: Float
    restaurant: Restaurant
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  input AddonInput {
    _id: ID
    title: String!
    description: String
    restaurant: String!
    options: [String]
    quantityMinimum: Int
    quantityMaximum: Int
  }

  input OptionInput {
    _id: ID
    title: String!
    description: String
    price: Float!
    restaurant: String!
  }

  extend type Query {
    addons(restaurant: String!): [Addon]
    addon(id: String!): Addon
    options(restaurant: String!): [Option]
    option(id: String!): Option
  }

  extend type Mutation {
    # Addon mutations
    createAddon(addonInput: AddonInput!): Restaurant
    editAddon(addonInput: AddonInput!): Restaurant
    deleteAddon(id: String!, restaurant: String!): Restaurant
    
    # Option mutations
    createOption(optionInput: OptionInput!): Restaurant
    editOption(optionInput: OptionInput!): Restaurant
    deleteOption(id: String!, restaurant: String!): Restaurant
  }
`;
