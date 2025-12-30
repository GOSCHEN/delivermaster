const { gql } = require('graphql-tag');

module.exports = gql`
  type OrderItem {
    _id: ID
    id: ID
    title: String
    food: ID
    description: String
    image: String
    quantity: Int
    variation: ItemVariation
    addons: [ItemAddon]
    specialInstructions: String
    isActive: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type ItemVariation {
    _id: ID
    id: ID
    title: String
    price: Float
    discounted: Float
  }

  type ItemAddon {
    _id: ID
    id: ID
    title: String
    description: String
    quantityMinimum: Int
    quantityMaximum: Int
    options: [ItemOption]
  }

  type ItemOption {
    _id: ID
    id: ID
    title: String
    description: String
    price: Float
  }

  type DeliveryAddress {
    _id: ID
    id: ID
    label: String
    deliveryAddress: String
    details: String
    location: Location
  }

  type Order {
    _id: ID!
    orderId: String
    restaurant: Restaurant
    user: User
    rider: Rider
    deliveryAddress: DeliveryAddress
    items: [OrderItem]
    paymentMethod: String
    paymentStatus: String
    paidAmount: Float
    orderAmount: Float
    deliveryCharges: Float
    tipping: Float
    taxationAmount: Float
    orderStatus: String
    status: String
    reason: String
    isActive: Boolean
    isPickedUp: Boolean
    isRinged: Boolean
    orderDate: DateTime
    expectedTime: DateTime
    preparationTime: String
    completionTime: DateTime
    instructions: String
    couponCode: String
    acceptedAt: DateTime
    assignedAt: DateTime
    pickedAt: DateTime
    deliveredAt: DateTime
    cancelledAt: DateTime
    review: Review
    createdAt: DateTime
    updatedAt: DateTime
  }

  type OrdersPaginated {
    orders: [Order]
    totalCount: Int
    page: Int
    totalPages: Int
  }

  input OrderInput {
    food: String!
    quantity: Int!
    variation: String!
    addons: [OrderAddonInput]
    specialInstructions: String
  }

  input OrderAddonInput {
    _id: String!
    options: [String]
  }

  extend type Query {
    # Order queries
    order(id: String!): Order
    orders: [Order]
    
    # User orders
    ordersByUser: [Order]
    
    # Restaurant orders
    restaurantOrders: [Order]
    ordersByRestaurant(
      restaurant: String!
      page: Int
      rows: Int
      search: String
    ): OrdersPaginated
    
    # Rider orders
    riderOrders: [Order]
    riderCompletedOrders: [Order]
    
    # Active orders
    getActiveOrders(restaurantId: String): [Order]
    
    # Paginated orders
    allOrdersPaginated(
      page: Int
      limit: Int
      search: String
      status: String
    ): OrdersPaginated
    
    allOrdersWithoutPagination(
      search: String
      status: String
    ): [Order]
    
    # Dashboard
    getDashboardOrdersByType(
      starting_date: String
      ending_date: String
      restaurant: String
    ): DashboardOrders
    
    getDashboardSalesByType(
      starting_date: String
      ending_date: String
      restaurant: String
    ): DashboardSales
    
    getDashboardRestaurantOrders(
      restaurant: String!
      starting_date: String
      ending_date: String
    ): DashboardRestaurantOrders
    
    # Vendor dashboard
    getVendorDashboardStatsCardDetails(
      restaurant: String!
      starting_date: String
      ending_date: String
    ): VendorDashboardStats
    
    getVendorLiveMonitor(
      restaurant: String!
    ): VendorLiveMonitor
    
    # Last order credentials (for demo)
    lastOrderCreds: LastOrderCreds
  }

  extend type Mutation {
    # Place order
    placeOrder(
      restaurant: String!
      orderInput: [OrderInput!]!
      paymentMethod: String!
      couponCode: String
      tipping: Float!
      taxationAmount: Float!
      address: AddressInput!
      orderDate: String!
      isPickedUp: Boolean!
      deliveryCharges: Float!
      instructions: String
    ): Order
    
    # Order status updates
    acceptOrder(_id: String!, time: String): Order
    cancelOrder(_id: String!, reason: String!): Order
    orderPickedUp(_id: String!): Order
    
    # Rider order updates
    updateOrderStatusRider(id: String!, status: String!): Order
    
    # Admin order updates
    updateStatus(id: String!, orderStatus: String!): Order
    assignRider(id: String!, riderId: String!): Order
    assignOrder(id: String!): Order
    
    # Abort order
    abortOrder(id: String!): Order
    
    # Mute ring
    muteRing(orderId: String): Boolean
    
    # Review
    reviewOrder(reviewInput: ReviewInput!): Order
    
    # Chat
    sendChatMessage(orderId: String!, messageInput: ChatMessageInput!): Order
  }

  extend type Subscription {
    # Order subscriptions
    subscriptionOrder(id: String!): Order
    subscriptionOrders(restaurant: String!): Order
    subscriptionPlaceOrder(restaurant: String!): Order
    subscriptionDispatchOrder: Order
    subscriptionNewOrder: Order
    orderStatusChanged(userId: String!): Order
  }

  input ReviewInput {
    order: String!
    rating: Int!
    description: String
    comments: String
  }

  input ChatMessageInput {
    message: String!
  }

  type DashboardOrders {
    totalOrders: Int
    totalPending: Int
    totalAccepted: Int
    totalDelivered: Int
    totalCancelled: Int
  }

  type DashboardSales {
    totalSales: Float
    totalCOD: Float
    totalCard: Float
  }

  type DashboardRestaurantOrders {
    totalOrders: Int
    totalSales: Float
    totalDelivered: Int
    totalCancelled: Int
  }

  type VendorDashboardStats {
    totalOrders: Int
    totalSales: Float
    totalDelivered: Int
    totalCancelled: Int
    averageOrderValue: Float
    totalEarnings: Float
  }

  type VendorLiveMonitor {
    pendingOrders: Int
    preparingOrders: Int
    deliveredToday: Int
    cancelledToday: Int
  }

  type LastOrderCreds {
    restaurantUsername: String
    restaurantPassword: String
    riderUsername: String
    riderPassword: String
  }
`;
