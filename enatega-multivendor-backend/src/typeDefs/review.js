const { gql } = require('graphql-tag');

module.exports = gql`
  type Review {
    _id: ID!
    order: Order
    restaurant: Restaurant
    user: User
    rating: Int!
    description: String
    comments: String
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type ReviewsPaginated {
    reviews: [Review]
    totalCount: Int
    page: Int
    totalPages: Int
  }

  extend type Query {
    reviews(restaurant: String!): [Review]
    review(id: String!): Review
    
    reviewsPaginated(
      restaurant: String
      page: Int
      limit: Int
    ): ReviewsPaginated
  }
`;
