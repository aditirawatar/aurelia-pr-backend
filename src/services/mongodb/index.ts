// Import services
import { BrandPersonaService } from './brandPersonaService';
import { CrisisSimulationService } from './crisisSimulationService';
import { InfluencerMatchService } from './influencerMatchService';
import { ReputationAnalyticsService } from './reputationAnalyticsService';

// Import models
import { BrandPersona } from '../../models/mongodb/BrandPersona';
import { CrisisSimulation } from '../../models/mongodb/CrisisSimulation';
import { InfluencerMatch } from '../../models/mongodb/InfluencerMatch';
import { ReputationAnalytics } from '../../models/mongodb/ReputationAnalytics';





export {
  BrandPersonaService,
  CrisisSimulationService,
  InfluencerMatchService,
  ReputationAnalyticsService
};

// Optional: Aggregate service for common operations
export class MongoDBService {
  static async getUserAllData(userId: string) {
    return {
      personas: await BrandPersonaService.getUserPersonas(userId),
      simulations: await CrisisSimulationService.getSimulationsByUser(userId),
      influencerMatches: await InfluencerMatchService.getUserMatches(userId),
      analytics: await ReputationAnalyticsService.getUserAnalytics(userId)
    };
  }

  static async deleteUserAllData(userId: string) {
    await Promise.all([
      BrandPersona.deleteMany({ userId }),
      CrisisSimulation.deleteMany({ userId }),
      InfluencerMatch.deleteMany({ userId }),
      ReputationAnalytics.deleteMany({ userId })
    ]);
  }
}
