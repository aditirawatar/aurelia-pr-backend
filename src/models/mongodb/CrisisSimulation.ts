import { Schema, model, Document } from 'mongoose';

export interface ICrisisSimulation extends Document {
  userId: string;
  scenarioType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  simulationData: {
    scenario: string;
    triggers: string[];
    impactedStakeholders: string[];
    potentialSpread: string[];
  };
  mediaStrategy: {
    immediateActions: string[];
    communicationChannels: string[];
    keyMessages: string[];
    spokesperson: string;
  };
  riskScore: number;
  aiRecommendations: string[];
  historicalResults: Array<{
    executionDate: Date;
    successRate: number;
    lessonsLearned: string[];
  }>;
  createdAt: Date;
}

const CrisisSimulationSchema = new Schema<ICrisisSimulation>({
  userId: { type: String, required: true, index: true },
  scenarioType: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  simulationData: {
    scenario: String,
    triggers: [String],
    impactedStakeholders: [String],
    potentialSpread: [String]
  },
  mediaStrategy: {
    immediateActions: [String],
    communicationChannels: [String],
    keyMessages: [String],
    spokesperson: String
  },
  riskScore: { type: Number, min: 0, max: 10, default: 5 },
  aiRecommendations: [String],
  historicalResults: [{
    executionDate: Date,
    successRate: Number,
    lessonsLearned: [String]
  }]
}, { timestamps: true });

CrisisSimulationSchema.index({ userId: 1, severity: 1 });
CrisisSimulationSchema.index({ createdAt: -1 });

export const CrisisSimulation = model<ICrisisSimulation>('CrisisSimulation', CrisisSimulationSchema);
