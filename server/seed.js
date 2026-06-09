import { demoProperties } from "./demoProperties.js";

export const defaultPlans = [
  {
    id: "silver",
    name: "Silver Plan",
    price: 99,
    propertyLimit: 10,
    color: "from-gray-400 to-gray-500",
    features: ["View 10 property details", "Seller & builder contact info", "Valid until views used"],
  },
  {
    id: "gold",
    name: "Gold Plan",
    price: 199,
    propertyLimit: 25,
    color: "from-yellow-500 to-amber-600",
    features: ["View 25 property details", "Seller & builder contact info", "Priority support"],
  },
  {
    id: "diamond",
    name: "Diamond Plan",
    price: 299,
    propertyLimit: 30,
    color: "from-cyan-400 to-blue-600",
    features: ["View 30 property details", "Seller & builder contact info", "Premium access"],
  },
];

export const defaultData = {
  properties: demoProperties,
  plans: defaultPlans,
  users: [],
  subscriptionLogs: [],
  settings: {
    company: { name: "Laxmi Estate", tagline: "Premium Realty" },
    hero: {
      tagline: "Welcome to Laxmi Estate",
      title: "Find Your Dream Property",
      titleHighlight: "with Laxmi Estate",
      subtitle: "Trusted Real Estate Solutions for Buying, Selling, and Renting Properties",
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
        "Founded in 2010, Laxmi Estate has grown into one of India's most trusted real estate agencies across Sambhaji Nagar and surrounding regions.",
      paragraph2:
        "Our team of seasoned professionals combines deep local market knowledge with a client-first approach.",
      mission: "To make property ownership accessible and stress-free through integrity and expertise.",
      vision: "To be India's most respected real estate brand, setting benchmarks in service excellence.",
      team: "50+ certified real estate professionals dedicated to your success.",
      yearsExperience: 15,
      image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80",
    },
    stats: [
      { label: "Properties Sold", value: 850, suffix: "+" },
      { label: "Happy Clients", value: 620, suffix: "+" },
      { label: "Years of Experience", value: 15, suffix: "+" },
      { label: "Areas Covered", value: 25, suffix: "+" },
    ],
    servicesSection: {
      subtitle: "What We Offer",
      title: "Our Services",
      description: "Comprehensive real estate solutions tailored to your unique needs and aspirations.",
    },
  },
  services: [
    {
      id: 1,
      title: "Property Buying",
      description:
        "Find your perfect home with our curated selection and expert guidance through every step.",
      icon: "",
    },
    {
      id: 2,
      title: "Property Selling",
      description:
        "Maximize your property value with strategic marketing and our extensive buyer network.",
      icon: "",
    },
    {
      id: 3,
      title: "Property Rentals",
      description:
        "Seamless rental solutions for tenants and landlords with verified listings and legal support.",
      icon: "",
    },
    {
      id: 4,
      title: "Investment Consulting",
      description:
        "Data-driven investment advice to help you build a profitable real estate portfolio.",
      icon: "",
    },
    {
      id: 5,
      title: "Property Valuation",
      description:
        "Accurate market valuations backed by comprehensive research and local expertise.",
      icon: "",
    },
    {
      id: 6,
      title: "Documentation Assistance",
      description:
        "End-to-end legal documentation support ensuring smooth and compliant transactions.",
      icon: "",
    },
  ],
  inquiries: [],
  pendingListings: [],
  listingLogs: [],
};