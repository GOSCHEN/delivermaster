const { Coupon } = require('../models');

module.exports = {
  Query: {
    coupons: async (_, __, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      return Coupon.find({ isActive: true }).populate('restaurants');
    },

    coupon: async (_, { id }) => {
      return Coupon.findById(id).populate('restaurants');
    },

    couponByCode: async (_, { code }) => {
      const coupon = await Coupon.findOne({ 
        code: code.toUpperCase(),
        isActive: true
      }).populate('restaurants');

      if (!coupon) throw new Error('Coupon not found');

      // Check if coupon is valid
      const now = new Date();
      if (coupon.startDate && now < coupon.startDate) {
        throw new Error('Coupon is not yet active');
      }
      if (coupon.endDate && now > coupon.endDate) {
        throw new Error('Coupon has expired');
      }
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        throw new Error('Coupon usage limit reached');
      }

      return coupon;
    }
  },

  Mutation: {
    createCoupon: async (_, { couponInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const existingCode = await Coupon.findOne({ code: couponInput.code.toUpperCase() });
      if (existingCode) throw new Error('Coupon code already exists');

      const coupon = new Coupon({
        ...couponInput,
        code: couponInput.code.toUpperCase()
      });

      await coupon.save();
      return coupon.populate('restaurants');
    },

    editCoupon: async (_, { couponInput }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const updateData = { ...couponInput };
      if (couponInput.code) {
        updateData.code = couponInput.code.toUpperCase();
      }

      return Coupon.findByIdAndUpdate(couponInput._id, updateData, { new: true })
        .populate('restaurants');
    },

    deleteCoupon: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');
      await Coupon.findByIdAndUpdate(id, { isActive: false });
      return true;
    }
  }
};
