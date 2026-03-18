export type SurchargeMode = 'default' | 'percentage' | 'amount';

export interface ValidationResult {
  isValid: boolean;
  error: string | undefined;
}
