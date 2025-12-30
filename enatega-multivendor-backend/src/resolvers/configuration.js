const { Configuration } = require('../models');

// Helper to get or create configuration
const getConfiguration = async () => {
  let config = await Configuration.findOne();
  if (!config) {
    config = new Configuration({
      currency: 'USD',
      currencySymbol: '$'
    });
    await config.save();
  }
  return config;
};

module.exports = {
  Query: {
    configuration: async () => {
      return getConfiguration();
    }
  },

  Mutation: {
    saveConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, configurationInput, { new: true });
      }

      config = new Configuration(configurationInput);
      await config.save();
      return config;
    },

    saveEmailConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        email: configurationInput.email,
        emailName: configurationInput.emailName,
        password: configurationInput.password,
        enableEmail: configurationInput.enableEmail
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveFirebaseConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        firebaseKey: configurationInput.firebaseKey,
        authDomain: configurationInput.authDomain,
        projectId: configurationInput.projectId,
        storageBucket: configurationInput.storageBucket,
        msgSenderId: configurationInput.msgSenderId,
        appId: configurationInput.appId,
        measurementId: configurationInput.measurementId,
        vapidKey: configurationInput.vapidKey
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveCloudinaryConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        cloudinaryUploadUrl: configurationInput.cloudinaryUploadUrl,
        cloudinaryApiKey: configurationInput.cloudinaryApiKey
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveGoogleConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        webClientID: configurationInput.webClientID,
        androidClientID: configurationInput.androidClientID,
        iOSClientID: configurationInput.iOSClientID,
        expoClientID: configurationInput.expoClientID,
        googleApiKey: configurationInput.googleApiKey,
        googleMapLibraries: configurationInput.googleMapLibraries,
        googleColor: configurationInput.googleColor
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveSentryConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        dashboardSentryUrl: configurationInput.dashboardSentryUrl,
        webSentryUrl: configurationInput.webSentryUrl,
        apiSentryUrl: configurationInput.apiSentryUrl,
        customerAppSentryUrl: configurationInput.customerAppSentryUrl,
        restaurantAppSentryUrl: configurationInput.restaurantAppSentryUrl,
        riderAppSentryUrl: configurationInput.riderAppSentryUrl
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveAmplitudeConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        webAmplitudeApiKey: configurationInput.webAmplitudeApiKey,
        appAmplitudeApiKey: configurationInput.appAmplitudeApiKey
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveStripeConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        publishableKey: configurationInput.publishableKey,
        secretKey: configurationInput.secretKey
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    savePaypalConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        clientId: configurationInput.clientId,
        clientSecret: configurationInput.clientSecret,
        sandbox: configurationInput.sandbox
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveTwilioConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        twilioAccountSid: configurationInput.twilioAccountSid,
        twilioAuthToken: configurationInput.twilioAuthToken,
        twilioPhoneNumber: configurationInput.twilioPhoneNumber,
        twilioEnabled: configurationInput.twilioEnabled
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveCurrencyConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        currency: configurationInput.currency,
        currencySymbol: configurationInput.currencySymbol
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveDeliveryConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        deliveryRate: configurationInput.deliveryRate,
        costType: configurationInput.costType
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    },

    saveVerificationConfiguration: async (_, { configurationInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = {
        skipEmailVerification: configurationInput.skipEmailVerification,
        skipMobileVerification: configurationInput.skipMobileVerification
      };

      let config = await Configuration.findOne();
      if (config) {
        return Configuration.findByIdAndUpdate(config._id, updateData, { new: true });
      }

      config = new Configuration(updateData);
      await config.save();
      return config;
    }
  }
};
