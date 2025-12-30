const mongoose = require('mongoose');

const configurationSchema = new mongoose.Schema({
  // Email Configuration
  email: { type: String },
  emailName: { type: String },
  password: { type: String },
  enableEmail: { type: Boolean, default: false },
  
  // Firebase Configuration
  firebaseKey: { type: String },
  authDomain: { type: String },
  projectId: { type: String },
  storageBucket: { type: String },
  msgSenderId: { type: String },
  appId: { type: String },
  measurementId: { type: String },
  vapidKey: { type: String },
  
  // Cloudinary Configuration
  cloudinaryUploadUrl: { type: String },
  cloudinaryApiKey: { type: String },
  
  // Google Configuration
  webClientID: { type: String },
  androidClientID: { type: String },
  iOSClientID: { type: String },
  expoClientID: { type: String },
  googleApiKey: { type: String },
  googleMapLibraries: { type: String },
  googleColor: { type: String },
  
  // Sentry Configuration
  dashboardSentryUrl: { type: String },
  webSentryUrl: { type: String },
  apiSentryUrl: { type: String },
  customerAppSentryUrl: { type: String },
  restaurantAppSentryUrl: { type: String },
  riderAppSentryUrl: { type: String },
  
  // Amplitude Configuration
  webAmplitudeApiKey: { type: String },
  appAmplitudeApiKey: { type: String },
  
  // Stripe Configuration
  publishableKey: { type: String },
  secretKey: { type: String },
  
  // PayPal Configuration
  clientId: { type: String },
  clientSecret: { type: String },
  sandbox: { type: Boolean, default: true },
  
  // Twilio Configuration
  twilioAccountSid: { type: String },
  twilioAuthToken: { type: String },
  twilioPhoneNumber: { type: String },
  twilioEnabled: { type: Boolean, default: false },
  
  // Currency Configuration
  currency: { type: String, default: 'USD' },
  currencySymbol: { type: String, default: '$' },
  
  // Delivery Configuration
  deliveryRate: { type: Number, default: 0 },
  costType: { type: String, enum: ['FIXED', 'PERUNIT'], default: 'FIXED' },
  
  // Verification Settings
  skipEmailVerification: { type: Boolean, default: false },
  skipMobileVerification: { type: Boolean, default: false },
  
  // App Versions
  customerAppVersion: {
    android: { type: String },
    ios: { type: String }
  },
  riderAppVersion: {
    android: { type: String },
    ios: { type: String }
  },
  restaurantAppVersion: {
    android: { type: String },
    ios: { type: String }
  },
  
  // Terms and Privacy
  termsAndConditions: { type: String },
  privacyPolicy: { type: String },
  
  // Demo credentials
  testOtp: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Configuration', configurationSchema);
