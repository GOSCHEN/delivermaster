const jwt = require('jsonwebtoken');
const config = require('../config');

const authenticate = (req) => {
  const authHeader = req.headers.authorization || '';
  
  if (!authHeader) {
    return { isAuth: false };
  }

  const token = authHeader.replace('Bearer ', '');
  
  if (!token) {
    return { isAuth: false };
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    return {
      isAuth: true,
      userId: decoded.userId,
      riderId: decoded.riderId,
      restaurantId: decoded.restaurantId,
      userType: decoded.userType || 'USER'
    };
  } catch (error) {
    console.error('Auth error:', error.message);
    return { isAuth: false };
  }
};

// WebSocket authentication for subscriptions
const authenticateWs = (connectionParams) => {
  const token = connectionParams?.Authorization?.replace('Bearer ', '') || 
                connectionParams?.authToken;
  
  if (!token) {
    return { isAuth: false };
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    return {
      isAuth: true,
      userId: decoded.userId,
      riderId: decoded.riderId,
      restaurantId: decoded.restaurantId,
      userType: decoded.userType || 'USER'
    };
  } catch (error) {
    console.error('WS Auth error:', error.message);
    return { isAuth: false };
  }
};

module.exports = { authenticate, authenticateWs };
