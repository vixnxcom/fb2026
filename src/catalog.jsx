import heroImage from './assets/hero.jpeg';
import pinkImage from './assets/pink256.webp';
import silverImage from './assets/silver1tb.webp';
import goldImage from './assets/gold2tb.webp';

export const products = [
    {
        slug: '4-in-1-otg-flash-drive',
        name: '4-in-1 OTG Flash Drive',
        heroImage,
        summary: 'One drive with four connector types for moving files between compatible phones, tablets and computers.',
        variants: [
            { sku: 'OTG-4IN1-256', capacity: '256GB', image: pinkImage, price: 21500, regularPrice: 43000, inStock: true },
            { sku: 'OTG-4IN1-1TB', capacity: '1TB', image: silverImage, price: 26500, regularPrice: 53000, inStock: true },
            { sku: 'OTG-4IN1-2TB', capacity: '2TB', image: goldImage, price: 31500, regularPrice: 63000, inStock: true },
        ],
    },
];
export const findSku = (sku) => {
    for (const product of products) {
        const variant = product.variants.find((v) => v.sku === sku);
        if (variant)
            return { product, variant };
    }
};
export const naira = (n) => n === null ? 'Price on request' : new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n);

