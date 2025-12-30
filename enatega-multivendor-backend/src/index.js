const express = require('express');
const { createServer } = require('http');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { ApolloServerPluginDrainHttpServer } = require('@apollo/server/plugin/drainHttpServer');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const { WebSocketServer } = require('ws');
const { useServer } = require('graphql-ws/lib/use/ws');
const cors = require('cors');
const mongoose = require('mongoose');

const config = require('./config');
const typeDefs = require('./typeDefs');
const resolvers = require('./resolvers');
const { authenticate, authenticateWs } = require('./middleware/auth');
const { formatError, errorHandler } = require('./middleware/errorHandler');

const startServer = async () => {
  // Create Express app
  const app = express();
  const httpServer = createServer(app);

  // Create executable schema
  const schema = makeExecutableSchema({ typeDefs, resolvers });

  // Create WebSocket server for subscriptions
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql'
  });

  // Set up WebSocket server
  const serverCleanup = useServer(
    {
      schema,
      context: async (ctx) => {
        const auth = authenticateWs(ctx.connectionParams);
        return auth;
      }
    },
    wsServer
  );

  // Create Apollo Server
  const server = new ApolloServer({
    schema,
    formatError,
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            }
          };
        }
      }
    ],
    introspection: true
  });

  // Start Apollo Server
  await server.start();

  // Middleware
  app.use(cors({
    origin: '*',
    credentials: true
  }));
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // GraphQL endpoint
  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => {
        const auth = authenticate(req);
        return auth;
      }
    })
  );

  // Error handler
  app.use(errorHandler);

  // Connect to MongoDB
  try {
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.log('⚠️  Server will start without database connection');
  }

  // Start HTTP server
  const PORT = config.PORT || 12000;
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`
🚀 Server ready at http://0.0.0.0:${PORT}/graphql
📡 Subscriptions ready at ws://0.0.0.0:${PORT}/graphql
🏥 Health check at http://0.0.0.0:${PORT}/health
    `);
  });
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled Rejection:', error);
});

// Start the server
startServer().catch(console.error);
