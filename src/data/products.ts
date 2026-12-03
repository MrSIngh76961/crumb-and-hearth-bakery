import { Product, ProductCategory } from "@/types/bakery";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Artisan Breads",
  "Croissants & Pastries",
  "Cakes",
  "Cookies",
  "Desserts",
  "Beverages",
];

export const PRODUCTS: Product[] = [
  // Artisan Breads
  {
    id: "bread-country-sourdough",
    slug: "heritage-country-sourdough",
    name: "Heritage Country Sourdough",
    category: "Artisan Breads",
    price: 11.5,
    shortDescription:
      "36-hour naturally leavened boule with blistered caramelized crust and open, custardy crumb.",
    description:
      "Milled from organic stone-ground Red Fife and heritage white wheat, fermented slowly for 36 hours with our 14-year-old wild levain, and baked on blazing hearth stones for a deeply aromatic crust.",
    image:
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=1200&q=85",
    alt: "Artisan Heritage Country Sourdough loaf with blistered golden crust",
    availability: "Available Today",
    featured: true,
    bestSeller: true,
    freshlyBaked: true,
    weightOrSize: "850g Boule",
    ingredients: [
      "Organic stone-ground bread flour",
      "Whole grain Red Fife wheat",
      "Filtered spring water",
      "Wild levain culture",
      "Guérande sea salt",
    ],
    allergens: ["Wheat", "Gluten"],
    dietaryTags: ["Vegan", "Naturally Leavened"],
    bakeTime: "7:00 AM & 11:30 AM",
  },
  {
    id: "bread-seeded-rye",
    slug: "nordic-seeded-dark-rye",
    name: "Nordic Seeded Dark Rye",
    category: "Artisan Breads",
    price: 12.0,
    shortDescription:
      "Dense, malty dark rye studded with toasted sunflower, flax, pumpkin, and black sesame seeds.",
    description:
      "Inspired by Copenhagen bakehouses, our seeded dark rye pairs cracked rye berries with a 48-hour sour ferment and a generous crust of toasted seeds for rich nutty depth.",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=85",
    alt: "Freshly baked rustic loaves and seeded artisan bread on wooden table",
    availability: "Available Today",
    freshlyBaked: true,
    weightOrSize: "900g Loaf",
    ingredients: [
      "Organic dark rye flour",
      "Cracked rye berries",
      "Sunflower & pumpkin seeds",
      "Golden flaxseed",
      "Dark malt syrup",
      "Sea salt",
    ],
    allergens: ["Wheat", "Rye", "Sesame"],
    dietaryTags: ["Vegan", "High Fiber"],
    bakeTime: "7:30 AM",
  },
  {
    id: "bread-rosemary-focaccia",
    slug: "ligurian-olive-rosemary-focaccia",
    name: "Ligurian Olive & Rosemary Focaccia",
    category: "Artisan Breads",
    price: 10.5,
    shortDescription:
      "Pillow-soft high-hydration slab dimpled with cold-pressed olive oil, flaky sea salt, and fresh rosemary.",
    description:
      "Hydrated to 88% and cold-proofed overnight, this golden focaccia delivers crisp olive-oil-fried edges and a cloud-like interior fragrant with garden rosemary.",
    image:
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=1200&q=85",
    alt: "Golden artisan hearth bread dusted with flour",
    availability: "Limited Batch",
    featured: true,
    weightOrSize: "650g Slab",
    ingredients: [
      "Tipo 00 heritage flour",
      "Extra-virgin Ligurian olive oil",
      "Fresh garden rosemary",
      "Maldon sea salt flakes",
      "Wild yeast",
    ],
    allergens: ["Wheat", "Gluten"],
    dietaryTags: ["Vegan"],
    bakeTime: "9:00 AM",
  },

  // Croissants & Pastries
  {
    id: "pastry-cultured-croissant",
    slug: "french-cultured-butter-croissant",
    name: "Cultured Butter Croissant",
    category: "Croissants & Pastries",
    price: 5.75,
    shortDescription:
      "27 honeycomb layers laminated with Charentes-Poitou AOP cultured butter for an unmistakable shatter.",
    description:
      "Three days in the making: our signature croissant dough is laminated with grass-fed French cultured butter, proofed until trembling, and baked to a deep mahogany sheen.",
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85",
    alt: "Flaky golden French cultured butter croissants on bakery rack",
    availability: "Available Today",
    featured: true,
    bestSeller: true,
    freshlyBaked: true,
    weightOrSize: "95g Classic",
    ingredients: [
      "French T45 pastry flour",
      "Charentes-Poitou AOP butter",
      "Organic whole milk",
      "Raw cane sugar",
      "Sea salt",
    ],
    allergens: ["Wheat", "Dairy"],
    bakeTime: "7:00 AM, 9:30 AM & 12:00 PM",
  },
  {
    id: "pastry-pain-au-chocolat",
    slug: "valrhona-pain-au-chocolat",
    name: "Valrhona Pain au Chocolat",
    category: "Croissants & Pastries",
    price: 6.5,
    shortDescription:
      "Delicate laminated pastry enveloping two batons of 70% Valrhona Guanaja dark chocolate.",
    description:
      "Crisp, gossamer layers of cultured-butter viennoiserie wrapped around dual batons of single-origin French dark chocolate that stay softly molten when warm.",
    image:
      "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?auto=format&fit=crop&w=1200&q=85",
    alt: "Golden laminated pain au chocolat pastries",
    availability: "Available Today",
    bestSeller: true,
    freshlyBaked: true,
    weightOrSize: "110g Pastry",
    ingredients: [
      "French T45 pastry flour",
      "Cultured butter",
      "Valrhona 70% dark chocolate",
      "Organic free-range egg wash",
      "Sea salt",
    ],
    allergens: ["Wheat", "Dairy", "Eggs", "Soy"],
    bakeTime: "7:00 AM & 10:00 AM",
  },
  {
    id: "pastry-cardamom-morning-bun",
    slug: "swedish-cardamom-morning-bun",
    name: "Swedish Cardamom Knot",
    category: "Croissants & Pastries",
    price: 6.25,
    shortDescription:
      "Hand-twisted brioche-laminated knot glazed with orange blossom syrup and freshly mortared green cardamom.",
    description:
      "We grind whole green cardamom pods each morning to fold into brown-butter brioche dough, hand-tying every knot and finishing with pearl sugar and citrus glaze.",
    image:
      "https://images.unsplash.com/photo-1623334044303-241021148842?auto=format&fit=crop&w=1200&q=85",
    alt: "Freshly baked spiced artisan pastries dusted with sugar",
    availability: "Limited Batch",
    featured: true,
    freshlyBaked: true,
    weightOrSize: "120g Knot",
    ingredients: [
      "Organic pastry flour",
      "Browned cultured butter",
      "Freshly ground green cardamom",
      "Orange blossom honey",
      "Pearl sugar",
    ],
    allergens: ["Wheat", "Dairy", "Eggs"],
    bakeTime: "8:00 AM",
  },

  // Cakes
  {
    id: "cake-hazelnut-praline",
    slug: "piedmont-hazelnut-praline-torte",
    name: "Piedmont Hazelnut Praline Torte",
    category: "Cakes",
    price: 48.0,
    shortDescription:
      "Three layers of browned-butter sponge, roasted hazelnut mousseline, and crisp feuilletine crunch.",
    description:
      "Crafted for celebrations and unhurried Sunday tables, this torte balances roasted Piedmont hazelnuts, dark cocoa sponge, and silky praline buttercream.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
    alt: "Rich layered chocolate and hazelnut artisan cake",
    availability: "Available Today",
    featured: true,
    bestSeller: true,
    weightOrSize: "6-inch (Serves 6–8)",
    ingredients: [
      "Piedmont IGP hazelnuts",
      "Valrhona dark cocoa",
      "Cultured butter",
      "Pasture-raised eggs",
      "Feuilletine wafer",
    ],
    allergens: ["Wheat", "Dairy", "Eggs", "Tree Nuts"],
    bakeTime: "Prepared Daily",
  },
  {
    id: "cake-pistachio-rose",
    slug: "sicilian-pistachio-olive-oil-cake",
    name: "Sicilian Pistachio & Meyer Lemon Cake",
    category: "Cakes",
    price: 44.0,
    shortDescription:
      "Tender almond-pistachio crumb infused with cold-pressed olive oil, Meyer lemon zest, and mascarpone.",
    description:
      "Bright, fragrant, and naturally moist, this Mediterranean loaf-torte is crowned with whipped mascarpone Chantilly and crushed Bronte pistachios.",
    image:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1200&q=85",
    alt: "Artisan celebration cake topped with seasonal berries and cream",
    availability: "Pre-Order Only",
    weightOrSize: "7-inch (Serves 8–10)",
    ingredients: [
      "Bronte pistachios",
      "Almond flour",
      "Extra-virgin olive oil",
      "Meyer lemon zest",
      "Italian mascarpone",
    ],
    allergens: ["Tree Nuts", "Dairy", "Eggs"],
    dietaryTags: ["Gluten-Free Friendly"],
    bakeTime: "24h Pre-Order",
  },
  {
    id: "cake-burnt-basque",
    slug: "san-sebastian-burnt-basque-cheesecake",
    name: "San Sebastián Burnt Cheesecake",
    category: "Cakes",
    price: 42.0,
    shortDescription:
      "Caramelized deeply bronzed crust giving way to a velvety, vanilla-bean custard center.",
    description:
      "Baked at searing heat until blistered and smoky on top while remaining spoonably lush inside, infused with Tahitian vanilla bean.",
    image:
      "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=1200&q=85",
    alt: "Caramelized artisan tart and Basque cheesecake",
    availability: "Available Today",
    freshlyBaked: true,
    weightOrSize: "6-inch Whole",
    ingredients: [
      "Artisanal cream cheese",
      "Heavy Normandy cream",
      "Tahitian vanilla bean",
      "Pasture-raised eggs",
      "Raw cane sugar",
    ],
    allergens: ["Dairy", "Eggs"],
    dietaryTags: ["Gluten-Free"],
    bakeTime: "10:30 AM",
  },

  // Cookies
  {
    id: "cookie-brown-butter-choc",
    slug: "brown-butter-sea-salt-chocolate-cookie",
    name: "Brown Butter & Sea Salt Chocolate Cookie",
    category: "Cookies",
    price: 4.75,
    shortDescription:
      "Crisp toffee-edged cookie with puddles of 66% dark chocolate and flaky Maldon sea salt.",
    description:
      "Our bakery classic: nut-browned butter, muscovado sugar, and hand-chopped dark couverture chocolate rested for 24 hours before baking.",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1200&q=85",
    alt: "Warm artisan chocolate chunk cookies with flaky sea salt",
    availability: "Available Today",
    bestSeller: true,
    freshlyBaked: true,
    weightOrSize: "115g Cookie",
    ingredients: [
      "Browned cultured butter",
      "66% dark couverture chocolate",
      "Dark muscovado sugar",
      "Maldon sea salt",
      "Unbleached flour",
    ],
    allergens: ["Wheat", "Dairy", "Eggs"],
    bakeTime: "Hourly",
  },
  {
    id: "cookie-almond-amaretti",
    slug: "pistachio-cherry-soft-amaretti",
    name: "Soft Almond & Cherry Amaretti",
    category: "Cookies",
    price: 5.0,
    shortDescription:
      "Crackled, chewy Italian almond cookies studded with tart Montmorency cherries and orange zest.",
    description:
      "Naturally wheat-free and delicately perfumed with bitter almond and citrus, dusted in confectioners' sugar for a dramatic crackle.",
    image:
      "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=1200&q=85",
    alt: "Assorted artisan cookies stacked on warm ceramic plate",
    availability: "Available Today",
    weightOrSize: "Box of 2 (100g)",
    ingredients: [
      "Spanish Marcona almond flour",
      "Dried Montmorency cherries",
      "Whipped egg whites",
      "Blood orange zest",
    ],
    allergens: ["Tree Nuts", "Eggs"],
    dietaryTags: ["Gluten-Free"],
    bakeTime: "8:30 AM",
  },
  {
    id: "cookie-espresso-shortbread",
    slug: "single-origin-espresso-shortbread",
    name: "Espresso & Rye Shortbread",
    category: "Cookies",
    price: 14.0,
    shortDescription:
      "Melt-in-your-mouth cultured butter shortbread infused with Ethiopian espresso and stone-ground rye.",
    description:
      "Packaged in our signature linen-tied keepsake box of 6, these sandy, aromatic biscuits are made to accompany afternoon pour-over coffee.",
    image:
      "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=1200&q=85",
    alt: "Artisan butter shortbread cookies",
    availability: "Limited Batch",
    weightOrSize: "Box of 6 (180g)",
    ingredients: [
      "Cultured butter",
      "Stone-ground rye flour",
      "Finely milled espresso",
      "Demerara sugar",
      "Vanilla bean",
    ],
    allergens: ["Wheat", "Dairy"],
    bakeTime: "Morning Batch",
  },

  // Desserts
  {
    id: "dessert-vanilla-paris-brest",
    slug: "roasted-hazelnut-paris-brest",
    name: "Hazelnut Praline Paris-Brest",
    category: "Desserts",
    price: 9.5,
    shortDescription:
      "Choux pastry ring filled with whipped Piedmont hazelnut mousseline and liquid praline core.",
    description:
      "A crisp craquelin-topped choux crown piped to order with airy hazelnut diplomat cream and a molten heart of stone-ground praline.",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=85",
    alt: "Delicate plated French patisserie dessert",
    availability: "Available Today",
    featured: true,
    weightOrSize: "Individual Tart",
    ingredients: [
      "Choux pastry",
      "Hazelnut praline paste",
      "Vanilla bean pastry cream",
      "Toasted hazelnuts",
    ],
    allergens: ["Wheat", "Dairy", "Eggs", "Tree Nuts"],
    bakeTime: "10:00 AM",
  },
  {
    id: "dessert-dark-chocolate-tart",
    slug: "salted-caramel-ganache-tart",
    name: "Salted Caramel & Dark Ganache Tart",
    category: "Desserts",
    price: 9.0,
    shortDescription:
      "Cocoa pâte sucrée shell layered with burnt-honey caramel and silky 70% dark chocolate ganache.",
    description:
      "Finished with gold-dusted cacao nibs and flaky sea salt, this tart delivers deep roasted cocoa notes balanced by bittersweet caramel.",
    image:
      "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=1200&q=85",
    alt: "Artisan chocolate and caramel tart",
    availability: "Available Today",
    bestSeller: true,
    weightOrSize: "Individual 4-inch",
    ingredients: [
      "Cocoa pâte sucrée",
      "70% Valrhona chocolate",
      "Wildflower honey caramel",
      "Normandy cream",
      "Sea salt",
    ],
    allergens: ["Wheat", "Dairy", "Eggs"],
    bakeTime: "9:30 AM",
  },
  {
    id: "dessert-fig-frangipane",
    slug: "black-mission-fig-frangipane-galette",
    name: "Black Mission Fig & Honey Galette",
    category: "Desserts",
    price: 8.75,
    shortDescription:
      "Flaky spelt crust folded around roasted almond frangipane and caramelized seasonal figs.",
    description:
      "Rustic, buttery, and kissed with thyme-infused wildflower honey. Best enjoyed slightly warm alongside crème fraîche.",
    image:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1200&q=85",
    alt: "Seasonal fruit tart and artisan pastry",
    availability: "Limited Batch",
    weightOrSize: "Individual Galette",
    ingredients: [
      "Organic spelt flour",
      "Black Mission figs",
      "Almond frangipane",
      "Wildflower honey",
      "Fresh thyme",
    ],
    allergens: ["Wheat", "Dairy", "Eggs", "Tree Nuts"],
    bakeTime: "9:00 AM",
  },

  // Beverages
  {
    id: "bev-cortado",
    slug: "hearth-signature-cortado",
    name: "Hearth Signature Cortado",
    category: "Beverages",
    price: 5.25,
    shortDescription:
      "Double ristretto of our seasonal Ethiopian-Colombian roast balanced with velvety micro-foamed milk.",
    description:
      "Pulled at 9 bars for notes of toasted hazelnut, stone fruit, and dark cacao, paired with equal parts silky steamed organic milk or oat milk.",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85",
    alt: "Artisan latte art coffee in warm ceramic cup",
    availability: "Available Today",
    bestSeller: true,
    weightOrSize: "6 oz Ceramic / To-Go",
    ingredients: [
      "Single-origin espresso",
      "Organic grass-fed whole milk (or oat milk)",
    ],
    allergens: ["Dairy (Oat option available)"],
    bakeTime: "Brewed to Order",
  },
  {
    id: "bev-spiced-chai",
    slug: "single-estate-cardamom-chai",
    name: "Single-Estate Cardamom Chai",
    category: "Beverages",
    price: 5.75,
    shortDescription:
      "Whole Assam tea leaves simmered with crushed green cardamom, ginger root, cinnamon, and raw honey.",
    description:
      "Steeped fresh in small kettles every morning—never from concentrate—for a warming, aromatic companion to morning pastries.",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=85",
    alt: "Warm spiced specialty beverage served in stoneware",
    availability: "Available Today",
    weightOrSize: "10 oz",
    ingredients: [
      "Single-estate Assam black tea",
      "Green cardamom",
      "Fresh ginger",
      "Ceylon cinnamon",
      "Organic milk or oat milk",
    ],
    allergens: ["Dairy (Oat option available)"],
    bakeTime: "Brewed to Order",
  },
  {
    id: "bev-valrhona-hot-choc",
    slug: "french-drinking-chocolate",
    name: "Chocolat Chaud à l'Ancienne",
    category: "Beverages",
    price: 6.5,
    shortDescription:
      "Rich European drinking chocolate whisked from melted 70% dark chocolate, cream, and vanilla bean.",
    description:
      "Thick, glossy, and deeply comforting—crafted in the Parisian salon tradition with real melted Valrhona batons and a whisper of sea salt.",
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=85",
    alt: "Rich artisan hot chocolate in ceramic mug",
    availability: "Available Today",
    weightOrSize: "8 oz",
    ingredients: [
      "Valrhona 70% dark chocolate",
      "Organic cream & milk",
      "Tahitian vanilla bean",
      "Pinch of sea salt",
    ],
    allergens: ["Dairy", "Soy"],
    bakeTime: "Brewed to Order",
  },
];
