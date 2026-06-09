const UNSPLASH = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

const UNIQUE_PHOTOS = [
  "1600585154340-be6161a56a0c",
  "1600607687939-ce8a6c25118c",
  "1613490493576-7fde63acd811",
  "1600596542815-ffad4c1539a9",
  "1605276374104-dee2a0ed3cd7",
  "1600585154526-b3d4f7cb9326",
  "1600047509807-ba139f581294",
  "1600210492486-724fe5c67fb0",
  "1600566753190-17f0baa2a6a3",
  "1512917774080-9991f1c4c750",
  "1605146761519-7701aafaeb20",
  "1600607687644-c7171b42498f",
  "1600585152915-d208bec110a3",
  "1564013799919-ab600027ffc6",
  "1570129477492-45c003edd2be",
  "1560448204-e02f11c2d0e2",
  "1522708323590-d24dbb6b0267",
  "1502672265066-1094bf109a92",
  "1493809842364-78817add7ffb",
  "1554995207-c18c203602cb",
  "1567767291170-23aa2f0e2c08",
  "1571055107559-3e76773ff12c",
  "1518780664697-55e097ad564e",
  "1582268611958-ebfd161ef9cf",
  "1600607688969-eb9d91d23106",
  "1600047509358-609079da3a86",
  "1613977257592-4871f6631dfa",
  "1605146761529-2f8cff875b9b",
  "1605276373963-3a9b9668a2b2",
  "1480074569578-3fb6a719bf0a",
  "1505843513577-59bb5aced0f2",
  "1513584684374-889bab48a9d5",
  "1523217582562-09d0def993a6",
  "1545324418-c1d3c7a038c2",
  "1558036117-15c29a9601cb",
  "1560185127-5f0bb1866bb6",
  "1560448204-603b3fc33ddc",
  "1572120360610-e3796842fd2d",
  "1582407947304-f606726688ae",
  "1598928508271-d3a061b25e8a",
  "1628740801042-d9a59b4e4e59",
  "1600585154772-79726395788a",
  "1600585154365-1555422536e1f",
  "1600047509783-784a8e4fd4ec",
  "1600566752355-fcf081d3e5e7",
  "1600585154911-4d1629f1fc00",
  "1600607687929-79026025e71a",
  "1568605114966-9cb6973792af",
  "1600607688958-0823db4b1eee",
  "1600585153526-0833a48a0bde",
];

const LOCATIONS = [
  "Garkheda Parisar, Sambhaji Nagar",
  "Nandini Nagar, Garkheda",
  "CIDCO, Sambhaji Nagar",
  "Beed Bypass Road, Sambhaji Nagar",
  "Paithan Gate, Sambhaji Nagar",
  "Jalna Road, Sambhaji Nagar",
  "Prozone Mall Area, Sambhaji Nagar",
  "Kranti Chowk, Sambhaji Nagar",
  "Ulka Nagari, Sambhaji Nagar",
  "Shahnoor Miya Dargah Road, Sambhaji Nagar",
  "Chetna Nagar, Sambhaji Nagar",
  "Hudco Colony, Sambhaji Nagar",
  "Osmanpura, Sambhaji Nagar",
  "Adgaon Naka, Sambhaji Nagar",
  "Chikalthana, Sambhaji Nagar",
  "Satara Parisar, Sambhaji Nagar",
  "Vaijapur Road, Sambhaji Nagar",
  "MIDC Waluj, Sambhaji Nagar",
  "Town Center, Sambhaji Nagar",
  "Garkheda, Aurangabad",
];

const SELLERS = [
  { sellerName: "Rajesh Patil", sellerPhone: "7219429987", sellerEmail: "rajesh@laxmiestate.com", builderName: "Laxmi Constructions", builderPhone: "9011787494", builderEmail: "builder@laxmi.com" },
  { sellerName: "Priya Deshmukh", sellerPhone: "9011787494", sellerEmail: "priya@laxmiestate.com", builderName: "Nandini Developers", builderPhone: "7219429987", builderEmail: "nandini@build.com" },
  { sellerName: "Amit Kulkarni", sellerPhone: "9876543210", sellerEmail: "amit@laxmiestate.com", builderName: "CIDCO Builders", builderPhone: "9123456780", builderEmail: "cidco@build.com" },
  { sellerName: "Sneha Jadhav", sellerPhone: "9988776655", sellerEmail: "sneha@laxmiestate.com", builderName: "Maharashtra Homes", builderPhone: "8877665544", builderEmail: "mhomes@build.com" },
  { sellerName: "Vikram More", sellerPhone: "7766554433", sellerEmail: "vikram@laxmiestate.com", builderName: "Aurangabad Realty", builderPhone: "6655443322", builderEmail: "aurrealty@build.com" },
];

