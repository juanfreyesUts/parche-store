import { Navbar } from '../components/layout/Navbar.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { Hero } from '../components/sections/Hero.jsx';
import { Categories } from '../components/sections/Categories.jsx';
import { FeaturedProducts } from '../components/sections/FeaturedProducts.jsx';
import { Story } from '../components/sections/Story.jsx';
import { Newsletter } from '../components/sections/Newsletter.jsx';
import { CartDrawer } from '../components/cart/CartDrawer.jsx';

export function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Categories />
        <FeaturedProducts />
        <Story />
        <Newsletter />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
