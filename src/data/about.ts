import { BakingStep, TeamMember } from "@/types/bakery";

export const PHILOSOPHY_PILLARS = [
  {
    title: "Time as an Ingredient",
    description:
      "We never rush fermentation. Our sourdoughs rest for 36 to 48 hours in cool stone cellars, unlocking natural digestibility, complex acidity, and a custardy open crumb.",
  },
  {
    title: "Single-Origin & Stone-Milled",
    description:
      "We partner directly with family-owned regional mills for organic heritage grains—Red Fife, Khorasan, and dark rye—preserving the living wheat germ and natural oils.",
  },
  {
    title: "European Craft, Local Rhythm",
    description:
      "French AOP cultured butter, Valrhona couverture, and Piedmont hazelnuts meet seasonal produce harvested at peak ripeness from Hudson Valley orchards.",
  },
];

export const INGREDIENT_HIGHLIGHTS = [
  {
    label: "Flour",
    title: "Organic Stone-Ground Heritage Grains",
    detail: "Milled weekly in small batches for aroma and mineral depth.",
  },
  {
    label: "Butter",
    title: "84% Butterfat Charentes-Poitou AOP",
    detail: "Slow-churned cultured butter giving viennoiserie its golden honeycomb.",
  },
  {
    label: "Chocolate",
    title: "Valrhona Single-Origin Couverture",
    detail: "Ethically sourced 66% to 70% dark chocolate with roasted cacao notes.",
  },
  {
    label: "Ferment",
    title: "14-Year Wild Mother Levain",
    detail: "Fed twice daily with spring water and organic rye—zero commercial yeast.",
  },
];

export const BAKING_PROCESS: BakingStep[] = [
  {
    step: "01",
    title: "Milling & Autolyse",
    duration: "Day 1 · Morning",
    description:
      "Freshly milled organic flours are hydrated with filtered spring water to gently awaken enzymes and build natural extensibility.",
  },
  {
    step: "02",
    title: "Wild Levain & Hand-Folding",
    duration: "Day 1 · Afternoon",
    description:
      "Our 14-year-old sourdough starter is folded in by hand, followed by four gentle coil folds over four hours to preserve delicate air pockets.",
  },
  {
    step: "03",
    title: "Cold Cellar Proofing",
    duration: "36 Hours · 4°C",
    description:
      "Shaped loaves and laminated pastries rest in temperature-controlled retarders, developing complex lactic aromatics and caramelized sugars.",
  },
  {
    step: "04",
    title: "Stone-Deck Hearth Bake",
    duration: "Day 3 · 4:30 AM",
    description:
      "Each loaf is scored with a curved lame and baked on steam-injected granite hearths until deeply blistered, singing as it cools.",
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "team-henri",
    name: "Henri Delacroix",
    role: "Founder & Master Boulanger",
    specialty: "Wild Levain & Heritage Grains",
    bio: "Trained in Lyon and Copenhagen, Henri founded Crumb & Hearth in 2018 to bring unhurried European hearth baking to New York.",
    image:
      "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "team-camille",
    name: "Camille Laurent",
    role: "Executive Pastry Chef",
    specialty: "Viennoiserie & Entremets",
    bio: "Formerly of Paris's 6th arrondissement, Camille oversees our 3-day lamination program, seasonal tarts, and celebration tortes.",
    image:
      "https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "team-mateo",
    name: "Mateo Alvarez",
    role: "Head of Coffee & Hospitality",
    specialty: "Direct-Trade Espresso & Pairing",
    bio: "Mateo curates our seasonal roast calendar and tea infusions, designing beverages that harmonize with butter, caramel, and toasted grain.",
    image:
      "https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=1200&q=85",
  },
];

export const ABOUT_GALLERY = [
  {
    src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=85",
    alt: "Freshly baked sourdough loaves cooling on wooden bakery table",
    caption: "Morning hearth loaves at 6:45 AM",
  },
  {
    src: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=85",
    alt: "Artisan baker shaping dough on floured marble bench",
    caption: "Hand-shaping on marble benches",
  },
  {
    src: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85",
    alt: "Golden trays of cultured butter croissants",
    caption: "27-layer cultured butter viennoiserie",
  },
  {
    src: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1600&q=85",
    alt: "Warm sunlit interior of Crumb & Hearth flagship bakery",
    caption: "The Hearth House, Bleecker Street",
  },
];
