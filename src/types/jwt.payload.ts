// In jwt.service.ts, ensure JWTPayload matches:
export interface JWTPayload {
  userId: string;          // Must be string
  role: string;            // Must be string  
  subscription_tier: string; // Must be string (not null)
}