export type Category =
  | "Desktop"
  | "Laptops"
  | "Phones"
  | "TVs"
  | "Accessories";

export type Product = {
  id: number;
  name: string;
  category: Category;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  image: string;
  imagePosition?: string;
  description: string;
  specs: string[];
  brand: string;
  featured?: boolean;
  stock?: number;
  active?: boolean;
  inStock?: boolean;
};

export const categories: { name: Category; slug: string; icon: string; note: string }[] = [
  { name: "Desktop", slug: "desktop", icon: "▣", note: "Power for your setup" },
  { name: "Laptops", slug: "laptops", icon: "▱", note: "Work from anywhere" },
  { name: "Phones", slug: "phones", icon: "▤", note: "Stay connected" },
  { name: "TVs", slug: "tvs", icon: "▭", note: "A better view" },
  { name: "Accessories", slug: "accessories", icon: "⌘", note: "The finishing touches" },
];

export const featuredBrands = [
  "Samsung",
  "Apple",
  "Oppo",
  "Infinix",
  "Tecno",
  "OnePlus",
  "Xiaomi",
  "Google",
  "Nothing",
  "Toshiba",
  "ASUS",
  "Lenovo",
  "Kyocera",
  "Brother",
  "Epson",
  "Canon",
  "Vivo",
  "POCO",
  "Anker",
  "Oraimo",
  "Beats by Dre",
  "Bose",
  "Soundcore",
  "Harman Kardon",
  "Havit",
  "Sony",
  "TCL",
  "Hisense",
  "JBL",
  "Logitech",
  "Kingston",
  "Sandisk",
  "Dell",
  "HP",
  "NVIDIA",
  "Intel",
  "AMD",
] as const;

