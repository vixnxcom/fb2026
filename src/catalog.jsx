import { paymentVariants } from '../shared/pricing.js';
import heroImage from './assets/hero.jpeg';
import pinkImage from './assets/pink256.webp';
import silverImage from './assets/silver1tb.webp';
import goldImage from './assets/gold2tb.webp';

const variantImages = {
  'OTG-4IN1-256': pinkImage,
  'OTG-4IN1-1TB': silverImage,
  'OTG-4IN1-2TB': goldImage,
};

export const products = [
  {
    slug: '4-in-1-otg-flash-drive',
    name: '4-in-1 OTG Flash Drive',
    heroImage,
    summary: 'One drive with four connector types for moving files between compatible phones, tablets and computers.',
    variants: paymentVariants.map((variant) => ({ ...variant, image: variantImages[variant.sku] })),
  },
];

export const findSku = (sku) => {
  for (const product of products) {
    const variant = product.variants.find((variant) => variant.sku === sku);
    if (variant) return { product, variant };
  }
};

export const naira = (amount) => amount === null
  ? 'Price on request'
  : new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);
