const { gql } = require('graphql-tag');

module.exports = gql`
  type Location {
    type: String
    coordinates: [Float]
  }

  type Address {
    _id: ID
    id: ID
    label: String
    deliveryAddress: String
    details: String
    location: Location
    selected: Boolean
  }

  type User {
    _id: ID!
    unique_id: String
    name: String
    email: String
    phone: String
    userType: String
    isActive: Boolean
    isOrderNotification: Boolean
    isOfferNotification: Boolean
    emailIsVerified: Boolean
    phoneIsVerified: Boolean
    addresses: [Address]
    notificationToken: String
    favourite: [Restaurant]
    image: String
    firstName: String
    lastName: String
    phoneNumber: String
    restaurants: [Restaurant]
    permissions: [String]
    createdAt: DateTime
    updatedAt: DateTime
  }

  type AuthPayload {
    userId: ID
    token: String
    tokenExpiration: Int
    name: String
    email: String
    phone: String
    isNewUser: Boolean
    isActive: Boolean
    userType: String
  }

  type OtpResponse {
    result: Boolean
    message: String
  }

  input AddressInput {
    _id: ID
    label: String
    deliveryAddress: String!
    details: String
    longitude: Float
    latitude: Float
  }

  input UserInput {
    name: String
    email: String
    phone: String
    password: String
    userType: String
    isActive: Boolean
    image: String
    firstName: String
    lastName: String
    phoneNumber: String
    permissions: [String]
  }

  input VendorInput {
    _id: ID
    email: String
    password: String
    name: String
    image: String
    firstName: String
    lastName: String
    phoneNumber: String
  }

  extend type Query {
    # User queries
    profile: User
    users(search: String): [User]
    getUser(id: String!): User
    getUserByPhone(phone: String!): User
    
    # Vendor queries
    vendors: [User]
    getVendor(id: String!): User
    
    # Staff queries
    staffs(restaurantId: String): [User]
    
    # Favorites
    userFavourite(latitude: Float, longitude: Float): [Restaurant]
    
    # Dashboard
    getDashboardUsers(
      starting_date: String
      ending_date: String
    ): DashboardUsers
    
    getDashboardUsersByYear(
      year: Int
    ): DashboardUsersByYear
  }

  extend type Mutation {
    # Authentication
    login(
      email: String
      password: String
      type: String!
      appleId: String
      name: String
      notificationToken: String
    ): AuthPayload
    
    ownerLogin(
      email: String!
      password: String!
    ): AuthPayload
    
    createUser(
      phone: String
      email: String
      password: String
      name: String
      notificationToken: String
      appleId: String
    ): AuthPayload
    
    # OTP
    sendOtpToEmail(email: String!): OtpResponse
    sendOtpToPhoneNumber(phone: String!): OtpResponse
    verifyEmail(email: String!, otp: String!): AuthPayload
    verifyPhone(phone: String!, otp: String!): AuthPayload
    
    # Password
    forgotPassword(email: String!): OtpResponse
    resetPassword(email: String!, password: String!, otp: String!): OtpResponse
    changePassword(oldPassword: String!, newPassword: String!): Boolean
    
    # Profile
    updateUser(updateUserInput: UserInput): User
    updateNotificationStatus(
      offerNotification: Boolean
      orderNotification: Boolean
    ): User
    deactivateUser: Boolean
    
    # Address
    createAddress(addressInput: AddressInput!): User
    editAddress(addressInput: AddressInput!): User
    deleteAddress(id: ID!): User
    selectAddress(id: ID!): User
    
    # Favorites
    addFavourite(id: String!): User
    
    # Notification tokens
    pushToken(token: String): User
    saveNotificationTokenWeb(token: String): User
    
    # Vendor management
    createVendor(vendorInput: VendorInput): User
    editVendor(vendorInput: VendorInput): User
    deleteVendor(id: String!): Boolean
    
    # Staff management
    createStaff(staffInput: UserInput, restaurantId: String!): User
    editStaff(staffInput: UserInput): User
    deleteStaff(id: String!): Boolean
  }

  type DashboardUsers {
    usersCount: Int
    vendorsCount: Int
    restaurantsCount: Int
    ridersCount: Int
  }

  type DashboardUsersByYear {
    usersCount: Int
    vendorsCount: Int
    restaurantsCount: Int
    ridersCount: Int
    percentageChange: Float
  }
`;
