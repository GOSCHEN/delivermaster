const { gql } = require('graphql-tag');

module.exports = gql`
  type Category {
    _id: ID!
    title: String!
    description: String
    image: String
    restaurant: Restaurant
    foods: [Food]
    isActive: Boolean
    order: Int
    createdAt: DateTime
    updatedAt: DateTime
  }

  input CategoryInput {
    _id: ID
    title: String!
    description: String
    image: String
    restaurant: String!
  }

  extend type Query {
    categories(restaurant: String!): [Category]
    category(id: String!): Category
  }

  extend type Mutation {
    createCategory(category: CategoryInput!): Category
    editCategory(category: CategoryInput!): Category
    deleteCategory(id: String!, restaurant: String!): Restaurant
  }
`;
