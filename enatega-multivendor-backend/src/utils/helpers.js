const nodemailer = require('nodemailer');
const config = require('../config');

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate unique ID
const generateUniqueId = (prefix = '') => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}${timestamp}${random}`.toUpperCase();
};

// Send email
const sendEmail = async (to, subject, text, html = null) => {
  try {
    const transporter = nodemailer.createTransport({
      host: config.EMAIL_HOST || 'smtp.gmail.com',
      port: config.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: config.EMAIL_USER,
        pass: config.EMAIL_PASSWORD
      }
    });

    const mailOptions = {
      from: `"${config.EMAIL_NAME || 'Enatega'}" <${config.EMAIL_USER}>`,
      to,
      subject,
      text,
      html: html || text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
};

// Send SMS via Twilio
const sendSMS = async (to, message) => {
  try {
    if (!config.TWILIO_ACCOUNT_SID || !config.TWILIO_AUTH_TOKEN) {
      console.log('Twilio not configured, SMS not sent');
      return false;
    }

    const twilio = require('twilio')(
      config.TWILIO_ACCOUNT_SID,
      config.TWILIO_AUTH_TOKEN
    );

    await twilio.messages.create({
      body: message,
      from: config.TWILIO_PHONE_NUMBER,
      to
    });

    console.log('SMS sent to:', to);
    return true;
  } catch (error) {
    console.error('SMS error:', error);
    return false;
  }
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (value) => {
  return (value * Math.PI) / 180;
};

// Calculate delivery charges based on distance
const calculateDeliveryCharges = (distance, baseRate = 2, perKmRate = 0.5) => {
  return baseRate + (distance * perKmRate);
};

// Format currency
const formatCurrency = (amount, currency = 'USD', symbol = '$') => {
  return `${symbol}${amount.toFixed(2)}`;
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone format
const isValidPhone = (phone) => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone);
};

// Sanitize input
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/<[^>]*>/g, '');
};

// Check if point is inside polygon
const isPointInPolygon = (point, polygon) => {
  const [x, y] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }

  return inside;
};

// Generate slug from string
const generateSlug = (str) => {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

// Parse time string to minutes
const parseTimeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// Check if restaurant is open
const isRestaurantOpen = (openingTimes) => {
  if (!openingTimes || openingTimes.length === 0) return true;

  const now = new Date();
  const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const todaySchedule = openingTimes.find(t => t.day === dayOfWeek);
  if (!todaySchedule) return false;

  for (const time of todaySchedule.times) {
    const startMinutes = parseTimeToMinutes(time.startTime);
    const endMinutes = parseTimeToMinutes(time.endTime);

    if (currentMinutes >= startMinutes && currentMinutes <= endMinutes) {
      return true;
    }
  }

  return false;
};

module.exports = {
  generateOTP,
  generateUniqueId,
  sendEmail,
  sendSMS,
  calculateDistance,
  calculateDeliveryCharges,
  formatCurrency,
  isValidEmail,
  isValidPhone,
  sanitizeInput,
  isPointInPolygon,
  generateSlug,
  parseTimeToMinutes,
  isRestaurantOpen
};
