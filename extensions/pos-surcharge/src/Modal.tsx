import React, { useState, useCallback, useMemo } from 'react';
import {
  Navigator,
  Screen,
  ScrollView,
  Text,
  Stack,
} from '@shopify/ui-extensions-react/point-of-sale';
import {
  reactExtension,
  useApi,
  useCartSubscription,
} from '@shopify/ui-extensions-react/point-of-sale';
import { SurchargeForm } from './components/SurchargeForm';
import { useSurchargeCalculation } from './hooks/useSurchargeCalculation';

const SURCHARGE_PROPERTY_KEY = '_surcharge';

const ModalComponent = () => {
  const api = useApi<'pos.home.modal.render'>();
  const cart = useCartSubscription();

  const [isApplying, setIsApplying] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);

  const cartSubtotal = useMemo(() => {
    const rawSubtotal = parseFloat(cart.subtotal) || 0;
    const existingSurcharge = cart.lineItems.find(
      (item) => item.properties[SURCHARGE_PROPERTY_KEY] === 'true',
    );
    const surchargeValue = existingSurcharge
      ? (existingSurcharge.price ?? 0) * existingSurcharge.quantity
      : 0;
    return Math.max(0, rawSubtotal - surchargeValue);
  }, [cart.subtotal, cart.lineItems]);

  const cartIsEmpty = useMemo(() => {
    const realItems = cart.lineItems.filter(
      (item) => item.properties[SURCHARGE_PROPERTY_KEY] !== 'true',
    );
    return realItems.length === 0;
  }, [cart.lineItems]);

  const existingSurchargeUuid = useMemo(() => {
    const surchargeItem = cart.lineItems.find(
      (item) => item.properties[SURCHARGE_PROPERTY_KEY] === 'true',
    );
    return surchargeItem?.uuid;
  }, [cart.lineItems]);

  const {
    mode,
    customValue,
    setCustomValue,
    changeMode,
    validation,
    surchargeAmount,
    surchargeLabel,
    reset,
  } = useSurchargeCalculation(cartSubtotal);

  const canApply = useMemo(() => {
    if (cartIsEmpty) return false;
    if (isApplying) return false;
    if (mode !== 'default' && !validation.isValid) return false;
    if (surchargeAmount <= 0) return false;
    return true;
  }, [cartIsEmpty, isApplying, mode, validation.isValid, surchargeAmount]);

  const handleApply = useCallback(async () => {
    if (!canApply) return;

    setIsApplying(true);
    setSuccessMessage(undefined);
    setErrorMessage(undefined);

    try {
      if (existingSurchargeUuid) {
        await api.cart.removeLineItem(existingSurchargeUuid);
      }

      const lineItemUuid = await api.cart.addCustomSale({
        title: surchargeLabel,
        price: surchargeAmount.toFixed(2),
        quantity: 1,
        taxable: true,
      });

      await api.cart.addLineItemProperties(lineItemUuid, {
        [SURCHARGE_PROPERTY_KEY]: 'true',
      });

      setSuccessMessage(`${surchargeLabel}: $${surchargeAmount.toFixed(2)} applied`);
      reset();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to apply surcharge';
      setErrorMessage(message);
    } finally {
      setIsApplying(false);
    }
  }, [canApply, existingSurchargeUuid, api.cart, surchargeLabel, surchargeAmount, reset]);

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
              onModeChange={changeMode}
              onCustomValueChange={setCustomValue}
              onApply={handleApply}
              canApply={canApply}
              successMessage={successMessage}
              onDismissSuccess={() => setSuccessMessage(undefined)}
              errorMessage={errorMessage}
              onDismissError={() => setErrorMessage(undefined)}
            />
          )}
        </ScrollView>
      </Screen>
    </Navigator>
  );
};

export default reactExtension('pos.home.modal.render', () => <ModalComponent />);
