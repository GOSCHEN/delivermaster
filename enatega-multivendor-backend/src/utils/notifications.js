const admin = require('firebase-admin');
const config = require('../config');

// Initialize Firebase Admin (if credentials are provided)
let firebaseInitialized = false;

const initializeFirebase = () => {
  if (firebaseInitialized) return true;
  
  try {
    if (config.FIREBASE_SERVICE_ACCOUNT) {
      admin.initializeApp({
        credential: admin.credential.cert(
          typeof config.FIREBASE_SERVICE_ACCOUNT === 'string'
            ? JSON.parse(config.FIREBASE_SERVICE_ACCOUNT)
            : config.FIREBASE_SERVICE_ACCOUNT
        )
      });
      firebaseInitialized = true;
      console.log('Firebase Admin initialized');
      return true;
    }
    console.log('Firebase credentials not configured');
    return false;
  } catch (error) {
    console.error('Firebase initialization error:', error.message);
    return false;
  }
};

// Send push notification via Firebase
const sendPushNotification = async (token, title, body, data = {}) => {
  if (!initializeFirebase()) {
    console.log('Push notification skipped - Firebase not configured');
    return false;
  }

  try {
    const message = {
      notification: {
        title,
        body
      },
      data: {
        ...data,
        click_action: 'FLUTTER_NOTIFICATION_CLICK'
      },
      token
    };

    const response = await admin.messaging().send(message);
    console.log('Push notification sent:', response);
    return true;
  } catch (error) {
    console.error('Push notification error:', error.message);
    return false;
  }
};

// Send push notification to multiple tokens
const sendMultiplePushNotifications = async (tokens, title, body, data = {}) => {
  if (!initializeFirebase()) {
    console.log('Push notifications skipped - Firebase not configured');
    return false;
  }

  if (!tokens || tokens.length === 0) return false;

  try {
    const message = {
      notification: {
        title,
        body
      },
      data: {
        ...data,
        click_action: 'FLUTTER_NOTIFICATION_CLICK'
      },
      tokens
    };

    const response = await admin.messaging().sendMulticast(message);
    console.log(`Push notifications sent: ${response.successCount}/${tokens.length}`);
    return true;
  } catch (error) {
    console.error('Push notifications error:', error.message);
    return false;
  }
};

// Send topic notification
const sendTopicNotification = async (topic, title, body, data = {}) => {
  if (!initializeFirebase()) {
    console.log('Topic notification skipped - Firebase not configured');
    return false;
  }

  try {
    const message = {
      notification: {
        title,
        body
      },
      data: {
        ...data,
        click_action: 'FLUTTER_NOTIFICATION_CLICK'
      },
      topic
    };

    const response = await admin.messaging().send(message);
    console.log('Topic notification sent:', response);
    return true;
  } catch (error) {
    console.error('Topic notification error:', error.message);
    return false;
  }
};

// Notification templates
const notificationTemplates = {
  orderPlaced: (orderId) => ({
    title: 'New Order Received',
    body: `Order #${orderId} has been placed`
  }),
  orderAccepted: (orderId) => ({
    title: 'Order Accepted',
    body: `Your order #${orderId} has been accepted and is being prepared`
  }),
  orderAssigned: (orderId) => ({
    title: 'Rider Assigned',
    body: `A rider has been assigned to your order #${orderId}`
  }),
  orderPicked: (orderId) => ({
    title: 'Order Picked Up',
    body: `Your order #${orderId} has been picked up and is on the way`
  }),
  orderDelivered: (orderId) => ({
    title: 'Order Delivered',
    body: `Your order #${orderId} has been delivered. Enjoy!`
  }),
  orderCancelled: (orderId, reason) => ({
    title: 'Order Cancelled',
    body: `Your order #${orderId} has been cancelled${reason ? `: ${reason}` : ''}`
  }),
  newOrderForRider: (orderId, restaurantName) => ({
    title: 'New Order Available',
    body: `New order #${orderId} from ${restaurantName} is available for pickup`
  }),
  withdrawApproved: (amount) => ({
    title: 'Withdrawal Approved',
    body: `Your withdrawal request of ${amount} has been approved`
  }),
  withdrawRejected: (reason) => ({
    title: 'Withdrawal Rejected',
    body: `Your withdrawal request has been rejected${reason ? `: ${reason}` : ''}`
  })
};

module.exports = {
  sendPushNotification,
  sendMultiplePushNotifications,
  sendTopicNotification,
  notificationTemplates
};