const RESIDENTIAL = [
  { title: "Laxmi Heights Premium 3BHK", category: "Apartments", beds: 3, baths: 2, area: "1,450 sq.ft", price: "₹85 Lakh", priceValue: 8500000 },
  { title: "Nandini Nagar Luxury Villa", category: "Luxury Villas", beds: 4, baths: 4, area: "2,800 sq.ft", price: "₹1.35 Cr", priceValue: 13500000 },
  { title: "Sunrise Residency 2BHK", category: "Apartments", beds: 2, baths: 2, area: "980 sq.ft", price: "₹52 Lakh", priceValue: 5200000 },
  { title: "Green Valley Bungalow", category: "Luxury Villas", beds: 5, baths: 5, area: "3,200 sq.ft", price: "₹1.85 Cr", priceValue: 18500000 },
  { title: "CIDCO Smart Homes 3BHK", category: "Apartments", beds: 3, baths: 3, area: "1,650 sq.ft", price: "₹95 Lakh", priceValue: 9500000 },
  { title: "Paithan Gate Family Home", category: "Residential Properties", beds: 3, baths: 2, area: "1,800 sq.ft", price: "₹78 Lakh", priceValue: 7800000 },
  { title: "Jalna Road Penthouse", category: "Apartments", beds: 4, baths: 3, area: "2,100 sq.ft", price: "₹1.15 Cr", priceValue: 11500000 },
  { title: "Ulka Nagari Row House", category: "Residential Properties", beds: 3, baths: 3, area: "1,550 sq.ft", price: "₹72 Lakh", priceValue: 7200000 },
  { title: "Chetna Nagar Studio Plus", category: "Apartments", beds: 1, baths: 1, area: "650 sq.ft", price: "₹38 Lakh", priceValue: 3800000 },
  { title: "Hudco Premium 4BHK", category: "Apartments", beds: 4, baths: 4, area: "2,400 sq.ft", price: "₹1.45 Cr", priceValue: 14500000 },
  { title: "Osmanpura Heritage Villa", category: "Luxury Villas", beds: 4, baths: 3, area: "2,600 sq.ft", price: "₹1.25 Cr", priceValue: 12500000 },
  { title: "Satara Parisar 2BHK Flat", category: "Apartments", beds: 2, baths: 1, area: "890 sq.ft", price: "₹48 Lakh", priceValue: 4800000 },
  { title: "Town Center Duplex", category: "Residential Properties", beds: 3, baths: 3, area: "1,750 sq.ft", price: "₹88 Lakh", priceValue: 8800000 },
  { title: "Chikalthana Garden Villa", category: "Luxury Villas", beds: 5, baths: 4, area: "3,500 sq.ft", price: "₹2.10 Cr", priceValue: 21000000 },
  { title: "Kranti Chowk Compact 1BHK", category: "Apartments", beds: 1, baths: 1, area: "520 sq.ft", price: "₹32 Lakh", priceValue: 3200000 },
  { title: "Beed Bypass Skyline Tower", category: "Apartments", beds: 3, baths: 2, area: "1,380 sq.ft", price: "₹82 Lakh", priceValue: 8200000 },
  { title: "Prozone Lake View 3BHK", category: "Apartments", beds: 3, baths: 3, area: "1,720 sq.ft", price: "₹98 Lakh", priceValue: 9800000 },
  { title: "Adgaon Farmhouse Villa", category: "Luxury Villas", beds: 4, baths: 3, area: "2,900 sq.ft", price: "₹1.55 Cr", priceValue: 15500000 },
  { title: "Vaijapur Road Independent House", category: "Residential Properties", beds: 3, baths: 2, area: "1,600 sq.ft", price: "₹68 Lakh", priceValue: 6800000 },
  { title: "MIDC Waluj Executive Flat", category: "Apartments", beds: 2, baths: 2, area: "1,050 sq.ft", price: "₹55 Lakh", priceValue: 5500000 },
  { title: "Shahnoor Miya Premium 3BHK", category: "Apartments", beds: 3, baths: 2, area: "1,420 sq.ft", price: "₹79 Lakh", priceValue: 7900000 },
  { title: "Garkheda Elite Residency", category: "Apartments", beds: 4, baths: 3, area: "2,050 sq.ft", price: "₹1.08 Cr", priceValue: 10800000 },
  { title: "Nandini Enclave Villa", category: "Luxury Villas", beds: 4, baths: 4, area: "2,750 sq.ft", price: "₹1.42 Cr", priceValue: 14200000 },
  { title: "CIDCO Phase 2 Row House", category: "Residential Properties", beds: 3, baths: 2, area: "1,480 sq.ft", price: "₹74 Lakh", priceValue: 7400000 },
  { title: "Sunset Boulevard 2BHK", category: "Apartments", beds: 2, baths: 2, area: "920 sq.ft", price: "₹46 Lakh", priceValue: 4600000 },
  { title: "Royal Palm Luxury Suite", category: "Luxury Villas", beds: 5, baths: 5, area: "4,100 sq.ft", price: "₹2.75 Cr", priceValue: 27500000 },
  { title: "Emerald Park 3BHK", category: "Apartments", beds: 3, baths: 2, area: "1,350 sq.ft", price: "₹76 Lakh", priceValue: 7600000 },
  { title: "Silver Oak Bungalow", category: "Residential Properties", beds: 4, baths: 3, area: "2,200 sq.ft", price: "₹1.02 Cr", priceValue: 10200000 },
  { title: "Golden Gate Apartments", category: "Apartments", beds: 2, baths: 2, area: "1,020 sq.ft", price: "₹58 Lakh", priceValue: 5800000 },
  { title: "Pearl Residency 4BHK", category: "Apartments", beds: 4, baths: 4, area: "2,350 sq.ft", price: "₹1.32 Cr", priceValue: 13200000 },
  { title: "Diamond Hills Villa", category: "Luxury Villas", beds: 5, baths: 4, area: "3,800 sq.ft", price: "₹2.40 Cr", priceValue: 24000000 },
  { title: "Maple Grove Independent Home", category: "Residential Properties", beds: 3, baths: 2, area: "1,680 sq.ft", price: "₹81 Lakh", priceValue: 8100000 },
  { title: "Cedar Court 2BHK", category: "Apartments", beds: 2, baths: 1, area: "850 sq.ft", price: "₹44 Lakh", priceValue: 4400000 },
  { title: "Bamboo Grove Eco Villa", category: "Luxury Villas", beds: 3, baths: 3, area: "2,400 sq.ft", price: "₹1.18 Cr", priceValue: 11800000 },
  { title: "Lotus Lake Apartments", category: "Apartments", beds: 3, baths: 2, area: "1,290 sq.ft", price: "₹71 Lakh", priceValue: 7100000 },
];

