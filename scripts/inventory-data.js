const baseUnits = [
  {
    title: "2025 Forest River Wildwood 29VBUD",
    type: "Travel Trailer",
    location: "Boise, ID",
    sleeps: 10,
    length: 33,
    weight: 7200,
    msrp: 45995,
    salePrice: 39995,
    payment: 349,
    tags: ["Bunkhouse", "Outdoor Kitchen", "Family Ready"]
  },
  {
    title: "2025 Jayco Jay Flight 265RLS",
    type: "Travel Trailer",
    location: "Nampa, ID",
    sleeps: 6,
    length: 30,
    weight: 6500,
    msrp: 42995,
    salePrice: 36995,
    payment: 329,
    tags: ["Couples", "Solar Prep", "Theater Seating"]
  },
  {
    title: "2025 Coachmen Freedom Express 238BHS",
    type: "Travel Trailer",
    location: "Meridian, ID",
    sleeps: 8,
    length: 27,
    weight: 5900,
    msrp: 39995,
    salePrice: 34995,
    payment: 309,
    tags: ["Lightweight", "Bunks", "U-Shaped Dinette"]
  },
  {
    title: "2025 Keystone Cougar 23MLS",
    type: "Fifth Wheel",
    location: "Boise, ID",
    sleeps: 4,
    length: 27,
    weight: 7600,
    msrp: 55995,
    salePrice: 48995,
    payment: 439,
    tags: ["Luxury", "Auto Leveling", "Rear Kitchen"]
  },
  {
    title: "2025 Grand Design Imagine 2500RL",
    type: "Travel Trailer",
    location: "Caldwell, ID",
    sleeps: 6,
    length: 30,
    weight: 6800,
    msrp: 51995,
    salePrice: 45995,
    payment: 409,
    tags: ["Premium", "Panoramic Windows", "Theater Seating"]
  },
  {
    title: "2025 Winnebago Minnie 2529RG",
    type: "Travel Trailer",
    location: "Boise, ID",
    sleeps: 6,
    length: 28,
    weight: 6100,
    msrp: 47995,
    salePrice: 41995,
    payment: 379,
    tags: ["Off-Grid", "Solar", "Walk-In Pantry"]
  }
];

const inventoryData = Array.from({ length: 48 }, (_, index) => {
  const base = baseUnits[index % baseUnits.length];
  const unitNumber = index + 1;
  const msrp = base.msrp + (index % 5) * 1200;
  const salePrice = msrp - (3200 + (index % 4) * 700);
  const imageSeed = (index % 12) + 1;
  const galleryImages = [1, 2, 3].map(
    (offset) => `https://placehold.co/600x400?text=RV+${imageSeed + offset}`
  );

  return {
    id: `HC-${1000 + unitNumber}`,
    title: base.title,
    type: base.type,
    location: base.location,
    stockNumber: `N${2400 + unitNumber}`,
    sleeps: base.sleeps,
    length: base.length,
    weight: base.weight,
    msrp,
    salePrice,
    payment: base.payment + (index % 6) * 15,
    tags: base.tags,
    images: galleryImages
  };
});

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
