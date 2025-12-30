const { gql } = require('graphql-tag');

module.exports = gql`
  type Taxation {
    _id: ID!
    taxationCharges: Float!
    enabled: Boolean
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type Tipping {
    _id: ID!
    tipVariations: [Float]
    enabled: Boolean
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  input TaxationInput {
    _id: ID
    taxationCharges: Float!
    enabled: Boolean
  }

  input TippingInput {
    _id: ID
    tipVariations: [Float]
    enabled: Boolean
  }

  extend type Query {
    taxes: [Taxation]
    tips: Tipping
  }

  extend type Mutation {
    createTaxation(taxationInput: TaxationInput!): Taxation
    editTaxation(taxationInput: TaxationInput!): Taxation
    deleteTaxation(id: String!): Boolean
    
    createTipping(tippingInput: TippingInput!): Tipping
    editTipping(tippingInput: TippingInput!): Tipping
  }
`;
