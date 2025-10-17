import { ReputationAnalytics, IReputationAnalytics } from '../../models/mongodb/ReputationAnalytics';

export class ReputationAnalyticsService {
  // CREATE - Initialize analytics for user
  static async initializeAnalytics(userId: string) {
    return await ReputationAnalytics.create({
      userId,
      dailyScores: [],
      trendAnalysis: {
        weeklyTrend: 'stable',
        keyImprovementAreas: [],
        topPositiveMentions: [],
        topNegativeMentions: []
      },
      competitorComparison: [],
      heatmapData: {
        sentimentByPlatform: new Map(),
        mentionVolumeByHour: new Map(),
        geographicDistribution: new Map()
      }
    });
  }

  // READ - Get latest analytics for user
  static async getUserAnalytics(userId: string) {
    return await ReputationAnalytics.findOne({ userId }).sort({ lastUpdated: -1 });
  }

  // UPDATE - Add daily score
  static async addDailyScore(userId: string, scoreData: any) {
    return await ReputationAnalytics.findOneAndUpdate(
      { userId },
      { 
        $push: { dailyScores: { ...scoreData, date: new Date() } },
        $set: { lastUpdated: new Date() }
      },
      { new: true, upsert: true }
    );
  }

  // UPDATE - Update trend analysis
  static async updateTrendAnalysis(userId: string, analysis: any) {
    return await ReputationAnalytics.findOneAndUpdate(
      { userId },
      { 
        $set: { 
          trendAnalysis: analysis,
          lastUpdated: new Date() 
        } 
      },
      { new: true, upsert: true }
    );
  }

  // GET - Historical scores (last 30 days)
  static async getHistoricalScores(userId: string, days: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const analytics = await ReputationAnalytics.findOne({ userId });
    if (!analytics) return [];

    return analytics.dailyScores
      .filter(score => score.date >= cutoffDate)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }
}
