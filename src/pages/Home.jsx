import { Link } from 'react-router-dom';
import { products } from '../catalog';
import { config } from '../config';
import { waLink, useTitle } from '../lib';
import { ProductCard, ProductImage } from '../ui';
import { capacity, connect, transfer } from '../assets/index.js';

const benefits = [
  ['Four-in-one', 'Four connector types on a single drive.'],
  ['Convenient', 'Move files between compatible devices.'],
  ['Portable', 'Carry your storage with you.'],
  ['Your size', '256GB, 1TB or 2TB.'],
];

const steps = [
  { title: 'Choose your capacity', description: 'Pick the storage size that suits the files you want to carry.', icon: capacity },
  { title: 'Connect your drive', description: 'Connect it to a compatible phone, tablet, or computer.', icon: connect },
  { title: 'Transfer your files', description: 'Move and access files between your compatible devices.', icon: transfer },
];

export default function Home() {
  useTitle('4-in-1 OTG Flash Drive Nigeria');
  const product = products[0];

  return (
    <>
      <div className="wrap pt-3">
          <div className="delivery-marquee  bg-[#fff] py-3" aria-label="Same-day delivery is available for Abuja residents. Next-day shipping is available for customers elsewhere in Nigeria.">
            <p className="sr-only">Same-day delivery available for Abuja residents. Next-day shipping available for customers elsewhere within Nigeria.</p>
            <div className="delivery-marquee-track" aria-hidden="true">
              {Array.from({ length: 2 }, (_, index) => (
                <div className="delivery-marquee-group" key={index}>
                  <span>Same-day delivery available for Abuja residents</span>
                  <span className="delivery-marquee-dot" />
                  <span>Next-day shipping available for customers elsewhere in Nigeria</span>
                </div>
              ))}
            </div>
          </div>
      </div>

      <section className="wrap grid items-center gap-8 py-10 md:grid-cols-2 md:py-16">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-forest/60">SMART STORAGE</p>
          <h1 className="mt-3 text-4xl leading-tight font-extrabold tracking-tight text-forest sm:text-5xl">
            Your files. Your devices. One drive.
          </h1>
          <p className="mt-4 max-w-md text-lg">
            A versatile 4-in-1 storage solution for compatible smartphones, tablets and computers.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-primary">Shop now</Link>
            <a href={waLink(`Hello ${config.brand}, I am interested in the ${product.name}.`)} target="_blank" rel="noreferrer" className="btn-outline">
              Order on WhatsApp
            </a>
          </div>

        </div>
        <ProductImage product={product} image={product.heroImage} />
      </section>

      <section className="wrap">
        <h2 className="h2">Choose your capacity</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {product.variants.map((variant) => <ProductCard key={variant.sku} product={product} sku={variant.sku} />)}
        </div>
      </section>

      <section className="wrap mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map(([title, description]) => (
          <div className="card" key={title}>
            <h3 className="font-extrabold text-forest">{title}</h3>
            <p className="mt-1 text-sm">{description}</p>
          </div>
        ))}
      </section>

      <section className="wrap mt-14">
        <h2 className="h2">How it works</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <li className="card border border-forest/10 p-6 transition hover:-translate-y-1 hover:shadow-lg" key={step.title}>
              <span className="grid size-16 place-items-center rounded-2xl bg-[#f9edf4] p-3">
                <img src={step.icon} alt="" className="size-10 object-contain" />
              </span>
              <h3 className="mt-6 text-lg font-extrabold text-forest">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/70">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap mt-14">
        <h2 className="h2">Why shop with us</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          <li>✓ Order directly on WhatsApp</li>
          <li>✓ Same-day delivery in Abuja; next-day shipping elsewhere in Nigeria</li>
          <li>✓ Help before and after you order</li>
        </ul>
      </section>
    </>
  );
}
