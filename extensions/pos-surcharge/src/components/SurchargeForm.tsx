import React from 'react';
import {
  Stack,
  Text,
  TextField,
  SegmentedControl,
  Button,
  Banner,
} from '@shopify/ui-extensions-react/point-of-sale';
import type { SurchargeMode } from '../types';

interface SurchargeFormProps {
  cartSubtotal: number;
  mode: SurchargeMode;
  customValue: string;
  surchargeAmount: number;
  surchargeLabel: string;
  validationError: string | undefined;
  isApplying: boolean;
  onModeChange: (mode: SurchargeMode) => void;
  onCustomValueChange: (value: string) => void;
  onApply: () => void;
  canApply: boolean;
  successMessage: string | undefined;
  onDismissSuccess: () => void;
  errorMessage: string | undefined;
  onDismissError: () => void;
}

const SEGMENTS = [
  { id: 'default', label: '1%', disabled: false },
  { id: 'percentage', label: 'Custom %', disabled: false },
  { id: 'amount', label: 'Custom $', disabled: false },
];

export function SurchargeForm({
  cartSubtotal,
  mode,
  customValue,
  surchargeAmount,
  surchargeLabel,
  validationError,
  isApplying,
  onModeChange,
  onCustomValueChange,
  onApply,
  canApply,
  successMessage,
  onDismissSuccess,
  errorMessage,
  onDismissError,
}: SurchargeFormProps) {
  return (
    <Stack direction="block" gap="4">
      <Banner
        title={successMessage ?? ''}
        variant="confirmation"
        visible={!!successMessage}
        onPress={onDismissSuccess}
        action="Dismiss"
      />

      <Banner
        title={errorMessage ?? ''}
        variant="error"
        visible={!!errorMessage}
        onPress={onDismissError}
        action="Dismiss"
      />

      <Stack direction="block" gap="2">
        <Text variant="body" color="TextSubdued">Cart subtotal</Text>
        <Text variant="headingLarge">${cartSubtotal.toFixed(2)}</Text>
      </Stack>

      <SegmentedControl
        segments={SEGMENTS}
        selected={mode}
        onSelect={(id) => onModeChange(id as SurchargeMode)}
      />

      {mode === 'percentage' && (
        <TextField
          label="Custom percentage"
          placeholder="e.g. 2.5"
          value={customValue}
          onChange={onCustomValueChange}
          error={validationError}
          helpText="Enter the surcharge percentage to apply"
        />
      )}

      {mode === 'amount' && (
        <TextField
          label="Custom amount ($)"
          placeholder="e.g. 5.00"
          value={customValue}
          onChange={onCustomValueChange}
          error={validationError}
          helpText="Enter the surcharge dollar amount"
        />
      )}

      <Stack direction="block" gap="2">
        <Text variant="body" color="TextSubdued">{surchargeLabel}</Text>
        <Text variant="headingLarge">${surchargeAmount.toFixed(2)}</Text>
      </Stack>

      <Button
        title={isApplying ? 'Applying...' : 'Apply Surcharge'}
        type="primary"
        onPress={onApply}
        isDisabled={!canApply}
        isLoading={isApplying}
      />
    </Stack>
  );
}
