const { gql } = require('graphql-tag');

module.exports = gql`
  type Configuration {
    _id: ID!
    # Email
    email: String
    emailName: String
    password: String
    enableEmail: Boolean
    
    # Firebase
    firebaseKey: String
    authDomain: String
    projectId: String
    storageBucket: String
    msgSenderId: String
    appId: String
    measurementId: String
    vapidKey: String
    
    # Cloudinary
    cloudinaryUploadUrl: String
    cloudinaryApiKey: String
    
    # Google
    webClientID: String
    androidClientID: String
    iOSClientID: String
    expoClientID: String
    googleApiKey: String
    googleMapLibraries: String
    googleColor: String
    
    # Sentry
    dashboardSentryUrl: String
    webSentryUrl: String
    apiSentryUrl: String
    customerAppSentryUrl: String
    restaurantAppSentryUrl: String
    riderAppSentryUrl: String
    
    # Amplitude
    webAmplitudeApiKey: String
    appAmplitudeApiKey: String
    
    # Stripe
    publishableKey: String
    secretKey: String
    
    # PayPal
    clientId: String
    clientSecret: String
    sandbox: Boolean
    
    # Twilio
    twilioAccountSid: String
    twilioAuthToken: String
    twilioPhoneNumber: String
    twilioEnabled: Boolean
    
    # Currency
    currency: String
    currencySymbol: String
    
    # Delivery
    deliveryRate: Float
    costType: String
    
    # Verification
    skipEmailVerification: Boolean
    skipMobileVerification: Boolean
    
    # Terms
    termsAndConditions: String
    privacyPolicy: String
    
    # Demo
    testOtp: String
    
    createdAt: DateTime
    updatedAt: DateTime
  }

  input ConfigurationInput {
    # Email
    email: String
    emailName: String
    password: String
    enableEmail: Boolean
    
    # Firebase
    firebaseKey: String
    authDomain: String
    projectId: String
    storageBucket: String
    msgSenderId: String
    appId: String
    measurementId: String
    vapidKey: String
    
    # Cloudinary
    cloudinaryUploadUrl: String
    cloudinaryApiKey: String
    
    # Google
    webClientID: String
    androidClientID: String
    iOSClientID: String
    expoClientID: String
    googleApiKey: String
    googleMapLibraries: String
    googleColor: String
    
    # Sentry
    dashboardSentryUrl: String
    webSentryUrl: String
    apiSentryUrl: String
    customerAppSentryUrl: String
    restaurantAppSentryUrl: String
    riderAppSentryUrl: String
    
    # Amplitude
    webAmplitudeApiKey: String
    appAmplitudeApiKey: String
    
    # Stripe
    publishableKey: String
    secretKey: String
    
    # PayPal
    clientId: String
    clientSecret: String
    sandbox: Boolean
    
    # Twilio
    twilioAccountSid: String
    twilioAuthToken: String
    twilioPhoneNumber: String
    twilioEnabled: Boolean
    
    # Currency
    currency: String
    currencySymbol: String
    
    # Delivery
    deliveryRate: Float
    costType: String
    
    # Verification
    skipEmailVerification: Boolean
    skipMobileVerification: Boolean
    
    # Terms
    termsAndConditions: String
    privacyPolicy: String
    
    # Demo
    testOtp: String
  }

  extend type Query {
    configuration: Configuration
  }

  extend type Mutation {
    saveConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveEmailConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveFirebaseConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveCloudinaryConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveGoogleConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveSentryConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveAmplitudeConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveStripeConfiguration(configurationInput: ConfigurationInput!): Configuration
    savePaypalConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveTwilioConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveCurrencyConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveDeliveryConfiguration(configurationInput: ConfigurationInput!): Configuration
    saveVerificationConfiguration(configurationInput: ConfigurationInput!): Configuration
  }
`;
