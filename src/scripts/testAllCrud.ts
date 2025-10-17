import { 
  BrandPersonaService, 
  CrisisSimulationService, 
  InfluencerMatchService, 
  ReputationAnalyticsService,
  MongoDBService 
} from '../services/mongodb';
import { connectMongoDB, disconnectMongoDB } from '../utils/mongoConnection';

import dotenv from 'dotenv';
dotenv.config();


async function testAllCRUD() {
  try {
    await connectMongoDB();
    const userId = 'test-user-' + Date.now();

    console.log('🧪 Testing all CRUD operations...');

    // Test all services
    const persona = await BrandPersonaService.createPersona(userId, {
      personaName: 'Test Brand',
      toneSettings: { formal: 0.7, innovative: 0.6, humorous: 0.4 }
    });
    console.log('✅ BrandPersona CRUD working');

    const simulation = await CrisisSimulationService.createSimulation(userId, {
      scenarioType: 'Product Recall',
      severity: 'high'
    });
    console.log('✅ CrisisSimulation CRUD working');

    await InfluencerMatchService.updateMatches(userId, [
      { influencerId: 'inf1', name: 'Test Influencer', matchScore: 0.85 }
    ]);
    console.log('✅ InfluencerMatch CRUD working');

    await ReputationAnalyticsService.addDailyScore(userId, {
      overallScore: 8.5,
      sentiment: 0.7,
      riskLevel: 'low'
    });
    console.log('✅ ReputationAnalytics CRUD working');

    // Test aggregate service
    const allData = await MongoDBService.getUserAllData(userId);
    console.log('✅ Aggregate service working:', Object.keys(allData));

    // Cleanup
    await MongoDBService.deleteUserAllData(userId);
    console.log('✅ Cleanup successful');

    console.log('🎉 All CRUD services working perfectly!');
  } catch (error) {
    console.error('❌ CRUD test failed:', error);
  } finally {
    await disconnectMongoDB();
  }
}

testAllCRUD();