const COMMERCIAL = [
  { title: "Prozone Retail Shop", category: "Commercial Properties", beds: 0, baths: 1, area: "850 sq.ft", price: "₹65 Lakh", priceValue: 6500000 },
  { title: "CIDCO Office Space", category: "Commercial Properties", beds: 0, baths: 2, area: "2,200 sq.ft", price: "₹1.20 Cr", priceValue: 12000000 },
  { title: "Kranti Chowk Showroom", category: "Commercial Properties", beds: 0, baths: 1, area: "1,500 sq.ft", price: "₹92 Lakh", priceValue: 9200000 },
  { title: "Jalna Road IT Park Office", category: "Commercial Properties", beds: 0, baths: 2, area: "3,100 sq.ft", price: "₹1.65 Cr", priceValue: 16500000 },
  { title: "Beed Bypass Warehouse", category: "Commercial Properties", beds: 0, baths: 1, area: "5,000 sq.ft", price: "₹95 Lakh", priceValue: 9500000 },
  { title: "Town Center Restaurant Space", category: "Commercial Properties", beds: 0, baths: 2, area: "1,800 sq.ft", price: "₹1.05 Cr", priceValue: 10500000 },
  { title: "MIDC Waluj Industrial Shed", category: "Commercial Properties", beds: 0, baths: 1, area: "4,500 sq.ft", price: "₹78 Lakh", priceValue: 7800000 },
  { title: "Osmanpura Co-Working Hub", category: "Commercial Properties", beds: 0, baths: 3, area: "2,800 sq.ft", price: "₹1.38 Cr", priceValue: 13800000 },
];

