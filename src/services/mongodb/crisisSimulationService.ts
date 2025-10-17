import { CrisisSimulation, ICrisisSimulation } from '../../models/mongodb/CrisisSimulation';

export class CrisisSimulationService {
  // CREATE
  static async createSimulation(userId: string, simulationData: Partial<ICrisisSimulation>) {
    return await CrisisSimulation.create({
      userId,
      ...simulationData,
      riskScore: simulationData.riskScore || 5
    });
  }

  // READ
  static async getSimulationsByUser(userId: string, severity?: string) {
    const filter: any = { userId };
    if (severity) filter.severity = severity;
    return await CrisisSimulation.find(filter).sort({ createdAt: -1 });
  }

  // UPDATE
  static async updateSimulation(id: string, updates: Partial<ICrisisSimulation>) {
    return await CrisisSimulation.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true }
    );
  }

  // Add Historical Result
  static async addSimulationResult(id: string, result: any) {
    return await CrisisSimulation.findByIdAndUpdate(
      id,
      { $push: { historicalResults: result } },
      { new: true }
    );
  }
}
