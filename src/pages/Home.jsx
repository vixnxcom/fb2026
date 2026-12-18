import { useRef, useState } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products } from '../catalog';
import { config } from '../config';
import { waLink, useTitle } from '../lib';
import { ProductCard, ProductImage } from '../ui';
import { capacity, connect, transfer, affordable, four, convenient, portable, size, otgVideo, videoThumbnail } from '../assets/index.js';

const benefits = [
  { title: 'Affordable', image: affordable },
  { title: 'Four-in-one', image: four },
  { title: 'Convenient', image: convenient },
  { title: 'Portable', image: portable },
  { title: 'Your size', image: size },
];
const steps = [
  { title: 'Choose your capacity', description: 'Pick the storage size that suits the files you want to carry.', icon: capacity },
  { title: 'Connect your drive', description: 'Connect it to a compatible phone, tablet, or computer.', icon: connect },
  { title: 'Transfer your files', description: 'Move and access files between your compatible devices.', icon: transfer },
];

export default function Home() {
  useTitle('4-in-1 OTG Flash Drive Nigeria');
  const product = products[0];
  const videoRef = useRef(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  return (
    <>
      <div className="wrap pt-3">
          <div className="delivery-marquee  bg-[#00000] py-3" aria-label="Same-day delivery is available for Abuja residents. Next-day shipping is available for customers elsewhere in Nigeria.">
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

      <section className="wrap grid items-center gap-8 py-8 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl bg-black shadow-lg">
          <video ref={videoRef} controls playsInline preload="metadata" poster={videoThumbnail} onPlay={() => setVideoPlaying(true)} onPause={() => setVideoPlaying(false)} onEnded={() => setVideoPlaying(false)} className="block aspect-square w-full bg-black object-cover" aria-label="Watch the OTG drive video">
            <source src={otgVideo} type="video/mp4" />
            Your browser does not support embedded video.
          </video>
          {!videoPlaying && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <button type="button" onClick={() => videoRef.current?.play()} className="pointer-events-auto grid size-20 place-items-center rounded-full border-2 border-white/90 bg-black/55 text-white shadow-xl backdrop-blur-sm transition hover:scale-105 hover:bg-[#e80082]/90" aria-label="Play OTG drive video">
                <Play size={32} fill="currentColor" className="ml-1" />
              </button>
            </div>
          )}
        </div>
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-forest/60">PRODUCT VIDEO</p>
          <h2 className="h2 mt-3">See the OTG drive in action</h2>
          <p className="mt-4 max-w-md text-lg">Watch how the drive helps add storage and move files between compatible devices.</p>
        </div>
      </section>

      <section className="wrap">
        <h2 className="h2">Choose your capacity</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {product.variants.map((variant) => <ProductCard key={variant.sku} product={product} sku={variant.sku} />)}
        </div>
      </section>

      <section className="mt-14 bg-[#000000] py-6">
        <div className="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {benefits.map(({ title, image }) => (
            <div className="overflow-hidden rounded-2xl bg-white" key={title}>
              <img src={image} alt={title} className="block aspect-[3/2] h-full w-full object-cover" loading="lazy" />
            </div>
          ))}
        </div>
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
          {[
            'Quality you can trust',
            'Our rates are much cheaper than anywhere else',
            'Make your Order seamlessly in a few clicks ',
            'Same-day delivery in Abuja; next-day shipping elsewhere in Nigeria',
          ].map((benefit) => (
            <li key={benefit} className="flex items-start gap-2">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-green-600" aria-hidden="true" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
