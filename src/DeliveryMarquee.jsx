export default function DeliveryMarquee() {
  return (
    <section className="bg-[#000000]">
      <div className="wrap py-3">
        <div className="delivery-marquee" aria-label="Same-day delivery is available for Abuja residents. Next-day shipping is available for customers elsewhere in Nigeria.">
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
    </section>
  );
}
