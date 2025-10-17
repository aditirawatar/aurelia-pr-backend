import dotenv from "dotenv";
dotenv.config();

import { connectMongoDB, disconnectMongoDB } from './mongoConnection';

console.log("Loaded MONGODB_URI:", process.env.MONGODB_URI);

async function testConnection() {
  try {
    console.log('🔄 Testing MongoDB connection...');
    const conn = await connectMongoDB();
    
    // Add proper null checking
    if (!conn.connection?.db) {
      throw new Error('MongoDB database instance is undefined');
    }

    // Test with a ping command
    await conn.connection.db.admin().ping();
    console.log('✅ MongoDB connection successful!');
    
    await disconnectMongoDB();
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
}

testConnection();
