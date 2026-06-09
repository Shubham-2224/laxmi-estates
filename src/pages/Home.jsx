import { useState } from "react";
import Hero from "../components/Hero";
import PropertySearch from "../components/PropertySearch";
import FeaturedProperties from "../components/FeaturedProperties";
import WhyChooseUs from "../components/WhyChooseUs";
import Statistics from "../components/Statistics";
import Services from "../components/Services";
import About from "../components/About";
import Testimonials from "../components/Testimonials";
import PropertyCategories from "../components/PropertyCategories";
import Contact from "../components/Contact";
import SellProperty from "../components/SellProperty";
import { useProperties } from "../context/PropertyContext";

export default function Home() {
  const [filters, setFilters] = useState(null);
  const { properties } = useProperties();

  return (
    <>
      <Hero />
      <PropertySearch onSearch={setFilters} />
      <FeaturedProperties
        properties={properties.filter((p) => p.featured)}
        filters={filters}
        limit={6}
        totalCount={properties.length}
        showViewAll
      />
      <WhyChooseUs />
      <Statistics />
      <Services />
      <PropertyCategories />
      <About />
      <Testimonials />
      <SellProperty />
      <Contact />
    </>
  );
}
