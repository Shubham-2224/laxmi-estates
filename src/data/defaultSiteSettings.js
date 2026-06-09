export const defaultSiteSettings = {
  company: {
    name: "Laxmi Estate",
    tagline: "Premium Realty",
  },
  hero: {
    tagline: "Welcome to Laxmi Estate",
    title: "Find Your Dream Property",
    titleHighlight: "with Laxmi Estate",
    subtitle:
      "Trusted Real Estate Solutions for Buying, Selling, and Renting Properties",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80",
    cta1: "Explore Properties",
    cta2: "Contact Us",
  },
  contact: {
    phonePrimary: "7219429987",
    phoneSecondary: "9011787494",
    email: "info@laxmiestate.com",
    addressLine1: "27, Nandini Nagar",
    addressLine2: "Garkheda Parisar",
    city: "Sambhaji Nagar, Maharashtra 431005",
    country: "India",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=27,+Nandini+Nagar,+Garkheda+Parisar,+Sambhaji+Nagar,+Maharashtra&hl=en&z=16&output=embed",
  },
  about: {
    subtitle: "About Us",
    title: "Building Trust in\nReal Estate",
    paragraph1:
      "Founded in 2010, Laxmi Estate has grown into one of India's most trusted real estate agencies. We specialize in residential properties, commercial spaces, plots, land sales, rentals, and comprehensive property consulting services across Sambhaji Nagar and surrounding regions.",
    paragraph2:
      "Our team of 50+ seasoned professionals combines deep local market knowledge with a client-first approach, ensuring every transaction is transparent, efficient, and rewarding.",
    mission:
      "To make property ownership accessible and stress-free through integrity, expertise, and innovation.",
    vision:
      "To be India's most respected real estate brand, setting benchmarks in service excellence.",
    team: "50+ certified real estate professionals, legal advisors, and market analysts dedicated to your success.",
    yearsExperience: 15,
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80",
  },
  stats: [
    { label: "Properties Sold", value: 850, suffix: "+" },
    { label: "Happy Clients", value: 620, suffix: "+" },
    { label: "Years of Experience", value: 15, suffix: "+" },
    { label: "Areas Covered", value: 25, suffix: "+" },
  ],
};

export function formatPhone(num) {
  const s = String(num).replace(/\D/g, "");
  if (s.length === 10) return `+91 ${s.slice(0, 5)} ${s.slice(5)}`;
  return `+91 ${s}`;
}
