import type { ImageSourcePropType } from 'react-native';

export const PRODUCT_IMAGES: Record<string, ImageSourcePropType> = {
  'purifier-wall-white.jpg': require('../../assets/products/purifier-wall-white.jpg'),
  'purifier-copper-black.jpg': require('../../assets/products/purifier-copper-black.jpg'),
  'purifier-undersink.jpg': require('../../assets/products/purifier-undersink.jpg'),
  'purifier-undersink-pro.jpg': require('../../assets/products/purifier-undersink-pro.jpg'),
  'purifier-commercial.jpg': require('../../assets/products/purifier-commercial.jpg'),
  'purifier-commercial-100.jpg': require('../../assets/products/purifier-commercial-100.jpg'),
  'purifier-gravity.jpg': require('../../assets/products/purifier-gravity.jpg'),
  'dispenser-bottom-load.jpg': require('../../assets/products/dispenser-bottom-load.jpg'),
  'dispenser-top-load.jpg': require('../../assets/products/dispenser-top-load.jpg'),
  'dispenser-tabletop.jpg': require('../../assets/products/dispenser-tabletop.jpg'),
  'cooler-stainless.jpg': require('../../assets/products/cooler-stainless.jpg'),
  'pump-100gpd.jpg': require('../../assets/products/pump-100gpd.jpg'),
  'pump-300gpd.jpg': require('../../assets/products/pump-300gpd.jpg'),
  'pump-solenoid-valve.jpg': require('../../assets/products/pump-solenoid-valve.jpg'),
  'filter-ro-membrane.jpg': require('../../assets/products/filter-ro-membrane.jpg'),
  'filter-pp-sediment.jpg': require('../../assets/products/filter-pp-sediment.jpg'),
  'filter-carbon-cto.jpg': require('../../assets/products/filter-carbon-cto.jpg'),
  'filter-alkaline-mineral.jpg': require('../../assets/products/filter-alkaline-mineral.jpg'),
  'filter-uv-lamp.jpg': require('../../assets/products/filter-uv-lamp.jpg'),
  'filter-uf-membrane.jpg': require('../../assets/products/filter-uf-membrane.jpg'),
  'spare-smps-adapter.jpg': require('../../assets/products/spare-smps-adapter.jpg'),
  'spare-tds-meter.jpg': require('../../assets/products/spare-tds-meter.jpg'),
  'spare-ro-faucet.jpg': require('../../assets/products/spare-ro-faucet.jpg'),
  'spare-filter-housing.jpg': require('../../assets/products/spare-filter-housing.jpg'),
  'spare-connectors-kit.jpg': require('../../assets/products/spare-connectors-kit.jpg'),
  'spare-storage-tank.jpg': require('../../assets/products/spare-storage-tank.jpg'),
};

export function getProductImage(imageFile: string): ImageSourcePropType {
  return (
    PRODUCT_IMAGES[imageFile] || PRODUCT_IMAGES['purifier-wall-white.jpg']
  );
}
