import { BrandPersona, IBrandPersona } from '../../models/mongodb/BrandPersona';

export class BrandPersonaService {
  // CREATE
  static async createPersona(userId: string, personaData: Partial<IBrandPersona>) {
    return await BrandPersona.create({
      userId,
      ...personaData,
      isActive: true
    });
  }

  // READ
  static async getPersonaById(id: string) {
    return await BrandPersona.findById(id);
  }

  static async getUserPersonas(userId: string) {
    return await BrandPersona.find({ userId, isActive: true });
  }

  // UPDATE
  static async updatePersona(id: string, updates: Partial<IBrandPersona>) {
    return await BrandPersona.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
  }

  // DELETE (Soft Delete)
  static async deletePersona(id: string) {
    return await BrandPersona.findByIdAndUpdate(
      id,
      { isActive: false, deletedAt: new Date() },
      { new: true }
    );
  }

  // Generate AI Prompt (Custom Business Logic)
  static async generatePrompt(personaId: string, platform: string) {
    const persona = await BrandPersona.findById(personaId);
    if (!persona) throw new Error('Persona not found');

    // AI prompt generation logic would go here
    const newPrompt = {
      platform,
      content: `AI-generated content based on ${persona.personaName} tone`,
      generatedAt: new Date(),
      version: 'v1.0'
    };

    persona.generatedPrompts.push(newPrompt);
    await persona.save();

    return newPrompt;
  }
}
