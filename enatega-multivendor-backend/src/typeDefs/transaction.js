const { gql } = require('graphql-tag');

module.exports = gql`
  type Transaction {
    _id: ID!
    transactionId: String
    order: Order
    rider: Rider
    store: Restaurant
    user: User
    userType: String
    type: String
    amount: Float
    amountTransferred: Float
    status: String
    description: String
    paymentMethod: String
    paymentReference: String
    createdAt: DateTime
    updatedAt: DateTime
  }

  type TransactionsPaginated {
    transactions: [Transaction]
    totalCount: Int
    page: Int
    totalPages: Int
  }

  extend type Query {
    transactions(
      page: Int
      limit: Int
      userType: String
    ): TransactionsPaginated
    
    transaction(id: String!): Transaction
    
    # Rider transactions
    riderTransactions(
      riderId: String
      page: Int
      limit: Int
    ): TransactionsPaginated
    
    # Store transactions
    storeTransactions(
      storeId: String!
      page: Int
      limit: Int
    ): TransactionsPaginated
  }
`;
