# Enatega Multi-Vendor Backend

A full-fledged GraphQL backend API for the Enatega Multi-Vendor Delivery Management System supporting food delivery, grocery, pharmacy, parcel, and home services.

## Features

- **GraphQL API** with Apollo Server 4
- **Real-time Subscriptions** via WebSocket
- **Multi-vendor Support** - Restaurants, Grocery stores, Pharmacies, etc.
- **User Management** - Customers, Vendors, Riders, Admins
- **Order Management** - Place, accept, assign, track, deliver
- **Rider Management** - Location tracking, availability, earnings
- **Payment Integration** - Stripe support
- **Push Notifications** - Firebase Cloud Messaging
- **SMS/Email** - Twilio and Nodemailer
- **File Upload** - Cloudinary integration

## Tech Stack

- Node.js + Express
- Apollo Server 4 (GraphQL)
- MongoDB + Mongoose
- WebSocket (graphql-ws)
- JWT Authentication
- Firebase Admin SDK
- Stripe Payment Gateway
- Twilio SMS
- Cloudinary

## Project Structure

```
src/
├── config/           # Configuration files
├── middleware/       # Auth and error handling middleware
├── models/           # MongoDB schemas
│   ├── User.js
│   ├── Restaurant.js
│   ├── Order.js
│   ├── Rider.js
│   ├── Zone.js
│   ├── Category.js
│   ├── Food.js
│   ├── Addon.js
│   ├── Option.js
│   ├── Review.js
│   ├── Coupon.js
│   ├── Banner.js
│   ├── Configuration.js
│   ├── SupportTicket.js
│   ├── WithdrawRequest.js
│   ├── Transaction.js
│   ├── ShopType.js
│   ├── Cuisine.js
│   ├── Taxation.js
│   └── Tipping.js
├── resolvers/        # GraphQL resolvers
│   ├── auth.js
│   ├── user.js
│   ├── restaurant.js
│   ├── order.js
│   ├── rider.js
│   ├── zone.js
│   ├── category.js
│   ├── food.js
│   ├── addon.js
│   ├── coupon.js
│   ├── banner.js
│   ├── configuration.js
│   ├── support.js
│   ├── withdraw.js
│   ├── transaction.js
│   ├── shopType.js
│   ├── taxation.js
│   └── review.js
├── typeDefs/         # GraphQL type definitions
├── utils/            # Utility functions
│   ├── helpers.js
│   ├── notifications.js
│   ├── payment.js
│   ├── pubsub.js
│   └── upload.js
├── index.js          # Server entry point
└── seed.js           # Database seeder
```

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
```

## Environment Variables

```env
# Server
PORT=12000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/enatega

# JWT
JWT_SECRET=your-super-secret-jwt-key

# Email (SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_NAME=Enatega

# Twilio SMS
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890

# Firebase
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

## Running the Server

```bash
# Development mode with hot reload
npm run dev

# Production mode
npm start

# Seed database with sample data
npm run seed
```

## API Endpoints

- **GraphQL**: `http://localhost:12000/graphql`
- **WebSocket**: `ws://localhost:12000/graphql`
- **Health Check**: `http://localhost:12000/health`

## GraphQL Operations

### Authentication

```graphql
# User Login
mutation {
  login(email: "user@example.com", password: "password") {
    userId
    token
    name
    email
  }
}

# Create User
mutation {
  createUser(
    email: "user@example.com"
    password: "password"
    name: "John Doe"
    phone: "+1234567890"
  ) {
    userId
    token
  }
}

# Send OTP
mutation {
  sendOtpToEmail(email: "user@example.com") {
    result
    message
  }
}
```

### Restaurants

```graphql
# Get all restaurants
query {
  restaurants {
    _id
    name
    address
    deliveryTime
    minimumOrder
  }
}

# Get nearby restaurants
query {
  nearByRestaurants(latitude: 40.7128, longitude: -74.0060) {
    _id
    name
    address
  }
}

# Get restaurant details
query {
  restaurant(id: "restaurant_id") {
    _id
    name
    categories {
      title
      foods {
        title
        variations {
          title
          price
        }
      }
    }
  }
}
```

### Orders

```graphql
# Place order
mutation {
  placeOrder(
    restaurant: "restaurant_id"
    orderInput: [
      {
        food: "food_id"
        variation: "variation_id"
        quantity: 2
      }
    ]
    paymentMethod: "COD"
    address: {
      label: "Home"
      deliveryAddress: "123 Main St"
      latitude: 40.7128
      longitude: -74.0060
    }
    orderDate: "2024-01-15T12:00:00Z"
    deliveryCharges: 5.00
    taxationAmount: 2.50
  ) {
    _id
    orderId
    orderStatus
    orderAmount
  }
}

# Get user orders
query {
  ordersByUser {
    _id
    orderId
    orderStatus
    orderAmount
    restaurant {
      name
    }
  }
}
```

### Subscriptions

```graphql
# Subscribe to order status changes
subscription {
  orderStatusChanged(userId: "user_id") {
    _id
    orderId
    orderStatus
  }
}

# Subscribe to rider location
subscription {
  subscriptionRiderLocation(oderId: "order_id") {
    _id
    name
    location {
      coordinates
    }
  }
}
```

## Test Credentials (after seeding)

| Role | Email/Username | Password |
|------|---------------|----------|
| Admin | admin@enatega.com | admin123 |
| Vendor | vendor@enatega.com | vendor123 |
| Customer | customer@enatega.com | customer123 |
| Restaurant | pizzapalace | restaurant123 |
| Rider | johnrider | rider123 |

**Test OTP**: 123456

## License

MIT
