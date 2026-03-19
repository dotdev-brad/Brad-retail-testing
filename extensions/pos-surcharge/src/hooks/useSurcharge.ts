import React from 'react'
import type { SurchargeMode } from '../types'
import {
  validateInput,
  calculateSurchargeAmount,
  buildSurchargeLabel,
} from '../utils/calculateSurcharge'

export function useSurcharge(cartSubtotal: number) {
  const [mode, setMode] = React.useState<SurchargeMode>('default')
  const [customValue, setCustomValue] = React.useState('')

  const validation = React.useMemo(
    () => validateInput(customValue, mode, cartSubtotal),
    [customValue, mode, cartSubtotal],
  )

  const surchargeAmount = React.useMemo(
    () => calculateSurchargeAmount(mode, customValue, cartSubtotal),
    [mode, customValue, cartSubtotal],
  )

  const surchargeLabel = React.useMemo(
    () => buildSurchargeLabel(mode, customValue),
    [mode, customValue],
  )

  const changeMode = React.useCallback((newMode: SurchargeMode) => {
    setMode(newMode)
    setCustomValue('')
  }, [])

  const reset = React.useCallback(() => {
    setMode('default')
    setCustomValue('')
  }, [])

  return {
    mode,
    customValue,
    setCustomValue,
    changeMode,
    validation,
    surchargeAmount,
    surchargeLabel,
    reset,
  }
}
