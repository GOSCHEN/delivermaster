const { gql } = require('graphql-tag');

module.exports = gql`
  type Zone {
    _id: ID!
    title: String!
    description: String
    location: JSON
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  input ZoneInput {
    _id: ID
    title: String!
    description: String
    coordinates: [[[Float]]]
  }

  extend type Query {
    zones: [Zone]
    zone(id: String!): Zone
  }

  extend type Mutation {
    createZone(zone: ZoneInput!): Zone
    editZone(zone: ZoneInput!): Zone
    deleteZone(id: String!): Zone
  }
`;
