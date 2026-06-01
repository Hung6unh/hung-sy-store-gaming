import fs from "fs";
import path from "path";

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  specifications: Record<string, string>;
  image: string;
  benchmark: Record<string, string | number>;
  aiDescription: string;
  tags: string[];
  brand: string;
  stock: number;
}

// Giỏ hàng và Đơn hàng lưu trữ trong file json để persist
const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");

export function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function generate500Products() {
  ensureDataDir();

  if (fs.existsSync(PRODUCTS_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(PRODUCTS_FILE, "utf-8"));
      if (data && data.length >= 500) {
        console.log(`Database already has ${data.length} products. Skipping generation.`);
        return data;
      }
    } catch (e) {
      console.log("Stale product data file, recreating...");
    }
  }

  console.log("Generating 500 premium gaming products for Hùng Sỹ Gaming Store...");
  const products: Product[] = [];

  // Arrays of template data to perform permutations
  const laptopBrands = ["ASUS ROG", "Acer Predator", "Lenovo Legion", "MSI", "HP Omen", "Dell Alienware", "Gigabyte Aorus"];
  const cpuChoices = [
    { name: "Intel Core i9-14900HX", benchmark: "95%" },
    { name: "Intel Core i7-14700HX", benchmark: "85%" },
    { name: "Intel Core i5-14500HX", benchmark: "72%" },
    { name: "AMD Ryzen 9 7945HX", benchmark: "94%" },
    { name: "AMD Ryzen 7 7840HS", benchmark: "82%" },
    { name: "AMD Ryzen 5 7535HS", benchmark: "68%" }
  ];
  const gpuChoices = [
    { name: "Nvidia GeForce RTX 4090 16GB", power: "100%", pricing: 35000000 },
    { name: "Nvidia GeForce RTX 4080 12GB", power: "88%", pricing: 22000000 },
    { name: "Nvidia GeForce RTX 4070 8GB", power: "74%", pricing: 12000000 },
    { name: "Nvidia GeForce RTX 4060 8GB", power: "60%", pricing: 6000000 },
    { name: "Nvidia GeForce RTX 4050 6GB", power: "45%", pricing: 3000000 }
  ];
  const ramChoices = ["16GB DDR5 5600MHz", "32GB DDR5 5600MHz", "64GB DDR5 6000MHz"];
  const ssdChoices = ["512GB PCIe NVMe Gen4", "1TB PCIe NVMe Gen4", "2TB PCIe NVMe Gen4"];

  let idCounter = 1;

  // 1. GENERATE CHUNKS OF LAPTOPS (Target: 120 items)
  for (let b = 0; b < laptopBrands.length; b++) {
    const brand = laptopBrands[b];
    for (let c = 0; c < cpuChoices.length; c++) {
      const cpu = cpuChoices[c];
      for (let g = 0; g < gpuChoices.length; g++) {
        const gpu = gpuChoices[g];
        if (idCounter > 120) break;

        const ram = ramChoices[(b + c) % ramChoices.length];
        const ssd = ssdChoices[(c + g) % ssdChoices.length];
        const screen = ["15.6 inch QHD 165Hz", "16 inch WQXGA 240Hz", "17.3 inch UHD 144Hz"][idCounter % 3];

        const basePrice = 18000000 + (c * 3000000) + gpu.pricing + (b * 1000000);
        const originalPrice = Math.floor(basePrice * 1.12);

        // Name builder
        const nameSuffixes = ["Scar 16", "Helios 16", "Legion Pro 5", "Raider GE78", "Transcend 16", "m16 R2", "Aorus 16X"];
        const suffix = nameSuffixes[b % nameSuffixes.length];
        const name = `Laptop Gaming ${brand} ${suffix} (${cpu.name} / ${gpu.name.replace("Nvidia GeForce ", "")} / ${ram} / ${ssd} / ${screen.split(" ")[2]})`;

        products.push({
          id: `prod_${idCounter}`,
          name: name,
          category: "laptop",
          price: Math.floor(basePrice),
          originalPrice: originalPrice,
          brand: brand,
          specifications: {
            "CPU": cpu.name,
            "Card đồ họa": gpu.name,
            "RAM": ram,
            "Ổ cứng": ssd,
            "Màn hình": screen,
            "Hệ điều hành": "Windows 11 Home bản quyền",
            "Trọng lượng": `${(2.2 + (idCounter % 5) * 0.1).toFixed(1)} kg`,
            "Pin": `${80 + (idCounter % 3) * 10} WHr`,
            "Bảo hành": "24 tháng chính hãng"
          },
          image: `/images/laptop_${(idCounter % 6) + 1}.png`,
          benchmark: {
            "Cấu hình": cpu.benchmark,
            "Hiệu năng đồ họa": gpu.power,
            "Đánh giá Gaming": `${75 + (c * 4) + (g * 5)}/100`,
            "FPS Cyberpunk 2077 (Ultra)": 45 + (g * 20) + (c * 3)
          },
          aiDescription: `Chiếc Laptop gaming siêu cấu hình của hãng ${brand}, trang bị vi xử lý cao cấp ${cpu.name} cùng card đồ họa ${gpu.name} cho hiệu năng chiến game hủy diệt, hỗ trợ nâng cấp tuyệt vời lên đến ${ram.startsWith("64GB") ? "128GB" : "64GB"} RAM.`,
          tags: ["laptop", "gaming", brand.toLowerCase(), gpu.name.substring(15, 23).toLowerCase().replace(" ", "")],
          stock: 5 + (idCounter % 15)
        });
        idCounter++;
      }
    }
  }

  // 2. GENERATE CHUNKS OF PC GAMING (Target: 120 items, IDs 121 -> 240)
  const pcDescriptors = ["Starter", "Medium Pro", "Ultra Gaming", "X-Treme", "Ultimate Creator", "Cyber Pro", "Stealth Black", "Overkill Neon"];
  for (let i = 0; i < 120; i++) {
    const brand = "HÙNG SỸ COMPUTER";
    const descriptor = pcDescriptors[i % pcDescriptors.length];
    const cpu = cpuChoices[i % cpuChoices.length];
    const gpu = gpuChoices[i % gpuChoices.length];
    const ram = ramChoices[(i + 1) % ramChoices.length];
    const ssd = ssdChoices[(i + 2) % ssdChoices.length];

    const basePrice = 12000000 + (i % 5) * 4500000 + gpu.pricing * 0.95;
    const originalPrice = Math.floor(basePrice * 1.1);

    const name = `PC Gaming HS-${descriptor} (i${121 + i}) | ${cpu.name.replace("Intel Core ", "").replace("AMD Ryzen ", "")} | RTX ${gpu.name.split("RTX ")[1]} | ${ram.split(" ")[0]} | SSD ${ssd.split(" ")[0]}`;

    products.push({
      id: `prod_${121 + i}`,
      name: name,
      category: "pc",
      price: Math.floor(basePrice),
      originalPrice: originalPrice,
      brand: brand,
      specifications: {
        "Mainboard": ["ASUS TUF Gaming B760M-Plus", "MSI MAG B650 Tomahawk", "GIGABYTE Z790 AORUS ELITE"][i % 3],
        "CPU": cpu.name.replace("HX", "K").replace("HS", "X"), // Desktop variants
        "Tản nhiệt": ["Tản nhiệt nước AIO Deepcool LT520", "Tản nhiệt nước AIO NZXT Kraken 360", "Tản nhiệt khí ID-Cooling SE-224-XT"][i % 3],
        "RAM": ram,
        "SSD": ssd,
        "Card đồ họa": gpu.name.replace("GeForce", "Desktop"),
        "Nguồn (PSU)": ["Corsair CV750 750W 80 Plus Bronze", "Cooler Master MWE 850W Gold", "ASUS ROG Thor 1000W Plat"][i % 3],
        "Vỏ Case": ["Kenoo Esport G500 RGB", "Lian Li O11 Dynamic EVO", "NZXT H6 Flow RGB"][i % 3],
        "Bảo hành": "36 tháng tận nơi tại Hùng Sỹ Store"
      },
      image: `/images/pc_${(i % 5) + 1}.png`,
      benchmark: {
        "Benchmark CPU": cpu.benchmark,
        "Benchmark GPU": gpu.power,
        "Gaming Ultra-K": `${80 + (i % 20)}/100`,
        "FPS CS2 (Ultra-FHD)": 150 + (i % 5) * 40 + (i % 3) * 20
      },
      aiDescription: `Dòng máy tính để bàn PC Gaming do chính tay Hùng Sỹ Store tối ưu lắp ráp, tản nhiệt siêu mát, dây nguồn đi gọn gàng, sử dụng linh kiện chính hãng bảo hành 3 năm. Sẵn sàng cân mọi Cyberpunk, GTA V, Valorant 300+ FPS.`,
      tags: ["pc", "gaming", "custom-pc", "rtx" + gpu.name.split("RTX ")[1]?.split(" ")[0]],
      stock: 3 + (i % 10)
    });
  }

  // 3. GENERATE INDIVIDUAL COMPONENTS (Remaining 260 items, to make exactly 500 products)
  const categories = [
    { key: "gpu", label: "Card đồ họa (VGA)", items: ["RTX 4090", "RTX 4080 Super", "RTX 4070 Ti Super", "RTX 4060 Ti", "RX 7900 XTX", "RX 7800 XT", "RTX 3060"], brands: ["ASUS ROG Strix", "MSI Gaming X", "GIGABYTE Aorus", "ZOTAC Trinity", "Galax EX"] },
    { key: "cpu", label: "Bộ vi xử lý (CPU)", items: ["Intel Core i9-14900K", "Intel Core i7-14700K", "Intel Core i5-14600K", "AMD Ryzen 7 7800X3D", "AMD Ryzen 9 7950X", "Intel Ultra 9 285K"], brands: ["Intel", "AMD"] },
    { key: "ram", label: "Bộ nhớ trong (RAM)", items: ["TRIDENT Z5 RGB 16GB DDR5", "Corsair Vengeance RGB 32GB DDR5", "Kingston FURY Beast 16GB DDR4", "TeamGroup Vulcan 8GB DDR4"], brands: ["G.Skill", "Corsair", "Kingston", "TeamGroup"] },
    { key: "ssd", label: "Ổ cứng SSD", items: ["Samsung 990 Pro NVMe 1TB", "WD Black SN850X 2TB", "Kingston KC3000 512GB", "Crucial P3 Plus 1TB"], brands: ["Samsung", "WD", "Kingston", "Crucial"] },
    { key: "mainboard", label: "Bo mạch chủ (Mainboard)", items: ["Z790 Premium Gaming", "B760M Elite AORUS", "X670E Carbon Wifi", "B650M Steel Legend"], brands: ["ASUS", "GIGABYTE", "MSI", "ASRock"] },
    { key: "psu", label: "Nguồn máy tính (PSU)", items: ["RM1000x Shift 1000W Gold", "TUF Gaming 750W Bronze", "MWE Gold V2 850W", "Thor 1200W Platinum"], brands: ["Corsair", "ASUS", "Cooler Master", "Seasonic"] },
    { key: "case", label: "Vỏ Case máy tính", items: ["O11 Dynamic Premium", "H9 Flow Panoramic", "4000D Airflow", "G300 Mesh Mini"], brands: ["Lian Li", "NZXT", "Corsair", "Kenoo"] },
    { key: "cooling", label: "Tản nhiệt PC (Cooling)", items: ["Kraken Elite 360 LCD", "LT720 White AIO 360", "AK620 Dual Tower Air", "Galahad II Trinity 360"], brands: ["NZXT", "Deepcool", "Lian Li", "Thermalright"] }
  ];

  let compId = 241;
  const targetTotal = 500;
  const itemsPerCategory = Math.ceil((targetTotal - 240) / categories.length);

  for (let cIdx = 0; cIdx < categories.length; cIdx++) {
    const cat = categories[cIdx];
    for (let i = 0; i < itemsPerCategory; i++) {
      if (compId > targetTotal) break;

      const baseItemName = cat.items[i % cat.items.length];
      const brand = cat.brands[i % cat.brands.length];
      const name = `${cat.label} ${brand} ${baseItemName} (SP-${compId})`;

      let price = 500000; // default base mini
      if (cat.key === "gpu") price = 8000000 + (i % 6) * 7500000;
      else if (cat.key === "cpu") price = 3000000 + (i % 5) * 3500000;
      else if (cat.key === "ram") price = 1000000 + (i % 4) * 1200000;
      else if (cat.key === "ssd") price = 1200000 + (i % 4) * 1500000;
      else if (cat.key === "mainboard") price = 2500000 + (i % 4) * 2200000;
      else if (cat.key === "psu") price = 1500000 + (i % 4) * 1100000;
      else if (cat.key === "case") price = 800000 + (i % 4) * 1400000;
      else if (cat.key === "cooling") price = 900000 + (i % 4) * 1800000;

      const originalPrice = Math.floor(price * 1.08);

      products.push({
        id: `prod_${compId}`,
        name: name,
        category: cat.key,
        price: price,
        originalPrice: originalPrice,
        brand: brand,
        specifications: {
          "Thương hiệu": brand,
          "Mã sản phẩm": `HS-${cat.key.toUpperCase()}-${compId}`,
          "Tình trạng": "Mới 100% Fullbox",
          "Bảo hành": `${cat.key === "cpu" || cat.key === "mainboard" || cat.key === "gpu" ? 36 : cat.key === "ram" ? 60 : cat.key === "ssd" ? 60 : 24} tháng`
        },
        image: `/images/component_${cat.key}_${(i % 3) + 1}.png`,
        benchmark: {
          "Độ bền": "Cao",
          "Hiệu năng": `${70 + (i % 31)}/100`,
          "Điểm đánh giá": `${8.5 + (i % 15) * 0.1}/10`
        },
        aiDescription: `Linh kiện cao cấp chính hãng từ ${brand}, độ bền vô đối, dễ dàng tương thích và nâng cấp cho dàn PC Gaming của bạn, phân phối chính hãng bởi Hùng Sỹ Store với chế độ hậu mãi vàng.`,
        tags: [cat.key, brand.toLowerCase(), baseItemName.toLowerCase().replace(" ", "")],
        stock: 12 + (compId % 25)
      });

      compId++;
    }
  }

  // Force length to exactly 500 to satisfy prompt's requirement
  while (products.length < 500) {
    const fillerId = products.length + 1;
    products.push({
      id: `prod_${fillerId}`,
      name: `Linh kiện Gaming Hùng Sỹ PC Kit Pro v${fillerId}`,
      category: "cooling",
      price: 490000,
      originalPrice: 550000,
      brand: "Hùng Sỹ",
      specifications: { "Thương hiệu": "Hùng Sỹ", "Bảo hành": "12 tháng" },
      image: `/images/component_cooling_1.png`,
      benchmark: { "Hiệu năng": "7.5/10" },
      aiDescription: `Bản phụ kiện bổ trợ nâng cấp hệ thống dây led neon bọc lưới RGB tuyệt đẹp cho dàn case đỉnh cao của bạn.`,
      tags: ["cooling", "rgb", "hungsy"],
      stock: 45
    });
  }

  // Write file synchronously
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), "utf-8");
  console.log(`Generated precisely ${products.length} products inside static store data successfully!`);

  return products;
}

export function getAllProductsFromDb(): Product[] {
  ensureDataDir();
  if (!fs.existsSync(PRODUCTS_FILE)) {
    return generate500Products();
  }
  try {
    const data = JSON.parse(fs.readFileSync(PRODUCTS_FILE, "utf-8"));
    if (data && data.length >= 500) {
      return data;
    }
    return generate500Products();
  } catch (e) {
    return generate500Products();
  }
}
