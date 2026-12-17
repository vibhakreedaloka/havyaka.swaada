/* ==========================================================================
   Havyaka Swaada Packaged Foods — Product Catalogue Data
   v1.8.0
   Edit product details here; cards are rendered automatically by main.js

   PHOTOS
   - Per-size photos: give a price its own `image` and the card photo changes
     when that size is tapped. The product-level `image` is the default.
   - Category banner: `banner` shows a wide image above that category's cards.
   - Category photo:  set `photo: "images/your-file.jpg"` on a category.
   - Product photo:   add `image: "images/your-file.jpg"` to any product and
                      its card will show the photo at the top (4:3 crop).
                      Products without `image` simply render without one.

   STOCK, SAVINGS & USAGE
   - `soldOut: true` on a product shows "Out of stock" and hides the +/- buttons.
     Remove the line (or set false) when it is back in stock.
   - On a price: `save` (₹ saved vs the smallest pack) and `perGram` (₹ per gram)
     are shown as small badges.
   - `howTo: { title, steps: [{ title, text }] }` adds a "How to use" panel.

   PILLS
   - `pills` are the short fact tags shown under each product description.
     Keep them to facts that are true of the product (ingredients, flavour,
     shelf life) — no unverifiable claims.
   ========================================================================== */

const WHATSAPP_NUMBER = "918105408339";

