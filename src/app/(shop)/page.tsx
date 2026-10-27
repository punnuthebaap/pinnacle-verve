import { BestSellers } from "@/features/home/BestSellers";
import { Hero } from "@/features/home/Hero";
import { CollectionsBento, Community, Craftsmanship, Pairings, Pillars, Rooms, SizeGuideBanner, Testimonials } from "@/features/home/Sections";

// Section order follows the Figma homepage frame. The static shell prerenders; live prices stream in.
export default function Home() {
  return (
    <>
      <Hero />
      <Pillars />
      <CollectionsBento />
      <BestSellers />
      <Rooms />
      <Pairings />
      <Craftsmanship />
      <SizeGuideBanner />
      <Testimonials />
      <Community />
    </>
  );
}
