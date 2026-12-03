export interface LowStockItem {
  id: string;
  name: string;
  remaining: number;
  unit: string;
  image: string;
  category: string;
}

export const LOW_STOCK_ITEMS: LowStockItem[] = [
  {
    id: "bread-seeded-rye",
    name: "Nordic Seeded Dark Rye",
    remaining: 4,
    unit: "left in stock",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80",
    category: "Artisan Breads",
  },
  {
    id: "bread-rosemary-focaccia",
    name: "Ligurian Olive & Rosemary Focaccia",
    remaining: 5,
    unit: "left in stock",
    image:
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=400&q=80",
    category: "Artisan Breads",
  },
];
