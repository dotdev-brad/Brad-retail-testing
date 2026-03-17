import React from 'react'
import {
  Screen,
  ScrollView,
  Navigator,
  TextField,
  Button,
  Text,
  Banner,
  reactExtension
} from '@shopify/ui-extensions-react/point-of-sale'
import useLoyaltyPoints from './useLoyaltyPoints'

const SearchView = ({ query, setQuery, onSearch, isLoading, error }) => {
  return (
    <>
      <Text variant="body">
        Search for a customer by phone number or email to look up their
        loyalty points balance.
      </Text>
      {error && (
        <Banner title={error} variant="error" visible />
      )}
      <TextField
        label="Phone number or email"
        value={query}
        onChange={setQuery}
        placeholder="e.g. 0400000000 or customer@email.com"
      />
      <Button
        title="Look Up Points"
        type="primary"
        onPress={onSearch}
        isDisabled={query.trim().length === 0}
        isLoading={isLoading}
      />
    </>
  )
}

const RedemptionView = ({
  customer,
  balance,
  redemptionAmount,
  setRedemptionAmount,
  dollarValue,
  maxDollarValue,
  isRedeeming,
  isValidRedemption,
  error,
  showSuccess,
  onRedeem,
  onReset
}) => {
  return (
    <>
      {showSuccess && (
        <Banner
          title="Loyalty discount applied successfully"
          variant="confirmation"
          visible={showSuccess}
        />
      )}
      {error && (
        <Banner title={error} variant="error" visible />
      )}
      <Text variant="headingLarge">{customer.name}</Text>
      {customer.email ? (
        <Text variant="body">{customer.email}</Text>
      ) : null}
      {customer.phone ? (
        <Text variant="body">{customer.phone}</Text>
      ) : null}
      <Text variant="body">
        Points balance: {balance.toLocaleString()} (${maxDollarValue})
      </Text>
      {balance > 0 ? (
        <>
          <TextField
            label="Points to redeem"
            value={redemptionAmount}
            onChange={setRedemptionAmount}
            placeholder={`Max ${balance.toLocaleString()}`}
            type="number"
          />
          <Text variant="body">
            Discount value: ${dollarValue}
          </Text>
          <Button
            title="Apply Discount"
            type="primary"
            onPress={onRedeem}
            isDisabled={!isValidRedemption}
            isLoading={isRedeeming}
          />
        </>
      ) : (
        <Text variant="body">
          This customer has no points available to redeem.
        </Text>
      )}
      <Button
        title="Look Up Another Customer"
        type="plain"
        onPress={onReset}
      />
    </>
  )
}

const LoyaltyModal = () => {
  const [query, setQuery] = React.useState('')
  const [showSuccess, setShowSuccess] = React.useState(false)

  const {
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
  } = useLoyaltyPoints()

  const handleSearch = React.useCallback(async () => {
    await lookupCustomer(query)
  }, [lookupCustomer, query])

  const handleReset = React.useCallback(() => {
    setQuery('')
    setShowSuccess(false)
    reset()
  }, [reset])

  const handleRedeem = React.useCallback(async () => {
    await redeemPoints()
  }, [redeemPoints])

  React.useEffect(() => {
    if (redeemed) {
      setShowSuccess(true)
    }
  }, [redeemed])

  React.useEffect(() => {
    if (!showSuccess) return
    const timer = setTimeout(() => setShowSuccess(false), 3000)
    return () => clearTimeout(timer)
  }, [showSuccess])

  const screenTitle = customer ? 'Redeem Points' : 'Loyalty Points'

  return (
    <Navigator>
      <Screen name="LoyaltyPoints" title={screenTitle}>
        <ScrollView>
          {customer ? (
            <RedemptionView
              customer={customer}
              balance={balance}
              redemptionAmount={redemptionAmount}
              setRedemptionAmount={setRedemptionAmount}
              dollarValue={dollarValue}
              maxDollarValue={maxDollarValue}
              isRedeeming={isRedeeming}
              isValidRedemption={isValidRedemption}
              error={error}
              showSuccess={showSuccess}
              onRedeem={handleRedeem}
              onReset={handleReset}
            />
          ) : (
            <SearchView
              query={query}
              setQuery={setQuery}
              onSearch={handleSearch}
              isLoading={isLoading}
              error={error}
            />
          )}
        </ScrollView>
      </Screen>
    </Navigator>
  )
}

export default reactExtension('pos.home.modal.render', () => <LoyaltyModal />)
