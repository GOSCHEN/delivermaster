const { gql } = require('graphql-tag');

module.exports = gql`
  type Banner {
    _id: ID!
    title: String!
    description: String
    image: String!
    action: String
    screen: String
    parameters: JSON
    isActive: Boolean
    order: Int
    createdAt: DateTime
    updatedAt: DateTime
  }

  input BannerInput {
    _id: ID
    title: String!
    description: String
    image: String!
    action: String
    screen: String
    parameters: JSON
  }

  extend type Query {
    banners: [Banner]
    banner(id: String!): Banner
  }

  extend type Mutation {
    createBanner(bannerInput: BannerInput!): Banner
    editBanner(bannerInput: BannerInput!): Banner
    deleteBanner(id: String!): Boolean
  }
`;
