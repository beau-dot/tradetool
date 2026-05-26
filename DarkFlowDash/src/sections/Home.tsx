import Navigation from './Navigation';
import Hero from './Hero';
import Ticker from './Ticker';
import Features from './Features';
import Pricing from './Pricing';
import Testimonials from './Testimonials';
import CTABanner from './CTABanner';
import Footer from './Footer';

export default function Home() {
  return (
    <>
      <Navigation />
      <Hero />
      <Ticker />
      <Features />
      <Pricing />
      <Testimonials />
      <CTABanner />
      <Footer />
    </>
  );
}
