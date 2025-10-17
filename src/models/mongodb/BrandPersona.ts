import { Schema, model, Document } from 'mongoose';

export interface IBrandPersona extends Document {
  userId: string;
  personaName: string;
  toneSettings: {
    formal?: number;
    innovative?: number;
    humorous?: number;
    professional?: number;
    rebellious?: number;
  };
  targetAudience: string[];
  contentPreferences: {
    platforms: string[];
    contentTypes: string[];
    postingFrequency: string;
  };
  generatedPrompts: Array<{
    platform: string;
    content: string;
    generatedAt: Date;
    version: string;
  }>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BrandPersonaSchema = new Schema<IBrandPersona>({
  userId: { type: String, required: true, index: true },
  personaName: { type: String, required: true },
  toneSettings: {
    formal: { type: Number, min: 0, max: 1, default: 0.7 },
    innovative: { type: Number, min: 0, max: 1, default: 0.5 },
    humorous: { type: Number, min: 0, max: 1, default: 0.3 },
    professional: { type: Number, min: 0, max: 1, default: 0.8 },
    rebellious: { type: Number, min: 0, max: 1, default: 0.2 }
  },
  targetAudience: [{ type: String }],
  contentPreferences: {
    platforms: [{ type: String }],
    contentTypes: [{ type: String }],
    postingFrequency: { type: String, default: '3 times weekly' }
  },
  generatedPrompts: [{
    platform: String,
    content: String,
    generatedAt: { type: Date, default: Date.now },
    version: { type: String, default: 'v1.0' }
  }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

BrandPersonaSchema.index({ userId: 1, isActive: 1 });
BrandPersonaSchema.index({ 'generatedPrompts.generatedAt': -1 });

export const BrandPersona = model<IBrandPersona>('BrandPersona', BrandPersonaSchema);
