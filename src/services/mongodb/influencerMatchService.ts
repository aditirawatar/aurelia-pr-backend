import { InfluencerMatch, IInfluencerMatch } from '../../models/mongodb/InfluencerMatch';

export class InfluencerMatchService {
  // CREATE - Initialize influencer matching for user
  static async initializeMatching(userId: string, criteria: any) {
    return await InfluencerMatch.create({
      userId,
      matchingCriteria: criteria,
      matchedInfluencers: [],
      lastUpdated: new Date()
    });
  }

  // READ - Get user's influencer matches
  static async getUserMatches(userId: string) {
    return await InfluencerMatch.findOne({ userId }).sort({ lastUpdated: -1 });
  }

  // UPDATE - Add or update matched influencers
  static async updateMatches(userId: string, influencers: any[]) {
    return await InfluencerMatch.findOneAndUpdate(
      { userId },
      { 
        $set: { 
          matchedInfluencers: influencers,
          lastUpdated: new Date() 
        } 
      },
      { new: true, upsert: true }
    );
  }

  // UPDATE - Update contact status for specific influencer
  static async updateContactStatus(userId: string, influencerId: string, status: string) {
    return await InfluencerMatch.findOneAndUpdate(
      { userId, 'matchedInfluencers.influencerId': influencerId },
      { 
        $set: { 
          'matchedInfluencers.$.contactStatus': status,
          'matchedInfluencers.$.lastContacted': new Date()
        } 
      },
      { new: true }
    );
  }

  // GET - Top matches by score
  static async getTopMatches(userId: string, limit: number = 5) {
    const result = await InfluencerMatch.findOne({ userId });
    if (!result) return [];
    
    return result.matchedInfluencers
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  }
}
