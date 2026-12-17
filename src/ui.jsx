import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { naira } from './catalog';

export function ProductImage({ product, image, className = '' }) {
  const src = image ?? product.image;
  if (src) {
    return <img src={src} alt={product.name} className={`aspect-square w-full rounded-2xl bg-white object-contain ${className}`} />;
  }

  return (
    <div className={`flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-2xl bg-sage/30 ${className}`}>
      <svg viewBox="0 0 120 48" className="w-1/2" aria-hidden="true">
        <rect x="24" y="8" width="72" height="32" rx="8" fill="#17251D" />
        <rect x="6" y="16" width="18" height="16" rx="2" fill="#7d8f7c" />
        <rect x="96" y="18" width="18" height="12" rx="5" fill="#7d8f7c" />
      </svg>
      <span className="text-xs font-medium text-forest/60">Product photo coming soon</span>
    </div>
  );
}

export function Price({ variant }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-2xl font-extrabold leading-none tracking-tight text-[#ec0082]">{naira(variant.price)}</span>
        {variant.regularPrice != null && (
          <del className="text-sm font-medium text-ink/50">{naira(variant.regularPrice)}</del>
        )}
      </div>
      {variant.regularPrice != null && (
        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-black/5 via-black/10 to-black/5 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
          Limited offer · <strong className="font-black text-[#e80082]">50%</strong> off
        </span>
      )}
    </div>
  );
}

export function ProductCard({ product, sku }) {
  const variant = product.variants.find((item) => item.sku === sku);
  return (
    <article className="card flex flex-col gap-3">
      <ProductImage product={product} image={variant.image} />
      <div>
        <p className="text-2xl font-extrabold text-forest">{variant.capacity}</p>
        <p className="text-sm">{product.name}</p>
        <div className="mt-1"><Price variant={variant} /></div>
        <p className="text-sm text-ink/60">{variant.inStock ? 'Available in store' : 'Out of stock'}</p>
      </div>
      <Link to={`/products/${product.slug}?sku=${variant.sku}`} className="btn-outline mt-auto">View product</Link>
    </article>
  );
}

export function Quantity({ value, onChange }) {
  return (
    <div className="inline-flex items-center rounded-full border border-forest/20 bg-white">
      <button type="button" aria-label="Decrease quantity" className="grid size-11 cursor-pointer place-items-center disabled:opacity-30" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={16} /></button>
      <span className="w-8 text-center font-bold" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" className="grid size-11 cursor-pointer place-items-center disabled:opacity-30" disabled={value >= 99} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
    </div>
  );
}
