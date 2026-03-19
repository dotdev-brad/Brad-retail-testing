import React from 'react'
import {
  Navigator,
  Screen,
  ScrollView,
  Text,
  Stack,
  reactExtension,
  useApi,
  useCartSubscription,
} from '@shopify/ui-extensions-react/point-of-sale'
import { SurchargeForm } from './components/SurchargeForm'
import { useSurcharge } from './hooks/useSurcharge'

const SURCHARGE_PROPERTY_KEY = '_surcharge'

const ModalComponent = () => {
  const api = useApi<'pos.home.modal.render'>()
  const cart = useCartSubscription()

  const [isApplying, setIsApplying] = React.useState(false)
  const [isRemoving, setIsRemoving] = React.useState(false)
  const [successMessage, setSuccessMessage] = React.useState<string | undefined>(undefined)
  const [errorMessage, setErrorMessage] = React.useState<string | undefined>(undefined)

  const cartSubtotal = React.useMemo(() => {
    if (!cart.lineItems || cart.lineItems.length === 0) return 0
    return cart.lineItems.reduce((sum, item) => {
      if (item.properties?.[SURCHARGE_PROPERTY_KEY] === 'true') return sum
      return sum + parseFloat(String(item.price ?? 0)) * (item.quantity ?? 1)
    }, 0)
  }, [cart.lineItems])

  const cartIsEmpty = React.useMemo(
    () => !cart.lineItems || cart.lineItems.length === 0,
    [cart.lineItems],
  )

  const existingSurchargeUuid = React.useMemo(() => {
    const surchargeItem = cart.lineItems?.find(
      (item) => item.properties?.[SURCHARGE_PROPERTY_KEY] === 'true',
    )
    return surchargeItem?.uuid
  }, [cart.lineItems])

  const {
    mode,
    customValue,
    setCustomValue,
    changeMode,
    validation,
    surchargeAmount,
    surchargeLabel,
    reset,
  } = useSurcharge(cartSubtotal)

  const canApply = React.useMemo(() => {
    if (cartIsEmpty) return false
    if (isApplying) return false
    if (mode !== 'default' && !validation.isValid) return false
    if (surchargeAmount <= 0) return false
    return true
  }, [cartIsEmpty, isApplying, mode, validation.isValid, surchargeAmount])

  const handleApply = React.useCallback(async () => {
    if (!canApply) return

    setIsApplying(true)
    setSuccessMessage(undefined)
    setErrorMessage(undefined)

    try {
      if (existingSurchargeUuid) {
        await api.cart.removeLineItem(existingSurchargeUuid)
      }

      const lineItemUuid = await api.cart.addCustomSale({
        title: surchargeLabel,
        price: surchargeAmount.toFixed(2),
        quantity: 1,
        taxable: true,
      })

      await api.cart.addLineItemProperties(lineItemUuid, {
        [SURCHARGE_PROPERTY_KEY]: 'true',
      })

      setSuccessMessage(`${surchargeLabel}: $${surchargeAmount.toFixed(2)} applied`)
      reset()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to apply surcharge'
      setErrorMessage(message)
    } finally {
      setIsApplying(false)
    }
  }, [canApply, existingSurchargeUuid, api.cart, surchargeLabel, surchargeAmount, reset])

  const handleRemove = React.useCallback(async () => {
    if (!existingSurchargeUuid) return

    setIsRemoving(true)
    setSuccessMessage(undefined)
    setErrorMessage(undefined)

    try {
      await api.cart.removeLineItem(existingSurchargeUuid)
      setSuccessMessage('Surcharge removed')
      reset()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove surcharge'
      setErrorMessage(message)
    } finally {
      setIsRemoving(false)
    }
  }, [existingSurchargeUuid, api.cart, reset])

  return (
    <Navigator>
      <Screen name="Surcharge" title="Apply Surcharge">
        <ScrollView>
          {cartIsEmpty ? (
            <Stack direction="block" gap="4" paddingBlock="4">
              <Text variant="body" color="TextSubdued">
                Add items to the cart before applying a surcharge.
              </Text>
            </Stack>
          ) : (
            <SurchargeForm
              cartSubtotal={cartSubtotal}
              mode={mode}
              customValue={customValue}
              surchargeAmount={surchargeAmount}
              surchargeLabel={surchargeLabel}
              validationError={validation.error}
              isApplying={isApplying}
              canApply={canApply}
              hasExistingSurcharge={!!existingSurchargeUuid}
              isRemoving={isRemoving}
              successMessage={successMessage}
              errorMessage={errorMessage}
              onModeChange={changeMode}
              onCustomValueChange={setCustomValue}
              onApply={handleApply}
              onRemove={handleRemove}
              onDismissSuccess={() => setSuccessMessage(undefined)}
              onDismissError={() => setErrorMessage(undefined)}
            />
          )}
        </ScrollView>
      </Screen>
    </Navigator>
  )
}

export default reactExtension('pos.home.modal.render', () => <ModalComponent />)
