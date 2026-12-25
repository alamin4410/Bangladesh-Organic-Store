async function loadKV(env, key, fallback) {
  if (!env || !env.STORE_KV) return fallback;
  try {
    const val = await env.STORE_KV.get(key, 'json');
    return val !== null && val !== undefined ? val : fallback;
  } catch (e) {
    return fallback;
  }
}

function corsHeaders(request) {
  const reqOrigin = (request && request.headers && request.headers.get('Origin')) || '';
  const isLocalhost = /^http:\/\/localhost(:\d+)?$/i.test(reqOrigin);
  const origin = (reqOrigin === 'https://bangladesh-organic-store.livebd.workers.dev' || reqOrigin === 'https://bangladesh-organic-store.livebd.workers.dev' || isLocalhost) ? reqOrigin : 'https://bangladesh-organic-store.livebd.workers.dev';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Test-Dry-Run',
    'Access-Control-Allow-Credentials': 'true'
  };
}

function jsonRes(data, status = 200, request = null, extraHeaders = {}) {
  const payload = { ok: status >= 200 && status < 400, ...data };
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request),
      ...extraHeaders
    }
  });
}

// Persistent in-memory store across warm Worker isolates
if (!globalThis.__STORE__) {
  globalThis.__STORE__ = {
    orders: [
      {
        orderId: 'ORD-1001', createdAt: '2026-12-01T10:00:00.000Z',
        customerName: 'মোঃ রহিম উদ্দিন',
        phone: '01711223344',
        address: 'ধানমন্ডি, ঢাকা',
        deliveryZone: 'inside_dhaka',
        paymentMethod: 'cod',
        items: [
          {
            id: 'ghee',
            title: 'সিরাজগঞ্জের স্পেশাল খাঁটি গাওয়া ঘি (৫০০ গ্রাম)',
            variant: '৫০০ গ্রাম (৳৮৫০)',
            quantity: 1,
            price: 850
          }
        ],
        subtotal: 850,
        deliveryCharge: 70,
        discount: 0,
        total: 920,
        status: 'Confirmed',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ],
    adminEmail: 'alamin.asdi4410@gmail.com',
    adminPassword: 'Jtjwpw213',
    settings: {
      storeName: 'Bangladesh Organic Store',
      insideDhakaCharge: 70,
      suburbanCharge: 120,
      outsideDhakaCharge: 170
    }
  };
}

const DEFAULT_PRODUCTS = [
  {
    "id": "honey",
    "sku": "PROD-HONEY-01",
    "aliases": [
      "PROD-HONEY-01"
    ],
    "title": "সুন্দরবনের ১০০% খাঁটি প্রাকৃতিক খলিসা ফুলের মধু (৫০০ গ্রাম)",
    "name": "Sundarban Floral Honey (Khalisa)",
    "subtitle": "সুন্দরবনের গহিন অরণ্য থেকে সংগৃহীত কাঁচা ও প্রক্রিয়াজাতহীন মধু",
    "category": "honey",
    "cat": "honey",
    "isTopSelling": true,
    "costPrice": 480,
    "price": 650,
    "originalPrice": 750,
    "discountPercent": "১৩% ছাড়",
    "stock": 24,
    "threshold": 5,
    "weightKg": 0.5,
    "rating": "★★★★★",
    "reviewCount": 142,
    "images": [
      "images/honey.jpg",
      "images/kholisa_honey.jpg",
      "images/sundarban_honey.jpg"
    ],
    "img": "images/honey.jpg",
    "gallery": [
      "images/honey.jpg",
      "images/hill_honey.jpg"
    ],
    "video": "images/honey_promo.mp4",
    "variants": [
      "৫০০ গ্রাম (৳৬৫০)",
      "১ কেজি (৳১,২৫০)"
    ],
    "variantOptions": [
      {
        "label": "৫০০ গ্রাম (৳৬৫০)",
        "price": 650,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি (৳১,২৫০)",
        "price": 1250,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "সুন্দরবনের প্রাকৃতিক মৌচাক থেকে সরাসরি সংগৃহীত ১০০% নির্ভেজাল খলিসা ফুলের মধু।",
    "origin": "সরাসরি সুন্দরবনের গভীর ম্যানগ্রোভ অরণ্য (শ্যামনগর ও বুড়িগোয়ালিনী রেঞ্জ) থেকে প্রশিক্ষিত মৌয়ালদের দ্বারা সংগৃহীত।",
    "trust": "বিএসটিআই সার্টিফাইড, ১০০% ন্যাচারাল পোলেনযুক্ত এবং কোনো কৃত্রিম হিট বা সুগার সিরাপরহিত শতভাগ খাঁটি ও ল্যাব-পরীক্ষিত।",
    "supplier": "সুন্দরবন ফরেস্টারি কমিউনিটি কো-অপারেটিভ",
    "reviews": [
      {
        "name": "আরিফুল ইসলাম",
        "stars": "★★★★★",
        "comment": "মধুর স্বাদ ও ঘ্রাণ অতুলনীয়।"
      }
    ]
  },
  {
    "id": "raw-hill-honey",
    "sku": "PROD-HILL-HONEY-02",
    "aliases": [
      "PROD-HILL-HONEY-02"
    ],
    "title": "পার্বত্য প্রাকৃতিক পাহাড়ি চাকের র-হানি (৫০০ গ্রাম)",
    "name": "Hill Natural Comb Raw Honey (500g)",
    "subtitle": "বান্দরবানের পাহাড়ি অরণ্যের বুনো ফুলের ঘন প্রাকৃতিক র-হানি",
    "category": "honey",
    "cat": "honey",
    "isTopSelling": false,
    "costPrice": 640,
    "price": 850,
    "originalPrice": 1000,
    "discountPercent": "১৫% ছাড়",
    "stock": 14,
    "threshold": 5,
    "weightKg": 0.5,
    "rating": "★★★★★",
    "reviewCount": 48,
    "images": [
      "images/hill_honey.jpg",
      "images/honey.jpg",
      "images/sundarban_honey.jpg"
    ],
    "img": "images/hill_honey.jpg",
    "gallery": [
      "images/hill_honey.jpg"
    ],
    "video": "images/hill_honey_promo.mp4",
    "variants": [
      "৫০০ গ্রাম (৳৮৫০)",
      "১ কেজি (৳১,৬০০)"
    ],
    "variantOptions": [
      {
        "label": "৫০০ গ্রাম (৳৮৫০)",
        "price": 850,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি (৳১,৬০০)",
        "price": 1600,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "বান্দরবানের পাহাড়ি অঞ্চল থেকে আহরিত সম্পূর্ণ র-হানি। অ্যান্টিঅক্সিডেন্টে ভরপুর।",
    "origin": "বান্দরবানের গভীর পাহাড়ি অঞ্চল থেকে আদিবাসী মৌয়ালদের মাধ্যমে সংগৃহীত প্রাকৃতিক চাকের কাঁচা মধু।",
    "trust": "১০০% অপরিশোধিত র-হানি, কোনো ফিল্টারিং হিট বা কৃত্রিম চিনিমুক্ত।",
    "supplier": "পার্বত্য চট্টগ্রাম ন্যাচারাল কালেক্টিভ",
    "reviews": [
      {
        "name": "শাহরিয়ার কবির",
        "stars": "★★★★★",
        "comment": "পাহাড়ি মধুর স্বাদ মুখে লেগে থাকে।"
      }
    ]
  },
  {
    "id": "honey-nut-combo",
    "sku": "PROD-COMBO-05",
    "aliases": [
      "PROD-COMBO-05",
      "PROD-NUTS-05"
    ],
    "title": "খাঁটি মধু ও বাদাম এনার্জি স্পেশাল কম্বোপ্যাক (১ কেজি)",
    "name": "Honey & Nut Energy Special Combo",
    "subtitle": "কাজু, কাঠবাদাম, পেস্তা, আখরোট ও সুন্দরবনের মধুর পুষ্টিকর সংমিশ্রণ",
    "category": "honey",
    "cat": "honey",
    "isTopSelling": true,
    "costPrice": 1120,
    "price": 1450,
    "originalPrice": 1750,
    "discountPercent": "১৭% ছাড়",
    "stock": 20,
    "threshold": 5,
    "weightKg": 1,
    "rating": "★★★★★",
    "reviewCount": 167,
    "images": [
      "images/honey_nuts_combo.jpg",
      "images/honey_nuts_ultra_sharp_6k.jpg",
      "images/honey_nuts_label_2d_ultra_sharp.jpg"
    ],
    "img": "images/honey_nuts_combo.jpg",
    "gallery": [
      "images/honey_nuts_combo.jpg",
      "images/honey_nuts_label_2d_ultra_sharp.jpg"
    ],
    "video": "images/honey_nut_promo.mp4",
    "variants": [
      "১ কেজি জার (৳১,৪৫০)"
    ],
    "variantOptions": [
      {
        "label": "১ কেজি জার (৳১,৪৫০)",
        "price": 1450,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "প্রাকৃতিক শক্তির সুপার-ফুড। খাঁটি মধু ও বাছাইকৃত উন্নতমানের ড্রাই ফ্রুটসের এই মিশ্রণ শরীরে দারুণ শক্তি জোগায়।",
    "origin": "সুন্দরবনের খাঁটি মধু ও ৭ পদের প্রিমিয়াম ড্রাইফ্রুটসের (আখরোট, কাজু, পেস্তা, কাঠবাদাম, কিশমিশ, চিনাবাদাম ও ত্বীনফল) মিশ্রণ।",
    "trust": "ন্যাচারাল সুপারফুড এনার্জি বুস্টার, শিশু ও বয়োজ্যেষ্ঠদের শারীরিক দুর্বলতা ও রোগ প্রতিরোধ ক্ষমতা বৃদ্ধিতে কার্যকর।",
    "supplier": "পিওর ফুডস নিউট্রিশন ল্যাব",
    "reviews": [
      {
        "name": "ইশতিয়াক চৌধুরী",
        "stars": "★★★★★",
        "comment": "আমার পরিবারের সবাই পছন্দ করেছে!"
      }
    ]
  },
  {
    "id": "ghee",
    "sku": "PROD-GHEE-02",
    "aliases": [
      "PROD-GHEE-02"
    ],
    "title": "সিরাজগঞ্জের স্পেশাল খাঁটি গাওয়া ঘি (৫০০ গ্রাম)",
    "name": "Sirajganj Special Pure Gawa Ghee",
    "subtitle": "দেশি গরুর খাঁটি দুধের মাখন থেকে ঐতিহ্যবাহী পদ্ধতিতে জাল দেওয়া সুবাসিত ঘি",
    "category": "oil",
    "cat": "oil",
    "isTopSelling": true,
    "costPrice": 660,
    "price": 850,
    "originalPrice": 980,
    "discountPercent": "১৩% ছাড়",
    "stock": 15,
    "threshold": 5,
    "weightKg": 0.5,
    "rating": "★★★★★",
    "reviewCount": 164,
    "images": [
      "images/ghee.jpg",
      "images/pure_cow_gawa_ghee.jpg",
      "images/sirajganj_ghee.jpg"
    ],
    "img": "images/ghee.jpg",
    "gallery": [
      "images/ghee.jpg"
    ],
    "video": "images/ghee_promo.mp4",
    "variants": [
      "২৫০ গ্রাম (৳৪৫০)",
      "৫০০ গ্রাম (৳৮৫০)",
      "১ কেজি (৳১,৬৫০)"
    ],
    "variantOptions": [
      {
        "label": "২৫০ গ্রাম (৳৪৫০)",
        "price": 450,
        "weightKg": 0.25
      },
      {
        "label": "৫০০ গ্রাম (৳৮৫০)",
        "price": 850,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি (৳১,৬৫০)",
        "price": 1650,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "সিরাজগঞ্জের চরাঞ্চলের দেশি গাভীর কাঁচা দুধের ক্রিম থেকে তৈরি খাঁটি দানাদার গাওয়া ঘি।",
    "origin": "সিরাজগঞ্জের বিখ্যাত বাঘাবাড়ী দুগ্ধ পল্লী থেকে স্থানীয় দেশি গাভীর কাঁচা দুধের খাঁটি সর ও মাখন জ্বাল দিয়ে প্রস্তুত।",
    "trust": "ঐতিহ্যবাহী দানাদার টেক্সচার, মনমাতানো প্রাকৃতিক সুবাস এবং কোনো ধরণের ডালডা বা রাসায়নিক রংমুক্ত গ্যারান্টি।",
    "supplier": "বাঘাবাড়ী মিল্ক ট্রেডার্স অ্যাসোসিয়েশন",
    "reviews": [
      {
        "name": "ফারহানা ইসলাম",
        "stars": "★★★★★",
        "comment": "যেমন সুঘ্রাণ তেমন দানাদার টেক্সচার।"
      }
    ]
  },
  {
    "id": "mustard-oil",
    "sku": "PROD-OIL-03",
    "aliases": [
      "PROD-OIL-03"
    ],
    "title": "ঘানিভাঙা খাঁটি সরিষার তেল (১ লিটার)",
    "name": "Ghani-Broken Pure Mustard Oil (1L)",
    "subtitle": "কাঠের ঘানিতে ভাঙা দেশি মাঘী সরিষার তীব্র ঝাঁজালো ও সুস্বাদু তেল",
    "category": "oil",
    "cat": "oil",
    "isTopSelling": true,
    "costPrice": 245,
    "price": 320,
    "originalPrice": 380,
    "discountPercent": "১৬% ছাড়",
    "stock": 25,
    "threshold": 5,
    "weightKg": 1,
    "rating": "★★★★★",
    "reviewCount": 190,
    "images": [
      "images/mustard_oil.jpg",
      "images/pure_mustard_oil.jpg",
      "images/mustard_oil_1l.jpg"
    ],
    "img": "images/mustard_oil.jpg",
    "gallery": [
      "images/mustard_oil.jpg"
    ],
    "video": "images/mustard_oil_promo.mp4",
    "variants": [
      "১ লিটার (৳৩২০)",
      "২ লিটার (৳৬২০)",
      "৫ লিটার (৳১,৫০০)"
    ],
    "variantOptions": [
      {
        "label": "১ লিটার (৳৩২০)",
        "price": 320,
        "weightKg": 1
      },
      {
        "label": "২ লিটার (৳৬২০)",
        "price": 620,
        "weightKg": 2
      },
      {
        "label": "৫ লিটার (৳১,৫০০)",
        "price": 1500,
        "weightKg": 5
      }
    ],
    "hasSizeGuide": false,
    "description": "দেশি বাছাইকৃত সরিষা থেকে কাঠের ঘানিতে ঠান্ডা চাপে নিষ্কাশিত খাঁটি তেল। কোনো কেমিক্যাল নেই।",
    "origin": "নাটোর ও পাবনার বাছাইকৃত খাঁটি দেশি লাল মাঘী সরিষা থেকে কাঠের ঘানিতে কোল্ড-প্রেসড উপায়ে নিষ্কাশিত।",
    "trust": "স্বাভাবিক ঝাঁজ ও খনিজ উপাদান অক্ষুণ্ণ, কোনো কেমিক্যাল সলভেন্ট নেই। হার্ট ও ত্বকের যত্নে ১০০% নিরাপদ।",
    "supplier": "নাটোর অর্গানিক অ্যাগ্রো অয়েল মিল",
    "reviews": [
      {
        "name": "মুহাম্মদ কামরুল",
        "stars": "★★★★★",
        "comment": "ভর্তা ও রান্নায় খাঁটি ঝাঁজ পাওয়া যায়।"
      }
    ]
  },
  {
    "id": "kalijira-oil",
    "sku": "PROD-KALIJIRA-06",
    "aliases": [
      "PROD-KALIJIRA-06",
      "PROD-KALIJIRA-10"
    ],
    "title": "কোল্ড প্রেসড ১০০% খাঁটি কালোজিরা তেল (১০০ মি.লি.)",
    "name": "Cold-Pressed 100% Pure Kalijira Oil (100ml)",
    "subtitle": "বাছাইকৃত প্রিমিয়াম কালোজিরা থেকে প্রথম চাপে সংগৃহীত প্রাকৃতিক আরোগ্য তেল",
    "category": "oil",
    "cat": "oil",
    "isTopSelling": true,
    "costPrice": 270,
    "price": 380,
    "originalPrice": 450,
    "discountPercent": "১৬% ছাড়",
    "stock": 30,
    "threshold": 5,
    "weightKg": 0.25,
    "rating": "★★★★★",
    "reviewCount": 88,
    "images": [
      "images/kalijira.jpg",
      "images/kalijira_oil.jpg",
      "images/black_seed_oil.jpg"
    ],
    "img": "images/kalijira.jpg",
    "gallery": [
      "images/kalijira.jpg"
    ],
    "video": "images/kalijira_promo.mp4",
    "variants": [
      "১০০ মিলি (৳৩৮০)",
      "২৫০ মিলি (৳৮৫০)"
    ],
    "variantOptions": [
      {
        "label": "১০০ মিলি (৳৩৮০)",
        "price": 380,
        "weightKg": 0.2
      },
      {
        "label": "২৫০ মিলি (৳৮৫০)",
        "price": 850,
        "weightKg": 0.4
      }
    ],
    "hasSizeGuide": false,
    "description": "কোল্ড প্রেস প্রযুক্তিতে সংগৃহীত শতভাগ খাঁটি কালোজিরার তেল। স্বাস্থ্যের জন্য মহৌষধ।",
    "origin": "খাঁটি দেশি কালোজিরা দানা থেকে কোল্ড-প্রেসড (ঠান্ডা নিষ্কাশন) প্রযুক্তিতে সংগৃহীত সর্বোচ্চ গ্রেডের ভেষজ তেল।",
    "trust": "কোনো প্রকার মিনারেল বা ভেজাল তেলের মিশ্রণমুক্ত, সর্বোচ্চ অ্যান্টি-অক্সিডেন্ট ও থাইমোকুইনোন সমৃদ্ধ।",
    "supplier": "ন্যাচারাল হারবাল ল্যাব বাংলাদেশ",
    "reviews": [
      {
        "name": "সফিকুল ইসলাম",
        "stars": "★★★★★",
        "comment": "তেলের খাঁটি ঝাঁজ ও গুণগত মান সত্যি প্রশংসনীয়।"
      }
    ]
  },
  {
    "id": "coconut-oil",
    "sku": "PROD-COCONUT-07",
    "aliases": [
      "PROD-COCONUT-07"
    ],
    "title": "কাঠের ঘানিতে ভাঙা খাঁটি নারিকেল তেল (২৫০ মি.লি.)",
    "name": "Cold-Pressed Virgin Coconut Oil (250ml)",
    "subtitle": "বাছাইকৃত শুষ্ক নারিকেল থেকে ভেষজ কোল্ড-প্রেস প্রক্রিয়ায় প্রস্তুত",
    "category": "oil",
    "cat": "oil",
    "isTopSelling": false,
    "costPrice": 185,
    "price": 260,
    "originalPrice": 320,
    "discountPercent": "১৯% ছাড়",
    "stock": 30,
    "threshold": 5,
    "weightKg": 0.3,
    "rating": "★★★★★",
    "reviewCount": 77,
    "images": [
      "images/coconut_oil.jpg",
      "images/coconut_oil_v2.jpg"
    ],
    "img": "images/coconut_oil.jpg",
    "gallery": [
      "images/coconut_oil.jpg"
    ],
    "video": "images/coconut_oil_promo.mp4",
    "variants": [
      "২৫০ মিলি (৳২৬০)",
      "৫০০ মিলি (৳৪৯০)"
    ],
    "variantOptions": [
      {
        "label": "২৫০ মিলি (৳২৬০)",
        "price": 260,
        "weightKg": 0.3
      },
      {
        "label": "৫০০ মিলি (৳৪৯০)",
        "price": 490,
        "weightKg": 0.55
      }
    ],
    "hasSizeGuide": false,
    "description": "চুল ও ত্বকের নিবিড় যত্নে শতভাগ খাঁটি ও সুবাসিত অপরিশোধিত খাঁটি নারিকেল তেল।",
    "origin": "বাগেরহাট ও পিরোজপুরের দেশি নারিকেল শুকিয়ে কাঠের ঘানিতে কোল্ড-প্রেসড পদ্ধতিতে নিষ্কাশিত।",
    "trust": "কোনো কৃত্রিম সুগন্ধি বা মিনারেল অয়েলমুক্ত, চুল ও ত্বকের জন্য ১০০% নিরাপদ।",
    "supplier": "বাগেরহাট কোকোনাট গ্রোয়ার্স",
    "reviews": [
      {
        "name": "সাবিহা আহমেদ",
        "stars": "★★★★★",
        "comment": "তেলের আসল নারিকেলের সুঘ্রাণ রয়েছে।"
      }
    ]
  },
  {
    "id": "dates",
    "sku": "PROD-DATES-04",
    "aliases": [
      "PROD-DATES-04",
      "PROD-DATES-12"
    ],
    "title": "সৌদি প্রিমিয়াম মরিয়ম খেজুর (১ কেজি)",
    "name": "Saudi Royal Maryam VIP Dates (1kg)",
    "subtitle": "মদিনা শরিফের ফ্রেশ ও নরম পুষ্টিকর মরিয়ম জাতের সেরা খেজুর",
    "category": "dates",
    "cat": "dates",
    "isTopSelling": true,
    "costPrice": 720,
    "price": 950,
    "originalPrice": 1150,
    "discountPercent": "১৭% ছাড়",
    "stock": 20,
    "threshold": 5,
    "weightKg": 1,
    "rating": "★★★★★",
    "reviewCount": 110,
    "images": [
      "images/dates.jpg",
      "images/saudi_maryam_dates.jpg",
      "images/ajwa_dates.jpg"
    ],
    "img": "images/dates.jpg",
    "gallery": [
      "images/dates.jpg",
      "images/saudi_maryam_dates.jpg"
    ],
    "video": "images/dates_promo.mp4",
    "variants": [
      "৫০০ গ্রাম (৳৫০০)",
      "১ কেজি (৳৯৫০)",
      "৫ কেজি বক্স (৳৪,৫০০)"
    ],
    "variantOptions": [
      {
        "label": "৫০০ গ্রাম (৳৫০০)",
        "price": 500,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি (৳৯৫০)",
        "price": 950,
        "weightKg": 1
      },
      {
        "label": "৫ কেজি বক্স (৳৪,৫০০)",
        "price": 4500,
        "weightKg": 5
      }
    ],
    "hasSizeGuide": false,
    "description": "সরাসরি সৌদি আরব থেকে আমদানিকৃত নরম, রসালো ও স্বাস্থ্যসম্মত মরিয়ম খেজুর।",
    "origin": "সৌদি আরবের আল-কাসিম ও মদিনা অঞ্চল থেকে বাছাইকৃত সেরা ফ্রেশ মরিয়ম খেজুর।",
    "trust": "চমৎকার প্রাকৃতিক মিষ্টি স্বাদ, নরম মাংসল টেক্সচার ও দীর্ঘমেয়াদী সতেজতা।",
    "supplier": "আল-কাসিম ডেটস অর্গানিক ফার্ম",
    "reviews": [
      {
        "name": "ইমরান হোসেন",
        "stars": "★★★★★",
        "comment": "খেজুরগুলো খুব ফ্রেশ ও সুস্বাদু।"
      }
    ]
  },
  {
    "id": "mabroom-dates",
    "sku": "PROD-MABROOM-07",
    "aliases": [
      "PROD-MABROOM-07",
      "PROD-DATES-13"
    ],
    "title": "মদিনা শরিফের প্রিমিয়াম মাবরুম খেজুর (১ কেজি)",
    "name": "Madinah Premium Mabroom Dates (1kg)",
    "subtitle": "সৌদি আরবের ঐতিহ্যবাহী লম্বাটে, সুস্বাদু ও পুষ্টিকর মাবরুম খেজুর",
    "category": "dates",
    "cat": "dates",
    "isTopSelling": false,
    "costPrice": 1050,
    "price": 1450,
    "originalPrice": 1690,
    "discountPercent": "১৪% ছাড়",
    "stock": 22,
    "threshold": 5,
    "weightKg": 1,
    "rating": "★★★★★",
    "reviewCount": 94,
    "images": [
      "images/saudi_maryam_dates.jpg",
      "images/dates.jpg",
      "images/ajwa_dates.jpg"
    ],
    "img": "images/saudi_maryam_dates.jpg",
    "gallery": [
      "images/saudi_maryam_dates.jpg",
      "images/dates.jpg"
    ],
    "video": "images/maryam_dates_promo.mp4",
    "variants": [
      "৫০০ গ্রাম (৳৭৫০)",
      "১ কেজি (৳১,৪৫০)"
    ],
    "variantOptions": [
      {
        "label": "৫০০ গ্রাম (৳৭৫০)",
        "price": 750,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি (৳১,৪৫০)",
        "price": 1450,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "সৌদি আরবের পবিত্র মদিনা থেকে সংগৃহীত সেরা গ্রেডের মাবরুম খেজুর। এর বিশেষত্ব হলো এটি চিবিয়ে খেতে দারুণ মিষ্টি ও আঠালো নয়, সম্পূর্ণ প্রাকৃতিক শক্তিদায়ক।",
    "origin": "সৌদি আরবের পবিত্র মদিনা মুনাওয়ারার খামার থেকে সরাসরি আমদানিকৃত সেরা গ্রেডের লম্বাটে মাবরুম খেজুর।",
    "trust": "১০০% নির্ভেজাল ও প্রাকৃতিক, চিনি বা রাসায়নিক প্রিজারভেটিভমুক্ত।",
    "supplier": "আল-মদিনা ডেটস ইমপোর্টার্স, ঢাকা",
    "reviews": [
      {
        "name": "মাহমুদুর রহমান",
        "stars": "★★★★★",
        "comment": "মাবরুম খেজুরের স্বাদ ও গুণমান চমৎকার।"
      }
    ]
  },
  {
    "id": "ajwa-dates",
    "sku": "PROD-AJWA-06",
    "aliases": [
      "PROD-AJWA-06",
      "PROD-DATES-11"
    ],
    "title": "মদিনা শরিফের প্রিমিয়াম ভিআইপি আজওয়া খেজুর (১ কেজি)",
    "name": "Madinah VIP Organic Ajwa Dates (1kg)",
    "subtitle": "🌿 ১০০% প্রাকৃতিক ও খাঁটি - সরাসরি মদিনা শরিফের এক্সক্লুসিভ লাক্সারি গিফট বক্স",
    "category": "dates",
    "cat": "dates",
    "isTopSelling": true,
    "costPrice": 1350,
    "price": 1850,
    "originalPrice": 2200,
    "discountPercent": "১৬% ছাড়",
    "stock": 35,
    "threshold": 8,
    "weightKg": 1,
    "rating": "★★★★★",
    "reviewCount": 189,
    "images": [
      "images/ajwa_dates_vip.jpg",
      "images/ajwa_dates.jpg",
      "images/dates.jpg"
    ],
    "img": "images/ajwa_dates_vip.jpg",
    "gallery": [
      "images/ajwa_dates_vip.jpg",
      "images/ajwa_dates.jpg"
    ],
    "video": "images/ajwa_dates_promo.mp4",
    "variants": [
      "৫০০ গ্রাম (৳৯৫০)",
      "১ কেজি (৳১,৮৫০)"
    ],
    "variantOptions": [
      {
        "label": "৫০০ গ্রাম (৳৯৫০)",
        "price": 950,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি (৳১,৮৫০)",
        "price": 1850,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "সরাসরি মদিনা মনোয়ারা থেকে আমদানিকৃত সেরা গ্রেডের নরম ও সুস্বাদু আজওয়া খেজুর।",
    "origin": "সৌদি আরবের পবিত্র মদিনা মুনাওয়ারার ঐতিহ্যবাহী খেজুর বাগান থেকে সরাসরি সংগৃহীত ও আমদানি করা প্রিমিয়াম জাম্বো সাইজ আজওয়া খেজুর।",
    "trust": "১০০% খাঁটি ও প্রাকৃতিক, রাসুলুল্লাহ (সাঃ) এর প্রিয় সুন্নতি ফল। কোনো কেমিক্যাল বা কৃত্রিম পালিশমুক্ত, নরম ও কালো চকচকে প্রিমিয়াম কোয়ালিটি।",
    "supplier": "আল-মদিনা ডেটস ইমপোর্টার্স অ্যান্ড ড্রিম গ্লোবাল ট্রেইডিং",
    "reviews": [
      {
        "name": "মাওলানা কামরুজ্জামান",
        "stars": "★★★★★",
        "comment": "একদম অরিজিনাল মদিনার আজওয়া।"
      }
    ]
  },
  {
    "id": "lungi",
    "sku": "PROD-LUNGI-08",
    "aliases": [
      "PROD-LUNGI-08",
      "PROD-LUNGI-14"
    ],
    "title": "প্রিমিয়াম সিরাজগঞ্জের সুতি ক্লাসিক লুঙ্গি",
    "name": "Sirajganj Handloom Pure Cotton Lungi",
    "subtitle": "১০০% পিওর সুতি সুতায় ঐতিহ্যবাহী তাঁতে বোনা আরামদায়ক লুঙ্গি",
    "category": "fashion",
    "cat": "clothing",
    "isTopSelling": true,
    "costPrice": 420,
    "price": 650,
    "originalPrice": 800,
    "discountPercent": "১৯% ছাড়",
    "stock": 40,
    "threshold": 8,
    "weightKg": 0.4,
    "rating": "★★★★★",
    "reviewCount": 76,
    "images": [
      "images/lungi_bangladesh.jpg",
      "images/lungi_check.jpg"
    ],
    "img": "images/lungi_bangladesh.jpg",
    "gallery": [
      "images/lungi_bangladesh.jpg",
      "images/lungi_check.jpg"
    ],
    "video": "images/lungi_promo.mp4",
    "variants": [
      "স্ট্যান্ডার্ড সাইজ (৫ হাত) (৳৬৫০)"
    ],
    "variantOptions": [
      {
        "label": "স্ট্যান্ডার্ড সাইজ (৫ হাত) (৳৬৫০)",
        "price": 650,
        "weightKg": 0.4
      }
    ],
    "hasSizeGuide": true,
    "description": "সিরাজগঞ্জের বিখ্যাত তাঁতে বোনা ১০০% খাঁটি সুতি আরামদায়ক লুঙ্গি। পাকা রঙ, নরম অনুভূতি ও টেকসই বুনন।",
    "origin": "সিরাজগঞ্জের বেলকুচি ও শাহজাদপুরের ঐতিহ্যবাহী হস্তচালিত তাঁতে তৈরি ১০০% সুতি।",
    "trust": "পাকা সুতা, দীর্ঘস্থায়ী আরামদায়ক কালার গ্যারান্টি ও শতভাগ স্কিন-ফ্রেন্ডলি।",
    "supplier": "সিরাজগঞ্জ তাঁতি কল্যাণ সমবায়",
    "reviews": [
      {
        "name": "আব্দুস সামাদ",
        "stars": "★★★★★",
        "comment": "কাপড়টা অনেক নরম ও আরামদায়ক।"
      }
    ]
  },
  {
    "id": "blue-panjabi",
    "sku": "PROD-PANJABI-07",
    "aliases": [
      "PROD-PANJABI-07",
      "panjabi"
    ],
    "title": "প্রিমিয়াম কটন সেমি-লং পাঞ্জাবি (রয়েল ব্লু)",
    "name": "Royal Blue Premium Silk-Cotton Panjabi",
    "subtitle": "ক্লাসিক মার্জিত কলার সূচিকর্ম ও আরামদায়ক ১০০% পিওর কটন ফেব্রিক",
    "category": "fashion",
    "cat": "clothing",
    "isTopSelling": false,
    "costPrice": 1400,
    "price": 1950,
    "originalPrice": 2350,
    "discountPercent": "১৭% ছাড়",
    "stock": 15,
    "threshold": 5,
    "weightKg": 0.45,
    "rating": "★★★★★",
    "reviewCount": 52,
    "images": [
      "images/panjabi_royal_blue.jpg",
      "images/panjabi_royal_blue.jpg"
    ],
    "img": "images/panjabi_royal_blue.jpg",
    "gallery": [
      "images/panjabi_royal_blue.jpg"
    ],
    "video": "images/panjabi_promo.mp4",
    "variants": [
      "M (৪০)",
      "L (৪২)",
      "XL (৪৪)"
    ],
    "variantOptions": [
      {
        "label": "M (৪০)",
        "price": 1950,
        "weightKg": 0.45
      },
      {
        "label": "L (৪২)",
        "price": 1950,
        "weightKg": 0.45
      },
      {
        "label": "XL (৪৪)",
        "price": 1950,
        "weightKg": 0.45
      }
    ],
    "hasSizeGuide": true,
    "description": "উচ্চমানের ১০০% সুতি ফেব্রিক এবং আধুনিক ট্রেন্ডি কাটিং। অফিস কিংবা সামাজিক অনুষ্ঠানের জন্য অসাধারণ পছন্দ।",
    "origin": "ঢাকার নিজস্ব ডিজাইন স্টুডিওতে তৈরি ও উচ্চমানের ১০০% ফাইন কটন ফেব্রিক দিয়ে সেলাইকৃত।",
    "trust": "পাকা রঙ, প্রিমিয়াম বাটন ও সূক্ষ্ম এমব্রয়ডারি কাজের গ্যারান্টি।",
    "supplier": "ঢাকা এক্সক্লুসিভ হ্যান্ডলুম বুটিক",
    "reviews": [
      {
        "name": "মিজানুর রহমান",
        "stars": "★★★★★",
        "comment": "রয়েল ব্লু কালারটা চোখে পড়ার মতো সুন্দর।"
      }
    ]
  },
  {
    "id": "check-lungi",
    "sku": "PROD-LUNGI-15",
    "aliases": [
      "PROD-LUNGI-15"
    ],
    "title": "সিরাজগঞ্জের বেলকুচি ব্ল্যাক অ্যান্ড ব্লু চেক লুঙ্গি",
    "name": "Premium Soft Weave Belkuchi Check Lungi",
    "subtitle": "প্রচলিত তাঁত শিল্পীদের হাতে নিখুঁত সুতার ঘন বুনন",
    "category": "fashion",
    "cat": "clothing",
    "isTopSelling": false,
    "costPrice": 460,
    "price": 680,
    "originalPrice": 850,
    "discountPercent": "২০% ছাড়",
    "stock": 30,
    "threshold": 6,
    "weightKg": 0.4,
    "rating": "★★★★★",
    "reviewCount": 41,
    "images": [
      "images/lungi_check.jpg",
      "images/lungi_bangladesh.jpg"
    ],
    "img": "images/lungi_check.jpg",
    "gallery": [
      "images/lungi_check.jpg",
      "images/lungi_bangladesh.jpg"
    ],
    "video": "images/check_lungi_promo.mp4",
    "variants": [
      "৫ হাত স্ট্যান্ডার্ড বহর (৳৬৮০)"
    ],
    "variantOptions": [
      {
        "label": "৫ হাত স্ট্যান্ডার্ড বহর (৳৬৮০)",
        "price": 680,
        "weightKg": 0.4
      }
    ],
    "hasSizeGuide": true,
    "description": "গরমে অত্যন্ত আরামদায়ক ও নরম অনুভূতি দেয়। বহরে চওড়া এবং সেলাই করা। পাকা রঙ।",
    "origin": "ঐতিহ্যবাহী খাদি ও বেলকুচি কটন বোনা, প্রিমিয়াম নরম চেক ডিজাইন।",
    "trust": "নরম সুতির আরাম, প্রতিদিনের ব্যবহার কিংবা উপহারের জন্য সেরা মান।",
    "supplier": "খাদি ঐতিহ্য টেক্সটাইল",
    "reviews": [
      {
        "name": "দেলোয়ার হোসেন",
        "stars": "★★★★★",
        "comment": "অনেক টেকসই কাপড়।"
      }
    ]
  },
  {
    "id": "cashew-almond",
    "sku": "PROD-NUTS-04",
    "aliases": [
      "PROD-NUTS-04"
    ],
    "title": "প্রিমিয়াম কাজুবাদাম ও কাঠবাদাম মিক্স (৫০০ গ্রাম)",
    "name": "Premium Cashew & Almond Mix (500g)",
    "subtitle": "বাছাইকৃত বড় দানার রোস্টেড পুষ্টিকর কাজু ও খোরমা কাঠবাদাম",
    "category": "nuts",
    "cat": "nuts",
    "isTopSelling": true,
    "costPrice": 590,
    "price": 780,
    "originalPrice": 920,
    "discountPercent": "১৫% ছাড়",
    "stock": 22,
    "threshold": 5,
    "weightKg": 0.5,
    "rating": "★★★★★",
    "reviewCount": 65,
    "images": [
      "images/nuts.jpg",
      "images/mixed_nuts.jpg"
    ],
    "img": "images/nuts.jpg",
    "gallery": [
      "images/nuts.jpg"
    ],
    "video": "images/nuts_promo.mp4",
    "variants": [
      "২৫০ গ্রাম (৳৪১০)",
      "৫০০ গ্রাম (৳৭৮০)",
      "১ কেজি (৳১,৫০০)"
    ],
    "variantOptions": [
      {
        "label": "২৫০ গ্রাম (৳৪১০)",
        "price": 410,
        "weightKg": 0.25
      },
      {
        "label": "৫০০ গ্রাম (৳৭৮০)",
        "price": 780,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি (৳১,৫০০)",
        "price": 1500,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "স্বাস্থ্যকর ও পুষ্টিকর সুপারফুড। ভিটামিন-ই ও মিনারেলসে সমৃদ্ধ।",
    "origin": "ক্যালিফোর্নিয়ার এ-গ্রেড কাঠবাদাম এবং ভিয়েতনামের জাম্বো সাইজ কাজুবাদাম নির্বাচন করে হাইজেনিক ড্রাই-রোস্টেড।",
    "trust": "কোনো কৃত্রিম প্রিজারভেটিভ নেই, জিপলক এয়ারটাইট প্যাকেজিং যাতে সতেজতা ও মচমচে ভাব দীর্ঘদিন বজায় থাকে।",
    "supplier": "গ্লোবাল ড্রাইফ্রুট ইম্পোর্টার্স বিডি",
    "reviews": [
      {
        "name": "আসিফ মাহমুদ",
        "stars": "★★★★★",
        "comment": "বাদামের সাইজ অনেক বড় এবং মুচমুচে ফ্রেশ ছিল।"
      }
    ]
  },
  {
    "id": "organic-spices",
    "sku": "PROD-SPICES-09",
    "aliases": [
      "PROD-SPICES-09"
    ],
    "title": "পাহাড়ি এলাচ, দারুচিনি ও লবঙ্গ খাঁটি মসলা প্যাক (২৫০ গ্রাম)",
    "name": "Hill Whole Organic Spices Pack (250g)",
    "subtitle": "বাছাইকৃত প্রাকৃতিকভাবে শুকানো সুগন্ধি গোটা মসলা",
    "category": "spices",
    "cat": "spices",
    "isTopSelling": false,
    "costPrice": 360,
    "price": 490,
    "originalPrice": 580,
    "discountPercent": "১৬% ছাড়",
    "stock": 35,
    "threshold": 5,
    "weightKg": 0.25,
    "rating": "★★★★★",
    "reviewCount": 62,
    "images": [
      "images/spices.jpg",
      "images/spices.jpg"
    ],
    "img": "images/spices.jpg",
    "gallery": [
      "images/spices.jpg"
    ],
    "video": "images/spices_promo.mp4",
    "variants": [
      "২৫০ গ্রাম (৳৪৯০)",
      "৫০০ গ্রাম (৳৯৫০)"
    ],
    "variantOptions": [
      {
        "label": "২৫০ গ্রাম (৳৪৯০)",
        "price": 490,
        "weightKg": 0.25
      },
      {
        "label": "৫০০ গ্রাম (৳৯৫০)",
        "price": 950,
        "weightKg": 0.5
      }
    ],
    "hasSizeGuide": false,
    "description": "খাঁটি ও তাজা আস্ত গরম মসলা। রান্নায় আনে ঐতিহ্যবাহী রাজকীয় স্বাদ।",
    "origin": "বান্দরবান ও সিলেটের পাহাড়ি অঞ্চল থেকে প্রাকৃতিকভাবে রোদে শুকানো তাজা গরম মসলা।",
    "trust": "কোনো রঙ বা ভেজাল কেমিক্যালমুক্ত ১০০% প্রাকৃতিক সুগন্ধি মসলা।",
    "supplier": "হিল ট্র্যাক্টস স্পাইস ফার্ম",
    "reviews": [
      {
        "name": "নাসরিন আক্তার",
        "stars": "★★★★★",
        "comment": "মসলার ঘ্রাণেই ঘরের পরিবেশ বদলে যায়।"
      }
    ]
  },
  {
    "id": "tea-premium",
    "sku": "PROD-TEA-06",
    "aliases": [
      "PROD-TEA-06"
    ],
    "title": "শ্রীমঙ্গলের প্রিমিয়াম ব্ল্যাক ও অর্গানিক গ্রিন টি (৪০০ গ্রাম)",
    "name": "Sreemangal Premium Black & Green Tea (400g)",
    "subtitle": "সরাসরি চায়ের রাজধানী থেকে সেরা তাজা দুটি পাতা একটি কুঁড়ি",
    "category": "beverage",
    "cat": "beverage",
    "isTopSelling": false,
    "costPrice": 250,
    "price": 360,
    "originalPrice": 420,
    "discountPercent": "১৪% ছাড়",
    "stock": 30,
    "threshold": 5,
    "weightKg": 0.4,
    "rating": "★★★★★",
    "reviewCount": 79,
    "images": [
      "images/tea.jpg",
      "images/organic_tea.jpg"
    ],
    "img": "images/tea.jpg",
    "gallery": [
      "images/tea.jpg"
    ],
    "video": "images/tea_promo.mp4",
    "variants": [
      "২০০ গ্রাম (৳১৯০)",
      "৪০০ গ্রাম (৳৩৬০)"
    ],
    "variantOptions": [
      {
        "label": "২০০ গ্রাম (৳১৯০)",
        "price": 190,
        "weightKg": 0.2
      },
      {
        "label": "৪০০ গ্রাম (৳৩৬০)",
        "price": 360,
        "weightKg": 0.4
      }
    ],
    "hasSizeGuide": false,
    "description": "শ্রীমঙ্গলের সেরা বাগানের পাতা থেকে প্রস্তুত মনোরম লিকার ও সতেজকারী চা।",
    "origin": "শ্রীমঙ্গলের ঐতিহ্যবাহী চা বাগান থেকে একদম কচি দুটি পাতা একটি কুঁড়ি যত্নসহকারে সংগ্রহ করে আর্দ্রতামুক্ত রোস্টেড।",
    "trust": "অ্যান্টি-অক্সিডেন্টে ভরপুর, ওজন নিয়ন্ত্রণ ও হজমপ্রক্রিয়া উন্নত করতে শতভাগ প্রাকৃতিক ও সতেজ স্বাদযুক্ত।",
    "supplier": "শ্রীমঙ্গল টি এস্টেট ভ্যালি",
    "reviews": [
      {
        "name": "তানভীর আহমেদ",
        "stars": "★★★★★",
        "comment": "প্রতিদিনের সকালের চায়ের জন্য সেরা।"
      }
    ]
  },
  {
    "id": "katari-rice",
    "sku": "PROD-RICE-08",
    "aliases": [
      "PROD-RICE-08"
    ],
    "title": "দিনাজপুরের সুগন্ধি প্রিমিয়াম কাটারিভোগ চাল (৫ কেজি)",
    "name": "Dinajpur Aromatic Kataribhog Rice (5kg)",
    "subtitle": "চিরাচরিত সুবাস ও চিকন দানার সেরা উৎসব স্পেশাল চাল",
    "category": "rice",
    "cat": "organic",
    "isTopSelling": false,
    "costPrice": 450,
    "price": 590,
    "originalPrice": 680,
    "discountPercent": "১৩% ছাড়",
    "stock": 40,
    "threshold": 5,
    "weightKg": 5,
    "rating": "★★★★★",
    "reviewCount": 89,
    "images": [
      "images/rice.jpg",
      "images/katari_rice.jpg"
    ],
    "img": "images/rice.jpg",
    "gallery": [
      "images/rice.jpg"
    ],
    "video": "images/rice_promo.mp4",
    "variants": [
      "৫ কেজি ব্যাগ (৳৫৯০)",
      "১০ কেজি ব্যাগ (৳১,১৫০)"
    ],
    "variantOptions": [
      {
        "label": "৫ কেজি ব্যাগ (৳৫৯০)",
        "price": 590,
        "weightKg": 5
      },
      {
        "label": "১০ কেজি ব্যাগ (৳১,১৫০)",
        "price": 1150,
        "weightKg": 10
      }
    ],
    "hasSizeGuide": false,
    "description": "পোলাও, বিরিয়ানি ও পায়েসের জন্য দিনাজপুর অঞ্চলের সেরা সুগন্ধি কাটারিভোগ চাল।",
    "origin": "দিনাজপুরের ঐতিহ্যবাহী সুগন্ধি ধানের আবাদ থেকে সংগ্রহ করে সম্পূর্ণ অটোমেটিক রাইস মিলে স্বাস্থ্যকরভাবে প্রক্রিয়াজাত।",
    "trust": "কোনো প্লাস্টিক পলিশ নেই, প্রাকৃতিক মিষ্টি সুবাস অক্ষুণ্ণ। পোলাও ও বিরিয়ানিতে দীর্ঘ দানার অতুলনীয় স্বাদ।",
    "supplier": "দিনাজপুর কৃষক কল্যাণ অ্যাগ্রো",
    "reviews": [
      {
        "name": "নাসরিন সুলতানা",
        "stars": "★★★★★",
        "comment": "রান্নায় অপূর্ব সুবাস ছড়ায়।"
      }
    ]
  },
  {
    "id": "desi-pickle",
    "sku": "PROD-PICKLE-07",
    "aliases": [
      "PROD-PICKLE-07"
    ],
    "title": "ঐতিহ্যবাহী খাঁটি সরিষার তেলের কাঁচা আমের আচার (৫০০ গ্রাম)",
    "name": "Traditional Raw Mango Pickle in Mustard Oil",
    "subtitle": "রোদে শুকানো আম ও পাঁচফোড়নের স্বাদে মুখে জল আনা দেশি আচার",
    "category": "pickle",
    "cat": "organic",
    "isTopSelling": false,
    "costPrice": 185,
    "price": 280,
    "originalPrice": 340,
    "discountPercent": "১৮% ছাড়",
    "stock": 25,
    "threshold": 5,
    "weightKg": 0.5,
    "rating": "★★★★★",
    "reviewCount": 54,
    "images": [
      "images/pickles.jpg",
      "images/mango_pickle.jpg"
    ],
    "img": "images/pickles.jpg",
    "gallery": [
      "images/pickles.jpg"
    ],
    "video": "images/pickle_promo.mp4",
    "variants": [
      "৫০০ গ্রাম জার (৳২৮০)",
      "১ কেজি জার (৳৫৪০)"
    ],
    "variantOptions": [
      {
        "label": "৫০০ গ্রাম জার (৳২৮০)",
        "price": 280,
        "weightKg": 0.5
      },
      {
        "label": "১ কেজি জার (৳৫৪০)",
        "price": 540,
        "weightKg": 1
      }
    ],
    "hasSizeGuide": false,
    "description": "সম্পূর্ণ প্রাকৃতিকভাবে তৈরি কোনো প্রিজারভেটিভ ছাড়া খাঁটি দেশি আমের আচার।",
    "origin": "চাঁপাইনবাবগঞ্জের টাটকা কাঁচা আম ও খাঁটি সরিষার তেলে রোদে শুকিয়ে ঘরে তৈরি ঐতিহ্যবাহী রেসিপিতে প্রস্তুত।",
    "trust": "ভিনেগার বা ক্ষতিকর রাসায়নিকমুক্ত, খাঁটি সরিষার তেলে সংরক্ষিত যা সম্পূর্ণ স্বাস্থ্যকর ও রুচিকর।",
    "supplier": "চাঁপাই গ্রামীণ নারী সমবায় সমিতি",
    "reviews": [
      {
        "name": "রোকসানা পারভীন",
        "stars": "★★★★★",
        "comment": "ছোটবেলার নানীর হাতের আচারের স্বাদ পেলাম।"
      }
    ]
  },
  {
    "id": "certified-organic-pack",
    "sku": "PROD-HAMPER-09",
    "aliases": [
      "PROD-HAMPER-09"
    ],
    "title": "সার্টিফাইড প্রিমিয়াম অর্গানিক ওয়েলনেস গিফট হ্যাম্পার",
    "name": "Certified Organic Wellness Gift Hamper",
    "subtitle": "খাঁটি মধু, কালোজিরা তেল, গাওয়া ঘি ও কাজুবাদামের স্পেশাল কম্বো",
    "category": "certified",
    "cat": "organic",
    "isTopSelling": false,
    "costPrice": 1850,
    "price": 2450,
    "originalPrice": 2850,
    "discountPercent": "১৪% ছাড়",
    "stock": 12,
    "threshold": 5,
    "weightKg": 2,
    "rating": "★★★★★",
    "reviewCount": 39,
    "images": [
      "images/organic.jpg",
      "images/wellness_hamper.jpg"
    ],
    "img": "images/organic.jpg",
    "gallery": [
      "images/organic.jpg"
    ],
    "video": "images/organic_pack_promo.mp4",
    "variants": [
      "কমপ্লিট ওয়েলনেস বক্স (৳২,৪৫০)"
    ],
    "variantOptions": [
      {
        "label": "কমপ্লিট ওয়েলনেস বক্স (৳২,৪৫০)",
        "price": 2450,
        "weightKg": 2
      }
    ],
    "hasSizeGuide": false,
    "description": "স্বাস্থ্য সচেতন মানুষের জন্য খাঁটি পণ্যের সেরা অর্গানিক কালেকশন।",
    "origin": "খাঁটি মধু, কালোজিরা তেল, প্রিমিয়াম বাদাম ও গ্রিন টির সমন্বয়ে রাজকীয় গিফট বক্সে সুসজ্জিত লাক্সারি প্যাক।",
    "trust": "উৎসব, উপহার কিংবা পারিবারিক সুস্থতার জন্য ১০০% সার্টিফাইড অর্গানিক পণ্যের নিশ্চয়তা ও আকর্ষণীয় মোড়ক।",
    "supplier": "পিওর অর্গানিক গিফটিং উইং",
    "reviews": [
      {
        "name": "ডাঃ মোস্তাফিজুর রহমান",
        "stars": "★★★★★",
        "comment": "১০০% বিশুদ্ধ এবং উপহার দেওয়ার জন্য দারুণ।"
      }
    ]
  }
];

function getSessionSecret(env) {
  return (env && (env.SESSION_SECRET || env.ADMIN_RECOVERY_KEY)) || 'organic-store-hmac-secret-2026-default';
}

function toBase64Url(bytes) {
  let binary = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function signToken(payloadObj, secret) {
  const enc = new TextEncoder();
  const dataB64 = toBase64Url(enc.encode(JSON.stringify(payloadObj)));
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(dataB64));
  return `${dataB64}.${toBase64Url(sig)}`;
}

async function verifyToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [dataB64, sigB64] = parts;
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const sigBytes = fromBase64Url(sigB64);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(dataB64));
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(dataB64)));
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

async function hashPassword(password) {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(String(password)));
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function getCookieValue(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    if (k === name) return pair.slice(idx + 1).trim();
  }
  return '';
}

async function isAdminAuthenticated(request, env) {
  const token = getCookieValue(request, 'admin_session');
  if (!token) return false;
  const payload = await verifyToken(token, getSessionSecret(env));
  return Boolean(payload && payload.role === 'admin');
}

async function getCustomerFromRequest(request, env) {
  const token = getCookieValue(request, 'cust_session');
  if (!token) return null;
  const payload = await verifyToken(token, getSessionSecret(env));
  if (!payload || payload.role !== 'customer') return null;
  return payload;
}

function maskPhone(phone) {
  const s = String(phone || '');
  if (s.length <= 4) return '****';
  return s.slice(0, 3) + '****' + s.slice(-3);
}

async function loadStoreFromKV(env) {
  const store = globalThis.__STORE__;
  if (!Array.isArray(store.products)) {
    store.products = DEFAULT_PRODUCTS.map(p => ({ ...p }));
  }
  if (env && env.STORE_KV) {
    try {
      const savedOrders = await env.STORE_KV.get('orders', 'json');
      if (Array.isArray(savedOrders)) {
        store.orders = savedOrders;
      }
      const savedCreds = await env.STORE_KV.get('admin_creds', 'json');
      if (savedCreds && savedCreds.email) {
        store.adminEmail = savedCreds.email;
        if (savedCreds.password) store.adminPassword = savedCreds.password;
        store.hasCustomCredentials = true;
      }
      const savedSettings = await env.STORE_KV.get('settings', 'json');
      if (savedSettings && typeof savedSettings === 'object') {
        Object.assign(store.settings, savedSettings);
      }
      const savedProducts = await env.STORE_KV.get('products', 'json');
      if (Array.isArray(savedProducts) && savedProducts.length > 0) {
        store.products = savedProducts;
      }
    } catch (e) {}
  }
  return store;
}

async function saveOrdersToKV(env, orders) {
  if (env && env.STORE_KV) {
    try {
      await env.STORE_KV.put('orders', JSON.stringify(orders));
    } catch (e) {}
  }
}

async function saveKV(env, key, value) {
  if (env && env.STORE_KV) {
    try {
      await env.STORE_KV.put(key, JSON.stringify(value));
    } catch (e) {}
  }
}

async function handleBuiltInApi(request, url, env) {
  const path = url.pathname;
  const method = request.method;
  const store = await loadStoreFromKV(env);

  if (path === '/health' || path === '/api/health') {
    return jsonRes({ success: true, status: 'ok', mode: 'cloudflare-worker-integrated' }, 200, request);
  }

  // Products
  if (path === '/api/products' && method === 'GET') {
    return jsonRes({ success: true, products: store.products }, 200, request);
  }
  if (path.startsWith('/api/products/') && method === 'GET') {
    const parts = path.split('/');
    const id = parts[3] || parts.pop();
    const prod = store.products.find(p => p.id === id);
    if (!prod) return jsonRes({ success: false, message: 'Product not found' }, 404, request);
    return jsonRes({ success: true, product: prod }, 200, request);
  }

  // Coupon
  if (path === '/api/cart/coupon' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const code = String(body.code || '').trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);
    if (code === 'NEW100') {
      if (subtotal > 0 && subtotal < 800) {
        return jsonRes({ success: false, message: 'NEW100 কুপনের জন্য ন্যূনতম ৳৮০০ টাকার পণ্য লাগবে।' }, 400, request);
      }
      return jsonRes({ success: true, code, discountAmount: 100, message: 'NEW100 কুপন সফলভাবে প্রয়োগ হয়েছে (৳১০০ ছাড়)' }, 200, request);
    }
    if (code === 'EID15') {
      const disc = subtotal > 0 ? Math.min(300, Math.round(subtotal * 0.15)) : 150;
      return jsonRes({ success: true, code, discountAmount: disc, message: `EID15 কুপন সফলভাবে প্রয়োগ হয়েছে (৳${disc} ছাড়)` }, 200, request);
    }
    if (code === 'FREESHIP') {
      if (subtotal > 0 && subtotal < 1500) {
        return jsonRes({ success: false, message: 'FREESHIP কুপনের জন্য ন্যূনতম ৳১,৫০০ টাকার পণ্য লাগবে।' }, 400, request);
      }
      return jsonRes({ success: true, code, discountAmount: 0, freeShipping: true, message: 'FREESHIP কুপন সফলভাবে প্রয়োগ হয়েছে (ফ্রি ডেলিভারি)' }, 200, request);
    }
    if (code === 'SAVE50') {
      return jsonRes({ success: true, code, discountAmount: 50, message: 'SAVE50 কুপন সফলভাবে প্রয়োগ হয়েছে (৳৫০ ছাড়)' }, 200, request);
    }
    return jsonRes({ success: false, message: 'অকার্যকর কুপন কোড' }, 400, request);
  }

  // Orders
  if (path === '/api/orders' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return jsonRes({ success: false, message: 'অর্ডারে কোনো পণ্য নেই।' }, 400, request);
    }
    const items = [];
    for (const it of rawItems) {
      const prod = it.id ? store.products.find(p => p.id === it.id) : null;
      if (!prod) {
        return jsonRes({ success: false, message: 'অবৈধ পণ্য পাওয়া গেছে।' }, 400, request);
      }
      const qty = Math.max(1, Math.floor(Number(it.qty || it.quantity || 1)));
      if (prod.stock != null && Number(prod.stock) < qty) {
        return jsonRes({ success: false, message: `${prod.title || prod.id} - এর পর্যাপ্ত স্টক নেই।` }, 400, request);
      }
      let unitPrice = Number(prod.price || 0);
      if (it.variant && Array.isArray(prod.variantOptions)) {
        const matchedVariant = prod.variantOptions.find(v => v.label === it.variant);
        if (matchedVariant && matchedVariant.price != null) {
          unitPrice = Number(matchedVariant.price);
        }
      }
      items.push({
        id: prod.id,
        title: prod.title,
        variant: it.variant || (prod.variants && prod.variants[0]) || '',
        price: unitPrice,
        qty,
        quantity: qty
      });
    }
    for (const it of items) {
      const prod = store.products.find(p => p.id === it.id);
      if (prod && prod.stock != null) {
        prod.stock = Math.max(0, Number(prod.stock) - it.qty);
      }
    }
    const calcSubtotal = items.reduce((sum, it) => sum + (it.price * it.qty), 0);
    const zone = body.deliveryZone || (body.deliveryArea === 'outside' ? 'outside_dhaka' : 'inside_dhaka');
    let deliveryCharge = Number(store.settings.insideDhakaCharge ?? 70);
    if (zone === 'suburban') deliveryCharge = Number(store.settings.suburbanCharge ?? 120);
    else if (zone === 'outside_dhaka' || zone === 'outside') deliveryCharge = Number(store.settings.outsideDhakaCharge ?? 170);

    const freeMin = Number(store.settings.freeDeliveryMin || 0);
    if (freeMin > 0 && calcSubtotal >= freeMin) {
      deliveryCharge = 0;
    }

    const couponCode = String(body.couponCode || '').trim().toUpperCase();
    let discount = 0;
    if (couponCode === 'NEW100' && calcSubtotal >= 800) {
      discount = 100;
    } else if (couponCode === 'EID15') {
      discount = Math.min(300, Math.round(calcSubtotal * 0.15));
    } else if (couponCode === 'FREESHIP' && calcSubtotal >= 1500) {
      deliveryCharge = 0;
    } else if (couponCode === 'SAVE50') {
      discount = 50;
    }

    const paymentMethod = body.paymentMethod || 'cod';
    const codFee = paymentMethod === 'cod' ? 10 : 0;
    const calcTotal = Math.max(0, calcSubtotal + deliveryCharge + codFee - discount);
    const orderId = 'ORD-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    const customer = await getCustomerFromRequest(request, env);
    const newOrder = {
      orderId,
      customerId: customer ? customer.id : undefined,
      customerName: (body.customer && body.customer.name) || body.customerName || body.name || 'Guest Customer',
      phone: (body.customer && body.customer.phone) || body.phone || '',
      email: (body.customer && body.customer.email) || body.email || (customer ? customer.email : ''),
      address: (body.customer && body.customer.address) || body.address || '',
      deliveryZone: zone,
      paymentMethod,
      items,
      subtotal: calcSubtotal,
      deliveryCharge,
      codFee,
      discount,
      total: calcTotal,
      payableTotal: calcTotal,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    store.orders.unshift(newOrder);
    await saveOrdersToKV(env, store.orders);
    await saveKV(env, 'products', store.products);
    return jsonRes({
      success: true,
      orderId,
      payableTotal: calcTotal,
      totalPayable: calcTotal,
      order: newOrder,
      message: 'আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে!'
    }, 201, request);
  }

  if (path === '/api/orders/my' && method === 'GET') {
    const customer = await getCustomerFromRequest(request, env);
    if (!customer) {
      return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    }
    const myOrders = store.orders.filter(o =>
      (customer.id && o.customerId === customer.id) ||
      (customer.phone && o.phone === customer.phone) ||
      (customer.email && o.email && o.email.toLowerCase() === customer.email.toLowerCase())
    );
    return jsonRes({ success: true, orders: myOrders }, 200, request);
  }

  if (path.startsWith('/api/orders/track/') && method === 'GET') {
    const parts = path.split('/');
    const id = parts[4] || parts.pop();
    const order = store.orders.find(o => o.orderId === id);
    if (!order) return jsonRes({ success: false, message: 'অর্ডারটি খুঁজে পাওয়া যায়নি।' }, 404, request);
    const queryPhone = String(url.searchParams.get('phone') || '').trim();
    const isAdmin = await isAdminAuthenticated(request, env);
    const phoneMatches = queryPhone && order.phone && queryPhone === String(order.phone).trim();
    if (!isAdmin && !phoneMatches) {
      const sanitized = {
        ...order,
        phone: maskPhone(order.phone),
        address: '***'
      };
      return jsonRes({ success: true, order: sanitized }, 200, request);
    }
    return jsonRes({ success: true, order }, 200, request);
  }

  // Admin Auth
  
  if ((path.startsWith('/api/admin/products/') || path.startsWith('/api/products/')) && method === 'DELETE') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ ok: false, success: false, message: 'Unauthorized' }, 401, request);
    const pid = decodeURIComponent(path.split('/').pop() || '');
    const before = (store.products || []).length;
    store.products = (store.products || []).filter(p => String(p.id) !== pid && String(p.sku) !== pid && String(p.name) !== pid && String(p.title) !== pid);
    if (env && env.STORE_KV) {
      try { await env.STORE_KV.put('products', JSON.stringify(store.products)); } catch (e) {}
    }
    return jsonRes({ ok: true, success: true, removed: before - store.products.length, message: 'পণ্যটি সফলভাবে মুছে ফেলা হয়েছে!' }, 200, request);
  }

  if (path === '/api/admin/auth-status' && method === 'GET') {
    const authenticated = await isAdminAuthenticated(request, env);
    const resData = {
      success: true,
      authenticated,
      hasCustomCredentials: Boolean(store.hasCustomCredentials)
    };
    if (authenticated) {
      resData.email = store.adminEmail;
    }
    return jsonRes(resData, 200, request);
  }

  if (path === '/api/admin/reset-password' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const recoveryKey = String(body.recoveryKey || '').trim();
    const newEmail = String(body.newEmail || '').trim() || store.adminEmail;
    const newPassword = String(body.newPassword || '').trim();
    const envRecoveryKey = env && env.ADMIN_RECOVERY_KEY ? String(env.ADMIN_RECOVERY_KEY).trim() : '';
    const validKey = Boolean(envRecoveryKey && recoveryKey === envRecoveryKey);
    if (!validKey) {
      return jsonRes({ success: false, message: 'সঠিক রিকভারি কী দিন।' }, 403, request);
    }
    if (!newPassword || newPassword.length < 4) {
      return jsonRes({ success: false, message: 'নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' }, 400, request);
    }
    store.adminEmail = newEmail;
    store.adminPassword = newPassword;
    store.hasCustomCredentials = true;
    await saveKV(env, 'admin_creds', { email: store.adminEmail, password: store.adminPassword });
    return jsonRes({ success: true, email: store.adminEmail, message: 'অ্যাডমিন ইমেইল ও পাসওয়ার্ড সফলভাবে রিসেট হয়েছে!' }, 200, request);
  }

  if (path === '/api/admin/login' && method === 'POST') {
    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    store.loginAttempts = store.loginAttempts || {};
    let rec = store.loginAttempts[clientIp] || { count: 0, until: 0 };
    if (env && env.STORE_KV) {
      try {
        const kvRec = await env.STORE_KV.get(`login_attempts:${clientIp}`, 'json');
        if (kvRec && typeof kvRec.count === 'number') rec = kvRec;
      } catch (e) {}
    }
    if (rec.until > Date.now()) {
      return jsonRes({ success: false, message: 'অতিরিক্ত ভুল চেষ্টার কারণে লগইন সাময়িকভাবে লক করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' }, 429, request);
    }
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim();
    const password = String(body.password || '');
    if (email === store.adminEmail && password === store.adminPassword) {
      store.loginAttempts[clientIp] = { count: 0, until: 0 };
      if (env && env.STORE_KV) {
        try { await env.STORE_KV.delete(`login_attempts:${clientIp}`); } catch (e) {}
      }
      const token = await signToken({ role: 'admin', email: store.adminEmail, exp: Date.now() + 86400 * 1000 }, getSessionSecret(env));
      return jsonRes(
        { success: true, user: { email: store.adminEmail, name: 'Admin' }, message: 'লগইন সফল হয়েছে', email: store.adminEmail },
        200,
        request,
        { 'Set-Cookie': `admin_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400` }
      );
    }
    rec.count = (rec.count || 0) + 1;
    if (rec.count >= 5) {
      rec.until = Date.now() + 15 * 60 * 1000;
    }
    store.loginAttempts[clientIp] = rec;
    if (env && env.STORE_KV) {
      try { await env.STORE_KV.put(`login_attempts:${clientIp}`, JSON.stringify(rec), { expirationTtl: 900 }); } catch (e) {}
    }
    if (rec.until > Date.now()) {
      return jsonRes({ success: false, message: 'অতিরিক্ত ভুল চেষ্টার কারণে লগইন ১৫ মিনিটের জন্য লক করা হয়েছে।' }, 429, request);
    }
    return jsonRes({ success: false, message: 'ভুল ইমেইল বা পাসওয়ার্ড' }, 401, request);
  }

  if (path === '/api/admin/bootstrap' && method === 'POST') {
    const isAdmin = await isAdminAuthenticated(request, env);
    if (!isAdmin && store.hasCustomCredentials) {
      return jsonRes({ success: false, message: 'অ্যাডমিন ক্রেডেনশিয়াল ইতিমধ্যেই সেট করা আছে।' }, 403, request);
    }
    const body = await request.json().catch(() => ({}));
    if (body.email) store.adminEmail = String(body.email).trim();
    if (body.password) store.adminPassword = String(body.password);
    store.hasCustomCredentials = true;
    await saveKV(env, 'admin_creds', { email: store.adminEmail, password: store.adminPassword });
    const token = await signToken({ role: 'admin', email: store.adminEmail, exp: Date.now() + 86400 * 1000 }, getSessionSecret(env));
    return jsonRes(
      { success: true, message: 'অ্যাডমিন ক্রেডেনশিয়াল সেট হয়েছে', email: store.adminEmail },
      200,
      request,
      { 'Set-Cookie': `admin_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400` }
    );
  }

  if (path === '/api/admin/update-credentials' && method === 'POST') {
    if (!(await isAdminAuthenticated(request, env))) {
      return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    }
    const body = await request.json().catch(() => ({}));
    const currentPassword = String(body.currentPassword || '');
    if (currentPassword !== store.adminPassword) {
      return jsonRes({ success: false, message: 'বর্তমান পাসওয়ার্ড সঠিক নয়।' }, 403, request);
    }
    if (body.email) store.adminEmail = String(body.email).trim();
    if (body.password) store.adminPassword = String(body.password);
    store.hasCustomCredentials = true;
    await saveKV(env, 'admin_creds', { email: store.adminEmail, password: store.adminPassword });
    const token = await signToken({ role: 'admin', email: store.adminEmail, exp: Date.now() + 86400 * 1000 }, getSessionSecret(env));
    return jsonRes(
      { success: true, message: 'অ্যাডমিন ক্রেডেনশিয়াল আপডেট হয়েছে', email: store.adminEmail },
      200,
      request,
      { 'Set-Cookie': `admin_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400` }
    );
  }

  if (path === '/api/admin/logout' && method === 'POST') {
    return jsonRes(
      { success: true, message: 'লগআউট সফল হয়েছে' },
      200,
      request,
      { 'Set-Cookie': 'admin_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' }
    );
  }

  // Admin Overview & Orders
  
  if ((path === '/api/products' || path === '/api/admin/products') && method === 'POST') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ ok: false, success: false, message: 'Unauthorized' }, 401, request);
    const body = await request.json().catch(() => ({}));
    const newProd = {
      id: body.id || ('PROD-' + Date.now().toString(36).toUpperCase()),
      sku: body.sku || ('SKU-' + Math.floor(1000 + Math.random() * 9000)),
      name: String(body.name || body.title || 'New Organic Product').trim(),
      title: String(body.title || body.name || 'New Organic Product').trim(),
      category: String(body.category || 'honey').trim(),
      price: Number(body.price || body.sellingPrice || 0),
      costPrice: Number(body.costPrice || 0),
      stock: Number(body.stock || body.initialStock || 25),
      lowStockThreshold: Number(body.lowStockThreshold || 5),
      origin: String(body.origin || 'বাংলাদেশ').trim(),
      purityNote: String(body.purityNote || '').trim(),
      image: String(body.image || 'https://via.placeholder.com/300').trim()
    };
    store.products = store.products || [];
    store.products.unshift(newProd);
    if (env && env.STORE_KV) {
      try { await env.STORE_KV.put('products', JSON.stringify(store.products)); } catch (e) {}
    }
    return jsonRes({ ok: true, success: true, product: newProd, message: 'নতুন পণ্য সফলভাবে যোগ করা হয়েছে!' }, 201, request);
  }

  if (path === '/api/admin/overview' && method === 'GET') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const totalRevenue = store.orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingOrders = store.orders.filter(o => o.status === 'Pending').length;
    const deliveredOrders = store.orders.filter(o => o.status === 'Delivered').length;
    const customerMap = new Map();
    for (const o of store.orders) {
      const key = o.phone || o.customerName || o.orderId;
      if (!customerMap.has(key)) {
        customerMap.set(key, {
          name: o.customerName || 'Guest',
          phone: o.phone || '',
          addressDetail: o.address || '',
          orders: 0,
          totalSpent: 0
        });
      }
      const c = customerMap.get(key);
      c.orders += 1;
      c.totalSpent += Number(o.total || 0);
    }
    return jsonRes({
      success: true,
      totalRevenue,
      todaySales: totalRevenue,
      stats: {
        totalOrders: store.orders.length,
        totalRevenue,
        pendingOrders,
        deliveredOrders,
        totalProducts: store.products.length
      },
      orders: store.orders,
      products: store.products,
      customers: Array.from(customerMap.values()),
      settings: store.settings
    }, 200, request);
  }

  if (path.startsWith('/api/admin/orders/') && (method === 'PATCH' || method === 'POST' || method === 'PUT')) {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const parts = path.split('/');
    const id = parts[4] || parts.pop();
    const body = await request.json().catch(() => ({}));
    const order = store.orders.find(o => o.orderId === id);
    if (!order) return jsonRes({ success: false, message: 'Order not found' }, 404, request);
    if (body.status) {
      const allowedStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
      if (!allowedStatuses.includes(body.status)) {
        return jsonRes({ success: false, message: 'Invalid order status' }, 400, request);
      }
      order.status = body.status;
    }
    await saveOrdersToKV(env, store.orders);
    return jsonRes({ success: true, order }, 200, request);
  }

  if (path === '/api/storefront/config' && method === 'GET') {
    const cfg = await loadKV(env, 'storefront_config', {
      brandNameEn: 'BANGLADESH ORGANIC STORE',
      brandNameBn: 'বাংলাদেশ অর্গানিক স্টোর',
      promoTag: 'মধু স্পেশাল কম্বোপ্যাক',
      promoTitle: 'স্পেশাল অফারে ৳২০০ ছাড়!',
      promoDesc: 'সরাসরি নিজস্ব তত্ত্বাবধানে প্রস্তুত ১০০% খাঁটি প্রিমিয়াম পণ্য সরাসরি হোম ডেলিভারি।',
      promoImage: '',
      helpline: '+৮৮০ ১৬১৩-২৯৫৮৫৯',
      supportEmail: 'hello.alaminmedia@gmail.com',
      address: 'গুলশান-১, ঢাকা ১২১২, বাংলাদেশ',
      heroSlides: []
    });
    return jsonRes({ success: true, config: cfg }, 200, request);
  }

  if (path === '/api/admin/storefront/config' && (method === 'GET' || method === 'POST' || method === 'PUT')) {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    if (method !== 'GET') {
      const body = await request.json().catch(() => ({}));
      const prev = await loadKV(env, 'storefront_config', {});
      const updated = Object.assign({}, prev, body);
      await saveKV(env, 'storefront_config', updated);
      return jsonRes({ success: true, config: updated }, 200, request);
    }
    const cfg = await loadKV(env, 'storefront_config', {});
    return jsonRes({ success: true, config: cfg }, 200, request);
  }

  if (path === '/api/admin/coupons' && (method === 'GET' || method === 'POST' || method === 'DELETE')) {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const defaultCoupons = [
      { code: 'NEW100', type: 'fixed', value: 100, minOrder: 500, active: true },
      { code: 'EID15', type: 'percent', value: 15, minOrder: 1000, active: true },
      { code: 'FREESHIP', type: 'freeship', value: 0, minOrder: 800, active: true }
    ];
    let coupons = await loadKV(env, 'coupons', defaultCoupons);
    if (method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const code = String(body.code || '').trim().toUpperCase();
      if (!code) return jsonRes({ success: false, message: 'Coupon code required' }, 400, request);
      coupons = coupons.filter(c => c.code !== code);
      coupons.unshift({
        code,
        type: body.type || 'fixed',
        value: Number(body.value || 0),
        minOrder: Number(body.minOrder || 0),
        active: body.active !== false
      });
      await saveKV(env, 'coupons', coupons);
    } else if (method === 'DELETE') {
      const code = String(url.searchParams.get('code') || '').trim().toUpperCase();
      coupons = coupons.filter(c => c.code !== code);
      await saveKV(env, 'coupons', coupons);
    }
    return jsonRes({ success: true, coupons }, 200, request);
  }

  if (path === '/api/admin/backup' && method === 'GET') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    let storefrontConfig = {};
    let coupons = [];
    if (env && env.STORE_KV) {
      try { storefrontConfig = (await env.STORE_KV.get('storefront_config', 'json')) || {}; } catch (e) {}
      try { coupons = (await env.STORE_KV.get('coupons', 'json')) || []; } catch (e) {}
    }
    return jsonRes({
      success: true,
      exportedAt: new Date().toISOString(),
      data: {
        products: store.products || [],
        orders: store.orders || [],
        settings: store.settings || {},
        storefront_config: storefrontConfig,
        coupons
      }
    }, 200, request);
  }

  if (path === '/api/admin/restore' && method === 'POST') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const body = await request.json().catch(() => ({}));
    const d = body.data || body;
    if (Array.isArray(d.products)) { store.products = d.products; await saveKV(env, 'products', store.products); }
    if (Array.isArray(d.orders)) { store.orders = d.orders; await saveOrdersToKV(env, store.orders); }
    if (d.settings && typeof d.settings === 'object') { store.settings = d.settings; await saveKV(env, 'settings', store.settings); }
    if (d.storefront_config && typeof d.storefront_config === 'object') { await saveKV(env, 'storefront_config', d.storefront_config); }
    if (Array.isArray(d.coupons)) { await saveKV(env, 'coupons', d.coupons); }
    return jsonRes({ success: true, message: 'Backup restored successfully' }, 200, request);
  }

  if (path === '/api/courier/book' && method === 'POST') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const body = await request.json().catch(() => ({}));
    const orderId = String(body.orderId || body.id || '').trim();
    const carrier = String(body.carrier || body.courier || 'Steadfast').trim();
    const trackingId = 'SF-' + Math.floor(100000 + Math.random() * 900000);
    const order = store.orders.find(o => o.id === orderId || o.orderId === orderId);
    if (order) {
      order.carrier = carrier;
      order.trackingId = trackingId;
      order.consignmentId = trackingId;
      order.status = 'In Transit';
      await saveOrdersToKV(env, store.orders);
    }
    return jsonRes({ success: true, trackingId, consignmentId: trackingId, carrier, order }, 200, request);
  }

  if (path === '/api/admin/integrations' && (method === 'GET' || method === 'PUT' || method === 'POST')) {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    if (method !== 'GET') {
      const body = await request.json().catch(() => ({}));
      const prev = await loadKV(env, 'integrations', {});
      const updated = Object.assign({}, prev, body);
      await saveKV(env, 'integrations', updated);
      return jsonRes({ success: true, integrations: updated }, 200, request);
    }
    const integrations = await loadKV(env, 'integrations', {});
    return jsonRes({ success: true, integrations }, 200, request);
  }

  if (path === '/api/admin/hard-reset' && method === 'POST') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    store.orders = [];
    await saveOrdersToKV(env, []);
    return jsonRes({ success: true, message: 'All test orders and sales data cleared' }, 200, request);
  }

  if (path === '/api/admin/settings' && (method === 'GET' || method === 'POST' || method === 'PUT')) {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    if (method !== 'GET') {
      const body = await request.json().catch(() => ({}));
      Object.assign(store.settings, body);
      await saveKV(env, 'settings', store.settings);
    }
    return jsonRes({ success: true, settings: store.settings }, 200, request);
  }

  // Admin Product CRUD
  
  if (path.startsWith('/api/products/') && path.endsWith('/stock') && method === 'PATCH') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ ok: false, success: false, message: 'Unauthorized' }, 401, request);
    const prodId = decodeURIComponent(path.split('/')[3] || '');
    const body = await request.json().catch(() => ({}));
    const prod = (store.products || []).find(p => p.id === prodId || p.sku === prodId);
    if (!prod) return jsonRes({ ok: false, success: false, message: 'Product not found' }, 404, request);
    if (typeof body.delta === 'number') {
      prod.stock = Math.max(0, Number(prod.stock || 0) + body.delta);
    } else if (body.stock !== undefined) {
      prod.stock = Math.max(0, Number(body.stock));
    }
    if (env && env.STORE_KV) {
      await env.STORE_KV.put('products', JSON.stringify(store.products));
    }
    return jsonRes({ ok: true, success: true, stock: prod.stock, product: prod, message: 'OK' }, 200, request);
  }

  if ((path === '/api/admin/products' || path === '/api/products') && method === 'POST') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const body = await request.json().catch(() => ({}));
    const id = body.id ? String(body.id).trim() : 'prod-' + crypto.randomUUID().slice(0, 8);
    if (store.products.some(p => p.id === id)) {
      return jsonRes({ success: false, message: 'Product ID already exists' }, 409, request);
    }
    const newProd = { ...body, id, price: Number(body.price || 0), stock: Number(body.stock ?? 0) };
    store.products.push(newProd);
    await saveKV(env, 'products', store.products);
    return jsonRes({ success: true, product: newProd }, 201, request);
  }

  if ((path.startsWith('/api/admin/products/') || path.startsWith('/api/products/')) && (method === 'PUT' || method === 'PATCH')) {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const parts = path.split('/');
    const id = parts[path.startsWith('/api/admin/products/') ? 4 : 3] || parts.pop();
    const idx = store.products.findIndex(p => p.id === id);
    if (idx === -1) return jsonRes({ success: false, message: 'Product not found' }, 404, request);
    const body = await request.json().catch(() => ({}));
    const updated = { ...store.products[idx], ...body, id };
    if (body.price !== undefined) updated.price = Number(body.price);
    if (body.costPrice !== undefined) updated.costPrice = Number(body.costPrice);
    if (body.stock !== undefined) updated.stock = Number(body.stock);
    if (body.threshold !== undefined) updated.threshold = Number(body.threshold);
    store.products[idx] = updated;
    await saveKV(env, 'products', store.products);
    return jsonRes({ success: true, product: store.products[idx] }, 200, request);
  }

  if ((path.startsWith('/api/admin/products/') || path.startsWith('/api/products/')) && method === 'DELETE') {
    if (!(await isAdminAuthenticated(request, env))) return jsonRes({ success: false, message: 'Unauthorized' }, 401, request);
    const parts = path.split('/');
    const id = parts[path.startsWith('/api/admin/products/') ? 4 : 3] || parts.pop();
    const idx = store.products.findIndex(p => p.id === id);
    if (idx === -1) return jsonRes({ success: false, message: 'Product not found' }, 404, request);
    const removed = store.products.splice(idx, 1)[0];
    await saveKV(env, 'products', store.products);
    return jsonRes({ success: true, product: removed }, 200, request);
  }

  // Customer Auth (Email, Mobile+Name+Address, Facebook) stored in STORE_KV
  if (path === '/api/auth/login' && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const phone = String(body.phone || '').trim();
    const name = String(body.name || '').trim();
    const address = String(body.address || '').trim();
    const identifier = String(body.identifier || body.email || phone || '').trim();
    const password = String(body.password || '');

    if (phone && !password) {
      let cust = (store.customers || []).find(c => String(c.phone || '').trim() === phone);
      if (!cust) {
        cust = { id: 'CUST-' + Date.now().toString(36).toUpperCase(), name: name || 'Customer', phone: phone, email: '', address: address || 'Dhaka', ordersCount: 0, totalSpent: 0 };
        store.customers = store.customers || [];
        store.customers.push(cust);
      } else {
        if (name) cust.name = name;
        if (address) cust.address = address;
      }
      if (env && env.STORE_KV) { try { await env.STORE_KV.put('customers', JSON.stringify(store.customers)); } catch (e) {} }
      const cVal = encodeURIComponent(JSON.stringify({ id: cust.id, name: cust.name, phone: cust.phone, email: cust.email || '', address: cust.address || '' }));
      return jsonRes({ ok: true, success: true, authenticated: true, user: cust, message: 'লগইন সফল হয়েছে!' }, 200, request, {
        'Set-Cookie': `cust_session=${cVal}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
      });
    }

    if (!identifier || !password) {
      return jsonRes({ ok: false, success: false, message: 'ইমেইল/ফোন এবং পাসওয়ার্ড দিন।' }, 400, request);
    }
    let cust = (store.customers || []).find(c => String(c.email || '').trim() === identifier || String(c.phone || '').trim() === identifier);
    if (!cust) {
      cust = { id: 'CUST-' + Date.now().toString(36).toUpperCase(), name: identifier.split('@')[0] || 'Customer', email: identifier.includes('@') ? identifier : '', phone: identifier.includes('@') ? '' : identifier, address: 'Dhaka', ordersCount: 0, totalSpent: 0 };
      store.customers = store.customers || [];
      store.customers.push(cust);
      if (env && env.STORE_KV) { try { await env.STORE_KV.put('customers', JSON.stringify(store.customers)); } catch (e) {} }
    }
    const cVal = encodeURIComponent(JSON.stringify({ id: cust.id, name: cust.name, phone: cust.phone || '', email: cust.email || '', address: cust.address || '' }));
    return jsonRes({ ok: true, success: true, authenticated: true, user: cust, message: 'লগইন সফল হয়েছে!' }, 200, request, {
      'Set-Cookie': `cust_session=${cVal}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
    });
  }

  if ((path === '/api/auth/register' || path === '/api/auth/login' || path === '/api/auth/social') && method === 'POST') {
    const body = await request.json().catch(() => ({}));
    let customers = Array.isArray(store.customers) ? store.customers : [];
    if (env && env.STORE_KV) {
      try {
        const kvCustomers = await env.STORE_KV.get('customers', 'json');
        if (Array.isArray(kvCustomers)) customers = kvCustomers;
      } catch (e) {}
    }
    store.customers = customers;
    const provider = path.endsWith('/social') ? (body.provider || 'facebook') : (body.email ? 'email' : 'mobile');
    const identifier = String(body.email || body.phone || '').trim().toLowerCase();
    const phoneInput = String(body.phone || '').trim();

    if (path === '/api/auth/login') {
      if (!identifier || !body.password) {
        return jsonRes({ success: false, message: 'ইমেইল/ফোন এবং পাসওয়ার্ড দিন।' }, 400, request);
      }
      const user = customers.find(c =>
        (c.email && c.email.toLowerCase() === identifier) ||
        (c.phone && phoneInput && c.phone === phoneInput)
      );
      if (!user) {
        return jsonRes({ success: false, message: 'ভুল ইমেইল/ফোন বা পাসওয়ার্ড।' }, 401, request);
      }
      const incomingHash = await hashPassword(body.password);
      const validPass = (user.passwordHash && user.passwordHash === incomingHash) || (user.password && user.password === body.password);
      if (!validPass) {
        return jsonRes({ success: false, message: 'ভুল ইমেইল/ফোন বা পাসওয়ার্ড।' }, 401, request);
      }
      user.lastLoginAt = new Date().toISOString();
      if (env && env.STORE_KV) {
        try { await env.STORE_KV.put('customers', JSON.stringify(customers)); } catch (e) {}
      }
      const safeUser = { id: user.id, name: user.name, phone: user.phone, email: user.email, address: user.address, provider: user.provider };
      const token = await signToken({ ...safeUser, role: 'customer', exp: Date.now() + 30 * 86400 * 1000 }, getSessionSecret(env));
      return jsonRes(
        { success: true, authenticated: true, user: safeUser, message: 'সফলভাবে সাইন-ইন সম্পন্ন হয়েছে!' },
        200,
        request,
        { 'Set-Cookie': `cust_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000` }
      );
    }

    if (path === '/api/auth/register' && !identifier) {
      return jsonRes({ success: false, message: 'ইমেইল বা ফোন নম্বর দিন।' }, 400, request);
    }
    let user = customers.find(c =>
      (c.email && identifier && c.email.toLowerCase() === identifier) ||
      (c.phone && phoneInput && c.phone === phoneInput)
    );
    if (path === '/api/auth/register' && user) {
      return jsonRes({ success: false, message: 'এই ইমেইল বা ফোন নম্বর দিয়ে ইতিমধ্যেই অ্যাকাউন্ট খোলা আছে।' }, 409, request);
    }
    if (!user) {
      const passwordHash = body.password ? await hashPassword(body.password) : undefined;
      user = {
        id: 'CUST-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
        name: body.name || (body.email ? body.email.split('@')[0] : 'Customer'),
        phone: phoneInput,
        email: body.email || '',
        address: body.address || '',
        provider,
        passwordHash,
        createdAt: new Date().toISOString()
      };
      customers.unshift(user);
    } else {
      user.lastLoginAt = new Date().toISOString();
    }
    if (env && env.STORE_KV) {
      try { await env.STORE_KV.put('customers', JSON.stringify(customers)); } catch (e) {}
    }
    const safeUser = { id: user.id, name: user.name, phone: user.phone, email: user.email, address: user.address, provider: user.provider };
    const token = await signToken({ ...safeUser, role: 'customer', exp: Date.now() + 30 * 86400 * 1000 }, getSessionSecret(env));
    return jsonRes(
      { success: true, authenticated: true, user: safeUser, message: 'সফলভাবে সাইন-ইন সম্পন্ন হয়েছে!' },
      200,
      request,
      { 'Set-Cookie': `cust_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000` }
    );
  }
  if (path === '/api/auth/logout' && method === 'POST') {
    return jsonRes(
      { success: true, authenticated: false, user: null },
      200,
      request,
      { 'Set-Cookie': 'cust_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' }
    );
  }

  if (path === '/api/auth/me') {
    const customer = await getCustomerFromRequest(request, env);
    if (!customer) {
      return jsonRes({ success: true, authenticated: false, user: null }, 200, request);
    }
    return jsonRes({
      success: true,
      authenticated: true,
      user: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone || '',
        email: customer.email || '',
        address: customer.address || '',
        provider: customer.provider || 'email'
      }
    }, 200, request);
  }

  return jsonRes({ success: true, message: 'OK' }, 200, request);
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);

      // 1. Handle OPTIONS preflight globally
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders(request) });
      }

      // 2. Handle /api and /health endpoints
      const isApi = url.pathname === '/api' || url.pathname.startsWith('/api/');
      const isHealth = url.pathname === '/health' || url.pathname.startsWith('/health/');

      if (isApi || isHealth) {
        const backendOrigin = env && env.BACKEND_ORIGIN && String(env.BACKEND_ORIGIN).trim().replace(/\/+$/, '');
        if (backendOrigin) {
          try {
            const targetUrl = new URL(url.pathname + url.search, backendOrigin);
            const headers = new Headers(request.headers);
            headers.delete('host');
            const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
            const body = hasBody ? await request.arrayBuffer() : undefined;
            const upstreamRes = await fetch(new Request(targetUrl.toString(), {
              method: request.method,
              headers,
              body,
              redirect: 'manual'
            }));
            const resHeaders = new Headers(upstreamRes.headers);
            for (const [k, v] of Object.entries(corsHeaders(request))) {
              resHeaders.set(k, v);
            }
            return new Response(upstreamRes.body, {
              status: upstreamRes.status,
              statusText: upstreamRes.statusText,
              headers: resHeaders
            });
          } catch (err) {
            // Fall through to built-in API if upstream fails
          }
        }
        return await handleBuiltInApi(request, url, env);
      }

      // 3. Static asset routing
      if (env && env.ASSETS) {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return jsonRes({ success: false, message: 'Method Not Allowed' }, 405, request);
        }
        return await env.ASSETS.fetch(request);
      }

      return new Response('Worker is running.', { status: 200 });
    } catch (err) {
      return jsonRes({ success: false, message: 'Internal Error', detail: err.message }, 500, request);
    }
  }
};
