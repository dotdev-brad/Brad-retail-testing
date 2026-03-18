import React from 'react'
import {
  Tile,
  reactExtension,
  useApi
} from '@shopify/ui-extensions-react/point-of-sale'
import { DISCOUNT_TITLE } from './useLoyaltyPoints'

const SUBTITLE_DEFAULT = 'Look up customer points'
const SUBTITLE_APPLIED = 'Loyalty discount applied'

const TileComponent = () => {
  const api = useApi()
  const [hasDiscount, setHasDiscount] = React.useState(false)

  const checkForDiscount = React.useCallback(async () => {
    try {
      const cart = await api.cart.fetch()
      const applied = cart?.discounts?.some(
        (d) => d.title === DISCOUNT_TITLE
      )
      setHasDiscount(applied || false)
    } catch {
      setHasDiscount(false)
    }
  }, [api.cart])

  React.useEffect(() => {
    checkForDiscount()
    const unsubscribe = api.cart.subscribeTo('update', checkForDiscount)
    return unsubscribe
  }, [api.cart, checkForDiscount])

  return (
    <Tile
      title="Loyalty Points"
      subtitle={hasDiscount ? SUBTITLE_APPLIED : SUBTITLE_DEFAULT}
      onPress={() => {
        api.action.presentModal()
      }}
      enabled
    />
  )
}

export default reactExtension('pos.home.tile.render', () => {
  return <TileComponent />
})
