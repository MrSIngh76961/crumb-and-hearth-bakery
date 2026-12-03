import { BakeryLocation } from "@/types/bakery";

export const LOCATIONS: BakeryLocation[] = [
  {
    id: "west-village",
    name: "The Hearth House",
    subtitle: "West Village Flagship & Bakehouse",
    address: "214 Bleecker Street",
    cityStateZip: "New York, NY 10012",
    phone: "+1 (212) 555-0184",
    email: "westvillage@crumbandhearth.com",
    hours: [
      { days: "Mon – Fri", time: "7:00 AM – 6:30 PM" },
      { days: "Saturday", time: "7:30 AM – 7:00 PM" },
      { days: "Sunday", time: "8:00 AM – 5:00 PM" },
    ],
    image:
      "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1600&q=85",
    alt: "Crumb & Hearth West Village flagship bakery interior with warm bread shelves",
    mapEmbedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=-74.0065%2C40.7270%2C-73.9990%2C40.7325&layer=mapnik",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=214+Bleecker+Street+New+York+NY+10012",
    highlights: [
      "Wood-fired stone deck ovens",
      "Full viennoiserie & espresso bar",
      "Window-side tasting counter",
    ],
  },
  {
    id: "soho-conservatory",
    name: "The Conservatory",
    subtitle: "SoHo Salon & Pastry Atelier",
    address: "88 Crosby Street",
    cityStateZip: "New York, NY 10012",
    phone: "+1 (212) 555-0192",
    email: "soho@crumbandhearth.com",
    hours: [
      { days: "Mon – Fri", time: "7:30 AM – 7:00 PM" },
      { days: "Saturday", time: "8:00 AM – 7:30 PM" },
      { days: "Sunday", time: "8:00 AM – 6:00 PM" },
    ],
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=85",
    alt: "Crumb & Hearth SoHo Conservatory pastry counter and cafe seating",
    mapEmbedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=-74.0005%2C40.7210%2C-73.9930%2C40.7265&layer=mapnik",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=88+Crosby+Street+New+York+NY+10012",
    highlights: [
      "Seated afternoon pastry & tea salon",
      "Custom celebration cake consultations",
      "Curated European pantry & jams",
    ],
  },
];
