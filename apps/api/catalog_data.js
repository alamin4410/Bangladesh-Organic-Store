/**
 * Canonical Unified Product Catalog (Single Source of Truth)
 * Shared across Storefront, Product Details, Backend API, Cart/Order Engine, and Admin Dashboard.
 */

const CATALOG_PRODUCTS = [
  {
    id: "honey",
    sku: "PROD-HONEY-01",
    aliases: ["PROD-HONEY-01"],
    title: "সুন্দরবনের ১০০% খাঁটি প্রাকৃতিক খলিসা ফুলের মধু (৫০০ গ্রাম)",
    name: "Sundarban Floral Honey (Khalisa)",
    subtitle: "সুন্দরবনের গহিন অরণ্য থেকে সংগৃহীত কাঁচা ও প্রক্রিয়াজাতহীন মধু",
    category: "honey",
    cat: "honey",
    isTopSelling: true,
    costPrice: 480,
    price: 650,
    originalPrice: 750,
    discountPercent: "১৩% ছাড়",
    stock: 24,
    threshold: 5,
    weightKg: 0.5,
    rating: "★★★★★",
    reviewCount: 142,
    images: ["images/honey.jpg", "images/hill_honey.jpg"],
    img: "images/honey.jpg",
    gallery: ["images/honey.jpg", "images/hill_honey.jpg"],
    video: "images/honey_promo.mp4",
    variants: ["৫০০ গ্রাম (৳৬৫০)", "১ কেজি (৳১,২৫০)"],
    variantOptions: [
      { label: "৫০০ গ্রাম (৳৬৫০)", price: 650, weightKg: 0.5 },
      { label: "১ কেজি (৳১,২৫০)", price: 1250, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "সুন্দরবনের প্রাকৃতিক মৌচাক থেকে সরাসরি সংগৃহীত ১০০% নির্ভেজাল খলিসা ফুলের মধু।",
    origin: "সরাসরি সুন্দরবনের গভীর ম্যানগ্রোভ অরণ্য (শ্যামনগর ও বুড়িগোয়ালিনী রেঞ্জ) থেকে প্রশিক্ষিত মৌয়ালদের দ্বারা সংগৃহীত।",
    trust: "বিএসটিআই সার্টিফাইড, ১০০% ন্যাচারাল পোলেনযুক্ত এবং কোনো কৃত্রিম হিট বা সুগার সিরাপরহিত শতভাগ খাঁটি ও ল্যাব-পরীক্ষিত।",
    supplier: "সুন্দরবন ফরেস্টারি কমিউনিটি কো-অপারেটিভ",
    reviews: [
      { name: "আরিফুল ইসলাম", stars: "★★★★★", comment: "মধুর স্বাদ ও ঘ্রাণ অতুলনীয়।" }
    ]
  },
  {
    id: "raw-hill-honey",
    sku: "PROD-HILL-HONEY-02",
    aliases: ["PROD-HILL-HONEY-02"],
    title: "পার্বত্য প্রাকৃতিক পাহাড়ি চাকের র-হানি (৫০০ গ্রাম)",
    name: "Hill Natural Comb Raw Honey (500g)",
    subtitle: "বান্দরবানের পাহাড়ি অরণ্যের বুনো ফুলের ঘন প্রাকৃতিক র-হানি",
    category: "honey",
    cat: "honey",
    isTopSelling: false,
    costPrice: 640,
    price: 850,
    originalPrice: 1000,
    discountPercent: "১৫% ছাড়",
    stock: 14,
    threshold: 5,
    weightKg: 0.5,
    rating: "★★★★★",
    reviewCount: 48,
    images: ["images/hill_honey.jpg"],
    img: "images/hill_honey.jpg",
    gallery: ["images/hill_honey.jpg"],
    video: "images/hill_honey_promo.mp4",
    variants: ["৫০০ গ্রাম (৳৮৫০)", "১ কেজি (৳১,৬০০)"],
    variantOptions: [
      { label: "৫০০ গ্রাম (৳৮৫০)", price: 850, weightKg: 0.5 },
      { label: "১ কেজি (৳১,৬০০)", price: 1600, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "বান্দরবানের পাহাড়ি অঞ্চল থেকে আহরিত সম্পূর্ণ র-হানি। অ্যান্টিঅক্সিডেন্টে ভরপুর।",
    origin: "বান্দরবানের গভীর পাহাড়ি অঞ্চল থেকে আদিবাসী মৌয়ালদের মাধ্যমে সংগৃহীত প্রাকৃতিক চাকের কাঁচা মধু।",
    trust: "১০০% অপরিশোধিত র-হানি, কোনো ফিল্টারিং হিট বা কৃত্রিম চিনিমুক্ত।",
    supplier: "পার্বত্য চট্টগ্রাম ন্যাচারাল কালেক্টিভ",
    reviews: [
      { name: "শাহরিয়ার কবির", stars: "★★★★★", comment: "পাহাড়ি মধুর স্বাদ মুখে লেগে থাকে।" }
    ]
  },
  {
    id: "honey-nut-combo",
    sku: "PROD-COMBO-05",
    aliases: ["PROD-COMBO-05", "PROD-NUTS-05"],
    title: "খাঁটি মধু ও বাদাম এনার্জি স্পেশাল কম্বোপ্যাক (১ কেজি)",
    name: "Honey & Nut Energy Special Combo",
    subtitle: "কাজু, কাঠবাদাম, পেস্তা, আখরোট ও সুন্দরবনের মধুর পুষ্টিকর সংমিশ্রণ",
    category: "honey",
    cat: "honey",
    isTopSelling: true,
    costPrice: 1120,
    price: 1450,
    originalPrice: 1750,
    discountPercent: "১৭% ছাড়",
    stock: 20,
    threshold: 5,
    weightKg: 1.0,
    rating: "★★★★★",
    reviewCount: 167,
    images: [
      "images/honey_nuts_combo.jpg",
      "images/honey_nuts_label_2d_ultra_sharp.jpg",
      "images/brand_logo_8k.png"
    ],
    img: "images/honey_nuts_combo.jpg",
    gallery: [
      "images/honey_nuts_combo.jpg",
      "images/honey_nuts_label_2d_ultra_sharp.jpg"
    ],
    video: "images/honey_nut_promo.mp4",
    variants: ["১ কেজি জার (৳১,৪৫০)"],
    variantOptions: [
      { label: "১ কেজি জার (৳১,৪৫০)", price: 1450, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "প্রাকৃতিক শক্তির সুপার-ফুড। খাঁটি মধু ও বাছাইকৃত উন্নতমানের ড্রাই ফ্রুটসের এই মিশ্রণ শরীরে দারুণ শক্তি জোগায়।",
    origin: "সুন্দরবনের খাঁটি মধু ও ৭ পদের প্রিমিয়াম ড্রাইফ্রুটসের (আখরোট, কাজু, পেস্তা, কাঠবাদাম, কিশমিশ, চিনাবাদাম ও ত্বীনফল) মিশ্রণ।",
    trust: "ন্যাচারাল সুপারফুড এনার্জি বুস্টার, শিশু ও বয়োজ্যেষ্ঠদের শারীরিক দুর্বলতা ও রোগ প্রতিরোধ ক্ষমতা বৃদ্ধিতে কার্যকর।",
    supplier: "পিওর ফুডস নিউট্রিশন ল্যাব",
    reviews: [
      { name: "ইশতিয়াক চৌধুরী", stars: "★★★★★", comment: "আমার পরিবারের সবাই পছন্দ করেছে!" }
    ]
  },
  {
    id: "ghee",
    sku: "PROD-GHEE-02",
    aliases: ["PROD-GHEE-02"],
    title: "সিরাজগঞ্জের স্পেশাল খাঁটি গাওয়া ঘি (৫০০ গ্রাম)",
    name: "Sirajganj Special Pure Gawa Ghee",
    subtitle: "দেশি গরুর খাঁটি দুধের মাখন থেকে ঐতিহ্যবাহী পদ্ধতিতে জাল দেওয়া সুবাসিত ঘি",
    category: "oil",
    cat: "oil",
    isTopSelling: true,
    costPrice: 660,
    price: 850,
    originalPrice: 980,
    discountPercent: "১৩% ছাড়",
    stock: 15,
    threshold: 5,
    weightKg: 0.5,
    rating: "★★★★★",
    reviewCount: 164,
    images: ["images/ghee.jpg"],
    img: "images/ghee.jpg",
    gallery: ["images/ghee.jpg"],
    video: "images/ghee_promo.mp4",
    variants: ["২৫০ গ্রাম (৳৪৫০)", "৫০০ গ্রাম (৳৮৫০)", "১ কেজি (৳১,৬৫০)"],
    variantOptions: [
      { label: "২৫০ গ্রাম (৳৪৫০)", price: 450, weightKg: 0.25 },
      { label: "৫০০ গ্রাম (৳৮৫০)", price: 850, weightKg: 0.5 },
      { label: "১ কেজি (৳১,৬৫০)", price: 1650, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "সিরাজগঞ্জের চরাঞ্চলের দেশি গাভীর কাঁচা দুধের ক্রিম থেকে তৈরি খাঁটি দানাদার গাওয়া ঘি।",
    origin: "সিরাজগঞ্জের বিখ্যাত বাঘাবাড়ী দুগ্ধ পল্লী থেকে স্থানীয় দেশি গাভীর কাঁচা দুধের খাঁটি সর ও মাখন জ্বাল দিয়ে প্রস্তুত।",
    trust: "ঐতিহ্যবাহী দানাদার টেক্সচার, মনমাতানো প্রাকৃতিক সুবাস এবং কোনো ধরণের ডালডা বা রাসায়নিক রংমুক্ত গ্যারান্টি।",
    supplier: "বাঘাবাড়ী মিল্ক ট্রেডার্স অ্যাসোসিয়েশন",
    reviews: [
      { name: "ফারহানা ইসলাম", stars: "★★★★★", comment: "যেমন সুঘ্রাণ তেমন দানাদার টেক্সচার।" }
    ]
  },
  {
    id: "mustard-oil",
    sku: "PROD-OIL-03",
    aliases: ["PROD-OIL-03"],
    title: "ঘানিভাঙা খাঁটি সরিষার তেল (১ লিটার)",
    name: "Ghani-Broken Pure Mustard Oil (1L)",
    subtitle: "কাঠের ঘানিতে ভাঙা দেশি মাঘী সরিষার তীব্র ঝাঁজালো ও সুস্বাদু তেল",
    category: "oil",
    cat: "oil",
    isTopSelling: true,
    costPrice: 245,
    price: 320,
    originalPrice: 380,
    discountPercent: "১৬% ছাড়",
    stock: 25,
    threshold: 5,
    weightKg: 1.0,
    rating: "★★★★★",
    reviewCount: 190,
    images: ["images/mustard_oil.jpg"],
    img: "images/mustard_oil.jpg",
    gallery: ["images/mustard_oil.jpg"],
    video: "images/mustard_oil_promo.mp4",
    variants: ["১ লিটার (৳৩২০)", "২ লিটার (৳৬২০)", "৫ লিটার (৳১,৫০০)"],
    variantOptions: [
      { label: "১ লিটার (৳৩২০)", price: 320, weightKg: 1.0 },
      { label: "২ লিটার (৳৬২০)", price: 620, weightKg: 2.0 },
      { label: "৫ লিটার (৳১,৫০০)", price: 1500, weightKg: 5.0 }
    ],
    hasSizeGuide: false,
    description: "দেশি বাছাইকৃত সরিষা থেকে কাঠের ঘানিতে ঠান্ডা চাপে নিষ্কাশিত খাঁটি তেল। কোনো কেমিক্যাল নেই।",
    origin: "নাটোর ও পাবনার বাছাইকৃত খাঁটি দেশি লাল মাঘী সরিষা থেকে কাঠের ঘানিতে কোল্ড-প্রেসড উপায়ে নিষ্কাশিত।",
    trust: "স্বাভাবিক ঝাঁজ ও খনিজ উপাদান অক্ষুণ্ণ, কোনো কেমিক্যাল সলভেন্ট নেই। হার্ট ও ত্বকের যত্নে ১০০% নিরাপদ।",
    supplier: "নাটোর অর্গানিক অ্যাগ্রো অয়েল মিল",
    reviews: [
      { name: "মুহাম্মদ কামরুল", stars: "★★★★★", comment: "ভর্তা ও রান্নায় খাঁটি ঝাঁজ পাওয়া যায়।" }
    ]
  },
  {
    id: "kalijira-oil",
    sku: "PROD-KALIJIRA-06",
    aliases: ["PROD-KALIJIRA-06", "PROD-KALIJIRA-10"],
    title: "কোল্ড প্রেসড ১০০% খাঁটি কালোজিরা তেল (১০০ মি.লি.)",
    name: "Cold-Pressed 100% Pure Kalijira Oil (100ml)",
    subtitle: "বাছাইকৃত প্রিমিয়াম কালোজিরা থেকে প্রথম চাপে সংগৃহীত প্রাকৃতিক আরোগ্য তেল",
    category: "oil",
    cat: "oil",
    isTopSelling: true,
    costPrice: 270,
    price: 380,
    originalPrice: 450,
    discountPercent: "১৬% ছাড়",
    stock: 30,
    threshold: 5,
    weightKg: 0.25,
    rating: "★★★★★",
    reviewCount: 88,
    images: ["images/kalijira.jpg"],
    img: "images/kalijira.jpg",
    gallery: ["images/kalijira.jpg"],
    video: "images/kalijira_promo.mp4",
    variants: ["১০০ মিলি (৳৩৮০)", "২৫০ মিলি (৳৮৫০)"],
    variantOptions: [
      { label: "১০০ মিলি (৳৩৮০)", price: 380, weightKg: 0.2 },
      { label: "২৫০ মিলি (৳৮৫০)", price: 850, weightKg: 0.4 }
    ],
    hasSizeGuide: false,
    description: "কোল্ড প্রেস প্রযুক্তিতে সংগৃহীত শতভাগ খাঁটি কালোজিরার তেল। স্বাস্থ্যের জন্য মহৌষধ।",
    origin: "খাঁটি দেশি কালোজিরা দানা থেকে কোল্ড-প্রেসড (ঠান্ডা নিষ্কাশন) প্রযুক্তিতে সংগৃহীত সর্বোচ্চ গ্রেডের ভেষজ তেল।",
    trust: "কোনো প্রকার মিনারেল বা ভেজাল তেলের মিশ্রণমুক্ত, সর্বোচ্চ অ্যান্টি-অক্সিডেন্ট ও থাইমোকুইনোন সমৃদ্ধ।",
    supplier: "ন্যাচারাল হারবাল ল্যাব বাংলাদেশ",
    reviews: [
      { name: "সফিকুল ইসলাম", stars: "★★★★★", comment: "তেলের খাঁটি ঝাঁজ ও গুণগত মান সত্যি প্রশংসনীয়।" }
    ]
  },
  {
    id: "coconut-oil",
    sku: "PROD-COCONUT-07",
    aliases: ["PROD-COCONUT-07"],
    title: "কাঠের ঘানিতে ভাঙা খাঁটি নারিকেল তেল (২৫০ মি.লি.)",
    name: "Cold-Pressed Virgin Coconut Oil (250ml)",
    subtitle: "বাছাইকৃত শুষ্ক নারিকেল থেকে ভেষজ কোল্ড-প্রেস প্রক্রিয়ায় প্রস্তুত",
    category: "oil",
    cat: "oil",
    isTopSelling: false,
    costPrice: 185,
    price: 260,
    originalPrice: 320,
    discountPercent: "১৯% ছাড়",
    stock: 30,
    threshold: 5,
    weightKg: 0.3,
    rating: "★★★★★",
    reviewCount: 77,
    images: ["images/coconut_oil.jpg"],
    img: "images/coconut_oil.jpg",
    gallery: ["images/coconut_oil.jpg"],
    video: "images/coconut_oil_promo.mp4",
    variants: ["২৫০ মিলি (৳২৬০)", "৫০০ মিলি (৳৪৯০)"],
    variantOptions: [
      { label: "২৫০ মিলি (৳২৬০)", price: 260, weightKg: 0.3 },
      { label: "৫০০ মিলি (৳৪৯০)", price: 490, weightKg: 0.55 }
    ],
    hasSizeGuide: false,
    description: "চুল ও ত্বকের নিবিড় যত্নে শতভাগ খাঁটি ও সুবাসিত অপরিশোধিত খাঁটি নারিকেল তেল।",
    origin: "বাগেরহাট ও পিরোজপুরের দেশি নারিকেল শুকিয়ে কাঠের ঘানিতে কোল্ড-প্রেসড পদ্ধতিতে নিষ্কাশিত।",
    trust: "কোনো কৃত্রিম সুগন্ধি বা মিনারেল অয়েলমুক্ত, চুল ও ত্বকের জন্য ১০০% নিরাপদ।",
    supplier: "বাগেরহাট কোকোনাট গ্রোয়ার্স",
    reviews: [
      { name: "সাবিহা আহমেদ", stars: "★★★★★", comment: "তেলের আসল নারিকেলের সুঘ্রাণ রয়েছে।" }
    ]
  },
  {
    id: "dates",
    sku: "PROD-DATES-04",
    aliases: ["PROD-DATES-04", "PROD-DATES-12"],
    title: "সৌদি প্রিমিয়াম মরিয়ম খেজুর (১ কেজি)",
    name: "Saudi Royal Maryam VIP Dates (1kg)",
    subtitle: "মদিনা শরিফের ফ্রেশ ও নরম পুষ্টিকর মরিয়ম জাতের সেরা খেজুর",
    category: "dates",
    cat: "dates",
    isTopSelling: true,
    costPrice: 720,
    price: 950,
    originalPrice: 1150,
    discountPercent: "১৭% ছাড়",
    stock: 20,
    threshold: 5,
    weightKg: 1.0,
    rating: "★★★★★",
    reviewCount: 110,
    images: ["images/dates.jpg", "images/saudi_maryam_dates.jpg"],
    img: "images/dates.jpg",
    gallery: ["images/dates.jpg", "images/saudi_maryam_dates.jpg"],
    video: "images/dates_promo.mp4",
    variants: ["৫০০ গ্রাম (৳৫০০)", "১ কেজি (৳৯৫০)", "৫ কেজি বক্স (৳৪,৫০০)"],
    variantOptions: [
      { label: "৫০০ গ্রাম (৳৫০০)", price: 500, weightKg: 0.5 },
      { label: "১ কেজি (৳৯৫০)", price: 950, weightKg: 1.0 },
      { label: "৫ কেজি বক্স (৳৪,৫০০)", price: 4500, weightKg: 5.0 }
    ],
    hasSizeGuide: false,
    description: "সরাসরি সৌদি আরব থেকে আমদানিকৃত নরম, রসালো ও স্বাস্থ্যসম্মত মরিয়ম খেজুর।",
    origin: "সৌদি আরবের আল-কাসিম ও মদিনা অঞ্চল থেকে বাছাইকৃত সেরা ফ্রেশ মরিয়ম খেজুর।",
    trust: "চমৎকার প্রাকৃতিক মিষ্টি স্বাদ, নরম মাংসল টেক্সচার ও দীর্ঘমেয়াদী সতেজতা।",
    supplier: "আল-কাসিম ডেটস অর্গানিক ফার্ম",
    reviews: [
      { name: "ইমরান হোসেন", stars: "★★★★★", comment: "খেজুরগুলো খুব ফ্রেশ ও সুস্বাদু।" }
    ]
  },
  {
    id: "mabroom-dates",
    sku: "PROD-MABROOM-07",
    aliases: ["PROD-MABROOM-07", "PROD-DATES-13"],
    title: "মদিনা শরিফের প্রিমিয়াম মাবরুম খেজুর (১ কেজি)",
    name: "Madinah Premium Mabroom Dates (1kg)",
    subtitle: "সৌদি আরবের ঐতিহ্যবাহী লম্বাটে, সুস্বাদু ও পুষ্টিকর মাবরুম খেজুর",
    category: "dates",
    cat: "dates",
    isTopSelling: false,
    costPrice: 1050,
    price: 1450,
    originalPrice: 1690,
    discountPercent: "১৪% ছাড়",
    stock: 22,
    threshold: 5,
    weightKg: 1.0,
    rating: "★★★★★",
    reviewCount: 94,
    images: ["images/saudi_maryam_dates.jpg"],
    img: "images/saudi_maryam_dates.jpg",
    gallery: ["images/saudi_maryam_dates.jpg", "images/dates.jpg"],
    video: "images/maryam_dates_promo.mp4",
    variants: ["৫০০ গ্রাম (৳৭৫০)", "১ কেজি (৳১,৪৫০)"],
    variantOptions: [
      { label: "৫০০ গ্রাম (৳৭৫০)", price: 750, weightKg: 0.5 },
      { label: "১ কেজি (৳১,৪৫০)", price: 1450, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "সৌদি আরবের পবিত্র মদিনা থেকে সংগৃহীত সেরা গ্রেডের মাবরুম খেজুর। এর বিশেষত্ব হলো এটি চিবিয়ে খেতে দারুণ মিষ্টি ও আঠালো নয়, সম্পূর্ণ প্রাকৃতিক শক্তিদায়ক।",
    origin: "সৌদি আরবের পবিত্র মদিনা মুনাওয়ারার খামার থেকে সরাসরি আমদানিকৃত সেরা গ্রেডের লম্বাটে মাবরুম খেজুর।",
    trust: "১০০% নির্ভেজাল ও প্রাকৃতিক, চিনি বা রাসায়নিক প্রিজারভেটিভমুক্ত।",
    supplier: "আল-মদিনা ডেটস ইমপোর্টার্স, ঢাকা",
    reviews: [
      { name: "মাহমুদুর রহমান", stars: "★★★★★", comment: "মাবরুম খেজুরের স্বাদ ও গুণমান চমৎকার।" }
    ]
  },
  {
    id: "ajwa-dates",
    sku: "PROD-AJWA-06",
    aliases: ["PROD-AJWA-06", "PROD-DATES-11"],
    title: "মদিনা শরিফের প্রিমিয়াম ভিআইপি আজওয়া খেজুর (১ কেজি)",
    name: "Madinah VIP Organic Ajwa Dates (1kg)",
    subtitle: "🌿 ১০০% প্রাকৃতিক ও খাঁটি - সরাসরি মদিনা শরিফের এক্সক্লুসিভ লাক্সারি গিফট বক্স",
    category: "dates",
    cat: "dates",
    isTopSelling: true,
    costPrice: 1350,
    price: 1850,
    originalPrice: 2200,
    discountPercent: "১৬% ছাড়",
    stock: 35,
    threshold: 8,
    weightKg: 1.0,
    rating: "★★★★★",
    reviewCount: 189,
    images: ["images/ajwa_dates_vip.jpg", "images/ajwa_dates.jpg"],
    img: "images/ajwa_dates_vip.jpg",
    gallery: ["images/ajwa_dates_vip.jpg", "images/ajwa_dates.jpg"],
    video: "images/ajwa_dates_promo.mp4",
    variants: ["৫০০ গ্রাম (৳৯৫০)", "১ কেজি (৳১,৮৫০)"],
    variantOptions: [
      { label: "৫০০ গ্রাম (৳৯৫০)", price: 950, weightKg: 0.5 },
      { label: "১ কেজি (৳১,৮৫০)", price: 1850, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "সরাসরি মদিনা মনোয়ারা থেকে আমদানিকৃত সেরা গ্রেডের নরম ও সুস্বাদু আজওয়া খেজুর।",
    origin: "সৌদি আরবের পবিত্র মদিনা মুনাওয়ারার ঐতিহ্যবাহী খেজুর বাগান থেকে সরাসরি সংগৃহীত ও আমদানি করা প্রিমিয়াম জাম্বো সাইজ আজওয়া খেজুর।",
    trust: "১০০% খাঁটি ও প্রাকৃতিক, রাসুলুল্লাহ (সাঃ) এর প্রিয় সুন্নতি ফল। কোনো কেমিক্যাল বা কৃত্রিম পালিশমুক্ত, নরম ও কালো চকচকে প্রিমিয়াম কোয়ালিটি।",
    supplier: "আল-মদিনা ডেটস ইমপোর্টার্স অ্যান্ড ড্রিম গ্লোবাল ট্রেইডিং",
    reviews: [
      { name: "মাওলানা কামরুজ্জামান", stars: "★★★★★", comment: "একদম অরিজিনাল মদিনার আজওয়া।" }
    ]
  },
  {
    id: "lungi",
    sku: "PROD-LUNGI-08",
    aliases: ["PROD-LUNGI-08", "PROD-LUNGI-14"],
    title: "প্রিমিয়াম সিরাজগঞ্জের সুতি ক্লাসিক লুঙ্গি",
    name: "Sirajganj Handloom Pure Cotton Lungi",
    subtitle: "১০০% পিওর সুতি সুতায় ঐতিহ্যবাহী তাঁতে বোনা আরামদায়ক লুঙ্গি",
    category: "fashion",
    cat: "clothing",
    isTopSelling: true,
    costPrice: 420,
    price: 650,
    originalPrice: 800,
    discountPercent: "১৯% ছাড়",
    stock: 40,
    threshold: 8,
    weightKg: 0.4,
    rating: "★★★★★",
    reviewCount: 76,
    images: ["images/lungi_bangladesh.jpg", "images/lungi_check.jpg"],
    img: "images/lungi_bangladesh.jpg",
    gallery: ["images/lungi_bangladesh.jpg", "images/lungi_check.jpg"],
    video: "images/lungi_promo.mp4",
    variants: ["স্ট্যান্ডার্ড সাইজ (৫ হাত) (৳৬৫০)"],
    variantOptions: [
      { label: "স্ট্যান্ডার্ড সাইজ (৫ হাত) (৳৬৫০)", price: 650, weightKg: 0.4 }
    ],
    hasSizeGuide: true,
    description: "সিরাজগঞ্জের বিখ্যাত তাঁতে বোনা ১০০% খাঁটি সুতি আরামদায়ক লুঙ্গি। পাকা রঙ, নরম অনুভূতি ও টেকসই বুনন।",
    origin: "সিরাজগঞ্জের বেলকুচি ও শাহজাদপুরের ঐতিহ্যবাহী হস্তচালিত তাঁতে তৈরি ১০০% সুতি।",
    trust: "পাকা সুতা, দীর্ঘস্থায়ী আরামদায়ক কালার গ্যারান্টি ও শতভাগ স্কিন-ফ্রেন্ডলি।",
    supplier: "সিরাজগঞ্জ তাঁতি কল্যাণ সমবায়",
    reviews: [
      { name: "আব্দুস সামাদ", stars: "★★★★★", comment: "কাপড়টা অনেক নরম ও আরামদায়ক।" }
    ]
  },
  {
    id: "blue-panjabi",
    sku: "PROD-PANJABI-07",
    aliases: ["PROD-PANJABI-07", "panjabi"],
    title: "প্রিমিয়াম কটন সেমি-লং পাঞ্জাবি (রয়েল ব্লু)",
    name: "Royal Blue Premium Silk-Cotton Panjabi",
    subtitle: "ক্লাসিক মার্জিত কলার সূচিকর্ম ও আরামদায়ক ১০০% পিওর কটন ফেব্রিক",
    category: "fashion",
    cat: "clothing",
    isTopSelling: false,
    costPrice: 1400,
    price: 1950,
    originalPrice: 2350,
    discountPercent: "১৭% ছাড়",
    stock: 15,
    threshold: 5,
    weightKg: 0.45,
    rating: "★★★★★",
    reviewCount: 52,
    images: ["images/panjabi_royal_blue.jpg"],
    img: "images/panjabi_royal_blue.jpg",
    gallery: ["images/panjabi_royal_blue.jpg"],
    video: "images/panjabi_promo.mp4",
    variants: ["M (৪০)", "L (৪২)", "XL (৪৪)"],
    variantOptions: [
      { label: "M (৪০)", price: 1950, weightKg: 0.45 },
      { label: "L (৪২)", price: 1950, weightKg: 0.45 },
      { label: "XL (৪৪)", price: 1950, weightKg: 0.45 }
    ],
    hasSizeGuide: true,
    description: "উচ্চমানের ১০০% সুতি ফেব্রিক এবং আধুনিক ট্রেন্ডি কাটিং। অফিস কিংবা সামাজিক অনুষ্ঠানের জন্য অসাধারণ পছন্দ।",
    origin: "ঢাকার নিজস্ব ডিজাইন স্টুডিওতে তৈরি ও উচ্চমানের ১০০% ফাইন কটন ফেব্রিক দিয়ে সেলাইকৃত।",
    trust: "পাকা রঙ, প্রিমিয়াম বাটন ও সূক্ষ্ম এমব্রয়ডারি কাজের গ্যারান্টি।",
    supplier: "ঢাকা এক্সক্লুসিভ হ্যান্ডলুম বুটিক",
    reviews: [
      { name: "মিজানুর রহমান", stars: "★★★★★", comment: "রয়েল ব্লু কালারটা চোখে পড়ার মতো সুন্দর।" }
    ]
  },
  {
    id: "check-lungi",
    sku: "PROD-LUNGI-15",
    aliases: ["PROD-LUNGI-15"],
    title: "সিরাজগঞ্জের বেলকুচি ব্ল্যাক অ্যান্ড ব্লু চেক লুঙ্গি",
    name: "Premium Soft Weave Belkuchi Check Lungi",
    subtitle: "প্রচলিত তাঁত শিল্পীদের হাতে নিখুঁত সুতার ঘন বুনন",
    category: "fashion",
    cat: "clothing",
    isTopSelling: false,
    costPrice: 460,
    price: 680,
    originalPrice: 850,
    discountPercent: "২০% ছাড়",
    stock: 30,
    threshold: 6,
    weightKg: 0.4,
    rating: "★★★★★",
    reviewCount: 41,
    images: ["images/lungi_check.jpg", "images/lungi_bangladesh.jpg"],
    img: "images/lungi_check.jpg",
    gallery: ["images/lungi_check.jpg", "images/lungi_bangladesh.jpg"],
    video: "images/check_lungi_promo.mp4",
    variants: ["৫ হাত স্ট্যান্ডার্ড বহর (৳৬৮০)"],
    variantOptions: [
      { label: "৫ হাত স্ট্যান্ডার্ড বহর (৳৬৮০)", price: 680, weightKg: 0.4 }
    ],
    hasSizeGuide: true,
    description: "গরমে অত্যন্ত আরামদায়ক ও নরম অনুভূতি দেয়। বহরে চওড়া এবং সেলাই করা। পাকা রঙ।",
    origin: "ঐতিহ্যবাহী খাদি ও বেলকুচি কটন বোনা, প্রিমিয়াম নরম চেক ডিজাইন।",
    trust: "নরম সুতির আরাম, প্রতিদিনের ব্যবহার কিংবা উপহারের জন্য সেরা মান।",
    supplier: "খাদি ঐতিহ্য টেক্সটাইল",
    reviews: [
      { name: "দেলোয়ার হোসেন", stars: "★★★★★", comment: "অনেক টেকসই কাপড়।" }
    ]
  },
  {
    id: "cashew-almond",
    sku: "PROD-NUTS-04",
    aliases: ["PROD-NUTS-04"],
    title: "প্রিমিয়াম কাজুবাদাম ও কাঠবাদাম মিক্স (৫০০ গ্রাম)",
    name: "Premium Cashew & Almond Mix (500g)",
    subtitle: "বাছাইকৃত বড় দানার রোস্টেড পুষ্টিকর কাজু ও খোরমা কাঠবাদাম",
    category: "nuts",
    cat: "nuts",
    isTopSelling: true,
    costPrice: 590,
    price: 780,
    originalPrice: 920,
    discountPercent: "১৫% ছাড়",
    stock: 22,
    threshold: 5,
    weightKg: 0.5,
    rating: "★★★★★",
    reviewCount: 65,
    images: ["images/nuts.jpg"],
    img: "images/nuts.jpg",
    gallery: ["images/nuts.jpg"],
    video: "images/nuts_promo.mp4",
    variants: ["২৫০ গ্রাম (৳৪১০)", "৫০০ গ্রাম (৳৭৮০)", "১ কেজি (৳১,৫০০)"],
    variantOptions: [
      { label: "২৫০ গ্রাম (৳৪১০)", price: 410, weightKg: 0.25 },
      { label: "৫০০ গ্রাম (৳৭৮০)", price: 780, weightKg: 0.5 },
      { label: "১ কেজি (৳১,৫০০)", price: 1500, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "স্বাস্থ্যকর ও পুষ্টিকর সুপারফুড। ভিটামিন-ই ও মিনারেলসে সমৃদ্ধ।",
    origin: "ক্যালিফোর্নিয়ার এ-গ্রেড কাঠবাদাম এবং ভিয়েতনামের জাম্বো সাইজ কাজুবাদাম নির্বাচন করে হাইজেনিক ড্রাই-রোস্টেড।",
    trust: "কোনো কৃত্রিম প্রিজারভেটিভ নেই, জিপলক এয়ারটাইট প্যাকেজিং যাতে সতেজতা ও মচমচে ভাব দীর্ঘদিন বজায় থাকে।",
    supplier: "গ্লোবাল ড্রাইফ্রুট ইম্পোর্টার্স বিডি",
    reviews: [
      { name: "আসিফ মাহমুদ", stars: "★★★★★", comment: "বাদামের সাইজ অনেক বড় এবং মুচমুচে ফ্রেশ ছিল।" }
    ]
  },
  {
    id: "organic-spices",
    sku: "PROD-SPICES-09",
    aliases: ["PROD-SPICES-09"],
    title: "পাহাড়ি এলাচ, দারুচিনি ও লবঙ্গ খাঁটি মসলা প্যাক (২৫০ গ্রাম)",
    name: "Hill Whole Organic Spices Pack (250g)",
    subtitle: "বাছাইকৃত প্রাকৃতিকভাবে শুকানো সুগন্ধি গোটা মসলা",
    category: "spices",
    cat: "spices",
    isTopSelling: false,
    costPrice: 360,
    price: 490,
    originalPrice: 580,
    discountPercent: "১৬% ছাড়",
    stock: 35,
    threshold: 5,
    weightKg: 0.25,
    rating: "★★★★★",
    reviewCount: 62,
    images: ["images/spices.jpg"],
    img: "images/spices.jpg",
    gallery: ["images/spices.jpg"],
    video: "images/spices_promo.mp4",
    variants: ["২৫০ গ্রাম (৳৪৯০)", "৫০০ গ্রাম (৳৯৫০)"],
    variantOptions: [
      { label: "২৫০ গ্রাম (৳৪৯০)", price: 490, weightKg: 0.25 },
      { label: "৫০০ গ্রাম (৳৯৫০)", price: 950, weightKg: 0.5 }
    ],
    hasSizeGuide: false,
    description: "খাঁটি ও তাজা আস্ত গরম মসলা। রান্নায় আনে ঐতিহ্যবাহী রাজকীয় স্বাদ।",
    origin: "বান্দরবান ও সিলেটের পাহাড়ি অঞ্চল থেকে প্রাকৃতিকভাবে রোদে শুকানো তাজা গরম মসলা।",
    trust: "কোনো রঙ বা ভেজাল কেমিক্যালমুক্ত ১০০% প্রাকৃতিক সুগন্ধি মসলা।",
    supplier: "হিল ট্র্যাক্টস স্পাইস ফার্ম",
    reviews: [
      { name: "নাসরিন আক্তার", stars: "★★★★★", comment: "মসলার ঘ্রাণেই ঘরের পরিবেশ বদলে যায়।" }
    ]
  },
  {
    id: "tea-premium",
    sku: "PROD-TEA-06",
    aliases: ["PROD-TEA-06"],
    title: "শ্রীমঙ্গলের প্রিমিয়াম ব্ল্যাক ও অর্গানিক গ্রিন টি (৪০০ গ্রাম)",
    name: "Sreemangal Premium Black & Green Tea (400g)",
    subtitle: "সরাসরি চায়ের রাজধানী থেকে সেরা তাজা দুটি পাতা একটি কুঁড়ি",
    category: "beverage",
    cat: "beverage",
    isTopSelling: false,
    costPrice: 250,
    price: 360,
    originalPrice: 420,
    discountPercent: "১৪% ছাড়",
    stock: 30,
    threshold: 5,
    weightKg: 0.4,
    rating: "★★★★★",
    reviewCount: 79,
    images: ["images/tea.jpg"],
    img: "images/tea.jpg",
    gallery: ["images/tea.jpg"],
    video: "images/tea_promo.mp4",
    variants: ["২০০ গ্রাম (৳১৯০)", "৪০০ গ্রাম (৳৩৬০)"],
    variantOptions: [
      { label: "২০০ গ্রাম (৳১৯০)", price: 190, weightKg: 0.2 },
      { label: "৪০০ গ্রাম (৳৩৬০)", price: 360, weightKg: 0.4 }
    ],
    hasSizeGuide: false,
    description: "শ্রীমঙ্গলের সেরা বাগানের পাতা থেকে প্রস্তুত মনোরম লিকার ও সতেজকারী চা।",
    origin: "শ্রীমঙ্গলের ঐতিহ্যবাহী চা বাগান থেকে একদম কচি দুটি পাতা একটি কুঁড়ি যত্নসহকারে সংগ্রহ করে আর্দ্রতামুক্ত রোস্টেড।",
    trust: "অ্যান্টি-অক্সিডেন্টে ভরপুর, ওজন নিয়ন্ত্রণ ও হজমপ্রক্রিয়া উন্নত করতে শতভাগ প্রাকৃতিক ও সতেজ স্বাদযুক্ত।",
    supplier: "শ্রীমঙ্গল টি এস্টেট ভ্যালি",
    reviews: [
      { name: "তানভীর আহমেদ", stars: "★★★★★", comment: "প্রতিদিনের সকালের চায়ের জন্য সেরা।" }
    ]
  },
  {
    id: "katari-rice",
    sku: "PROD-RICE-08",
    aliases: ["PROD-RICE-08"],
    title: "দিনাজপুরের সুগন্ধি প্রিমিয়াম কাটারিভোগ চাল (৫ কেজি)",
    name: "Dinajpur Aromatic Kataribhog Rice (5kg)",
    subtitle: "চিরাচরিত সুবাস ও চিকন দানার সেরা উৎসব স্পেশাল চাল",
    category: "rice",
    cat: "organic",
    isTopSelling: false,
    costPrice: 450,
    price: 590,
    originalPrice: 680,
    discountPercent: "১৩% ছাড়",
    stock: 40,
    threshold: 5,
    weightKg: 5.0,
    rating: "★★★★★",
    reviewCount: 89,
    images: ["images/rice.jpg"],
    img: "images/rice.jpg",
    gallery: ["images/rice.jpg"],
    video: "images/rice_promo.mp4",
    variants: ["৫ কেজি ব্যাগ (৳৫৯০)", "১০ কেজি ব্যাগ (৳১,১৫০)"],
    variantOptions: [
      { label: "৫ কেজি ব্যাগ (৳৫৯০)", price: 590, weightKg: 5.0 },
      { label: "১০ কেজি ব্যাগ (৳১,১৫০)", price: 1150, weightKg: 10.0 }
    ],
    hasSizeGuide: false,
    description: "পোলাও, বিরিয়ানি ও পায়েসের জন্য দিনাজপুর অঞ্চলের সেরা সুগন্ধি কাটারিভোগ চাল।",
    origin: "দিনাজপুরের ঐতিহ্যবাহী সুগন্ধি ধানের আবাদ থেকে সংগ্রহ করে সম্পূর্ণ অটোমেটিক রাইস মিলে স্বাস্থ্যকরভাবে প্রক্রিয়াজাত।",
    trust: "কোনো প্লাস্টিক পলিশ নেই, প্রাকৃতিক মিষ্টি সুবাস অক্ষুণ্ণ। পোলাও ও বিরিয়ানিতে দীর্ঘ দানার অতুলনীয় স্বাদ।",
    supplier: "দিনাজপুর কৃষক কল্যাণ অ্যাগ্রো",
    reviews: [
      { name: "নাসরিন সুলতানা", stars: "★★★★★", comment: "রান্নায় অপূর্ব সুবাস ছড়ায়।" }
    ]
  },
  {
    id: "desi-pickle",
    sku: "PROD-PICKLE-07",
    aliases: ["PROD-PICKLE-07"],
    title: "ঐতিহ্যবাহী খাঁটি সরিষার তেলের কাঁচা আমের আচার (৫০০ গ্রাম)",
    name: "Traditional Raw Mango Pickle in Mustard Oil",
    subtitle: "রোদে শুকানো আম ও পাঁচফোড়নের স্বাদে মুখে জল আনা দেশি আচার",
    category: "pickle",
    cat: "organic",
    isTopSelling: false,
    costPrice: 185,
    price: 280,
    originalPrice: 340,
    discountPercent: "১৮% ছাড়",
    stock: 25,
    threshold: 5,
    weightKg: 0.5,
    rating: "★★★★★",
    reviewCount: 54,
    images: ["images/pickles.jpg"],
    img: "images/pickles.jpg",
    gallery: ["images/pickles.jpg"],
    video: "images/pickle_promo.mp4",
    variants: ["৫০০ গ্রাম জার (৳২৮০)", "১ কেজি জার (৳৫৪০)"],
    variantOptions: [
      { label: "৫০০ গ্রাম জার (৳২৮০)", price: 280, weightKg: 0.5 },
      { label: "১ কেজি জার (৳৫৪০)", price: 540, weightKg: 1.0 }
    ],
    hasSizeGuide: false,
    description: "সম্পূর্ণ প্রাকৃতিকভাবে তৈরি কোনো প্রিজারভেটিভ ছাড়া খাঁটি দেশি আমের আচার।",
    origin: "চাঁপাইনবাবগঞ্জের টাটকা কাঁচা আম ও খাঁটি সরিষার তেলে রোদে শুকিয়ে ঘরে তৈরি ঐতিহ্যবাহী রেসিপিতে প্রস্তুত।",
    trust: "ভিনেগার বা ক্ষতিকর রাসায়নিকমুক্ত, খাঁটি সরিষার তেলে সংরক্ষিত যা সম্পূর্ণ স্বাস্থ্যকর ও রুচিকর।",
    supplier: "চাঁপাই গ্রামীণ নারী সমবায় সমিতি",
    reviews: [
      { name: "রোকসানা পারভীন", stars: "★★★★★", comment: "ছোটবেলার নানীর হাতের আচারের স্বাদ পেলাম।" }
    ]
  },
  {
    id: "certified-organic-pack",
    sku: "PROD-HAMPER-09",
    aliases: ["PROD-HAMPER-09"],
    title: "সার্টিফাইড প্রিমিয়াম অর্গানিক ওয়েলনেস গিফট হ্যাম্পার",
    name: "Certified Organic Wellness Gift Hamper",
    subtitle: "খাঁটি মধু, কালোজিরা তেল, গাওয়া ঘি ও কাজুবাদামের স্পেশাল কম্বো",
    category: "certified",
    cat: "organic",
    isTopSelling: false,
    costPrice: 1850,
    price: 2450,
    originalPrice: 2850,
    discountPercent: "১৪% ছাড়",
    stock: 12,
    threshold: 5,
    weightKg: 2.0,
    rating: "★★★★★",
    reviewCount: 39,
    images: ["images/organic.jpg"],
    img: "images/organic.jpg",
    gallery: ["images/organic.jpg"],
    video: "images/organic_pack_promo.mp4",
    variants: ["কমপ্লিট ওয়েলনেস বক্স (৳২,৪৫০)"],
    variantOptions: [
      { label: "কমপ্লিট ওয়েলনেস বক্স (৳২,৪৫০)", price: 2450, weightKg: 2.0 }
    ],
    hasSizeGuide: false,
    description: "স্বাস্থ্য সচেতন মানুষের জন্য খাঁটি পণ্যের সেরা অর্গানিক কালেকশন।",
    origin: "খাঁটি মধু, কালোজিরা তেল, প্রিমিয়াম বাদাম ও গ্রিন টির সমন্বয়ে রাজকীয় গিফট বক্সে সুসজ্জিত লাক্সারি প্যাক।",
    trust: "উৎসব, উপহার কিংবা পারিবারিক সুস্থতার জন্য ১০০% সার্টিফাইড অর্গানিক পণ্যের নিশ্চয়তা ও আকর্ষণীয় মোড়ক।",
    supplier: "পিওর অর্গানিক গিফটিং উইং",
    reviews: [
      { name: "ডাঃ মোস্তাফিজুর রহমান", stars: "★★★★★", comment: "১০০% বিশুদ্ধ এবং উপহার দেওয়ার জন্য দারুণ।" }
    ]
  }
];

function cloneCatalog() {
  return JSON.parse(JSON.stringify(CATALOG_PRODUCTS));
}

function findCatalogProduct(products, idOrSku) {
  if (!idOrSku) return null;
  const key = String(idOrSku).trim();
  return products.find(
    p =>
      p.id === key ||
      p.sku === key ||
      (Array.isArray(p.aliases) && p.aliases.includes(key))
  ) || null;
}

function resolveVariantSelection(product, variantLabel) {
  if (!product) return { label: '', price: 0, weightKg: 0.5 };
  const opts = Array.isArray(product.variantOptions) ? product.variantOptions : [];
  if (variantLabel && opts.length > 0) {
    const exact = opts.find(v => v.label === variantLabel);
    if (exact) return exact;
    const partial = opts.find(v => variantLabel.includes(v.label) || v.label.includes(variantLabel));
    if (partial) return partial;
  }
  if (opts.length > 0) return opts[0];
  return {
    label: variantLabel || (product.variants && product.variants[0]) || 'Standard',
    price: Number(product.price) || 0,
    weightKg: Number(product.weightKg) || 0.5
  };
}

module.exports = {
  CATALOG_PRODUCTS,
  CANONICAL_CATALOG: CATALOG_PRODUCTS,
  cloneCatalog,
  findCatalogProduct,
  resolveVariantSelection
};
