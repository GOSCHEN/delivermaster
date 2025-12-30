const { gql } = require('graphql-tag');

module.exports = gql`
  type OpeningTime {
    day: String
    times: [TimeSlot]
  }

  type TimeSlot {
    startTime: [String]
    endTime: [String]
  }

  type BusinessDetails {
    bankName: String
    accountNumber: String
    accountName: String
    accountCode: String
  }

  type ReviewData {
    total: Int
    ratings: Float
    reviews: [Review]
  }

  type DeliveryInfo {
    deliveryEnabled: Boolean
    selfDelivery: Boolean
    deliveryFee: Float
    minDeliveryFee: Float
    deliveryRadius: Float
  }

  type Restaurant {
    _id: ID!
    unique_restaurant_id: String
    orderId: Int
    orderPrefix: String
    name: String!
    slug: String
    image: String
    logo: String
    address: String
    location: Location
    deliveryBounds: JSON
    username: String
    password: String
    deliveryTime: Int
    minimumOrder: Float
    tax: Float
    salesTax: Float
    reviewData: ReviewData
    categories: [Category]
    options: [Option]
    addons: [Addon]
    zone: Zone
    owner: User
    isActive: Boolean
    isAvailable: Boolean
    openingTimes: [OpeningTime]
    shopType: ShopType
    cuisines: [Cuisine]
    phone: String
    notificationToken: String
    enableNotification: Boolean
    commissionRate: Float
    totalWalletAmount: Float
    withdrawnWalletAmount: Float
    currentWalletAmount: Float
    bussinessDetails: BusinessDetails
    stripeDetailsSubmitted: Boolean
    deliveryInfo: DeliveryInfo
    createdAt: DateTime
    updatedAt: DateTime
  }

  type RestaurantPreview {
    _id: ID!
    name: String
    slug: String
    image: String
    address: String
    location: Location
    deliveryTime: Int
    minimumOrder: Float
    reviewData: ReviewData
    shopType: ShopType
    isActive: Boolean
    isAvailable: Boolean
    openingTimes: [OpeningTime]
  }

  type RestaurantsPaginated {
    restaurants: [Restaurant]
    totalCount: Int
    page: Int
    totalPages: Int
  }

  input RestaurantInput {
    _id: ID
    name: String!
    address: String!
    image: String
    logo: String
    username: String
    password: String
    deliveryTime: Int
    minimumOrder: Float
    tax: Float
    salesTax: Float
    shopType: String
    cuisines: [String]
    phone: String
    owner: String
    zone: String
    commissionRate: Float
    orderPrefix: String
  }

  input OpeningTimeInput {
    day: String!
    times: [TimeSlotInput]
  }

  input TimeSlotInput {
    startTime: [String]
    endTime: [String]
  }

  input DeliveryBoundsInput {
    coordinates: [[[Float]]]
  }

  input LocationInput {
    longitude: Float!
    latitude: Float!
  }

  input BusinessDetailsInput {
    bankName: String
    accountNumber: String
    accountName: String
    accountCode: String
  }

  extend type Query {
    # Restaurant queries
    restaurant(id: String, slug: String): Restaurant
    restaurants: [Restaurant]
    restaurantList: [RestaurantPreview]
    
    # Paginated
    restaurantsPaginated(
      page: Int
      limit: Int
      search: String
    ): RestaurantsPaginated
    
    # By owner
    restaurantByOwner(id: String): Restaurant
    restaurantsByOwner(id: String): [Restaurant]
    
    # Nearby restaurants
    nearByRestaurants(
      latitude: Float!
      longitude: Float!
      shopType: String
    ): [RestaurantPreview]
    
    nearByRestaurantsPreview(
      latitude: Float!
      longitude: Float!
      shopType: String
    ): [RestaurantPreview]
    
    # Popular restaurants
    mostOrderedRestaurants(
      latitude: Float
      longitude: Float
    ): [RestaurantPreview]
    
    recentOrderRestaurants(
      latitude: Float
      longitude: Float
    ): [RestaurantPreview]
    
    topRatedRestaurants(
      latitude: Float
      longitude: Float
    ): [RestaurantPreview]
    
    # Restaurant profile
    getRestaurantProfile(id: String!): Restaurant
    getRestaurantDeliveryZoneInfo(id: String!): Restaurant
    
    # Commission rates
    getCommissionRatesPaginated(
      page: Int
      limit: Int
      search: String
    ): RestaurantsPaginated
  }

  extend type Mutation {
    # Restaurant CRUD
    createRestaurant(restaurant: RestaurantInput!, owner: String!): Restaurant
    editRestaurant(restaurant: RestaurantInput!): Restaurant
    deleteRestaurant(id: String!): Restaurant
    hardDeleteRestaurant(id: String!): Boolean
    duplicateRestaurant(id: String!): Restaurant
    
    # Restaurant settings
    updateDeliveryBoundsAndLocation(
      id: String!
      location: LocationInput
      deliveryBounds: DeliveryBoundsInput
    ): Restaurant
    
    updateRestaurantDelivery(
      id: String!
      deliveryInfo: JSON
    ): Restaurant
    
    updateRestaurantBussinessDetails(
      id: String!
      bussinessDetails: BusinessDetailsInput
    ): Restaurant
    
    # Opening times
    updateTimings(
      id: String!
      openingTimes: [OpeningTimeInput]
    ): Restaurant
    
    # Toggle availability
    toggleAvailability(id: String!): Restaurant
    
    # Restaurant login
    restaurantLogin(
      username: String!
      password: String!
      notificationToken: String
    ): RestaurantAuthPayload
  }

  type RestaurantAuthPayload {
    token: String
    restaurantId: ID
  }
`;