export const brandSlug = (brand: string) =>
  brand
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const brandCatalogSeeds: Record<(typeof featuredBrands)[number], { category: Category; names: [string, string, string] }> = {
  Samsung: { category: "Phones", names: ["Galaxy S25", "Galaxy A56", "Galaxy Buds3"] },
  Apple: { category: "Phones", names: ["iPhone 16", "Apple Watch Series 10", "AirPods 4"] },
  Oppo: { category: "Phones", names: ["Reno13 5G", "Find X8", "Enco Buds3"] },
  Infinix: { category: "Phones", names: ["Note 50 Pro", "Hot 50", "XWatch 3"] },
  Tecno: { category: "Phones", names: ["Camon 40 Premier", "Spark 30 Pro", "Megabook T1"] },
  OnePlus: { category: "Phones", names: ["13", "13R", "Nord 5"] },
  Xiaomi: { category: "Phones", names: ["14T", "Redmi Note 14", "Xiaomi Pad 7"] },
  Google: { category: "Phones", names: ["Pixel 9", "Pixel 9 Pro", "Pixel Buds Pro 2"] },
  Nothing: { category: "Phones", names: ["Phone (3)", "Phone (3a)", "Ear (a)"] },
  Toshiba: { category: "TVs", names: ["55-inch 4K Smart TV", "43-inch Full HD TV", "32-inch LED TV"] },
  ASUS: { category: "Laptops", names: ["Vivobook 15", "Zenbook 14 OLED", "ROG Strix G16"] },
  Lenovo: { category: "Laptops", names: ["IdeaPad Slim 5", "Yoga 7", "Legion Pro 5"] },
  Kyocera: { category: "Accessories", names: ["ECOSYS M5526cdw", "TASKalfa 2554ci", "DuraForce Ultra"] },
  Brother: { category: "Accessories", names: ["HL-L2460DW", "MFC-L3760CDW", "MFC-J5340DW"] },
  Epson: { category: "Accessories", names: ["EcoTank L3250", "WorkForce Pro WF-C5390", "Expression XP-2200"] },
  Canon: { category: "Accessories", names: ["PIXMA G3470", "imageCLASS MF465dw", "EOS R8"] },
  Vivo: { category: "Phones", names: ["V40", "V40 Pro", "T3 Pro"] },
  POCO: { category: "Phones", names: ["F7", "X7 Pro", "M7"] },
  Anker: { category: "Accessories", names: ["Nano 30W Charger", "PowerCore 20000", "Soundcore Earbuds"] },
  Oraimo: { category: "Accessories", names: ["FreePods Lite", "PowerPulse 27K", "Watch 5"] },
  "Beats by Dre": { category: "Accessories", names: ["Studio Pro", "Fit Pro", "Solo 4"] },
  Bose: { category: "Accessories", names: ["QuietComfort Ultra", "SoundLink Flex", "Bose Smart Ultra"] },
  Soundcore: { category: "Accessories", names: ["Liberty 4 Pro", "Space One", "Motion 300"] },
  "Harman Kardon": { category: "Accessories", names: ["Onyx Studio 9", "Aura Studio 4", "Enigma"] },
  Havit: { category: "Accessories", names: ["MS963WB Mouse", "KB889L Keyboard", "Fuxi H2 Headset"] },
  Sony: { category: "TVs", names: ["Bravia 65 4K", "WH-1000XM5", "PlayStation 5"] },
  TCL: { category: "TVs", names: ["55-inch C745", "65-inch P735", "43-inch S5400"] },
  Hisense: { category: "TVs", names: ["55-inch U7N", "65-inch U6N", "43-inch A6N"] },
  JBL: { category: "Accessories", names: ["Charge 5", "Flip 6", "Tune 770NC"] },
  Logitech: { category: "Accessories", names: ["MX Master 3S", "Brio 4K", "G Pro X Superlight"] },
  Kingston: { category: "Accessories", names: ["NV3 1TB SSD", "Canvas Select Plus 256GB", "HyperX Cloud III"] },
  Sandisk: { category: "Accessories", names: ["Extreme Portable SSD", "Extreme Pro 1TB", "Ultra 256GB"] },
  Dell: { category: "Laptops", names: ["XPS 15", "Inspiron 14", "Alienware m16"] },
  HP: { category: "Laptops", names: ["Envy 14", "Pavilion 15", "ProDesk Mini"] },
  NVIDIA: { category: "Desktop", names: ["GeForce RTX 5090", "GeForce RTX 5080", "GeForce RTX 5070"] },
  Intel: { category: "Desktop", names: ["Core Ultra 9", "Core Ultra 7", "Core Ultra 5"] },
  AMD: { category: "Desktop", names: ["Ryzen 9 9950X", "Ryzen 7 9700X", "Ryzen 5 9600X"] },
};

const catalogImages = [
  "photo-1496181133206-80ce9b88a853",
  "photo-1517336714731-489689fd1ca8",
  "photo-1527814050087-3793815479db",
];

export const brandCatalog: Product[] = featuredBrands.flatMap((brand, brandIndex) =>
  brandCatalogSeeds[brand].names.map((name, index) => {
    const category = brandCatalogSeeds[brand].category;
    const price = category === "Laptops" ? 169900 - index * 18000 : category === "TVs" ? 114900 - index * 22000 : category === "Phones" ? 89900 - index * 16000 : 24900 - index * 5200;
    return {
      id: 1000 + brandIndex * 3 + index,
      name: `${brand} ${name}`,
      category,
      price,
      rating: Number((4.6 + ((brandIndex + index) % 4) * 0.1).toFixed(1)),
      reviewCount: 34 + ((brandIndex * 7 + index * 11) % 96),
      badge: index === 0 ? "Popular" : index === 2 ? "New" : undefined,
      image: catalogImages[(brandIndex + index) % catalogImages.length],
      description: `Discover the ${brand} ${name}, selected for dependable performance, thoughtful design, and everyday usability.`,
      specs: ["Genuine brand product", "Official manufacturer warranty", "Fast local delivery", "Flexible payment options"],
      brand,
      featured: true,
    };
  }),
);

