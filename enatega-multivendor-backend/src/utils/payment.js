const Stripe = require('stripe');
const config = require('../config');

// Initialize Stripe
const stripe = config.STRIPE_SECRET_KEY ? new Stripe(config.STRIPE_SECRET_KEY) : null;

// Create payment intent
const createPaymentIntent = async (amount, currency = 'usd', metadata = {}) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata,
      automatic_payment_methods: {
        enabled: true
      }
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    };
  } catch (error) {
    console.error('Stripe payment intent error:', error);
    throw new Error('Failed to create payment intent');
  }
};

// Confirm payment
const confirmPayment = async (paymentIntentId) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return {
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency
    };
  } catch (error) {
    console.error('Stripe confirm payment error:', error);
    throw new Error('Failed to confirm payment');
  }
};

// Refund payment
const refundPayment = async (paymentIntentId, amount = null) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  try {
    const refundParams = {
      payment_intent: paymentIntentId
    };

    if (amount) {
      refundParams.amount = Math.round(amount * 100);
    }

    const refund = await stripe.refunds.create(refundParams);
    return {
      refundId: refund.id,
      status: refund.status,
      amount: refund.amount / 100
    };
  } catch (error) {
    console.error('Stripe refund error:', error);
    throw new Error('Failed to process refund');
  }
};

// Create customer
const createCustomer = async (email, name, phone = null) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  try {
    const customer = await stripe.customers.create({
      email,
      name,
      phone
    });

    return {
      customerId: customer.id
    };
  } catch (error) {
    console.error('Stripe create customer error:', error);
    throw new Error('Failed to create customer');
  }
};

// Attach payment method to customer
const attachPaymentMethod = async (customerId, paymentMethodId) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  try {
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId
    });

    // Set as default payment method
    await stripe.customers.update(customerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId
      }
    });

    return true;
  } catch (error) {
    console.error('Stripe attach payment method error:', error);
    throw new Error('Failed to attach payment method');
  }
};

// Get customer payment methods
const getPaymentMethods = async (customerId) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  try {
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card'
    });

    return paymentMethods.data.map(pm => ({
      id: pm.id,
      brand: pm.card.brand,
      last4: pm.card.last4,
      expMonth: pm.card.exp_month,
      expYear: pm.card.exp_year
    }));
  } catch (error) {
    console.error('Stripe get payment methods error:', error);
    throw new Error('Failed to get payment methods');
  }
};

// Create setup intent for saving cards
const createSetupIntent = async (customerId) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }

  try {
    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ['card']
    });

    return {
      clientSecret: setupIntent.client_secret
    };
  } catch (error) {
    console.error('Stripe setup intent error:', error);
    throw new Error('Failed to create setup intent');
  }
};

module.exports = {
  createPaymentIntent,
  confirmPayment,
  refundPayment,
  createCustomer,
  attachPaymentMethod,
  getPaymentMethods,
  createSetupIntent
};
