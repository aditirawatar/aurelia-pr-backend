import { Schema, model, Document } from 'mongoose';

export interface IInfluencerMatch extends Document {
  userId: string;
  matchedInfluencers: Array<{
    influencerId: string;
    name: string;
    platform: string;
    followerCount: number;
    engagementRate: number;
    matchScore: number;
    toneAlignment: {
      formal: number;
    };
    budgetRecommendation: number;
    contactStatus: 'pending' | 'contacted' | 'negotiating' | 'rejected';
    lastContacted: Date;
  }>;
  matchingCriteria: {
    targetAudience: string[];
    budgetRange: { min: number; max: number };
    contentStyle: string[];
  };
  lastUpdated: Date;
  createdAt: Date;
}

const InfluencerMatchSchema = new Schema<IInfluencerMatch>({
  userId: { type: String, required: true, index: true },
  matchedInfluencers: [{
    influencerId: String,
    name: String,
    platform: String,
    followerCount: Number,
    engagementRate: Number,
    matchScore: Number,
    toneAlignment: {
      formal: Number
    },
    budgetRecommendation: Number,
    contactStatus: { type: String, enum: ['pending', 'contacted', 'negotiating', 'rejected'], default: 'pending' },
    lastContacted: Date
  }],
  matchingCriteria: {
    targetAudience: [String],
    budgetRange: {
      min: Number,
      max: Number
    },
    contentStyle: [String]
  },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

InfluencerMatchSchema.index({ userId: 1, 'matchedInfluencers.contactStatus': 1 });
InfluencerMatchSchema.index({ 'matchedInfluencers.matchScore': -1 });

export const InfluencerMatch = model<IInfluencerMatch>('InfluencerMatch', InfluencerMatchSchema);
