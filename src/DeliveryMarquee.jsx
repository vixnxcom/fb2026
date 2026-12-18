import { useState } from 'react';

const messages = [
  'Same-day delivery available for Abuja residents',
  'Next-day shipping available for customers elsewhere in Nigeria',
];

export default function DeliveryMarquee() {
  const [motionEnabled, setMotionEnabled] = useState(false);

  return (
    <section className="bg-[#000000]">
      <div className="wrap py-3">
        <div className="delivery-marquee">
          <p className="sr-only">{messages.join('. ')}.</p>
          <div className={'delivery-marquee-track' + (motionEnabled ? ' is-playing' : '')} aria-hidden="true">
            {Array.from({ length: 2 }, (_, index) => (
              <div className="delivery-marquee-group" key={index}>
                {messages.map((message) => (
                  <span className="delivery-marquee-message" key={message}>
                    <span className="delivery-marquee-dot" />
                    <span>{message}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
          <button type="button" className="delivery-motion-toggle" onClick={() => setMotionEnabled(!motionEnabled)} aria-pressed={motionEnabled}>
            {motionEnabled ? 'Pause scrolling' : 'Enable scrolling'}
          </button>
        </div>
      </div>
    </section>
  );
}