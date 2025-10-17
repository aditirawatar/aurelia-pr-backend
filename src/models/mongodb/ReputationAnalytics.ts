import { Schema, model, Document } from 'mongoose';

export interface IReputationAnalytics extends Document {
  userId: string;
  dailyScores: Array<{
    date: Date;
    overallScore: number;
    reach: number;
    sentiment: number;
    volume: number;
    riskLevel: 'low' | 'medium' | 'high';
  }>;
  trendAnalysis: {
    weeklyTrend: 'improving' | 'stable' | 'declining';
    keyImprovementAreas: string[];
    topPositiveMentions: string[];
    topNegativeMentions: string[];
  };
  competitorComparison: Array<{
    competitorName: string;
    scoreDifference: number;
    area: string;
  }>;
  heatmapData: {
    sentimentByPlatform: Map<string, number>;
    mentionVolumeByHour: Map<string, number>;
    geographicDistribution: Map<string, number>;
  };
  lastUpdated: Date;
}

const ReputationAnalyticsSchema = new Schema<IReputationAnalytics>({
  userId: { type: String, required: true, index: true },
  dailyScores: [{
    date: Date,
    overallScore: Number,
    reach: Number,
    sentiment: Number,
    volume: Number,
    riskLevel: { type: String, enum: ['low', 'medium', 'high'] }
  }],
  trendAnalysis: {
    weeklyTrend: { type: String, enum: ['improving', 'stable', 'declining'] },
    keyImprovementAreas: [String],
    topPositiveMentions: [String],
    topNegativeMentions: [String]
  },
  competitorComparison: [{
    competitorName: String,
    scoreDifference: Number,
    area: String
  }],
  heatmapData: {
    sentimentByPlatform: Map,
    mentionVolumeByHour: Map,
    geographicDistribution: Map
  },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

ReputationAnalyticsSchema.index({ userId: 1, 'dailyScores.date': -1 });
ReputationAnalyticsSchema.index({ 'dailyScores.riskLevel': 1 });

export const ReputationAnalytics = model<IReputationAnalytics>('ReputationAnalytics', ReputationAnalyticsSchema);
