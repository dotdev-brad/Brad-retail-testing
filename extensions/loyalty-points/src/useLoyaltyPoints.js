import React from 'react'
import { useApi } from '@shopify/ui-extensions-react/point-of-sale'

const API_BASE_URL = 'https://loyalty-api.example.com/v1'
const API_KEY = 'LOYALTY_API_KEY_PLACEHOLDER'
const POINTS_TO_DOLLARS = 0.01
const DISCOUNT_TITLE = 'Loyalty Points Redemption'

const useLoyaltyPoints = () => {
  const api = useApi()
  const [customer, setCustomer] = React.useState(null)
  const [balance, setBalance] = React.useState(0)
  const [redemptionAmount, setRedemptionAmount] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [isRedeeming, setIsRedeeming] = React.useState(false)
  const [error, setError] = React.useState(null)
  const [redeemed, setRedeemed] = React.useState(false)

  const dollarValue = React.useMemo(() => {
    const points = parseInt(redemptionAmount, 10)
    if (isNaN(points) || points <= 0) return '0.00'
    return (points * POINTS_TO_DOLLARS).toFixed(2)
  }, [redemptionAmount])

  const maxDollarValue = React.useMemo(() => {
    return (balance * POINTS_TO_DOLLARS).toFixed(2)
  }, [balance])

  const isValidRedemption = React.useMemo(() => {
    const points = parseInt(redemptionAmount, 10)
    return !isNaN(points) && points > 0 && points <= balance
  }, [redemptionAmount, balance])

  const lookupCustomer = React.useCallback(async (query) => {
    if (!query || query.trim().length === 0) {
      setError('Please enter a phone number or email address.')
      return
    }

    setIsLoading(true)
    setError(null)
    setCustomer(null)
    setBalance(0)
    setRedemptionAmount('')
    setRedeemed(false)

    try {
      const response = await fetch(
        `${API_BASE_URL}/loyalty/lookup?query=${encodeURIComponent(query.trim())}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        if (response.status === 404) {
          setError('No loyalty account found for this customer.')
          return
        }
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      setCustomer({
        name: data.name || 'Unknown',
        email: data.email || '',
        phone: data.phone || '',
        memberId: data.member_id || ''
      })
      setBalance(data.points_balance || 0)
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to reach the loyalty service. Please try again.'
          : `Lookup failed: ${err.message}`
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  const redeemPoints = React.useCallback(async () => {
    const points = parseInt(redemptionAmount, 10)
    if (isNaN(points) || points <= 0 || points > balance) {
      setError('Invalid redemption amount.')
      return
    }

    setIsRedeeming(true)
    setError(null)

    try {
      const discountAmount = (points * POINTS_TO_DOLLARS).toFixed(2)

      await api.cart.applyCartDiscount({
        type: 'fixedAmount',
        title: DISCOUNT_TITLE,
        amount: discountAmount
      })

      setBalance((prev) => prev - points)
      setRedemptionAmount('')
      setRedeemed(true)
    } catch (err) {
      setError(`Failed to apply discount: ${err.message}`)
    } finally {
      setIsRedeeming(false)
    }
  }, [api.cart, redemptionAmount, balance])

  const reset = React.useCallback(() => {
    setCustomer(null)
    setBalance(0)
    setRedemptionAmount('')
    setError(null)
    setRedeemed(false)
  }, [])

  return {
    customer,
    balance,
    redemptionAmount,
    setRedemptionAmount,
    dollarValue,
    maxDollarValue,
    isLoading,
    isRedeeming,
    isValidRedemption,
    error,
    redeemed,
    lookupCustomer,
    redeemPoints,
    reset
  }
}

export default useLoyaltyPoints
