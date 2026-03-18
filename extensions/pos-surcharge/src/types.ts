export type SurchargeMode = 'default' | 'percentage' | 'amount';

export interface SurchargeResult {
  mode: SurchargeMode;
  surchargeAmount: number;
  label: string;
}

export interface ValidationResult {
  isValid: boolean;
  error: string | undefined;
}
