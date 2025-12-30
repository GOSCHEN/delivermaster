const { gql } = require('graphql-tag');

module.exports = gql`
  type TicketMessage {
    _id: ID
    message: String
    user: User
    isAdmin: Boolean
    createdAt: DateTime
  }

  type SupportTicket {
    _id: ID!
    title: String!
    description: String
    category: String
    status: String
    priority: String
    user: User
    order: Order
    otherDetails: String
    messages: [TicketMessage]
    assignedTo: User
    createdAt: DateTime
    updatedAt: DateTime
  }

  type SupportTicketsPaginated {
    tickets: [SupportTicket]
    totalCount: Int
    page: Int
    totalPages: Int
  }

  input SupportTicketInput {
    title: String!
    description: String
    category: String
    order: String
    otherDetails: String
  }

  input TicketMessageInput {
    message: String!
  }

  extend type Query {
    supportTickets(
      page: Int
      limit: Int
      status: String
    ): SupportTicketsPaginated
    
    supportTicket(id: String!): SupportTicket
    
    userSupportTickets: [SupportTicket]
  }

  extend type Mutation {
    createSupportTicket(ticketInput: SupportTicketInput!): SupportTicket
    updateSupportTicketStatus(id: String!, status: String!): SupportTicket
    assignSupportTicket(id: String!, assignedTo: String!): SupportTicket
    addTicketMessage(id: String!, messageInput: TicketMessageInput!): SupportTicket
    closeSupportTicket(id: String!): SupportTicket
  }
`;
