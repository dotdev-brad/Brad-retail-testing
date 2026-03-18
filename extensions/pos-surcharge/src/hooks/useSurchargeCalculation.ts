import { useState, useCallback, useMemo } from 'react';
import type { SurchargeMode, SurchargeResult, ValidationResult } from '../types';

const DEFAULT_PERCENTAGE = 1;
const MAX_PERCENTAGE = 100;

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

function validateInput(value: string, mode: SurchargeMode, cartSubtotal: number): ValidationResult {
  if (mode === 'default') {
    return { isValid: true, error: undefined };
  }

  if (value.trim() === '') {
    return { isValid: false, error: 'Please enter a value' };
  }

  const numericValue = parseFloat(value);

  if (isNaN(numericValue)) {
    return { isValid: false, error: 'Please enter a valid number' };
  }

  if (numericValue <= 0) {
    return { isValid: false, error: 'Value must be greater than zero' };
  }

  if (mode === 'percentage' && numericValue > MAX_PERCENTAGE) {
    return { isValid: false, error: `Percentage cannot exceed ${MAX_PERCENTAGE}%` };
  }

  if (mode === 'amount' && numericValue > cartSubtotal) {
    return { isValid: false, error: 'Surcharge cannot exceed the cart subtotal' };
  }

  return { isValid: true, error: undefined };
}

export function useSurchargeCalculation(cartSubtotal: number) {
  const [mode, setMode] = useState<SurchargeMode>('default');
  const [customValue, setCustomValue] = useState<string>('');

  const validation = useMemo(
    () => validateInput(customValue, mode, cartSubtotal),
    [customValue, mode, cartSubtotal],
  );

  const surchargeAmount = useMemo((): number => {
    if (cartSubtotal <= 0) return 0;

    switch (mode) {
      case 'default':
        return roundToTwoDecimals(cartSubtotal * (DEFAULT_PERCENTAGE / 100));

      case 'percentage': {
        const pct = parseFloat(customValue);
        if (isNaN(pct) || pct <= 0) return 0;
        return roundToTwoDecimals(cartSubtotal * (pct / 100));
      }

      case 'amount': {
        const amt = parseFloat(customValue);
        if (isNaN(amt) || amt <= 0) return 0;
        return roundToTwoDecimals(amt);
      }

      default:
        return 0;
    }
  }, [mode, customValue, cartSubtotal]);

  const surchargeLabel = useMemo((): string => {
    switch (mode) {
      case 'default':
        return `Surcharge (${DEFAULT_PERCENTAGE}%)`;
      case 'percentage': {
        const pct = parseFloat(customValue);
        return isNaN(pct) ? 'Surcharge' : `Surcharge (${pct}%)`;
      }
      case 'amount':
        return 'Surcharge';
      default:
        return 'Surcharge';
    }
  }, [mode, customValue]);

  const result: SurchargeResult = useMemo(
    () => ({
      mode,
      surchargeAmount,
      label: surchargeLabel,
    }),
    [mode, surchargeAmount, surchargeLabel],
  );

  const changeMode = useCallback((newMode: SurchargeMode) => {
    setMode(newMode);
    setCustomValue('');
  }, []);

  const reset = useCallback(() => {
    setMode('default');
    setCustomValue('');
  }, []);

  return {
    mode,
    customValue,
    setCustomValue,
    changeMode,
    validation,
    surchargeAmount,
    surchargeLabel,
    result,
    reset,
  };
}