const baseProducts: Product[] = [
  {
    id: 1,
    name: "MacBook Air 13″ M3",
    category: "Laptops",
    price: 164900,
    oldPrice: 179900,
    rating: 4.9,
    reviewCount: 128,
    badge: "Save KSh 15,000",
    image: "photo-1517336714731-489689fd1ca8",
    description: "Light, fast, and ready for anything. The latest Apple silicon makes room for big ideas in an incredibly portable design.",
    specs: ["Apple M3 chip", "13.6″ Liquid Retina display", "16GB unified memory", "512GB SSD", "Up to 18 hours battery"],
    brand: "Apple",
    featured: true,
  },
  {
    id: 2,
    name: "Studio One Desktop",
    category: "Desktop",
    price: 124900,
    rating: 4.8,
    reviewCount: 64,
    badge: "Bestseller",
    image: "photo-1587831990711-23ca6441447b",
    description: "A dependable everyday workstation built for smooth multitasking, creative work, and a clean, considered desk setup.",
    specs: ["Intel Core i7 processor", "16GB DDR5 memory", "1TB NVMe SSD", "Wi-Fi 6E", "Windows 11 Home"],
    brand: "Lenovo",
    featured: true,
  },
  {
    id: 3,
    name: "Samsung 55″ QLED 4K",
    category: "TVs",
    price: 114900,
    oldPrice: 129900,
    rating: 4.7,
    reviewCount: 89,
    badge: "Popular",
    image: "photo-1593359677879-a4bb92f829d1",
    description: "Bring movie night to life with vivid Quantum Dot colour, crisp 4K detail, and a smart TV experience that feels effortless.",
    specs: ["55″ QLED 4K UHD", "Quantum HDR", "Tizen Smart TV", "Object Tracking Sound Lite", "3 HDMI ports"],
    brand: "Samsung",
    featured: true,
  },
  {
    id: 4,
    name: "Dell XPS 15",
    category: "Laptops",
    price: 249900,
    rating: 4.8,
    reviewCount: 42,
    badge: "New",
    image: "photo-1496181133206-80ce9b88a853",
    description: "A thoughtfully crafted creative powerhouse with a cinematic display and room to make your biggest projects happen.",
    specs: ["Intel Core Ultra 7", "15.6″ OLED display", "32GB DDR5 memory", "1TB SSD", "NVIDIA RTX 4050"],
    brand: "Dell",
    featured: true,
  },
  {
    id: 5,
    name: "HP ProDesk Mini G9",
    category: "Desktop",
    price: 89900,
    rating: 4.6,
    reviewCount: 31,
    image: "photo-1593640408182-31c70c8268f5",
    description: "Business-ready performance in a compact footprint. A practical, quiet desktop that makes the most of your workspace.",
    specs: ["Intel Core i5 processor", "16GB DDR4 memory", "512GB SSD", "Wi-Fi 6", "Windows 11 Pro"],
    brand: "HP",
    featured: true,
  },
  {
    id: 6,
    name: "Logitech MX Master 3S",
    category: "Accessories",
    price: 15900,
    oldPrice: 18900,
    rating: 4.9,
    reviewCount: 215,
    badge: "Staff pick",
    image: "photo-1527814050087-3793815479db",
    description: "Meet your new favourite mouse. Quiet clicks, exceptional precision, and customisable controls keep your ideas moving.",
    specs: ["8,000 DPI sensor", "Quiet clicks", "USB-C fast charging", "70-day battery", "Bluetooth / Logi Bolt"],
    brand: "Logitech",
    featured: true,
  },
  {
    id: 7,
    name: "Lenovo ThinkPad E14",
    category: "Laptops",
    price: 109900,
    rating: 4.7,
    reviewCount: 58,
    image: "photo-1588872657578-7efd1f1555ed",
    description: "A trusted work companion with a comfortable keyboard, strong security, and the stamina to go all day.",
    specs: ["AMD Ryzen 7 7730U", "14″ Full HD display", "16GB DDR4 memory", "512GB SSD", "Fingerprint reader"],
    brand: "Lenovo",
    featured: true,
  },
  {
    id: 8,
    name: "JBL Bar 500 Soundbar",
    category: "Accessories",
    price: 64900,
    rating: 4.8,
    reviewCount: 76,
    badge: "Room-filling sound",
    image: "photo-1545454675-3531b543be5d",
    description: "Give your TV the sound it deserves. Deep bass and immersive virtual surround make every seat the best seat.",
    specs: ["5.1-channel audio", "Dolby Atmos", "Wireless subwoofer", "MultiBeam surround", "Wi-Fi + Bluetooth"],
    brand: "JBL",
    featured: true,
  },
  {
    id: 9,
    name: "Yealink T54W IP Phone",
    category: "Phones",
    price: 32900,
    rating: 4.6,
    reviewCount: 23,
    image: "photo-1596526131083-e8c633c948d2",
    description: "A reliable, easy-to-use desk phone with clear HD audio and flexible wireless connectivity for a modern office.",
    specs: ["4.3″ colour display", "16 SIP accounts", "HD voice", "Dual-band Wi-Fi", "Bluetooth 4.2"],
    brand: "Yealink",
    featured: true,
  },
  {
    id: 10,
    name: "LG 65″ OLED evo C4",
    category: "TVs",
    price: 259900,
    rating: 4.9,
    reviewCount: 34,
    badge: "Premium pick",
    image: "photo-1574375927938-d5a98e8ffe85",
    description: "Perfect black, brilliant colour, and a beautifully thin profile. A cinematic OLED made for evenings that turn into marathons.",
    specs: ["65″ OLED evo 4K", "α9 AI Processor 4K", "120Hz native refresh", "webOS 24", "4 HDMI 2.1 ports"],
    brand: "LG",
    featured: true,
  },
  {
    id: 11,
    name: "Logitech Brio 4K Webcam",
    category: "Accessories",
    price: 23900,
    rating: 4.7,
    reviewCount: 92,
    image: "photo-1587829741301-dc798b83add3",
    description: "Show up at your best from anywhere with crisp 4K video, natural light balance, and clear microphones.",
    specs: ["4K Ultra HD video", "RightLight 3", "Dual noise-reducing mics", "Privacy shutter", "USB-C / USB-A"],
    brand: "Logitech",
  },
  {
    id: 12,
    name: "ASUS ROG Zephyrus G14",
    category: "Laptops",
    price: 229900,
    rating: 4.8,
    reviewCount: 47,
    badge: "Gaming",
    image: "photo-1603302576837-37561b2e2302",
    description: "Big-screen gaming energy, packed into a sleek laptop you can actually take with you.",
    specs: ["AMD Ryzen 9 processor", "14″ 3K OLED 120Hz", "32GB DDR5 memory", "1TB SSD", "NVIDIA RTX 4060"],
    brand: "ASUS",
  },
  {
    id: 13,
    name: "HP EliteDesk 800 G6",
    category: "Desktop",
    price: 77900,
    rating: 4.5,
    reviewCount: 19,
    image: "photo-1593640495253-23196b27a87f",
    description: "A space-saving refurbished desktop that delivers reliable business performance and excellent value.",
    specs: ["Intel Core i5 10th Gen", "16GB DDR4 memory", "512GB SSD", "DisplayPort + HDMI", "Windows 11 Pro"],
    brand: "HP",
  },
  {
    id: 14,
    name: "Panasonic KX-TG3711 Cordless",
    category: "Phones",
    price: 6900,
    rating: 4.5,
    reviewCount: 28,
    image: "photo-1523206489230-c012c64b2b48",
    description: "Simple, clear and easy to use, with the freedom to move around while you talk.",
    specs: ["DECT 6.0 cordless", "Caller ID", "50-name phonebook", "Speakerphone", "Up to 10 hours talk time"],
    brand: "Panasonic",
  },
  {
    id: 15,
    name: "Samsung 32″ Smart Monitor M5",
    category: "TVs",
    price: 42900,
    rating: 4.6,
    reviewCount: 37,
    image: "photo-1527443224154-c4a3942d3acf",
    description: "A monitor for work and everything after. Stream your favourites, connect wirelessly, or get straight to work.",
    specs: ["32″ Full HD display", "Smart TV apps", "Built-in speakers", "AirPlay 2", "USB-C connectivity"],
    brand: "Samsung",
  },
];

export const products: Product[] = [...baseProducts, ...brandCatalog];
