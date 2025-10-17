import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors'; // ADD THIS IMPORT
import { connectMongoDB, disconnectMongoDB } from './utils/mongoConnection';
import { deserializeUser } from './middleware/deserializeUser.middleware';
import authRouter from './routes/auth.routes';
import paymentRouter from './routes/payment.routes'
import dotenv from "dotenv";
dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// CORS Middleware - ADD THIS SECTION
app.use(cors({
  origin: 'http://localhost:3000', // Your Next.js frontend URL
  credentials: true, // Important for cookies/sessions
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

// Other Middleware
app.use(express.json());
app.use(cookieParser()); // MUST come before deserializeUser
app.use(deserializeUser); // Global auth middleware
app.use('/api/payments', paymentRouter);
// Routes
app.use('/auth', authRouter);

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    database: 'MongoDB connected',
    timestamp: new Date().toISOString()
  });
});

async function startServer() {
  try {
    // Connect to MongoDB
    await connectMongoDB();
    
    // Start your server
    app.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await disconnectMongoDB();
  process.exit(0);
});

// Start the server
startServer();

export default app;