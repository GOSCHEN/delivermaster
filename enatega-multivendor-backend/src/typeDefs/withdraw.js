const { gql } = require('graphql-tag');

module.exports = gql`
  type WithdrawRequest {
    _id: ID!
    requestId: String
    requestAmount: Float!
    requestTime: DateTime
    status: String
    rider: Rider
    store: Restaurant
    userType: String
    processedBy: User
    processedAt: DateTime
    remarks: String
    createdAt: DateTime
    updatedAt: DateTime
  }

  type WithdrawRequestsPaginated {
    requests: [WithdrawRequest]
    totalCount: Int
    page: Int
    totalPages: Int
  }

  input WithdrawRequestInput {
    requestAmount: Float!
  }

  extend type Query {
    withdrawRequests(
      page: Int
      limit: Int
      status: String
    ): WithdrawRequestsPaginated
    
    withdrawRequest(id: String!): WithdrawRequest
    
    # Rider withdraw requests
    riderWithdrawRequests: [WithdrawRequest]
    riderCurrentWithdrawRequest: WithdrawRequest
    
    # Store withdraw requests
    storeWithdrawRequests(storeId: String!): [WithdrawRequest]
    storeCurrentWithdrawRequest(storeId: String!): WithdrawRequest
  }

  extend type Mutation {
    # Rider withdraw
    createRiderWithdrawRequest(withdrawInput: WithdrawRequestInput!): WithdrawRequest
    
    # Store withdraw
    createStoreWithdrawRequest(
      storeId: String!
      withdrawInput: WithdrawRequestInput!
    ): WithdrawRequest
    
    # Admin actions
    approveWithdrawRequest(id: String!): WithdrawRequest
    rejectWithdrawRequest(id: String!, remarks: String): WithdrawRequest
    transferWithdrawRequest(id: String!): WithdrawRequest
  }
`;