const PRODUCT_CATEGORIES = [
  {
    id: "gojju",
    label: "Gojju & Mango Specials",
    icon: "images/icon-gojju.svg",
    photo: "images/cat-gojju.jpg",
    blurb: "Homemade mango gojju and pulp, perfect with rice, dosa and curd rice.",
    note: "",
    products: [
      {
        name: "Mandan Gojju",
        tagline: "Unique Regional Raw Mango Gojju",
        description: "A raw mango-based gojju that can be used with rice, curd rice, dosa, chapati, and drinks.",
        pills: ["Raw mango", "Made with coconut oil"],
        image: "images/products/mandan-gojju-200g.webp",
        prices: [
          { label: "50g", image: "images/products/mandan-gojju-50g.webp", price: 90, perGram: "1.8" },
          { label: "100g", image: "images/products/mandan-gojju-100g.webp", price: 170, save: 10, perGram: "1.7" },
          { label: "200g", image: "images/products/mandan-gojju-200g.webp", price: 300, save: 60, perGram: "1.5" },
          { label: "500g", image: "images/products/mandan-gojju-500g.webp", price: 700, save: 200, perGram: "1.4" },
          { label: "1000g", image: "images/products/mandan-gojju-1000g.webp", price: 1300, save: 500, perGram: "1.3" }
        ],
        ingredients: "Raw Mango, Chilli, Salt, Coconut Oil, Hing, Mustard",
        howTo: {
          title: "How to use Mandan Gojju",
          steps: [
            { title: "With Rice", text: "Mix 2 teaspoons of Mandan Gojju with a bowl of rice and mix well. Enjoy it with hot rice and sun-dried curd chillies." },
            { title: "Mango Rice", text: "Add 2 teaspoons of Mandan Gojju to a bowl of hot rice. Add grated fresh coconut and groundnut tempering. Mix well and serve." },
            { title: "Mango Curd Gojju", text: "Fry 1/2 teaspoon dhaniya powder with 2 chillies. Add grated fresh coconut and grind it. Add curd and garlic or hing tempering. Mix well and enjoy with hot rice." },
            { title: "Mango Tambuli", text: "Add 1/2 litre of water to 2 teaspoons of Mandan Gojju. Add salt and green chilli paste. Give hing or garlic tempering. Mix well and enjoy with hot rice or drink directly." },
            { title: "Mango Neer Gojju (Brahmin's Beer)", text: "Add 1 litre of water to 2–3 teaspoons of Mandan Gojju. Add hing, mustard, and chilli tempering. Mix well. Enjoy it after lunch or with hot rice." }
          ]
        },
        storage: "Store in a cool, dry place. Use a clean spoon. Refrigerate to get up to 4 months shelf life. If not refrigerated, consume within 4 days."
      },
      {
        name: "Mango GuLa",
        kannada: "ಮಾವಿನ ಗುಳ",
        tagline: "Sweet-Spicy Mango Delight",
        description: "A sweet-spicy ripe mango pulp made with jaggery and traditional spices.",
        pills: ["Ripe mango", "Made with jaggery"],
        image: "images/products/mango-gula-200g.webp",
        prices: [
          { label: "50g", image: "images/products/mango-gula-50g.webp", price: 90, perGram: "1.8" },
          { label: "100g", image: "images/products/mango-gula-100g.webp", price: 170, save: 10, perGram: "1.7" },
          { label: "200g", image: "images/products/mango-gula-200g.webp", price: 300, save: 60, perGram: "1.5" },
          { label: "500g", image: "images/products/mango-gula-500g.webp", price: 700, save: 200, perGram: "1.4" },
          { label: "1000g", image: "images/products/mango-gula-1000g.webp", price: 1300, save: 500, perGram: "1.3" }
        ],
        soldOut: true,
        howTo: {
          title: "How to enjoy Mango GuLa",
          steps: [
            { title: "With Rice", text: "Mix 2 tsp of Mango GuLa with 1 bowl of rice. Mix well and enjoy." },
            { title: "With Curd Rice", text: "Have a small portion of Mango GuLa with each bite of curd rice, just like a pickle." },
            { title: "With Idli, Dosa, Chapati & Roti", text: "Enjoy it with idli, dosa, chapati, and roti like a chutney." },
            { title: "Mango Sasive", text: "Grind 2 tbsp grated coconut with 1/4 tsp mustard and 1 green chilli. Add 2 tbsp Mango GuLa and 2 tbsp fresh curd. Give coconut oil tempering and enjoy with rice." }
          ]
        },
        ingredients: "Ripe Mango, Liquid Jaggery, Coriander, Cumin, Pepper, Red Chilli, Fenugreek, Salt",
        storage: "Store in a cool, dry place. Use a clean spoon. Refrigerate to get up to 4 months shelf life. If not refrigerated, consume within 4 days."
      },
      {
        name: "Mandan Gojju + Mango GuLa Combo",
        badge: "Combo",
        tagline: "Equal weight of each",
        description: "Our raw mango Mandan Gojju and ripe mango Mango GuLa together. The size shown is for each product.",
        pills: ["Raw mango + ripe mango", "Pick your size"],
        soldOut: true,
        image: "images/combo-gojju.jpg",
        prices: [
          { label: "50g + 50g", price: 170, save: 10, perGram: "1.7" },
          { label: "100g + 100g", price: 320, save: 40, perGram: "1.6" },
          { label: "200g + 200g", price: 560, save: 160, perGram: "1.4" },
          { label: "500g + 500g", price: 1300, save: 500, perGram: "1.3" },
          { label: "1000g + 1000g", price: 2500, save: 1100, perGram: "1.25" }
        ]
      }
    ]
  },
  {
    id: "pickles",
    label: "Pickles",
    icon: "images/icon-pickle.svg",
    photo: "images/cat-pickles.jpg",
    blurb: "Traditional tender mango pickles with the unique taste of Malnad.",
    note: "No refrigeration needed. Use a clean, dry spoon and close the pack airtight after every use.",
    products: [
      {
        name: "Appe Midi Uppinakaayi",
        tagline: "Unique Taste of Malnad",
        description: "A tender mango pickle with a unique Malnad taste.",
        pills: ["Tender mango pickle", "Best before 6 months"],
        image: "images/products/appe-midi-uppinakaayi.webp",
        prices: [
          { label: "250g", price: 249, save: 23.5, perGram: "1" },
          { label: "500g", price: 489, save: 56, perGram: "0.98" }
        ],
        ingredients: "Appe Maavinakaayi, Dry Chilli Powder, Mustard, Jeera, Pepper, Salt",
        bestBefore: "6 Months",
        storage: "Store in a cool, dry place. Use a clean, dry spoon and close the pack airtight after every use. No refrigeration needed."
      },
      {
        name: "Jeerige Midi Uppinakaayi",
        tagline: "Unmatchable Aroma",
        description: "A tender mango pickle known for its special aroma.",
        pills: ["Tender mango pickle", "Best before 6 months"],
        image: "images/products/jeerige-midi-uppinakaayi.webp",
        prices: [
          { label: "250g", price: 299, save: 23.5, perGram: "1.2" },
          { label: "500g", price: 549, save: 96, perGram: "1.1" }
        ],
        ingredients: "Jeerige Maavinakaayi, Dry Chilli Powder, Mustard, Jeera, Pepper, Salt",
        bestBefore: "6 Months",
        storage: "Store in a cool, dry place. Use a clean, dry spoon and close the pack airtight after every use. No refrigeration needed."
      },
      {
        name: "Uppinakaayi Combo",
        badge: "Combo",
        tagline: "Appe Midi + Jeerige Midi",
        description: "Both tender mango pickles together. The size shown is for each pickle.",
        pills: ["2 pickles", "Pick your size"],
        image: "images/products/combo-pickles.webp",
        prices: [
          { label: "250g + 250g", price: 525, save: 23, perGram: "1.05" },
          { label: "500g + 500g", price: 999, save: 39, perGram: "1.0" }
        ]
      }
    ]
  },
  {
    id: "oggarane",
    label: "Oggarane Specials",
    icon: "images/icon-oggarane.svg",
    photo: "images/cat-oggarane.jpg",
    blurb: "Signature Oggarane rice mixes with bold, unique regional flavours.",
    note: "Store in a cool, dry place. Refrigerate for up to 6 months shelf life. Use a clean, dry spoon.",
    products: [
      {
        name: "Appe Mango Oggarane",
        tagline: "Signature Appe Mango Oggarane Rice Mix",
        description: "A premium Appe mango-flavoured oggarane rice mix with a tangy, unique mango taste.",
        badge: "Signature",
        pills: ["Appe mango", "Wood-pressed coconut oil"],
        image: "images/products/appe-mango-oggarane-200g.webp",
        prices: [
          { label: "100g", image: "images/products/appe-mango-oggarane-100g.webp", price: 199, perGram: "1.99" },
          { label: "240g", image: "images/products/appe-mango-oggarane-200g.webp", price: 399, save: 78.6, perGram: "1.66", highlight: "200g + 40g FREE · 20% Extra" }
        ],
        ingredients: "Appe Mango, Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Wood Pressed Coconut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal",
        storage: "Store in a cool, dry place. Refrigerate for up to 6 months shelf life. Use a clean, dry spoon."
      },
      {
        name: "Nellikaayi Oggarane",
        tagline: "Signature Amla Oggarane Rice Mix",
        description: "A unique amla-based oggarane rice mix with tangy depth and traditional spice balance.",
        badge: "Signature",
        pills: ["Amla", "Wood-pressed coconut oil"],
        image: "images/products/nellikaayi-oggarane-200g.webp",
        prices: [
          { label: "100g", image: "images/products/nellikaayi-oggarane-100g.webp", price: 149, perGram: "1.49" },
          { label: "240g", image: "images/products/nellikaayi-oggarane-200g.webp", price: 299, save: 58.6, perGram: "1.25", highlight: "200g + 40g FREE · 20% Extra" }
        ],
        ingredients: "Amla, Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Wood Pressed Coconut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal",
        storage: "Store in a cool, dry place. Refrigerate for up to 6 months shelf life. Use a clean, dry spoon."
      },
      {
        name: "Karibevu Oggarane",
        tagline: "Signature Curry Leaf Oggarane Rice Mix",
        description: "A curry leaf-flavoured oggarane rice mix with a rich, aromatic taste.",
        badge: "Signature",
        pills: ["Curry leaf", "Wood-pressed coconut oil"],
        image: "images/products/karibevu-oggarane-200g.webp",
        prices: [
          { label: "100g", image: "images/products/karibevu-oggarane-100g.webp", price: 149, perGram: "1.49" },
          { label: "240g", image: "images/products/karibevu-oggarane-200g.webp", price: 299, save: 58.6, perGram: "1.25", highlight: "200g + 40g FREE · 20% Extra" }
        ],
        ingredients: "Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Wood Pressed Coconut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal",
        storage: "Store in a cool, dry place. Refrigerate for up to 6 months shelf life. Use a clean, dry spoon."
      },
      {
        name: "Veelyadele Oggarane",
        tagline: "Signature Paan Leaf Oggarane Rice Mix",
        description: "A unique paan leaf-flavoured oggarane rice mix with a bold regional taste.",
        badge: "Signature",
        pills: ["Paan leaf", "Wood-pressed coconut oil"],
        image: "images/products/veelyadele-oggarane-200g.webp",
        prices: [
          { label: "100g", image: "images/products/veelyadele-oggarane-100g.webp", price: 149, perGram: "1.49" },
          { label: "240g", image: "images/products/veelyadele-oggarane-200g.webp", price: 299, save: 58.6, perGram: "1.25", highlight: "200g + 40g FREE · 20% Extra" }
        ],
        ingredients: "Paan Leaf, Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Wood Pressed Coconut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal",
        storage: "Store in a cool, dry place. Refrigerate for up to 6 months shelf life. Use a clean, dry spoon."
      },
      {
        name: "Oggarane Combo",
        badge: "Combo",
        tagline: "All four Signature flavours",
        description: "Appe Mango, Nellikaayi, Karibevu and Veelyadele Oggarane. The size shown is for each flavour.",
        pills: ["4 flavours", "Pick your size"],
        image: "images/products/combo-oggarane.webp",
        prices: [
          { label: "4 × 100g", price: 625, save: 21, perGram: "1.56" },
          { label: "4 × 240g", price: 1250, save: 46, perGram: "1.30", highlight: "200g + 40g FREE each" }
        ]
      }
    ]
  },
  {
    id: "mixes",
    photo: "images/cat-mixes.jpg",
    label: "Take-Home Mixes",
    icon: "images/icon-mixes.svg",
    blurb: "Instant moringa soup and tulasi healthy drink mixes.",
    products: [
      {
        name: "Instant Moringa Soup Mix",
        tagline: "Instant moringa soup mix",
        description: "An instant mix for moringa soup.",
        pills: ["Instant mix", "Moringa"],
        image: "images/products/moringa-mix-100g.webp",
        prices: [
          { label: "100g", price: 249, perGram: "2.49" }
        ],
        ingredients: "Moringa Leaves, Sprouted Horsegram, Sabudana, Chia Seeds, Sabja Seeds, Flax Seeds, Pepper, Cumin, Red Rice, Organic Jaggery Powder, Salt",
        usage: "Mix 1 teaspoon of powder in 200ml of hot water. Add a quarter lime juice and have it instantly."
      },
      {
        name: "Tulasi Healthy Drink Mix",
        tagline: "Traditional herbal drink mix",
        description: "A traditional herbal drink mix with tulasi, jaggery and warming spices.",
        pills: ["Instant mix", "Tulasi"],
        image: "images/products/tulasi-mix-100g.webp",
        prices: [
          { label: "100g", price: 149, perGram: "1.49" }
        ],
        ingredients: "Organic Jaggery, Tulasi, Coriander Seeds, Cumin, Dry Ginger, Pepper, Omkaalu, Hippali, Neggina Mullu, Chittaratta Beru, Sugandhi Beru, Jeshtamadhu, Vayuvilanga, Ashwagandha, Jaayikaayi, Baje, Lavanga, Elakki, Amruthaballi",
        usage: "For 100ml of hot milk or water, add 10ml of the mix and have it instantly."
      },
      {
        name: "Mix Combo",
        badge: "Combo",
        tagline: "Moringa + Tulasi mix",
        description: "Instant Moringa Soup Mix and Tulasi Healthy Drink Mix together, 100g each.",
        pills: ["2 mixes", "100g each"],
        image: "images/products/combo-mixes.webp",
        prices: [
          { label: "100g + 100g", price: 375, save: 23, perGram: "1.88" }
        ]
      }
    ]
  }
];
