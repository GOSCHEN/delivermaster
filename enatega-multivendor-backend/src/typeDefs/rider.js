const { gql } = require('graphql-tag');

module.exports = gql`
  type LicenseDetails {
    number: String
    expiryDate: DateTime
    image: String
  }

  type VehicleDetails {
    number: String
    type: String
    image: String
  }

  type WorkScheduleSlot {
    startTime: String
    endTime: String
  }

  type DaySchedule {
    day: String
    enabled: Boolean
    slots: [WorkScheduleSlot]
  }

  type Rider {
    _id: ID!
    unique_id: String
    name: String
    username: String
    password: String
    phone: String
    email: String
    image: String
    available: Boolean
    isActive: Boolean
    vehicleType: String
    zone: Zone
    location: Location
    currentOrder: Order
    totalWalletAmount: Float
    withdrawnWalletAmount: Float
    currentWalletAmount: Float
    licenseDetails: LicenseDetails
    vehicleDetails: VehicleDetails
    bussinessDetails: BusinessDetails
    workSchedule: [DaySchedule]
    timeZone: String
    notificationToken: String
    totalOrders: Int
    completedOrders: Int
    cancelledOrders: Int
    rating: Float
    createdAt: DateTime
    updatedAt: DateTime
  }

  type RidersPaginated {
    riders: [Rider]
    totalCount: Int
    page: Int
    totalPages: Int
  }

  type RiderAuthPayload {
    userId: ID
    token: String
  }

  input RiderInput {
    _id: ID
    name: String
    username: String
    password: String
    phone: String
    email: String
    image: String
    vehicleType: String
    zone: String
  }

  input LicenseDetailsInput {
    number: String
    expiryDate: String
    image: String
  }

  input VehicleDetailsInput {
    number: String
    type: String
    image: String
  }

  input BussinessDetailsInput {
    bankName: String
    accountNumber: String
    accountName: String
    accountCode: String
  }

  input WorkScheduleSlotInput {
    startTime: String
    endTime: String
  }

  input DayScheduleInput {
    day: String!
    enabled: Boolean
    slots: [WorkScheduleSlotInput]
  }

  extend type Query {
    # Rider queries
    rider(id: String!): Rider
    riders: [Rider]
    ridersByZone(zone: String!): [Rider]
    
    # Paginated
    ridersPaginated(
      page: Int
      limit: Int
      search: String
    ): RidersPaginated
    
    # Available riders
    availableRiders: [Rider]
    getAvailableRiders(latOrigin: Float!, lonOrigin: Float!): [Rider]
    
    # Rider profile
    riderProfile: Rider
    
    # Rider earnings
    riderEarnings(riderId: String): RiderEarnings
    
    # Rider orders
    riderOrdersHistory(
      riderId: String
      page: Int
      limit: Int
    ): OrdersPaginated
  }

  extend type Mutation {
    # Rider authentication
    riderLogin(
      username: String
      password: String
      notificationToken: String
      timeZone: String!
    ): RiderAuthPayload
    
    # Rider CRUD
    createRider(riderInput: RiderInput!): Rider
    editRider(riderInput: RiderInput!): Rider
    deleteRider(id: String!): Boolean
    
    # Rider status
    toggleAvailablity(id: String!): Rider
    
    # Location update
    updateRiderLocation(latitude: String!, longitude: String!): Rider
    
    # Details update
    updateRiderLicenseDetails(
      id: String!
      licenseDetails: LicenseDetailsInput
    ): Rider
    
    updateRiderVehicleDetails(
      id: String!
      vehicleDetails: VehicleDetailsInput
    ): Rider
    
    updateRiderBussinessDetails(
      id: String!
      bussinessDetails: BussinessDetailsInput
    ): Rider
    
    # Work schedule
    updateWorkSchedule(
      riderId: String!
      workSchedule: [DayScheduleInput!]!
      timeZone: String!
    ): Rider
  }

  extend type Subscription {
    subscriptionRiderLocation(oderId: String!): Rider
    subscriptionZoneOrders(oderId: String!): Order
  }

  type RiderEarnings {
    totalEarnings: Float
    currentBalance: Float
    withdrawnAmount: Float
    pendingWithdrawal: Float
    completedOrders: Int
    averagePerOrder: Float
  }
`;
