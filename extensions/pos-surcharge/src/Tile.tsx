import React from 'react';
import { reactExtension, useApi } from '@shopify/ui-extensions-react/point-of-sale';
import { Tile } from '@shopify/ui-extensions-react/point-of-sale';

const TileComponent = () => {
  const api = useApi<'pos.home.tile.render'>();

  return (
    <Tile
      title="Surcharge"
      subtitle="Apply surcharge to cart"
      onPress={() => {
        api.action.presentModal();
      }}
      enabled
    />
  );
};

export default reactExtension('pos.home.tile.render', () => <TileComponent />);