const PLOTS = [
  { title: "Garkheda Residential Plot", category: "Plots & Land", beds: 0, baths: 0, area: "1,200 sq.ft", price: "₹28 Lakh", priceValue: 2800000 },
  { title: "Nandini Nagar Corner Plot", category: "Plots & Land", beds: 0, baths: 0, area: "2,400 sq.ft", price: "₹55 Lakh", priceValue: 5500000 },
  { title: "CIDCO NA Plot Package", category: "Plots & Land", beds: 0, baths: 0, area: "1,800 sq.ft", price: "₹42 Lakh", priceValue: 4200000 },
  { title: "Beed Bypass Farm Land", category: "Plots & Land", beds: 0, baths: 0, area: "10,000 sq.ft", price: "₹35 Lakh", priceValue: 3500000 },
  { title: "Vaijapur Road Commercial Plot", category: "Plots & Land", beds: 0, baths: 0, area: "3,500 sq.ft", price: "₹68 Lakh", priceValue: 6800000 },
  { title: "Chikalthana Gated Plot", category: "Plots & Land", beds: 0, baths: 0, area: "1,600 sq.ft", price: "₹38 Lakh", priceValue: 3800000 },
  { title: "Adgaon Naka Open Land", category: "Plots & Land", beds: 0, baths: 0, area: "8,000 sq.ft", price: "₹22 Lakh", priceValue: 2200000 },
];

const AMENITY_SETS = {
  Apartments: ["Modular Kitchen", "Covered Parking", "24/7 Water Supply", "Lift", "Security", "Power Backup"],
  "Luxury Villas": ["Private Garden", "Terrace", "Modular Kitchen", "Car Porch", "Bore Well", "Swimming Pool"],
  "Residential Properties": ["Modular Kitchen", "Parking", "Water Supply", "Security", "Compound Wall"],
  "Commercial Properties": ["Power Backup", "Fire Safety", "Parking", "24/7 Security", "Lift Access"],
  "Plots & Land": ["Clear Title", "Road Access", "Water Connection", "Electricity Available", "NA Converted"],
};

function buildProperty(id, template, type, photoIdx) {
  const mainId = UNIQUE_PHOTOS[photoIdx % UNIQUE_PHOTOS.length];
  const galleryId1 = UNIQUE_PHOTOS[(photoIdx + 11) % UNIQUE_PHOTOS.length];
  const galleryId2 = UNIQUE_PHOTOS[(photoIdx + 23) % UNIQUE_PHOTOS.length];
  const seller = SELLERS[id % SELLERS.length];
  const location = LOCATIONS[id % LOCATIONS.length];

  return {
    id,
    title: template.title,
    price: template.price,
    priceValue: template.priceValue,
    location,
    area: template.area,
    bedrooms: template.beds,
    bathrooms: template.baths,
    type,
    category: template.category,
    image: UNSPLASH(mainId, 800),
    gallery: [UNSPLASH(mainId, 1200), UNSPLASH(galleryId1, 1200), UNSPLASH(galleryId2, 1200)],
    featured: id <= 8,
    description: `Premium ${template.category.toLowerCase()} at ${location}. ${template.title} offers excellent connectivity, modern amenities, and great investment value in the Sambhaji Nagar region.`,
    amenities: AMENITY_SETS[template.category] || AMENITY_SETS.Apartments,
    ...seller,
  };
}

export function buildDemoProperties() {
  const residential = RESIDENTIAL.map((t, i) => buildProperty(i + 1, t, "Residential", i));
  const commercial = COMMERCIAL.map((t, i) =>
    buildProperty(residential.length + i + 1, t, "Commercial", residential.length + i)
  );
  const plots = PLOTS.map((t, i) =>
    buildProperty(residential.length + commercial.length + i + 1, t, "Plot", residential.length + commercial.length + i)
  );
  return [...residential, ...commercial, ...plots].slice(0, 50);
}

export const demoProperties = buildDemoProperties();
