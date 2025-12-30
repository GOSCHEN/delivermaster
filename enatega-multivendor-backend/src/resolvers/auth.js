const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Restaurant, Rider, Configuration } = require('../models');
const { sendEmail, sendSMS, generateOTP } = require('../utils/helpers');
const config = require('../config');

// Store OTPs temporarily (in production, use Redis)
const otpStore = new Map();

const generateToken = (userId, userType = 'USER') => {
  return jwt.sign(
    { userId, userType },
    config.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = {
  Query: {
    profile: async (_, __, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return User.findById(userId).populate('favourite');
    },

    users: async (_, { search }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      const query = search
        ? { $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } }
          ]}
        : {};
      return User.find(query).sort({ createdAt: -1 });
    },

    getUser: async (_, { id }) => {
      return User.findById(id).populate('favourite');
    },

    getUserByPhone: async (_, { phone }) => {
      return User.findOne({ phone });
    },

    vendors: async (_, __, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      return User.find({ userType: 'VENDOR' }).populate('restaurants');
    },

    getVendor: async (_, { id }) => {
      return User.findById(id).populate('restaurants');
    },

    staffs: async (_, { restaurantId }, { isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      const query = restaurantId
        ? { userType: 'STAFF', restaurants: restaurantId }
        : { userType: 'STAFF' };
      return User.find(query);
    },

    getDashboardUsers: async (_, { starting_date, ending_date }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      
      const dateFilter = {};
      if (starting_date && ending_date) {
        dateFilter.createdAt = {
          $gte: new Date(starting_date),
          $lte: new Date(ending_date)
        };
      }

      const [usersCount, vendorsCount, restaurantsCount, ridersCount] = await Promise.all([
        User.countDocuments({ ...dateFilter, userType: 'USER' }),
        User.countDocuments({ ...dateFilter, userType: 'VENDOR' }),
        Restaurant.countDocuments(dateFilter),
        Rider.countDocuments(dateFilter)
      ]);

      return { usersCount, vendorsCount, restaurantsCount, ridersCount };
    },

    getDashboardUsersByYear: async (_, { year }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      
      const currentYear = year || new Date().getFullYear();
      const startDate = new Date(currentYear, 0, 1);
      const endDate = new Date(currentYear, 11, 31, 23, 59, 59);
      
      const prevStartDate = new Date(currentYear - 1, 0, 1);
      const prevEndDate = new Date(currentYear - 1, 11, 31, 23, 59, 59);

      const [current, previous] = await Promise.all([
        Promise.all([
          User.countDocuments({ createdAt: { $gte: startDate, $lte: endDate }, userType: 'USER' }),
          User.countDocuments({ createdAt: { $gte: startDate, $lte: endDate }, userType: 'VENDOR' }),
          Restaurant.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } }),
          Rider.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } })
        ]),
        Promise.all([
          User.countDocuments({ createdAt: { $gte: prevStartDate, $lte: prevEndDate }, userType: 'USER' }),
          User.countDocuments({ createdAt: { $gte: prevStartDate, $lte: prevEndDate }, userType: 'VENDOR' }),
          Restaurant.countDocuments({ createdAt: { $gte: prevStartDate, $lte: prevEndDate } }),
          Rider.countDocuments({ createdAt: { $gte: prevStartDate, $lte: prevEndDate } })
        ])
      ]);

      const totalCurrent = current.reduce((a, b) => a + b, 0);
      const totalPrevious = previous.reduce((a, b) => a + b, 0);
      const percentageChange = totalPrevious > 0 
        ? ((totalCurrent - totalPrevious) / totalPrevious) * 100 
        : 100;

      return {
        usersCount: current[0],
        vendorsCount: current[1],
        restaurantsCount: current[2],
        ridersCount: current[3],
        percentageChange: Math.round(percentageChange * 100) / 100
      };
    }
  },

  Mutation: {
    login: async (_, { email, password, type, appleId, name, notificationToken }) => {
      // Apple login
      if (type === 'apple' && appleId) {
        let user = await User.findOne({ appleId });
        if (!user) {
          user = new User({
            appleId,
            name: name || 'Apple User',
            email,
            userType: 'USER',
            notificationToken
          });
          await user.save();
          return {
            userId: user._id,
            token: generateToken(user._id),
            tokenExpiration: 30,
            name: user.name,
            email: user.email,
            isNewUser: true,
            isActive: user.isActive,
            userType: user.userType
          };
        }
        if (notificationToken) {
          user.notificationToken = notificationToken;
          await user.save();
        }
        return {
          userId: user._id,
          token: generateToken(user._id),
          tokenExpiration: 30,
          name: user.name,
          email: user.email,
          isNewUser: false,
          isActive: user.isActive,
          userType: user.userType
        };
      }

      // Email/password login
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) throw new Error('User not found');
      if (!user.isActive) throw new Error('Account is deactivated');

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) throw new Error('Invalid credentials');

      if (notificationToken) {
        user.notificationToken = notificationToken;
        await user.save();
      }

      return {
        userId: user._id,
        token: generateToken(user._id, user.userType),
        tokenExpiration: 30,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isNewUser: false,
        isActive: user.isActive,
        userType: user.userType
      };
    },

    ownerLogin: async (_, { email, password }) => {
      const user = await User.findOne({ 
        email: email.toLowerCase(),
        userType: { $in: ['ADMIN', 'VENDOR'] }
      });
      
      if (!user) throw new Error('User not found');
      if (!user.isActive) throw new Error('Account is deactivated');

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) throw new Error('Invalid credentials');

      return {
        userId: user._id,
        token: generateToken(user._id, user.userType),
        tokenExpiration: 30,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
        userType: user.userType
      };
    },

    createUser: async (_, { phone, email, password, name, notificationToken, appleId }) => {
      // Check for existing user
      if (email) {
        const existingEmail = await User.findOne({ email: email.toLowerCase() });
        if (existingEmail) throw new Error('Email already registered');
      }
      if (phone) {
        const existingPhone = await User.findOne({ phone });
        if (existingPhone) throw new Error('Phone number already registered');
      }

      const hashedPassword = password ? await bcrypt.hash(password, 12) : null;

      const user = new User({
        name,
        email: email?.toLowerCase(),
        phone,
        password: hashedPassword,
        appleId,
        notificationToken,
        userType: 'USER'
      });

      await user.save();

      return {
        userId: user._id,
        token: generateToken(user._id),
        tokenExpiration: 30,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isNewUser: true,
        isActive: user.isActive,
        userType: user.userType
      };
    },

    sendOtpToEmail: async (_, { email }) => {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) throw new Error('User not found');

      const otp = generateOTP();
      otpStore.set(`email:${email.toLowerCase()}`, {
        otp,
        expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
      });

      // Check for test OTP in configuration
      const configuration = await Configuration.findOne();
      if (configuration?.testOtp) {
        otpStore.set(`email:${email.toLowerCase()}`, {
          otp: configuration.testOtp,
          expiresAt: Date.now() + 10 * 60 * 1000
        });
      } else {
        await sendEmail(email, 'Your OTP Code', `Your OTP is: ${otp}`);
      }

      return { result: true, message: 'OTP sent successfully' };
    },

    sendOtpToPhoneNumber: async (_, { phone }) => {
      const otp = generateOTP();
      otpStore.set(`phone:${phone}`, {
        otp,
        expiresAt: Date.now() + 10 * 60 * 1000
      });

      const configuration = await Configuration.findOne();
      if (configuration?.testOtp) {
        otpStore.set(`phone:${phone}`, {
          otp: configuration.testOtp,
          expiresAt: Date.now() + 10 * 60 * 1000
        });
      } else {
        await sendSMS(phone, `Your OTP is: ${otp}`);
      }

      return { result: true, message: 'OTP sent successfully' };
    },

    verifyEmail: async (_, { email, otp }) => {
      const stored = otpStore.get(`email:${email.toLowerCase()}`);
      if (!stored) throw new Error('OTP expired or not found');
      if (Date.now() > stored.expiresAt) {
        otpStore.delete(`email:${email.toLowerCase()}`);
        throw new Error('OTP expired');
      }
      if (stored.otp !== otp) throw new Error('Invalid OTP');

      otpStore.delete(`email:${email.toLowerCase()}`);

      let user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        user = new User({
          email: email.toLowerCase(),
          emailIsVerified: true,
          userType: 'USER'
        });
        await user.save();
      } else {
        user.emailIsVerified = true;
        await user.save();
      }

      return {
        userId: user._id,
        token: generateToken(user._id),
        tokenExpiration: 30,
        email: user.email,
        isNewUser: !user.name,
        isActive: user.isActive,
        userType: user.userType
      };
    },

    verifyPhone: async (_, { phone, otp }) => {
      const stored = otpStore.get(`phone:${phone}`);
      if (!stored) throw new Error('OTP expired or not found');
      if (Date.now() > stored.expiresAt) {
        otpStore.delete(`phone:${phone}`);
        throw new Error('OTP expired');
      }
      if (stored.otp !== otp) throw new Error('Invalid OTP');

      otpStore.delete(`phone:${phone}`);

      let user = await User.findOne({ phone });
      if (!user) {
        user = new User({
          phone,
          phoneIsVerified: true,
          userType: 'USER'
        });
        await user.save();
      } else {
        user.phoneIsVerified = true;
        await user.save();
      }

      return {
        userId: user._id,
        token: generateToken(user._id),
        tokenExpiration: 30,
        phone: user.phone,
        isNewUser: !user.name,
        isActive: user.isActive,
        userType: user.userType
      };
    },

    forgotPassword: async (_, { email }) => {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) throw new Error('User not found');

      const otp = generateOTP();
      otpStore.set(`reset:${email.toLowerCase()}`, {
        otp,
        expiresAt: Date.now() + 10 * 60 * 1000
      });

      const configuration = await Configuration.findOne();
      if (!configuration?.testOtp) {
        await sendEmail(email, 'Password Reset OTP', `Your password reset OTP is: ${otp}`);
      }

      return { result: true, message: 'Password reset OTP sent' };
    },

    resetPassword: async (_, { email, password, otp }) => {
      const stored = otpStore.get(`reset:${email.toLowerCase()}`);
      if (!stored) throw new Error('OTP expired or not found');
      if (Date.now() > stored.expiresAt) {
        otpStore.delete(`reset:${email.toLowerCase()}`);
        throw new Error('OTP expired');
      }
      
      const configuration = await Configuration.findOne();
      if (stored.otp !== otp && otp !== configuration?.testOtp) {
        throw new Error('Invalid OTP');
      }

      otpStore.delete(`reset:${email.toLowerCase()}`);

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) throw new Error('User not found');

      user.password = await bcrypt.hash(password, 12);
      await user.save();

      return { result: true, message: 'Password reset successfully' };
    },

    changePassword: async (_, { oldPassword, newPassword }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const user = await User.findById(userId);
      if (!user) throw new Error('User not found');

      const isValid = await bcrypt.compare(oldPassword, user.password);
      if (!isValid) throw new Error('Current password is incorrect');

      user.password = await bcrypt.hash(newPassword, 12);
      await user.save();

      return true;
    },

    // Vendor management
    createVendor: async (_, { vendorInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const existingEmail = await User.findOne({ email: vendorInput.email?.toLowerCase() });
      if (existingEmail) throw new Error('Email already registered');

      const hashedPassword = await bcrypt.hash(vendorInput.password, 12);

      const vendor = new User({
        ...vendorInput,
        email: vendorInput.email?.toLowerCase(),
        password: hashedPassword,
        userType: 'VENDOR'
      });

      await vendor.save();
      return vendor;
    },

    editVendor: async (_, { vendorInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = { ...vendorInput };
      if (vendorInput.password) {
        updateData.password = await bcrypt.hash(vendorInput.password, 12);
      }
      if (vendorInput.email) {
        updateData.email = vendorInput.email.toLowerCase();
      }

      return User.findByIdAndUpdate(vendorInput._id, updateData, { new: true });
    },

    deleteVendor: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      await User.findByIdAndUpdate(id, { isActive: false });
      return true;
    },

    // Staff management
    createStaff: async (_, { staffInput, restaurantId }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'VENDOR'].includes(userType)) throw new Error('Unauthorized');

      const hashedPassword = staffInput.password 
        ? await bcrypt.hash(staffInput.password, 12) 
        : null;

      const staff = new User({
        ...staffInput,
        email: staffInput.email?.toLowerCase(),
        password: hashedPassword,
        userType: 'STAFF',
        restaurants: [restaurantId]
      });

      await staff.save();
      return staff;
    },

    editStaff: async (_, { staffInput }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'VENDOR'].includes(userType)) throw new Error('Unauthorized');

      const updateData = { ...staffInput };
      if (staffInput.password) {
        updateData.password = await bcrypt.hash(staffInput.password, 12);
      }

      return User.findByIdAndUpdate(staffInput._id, updateData, { new: true });
    },

    deleteStaff: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || !['ADMIN', 'VENDOR'].includes(userType)) throw new Error('Unauthorized');
      await User.findByIdAndDelete(id);
      return true;
    }
  }
};
