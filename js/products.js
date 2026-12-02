/* ==========================================================================
   Havyaka Swaada — Product Catalogue Data
   v1.3.2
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
    id: "meals",
    label: "Ready-to-Eat Meals",
    icon: "images/icon-meals.svg",
    photo: "images/cat-meals.jpg",
    blurb: "Freshly prepared rice plates, kadubu, sweets, soup and the Havyaka Thaali.",
    note: "Prepared fresh, on pre-order only. Order cut-off: Breakfast — before 10 PM the previous day · Lunch — before 11 AM the same day · Dinner — before 5 PM the same day.",
    products: [
      {
        name: "Spicy Mango Rice",
        tagline: "Mango rice with a spicy kick",
        description: "A freshly prepared spicy mango rice plate.",
        pills: ["Mango", "Spicy"],
        image: "images/products/meal-spicy-mango-rice.jpg",
        prices: [
          { label: "Half Plate · 125g", price: 80 },
          { label: "Full Plate · 200g", price: 120 }
        ],
        ingredients: "Mandan Gojju, Rice, Traditional Tempering"
      },
      {
        name: "Havyaka Curd Rice",
        tagline: "Cool, comforting curd rice",
        description: "Comforting Havyaka-style curd rice finished with desi ghee and traditional tempering.",
        pills: ["Curd rice", "Comfort food"],
        image: "images/products/meal-havyaka-curd-rice.jpg",
        prices: [
          { label: "Half Plate · 125g", price: 60 },
          { label: "Full Plate · 200g", price: 80 }
        ],
        ingredients: "Rice, Desi Ghee, Curd, Salt, Mustard, Byadgi Menasu"
      },
      {
        name: "Mango Oggarane Rice",
        tagline: "Tempered mango rice",
        description: "Rice tempered with mango in the traditional oggarane style.",
        pills: ["Mango", "Oggarane"],
        image: "images/products/meal-mango-oggarane-rice.jpg",
        prices: [
          { label: "Half Plate · 125g", price: 80 },
          { label: "Full Plate · 200g", price: 120 }
        ],
        ingredients: "Rice, Appe Mango, Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Cold Pressed Groundnut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal"
      },
      {
        name: "Nellikai Oggarane Rice",
        tagline: "Tempered amla rice",
        description: "Rice tempered with amla in the traditional oggarane style.",
        pills: ["Amla", "Oggarane"],
        image: "images/products/meal-nellikai-oggarane-rice.jpg",
        prices: [
          { label: "Half Plate · 125g", price: 70 },
          { label: "Full Plate · 200g", price: 100 }
        ],
        ingredients: "Rice, Amla, Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Cold Pressed Groundnut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal"
      },
      {
        name: "Karibevu Oggarane Rice",
        tagline: "Tempered curry leaf rice",
        description: "Rice tempered with curry leaves in the traditional oggarane style.",
        pills: ["Curry leaf", "Oggarane"],
        image: "images/products/meal-karibevu-oggarane-rice.jpg",
        prices: [
          { label: "Half Plate · 125g", price: 70 },
          { label: "Full Plate · 200g", price: 100 }
        ],
        ingredients: "Rice, Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Cold Pressed Groundnut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal"
      },
      {
        name: "Veelyedeley Oggarane Rice",
        tagline: "Tempered paan leaf rice",
        description: "Rice tempered with paan leaf in the traditional oggarane style.",
        pills: ["Paan leaf", "Oggarane"],
        image: "images/products/meal-veelyedeley-oggarane-rice.jpg",
        prices: [
          { label: "Half Plate · 125g", price: 70 },
          { label: "Full Plate · 200g", price: 100 }
        ],
        ingredients: "Rice, Paan Leaf, Sesame Seeds, Dry Coconut, Chilli Powder, Groundnut, Cumin, Black Pepper, Fenugreek, Coriander, Asafoetida, Red Chilli Powder, Cold Pressed Groundnut Oil, Turmeric, Curry Leaves, Urad Dal, Chana Dal"
      },
      {
        name: "Kotte Kadubu with Chutney",
        tagline: "Traditional steamed kadubu",
        description: "Traditional kotte kadubu served with chutney.",
        pills: ["Steamed", "With chutney"],
        image: "images/products/meal-kotte-kadubu.jpg",
        prices: [
          { label: "1 piece", price: 60 },
          { label: "2 pieces", price: 100 }
        ],
        ingredients: "Kotte Kadubu: Urad Dal, Semolina, Flattened Rice, Salt, Water. Chutney: Coconut, Roasted Gram, Ginger, Tamarind, Coriander, Curry Leaves, Salt, Water"
      },
      {
        name: "Havyaka Thaali",
        tagline: "A complete Havyaka meal",
        description: "Mango Oggarane Rice (80g), Spicy Mango Rice (80g), Havyaka Curd Rice (80g), Sapaadabhakshya (50g) and Uppinakaayi (15g). 305g in total.",
        badge: "Thaali",
        pills: ["4 items + pickle", "Complete meal"],
        image: "images/products/meal-havyaka-thaali.webp",
        prices: [
          { label: "1 Thaali · 305g", price: 210 }
        ]
      },
      {
        name: "Sapadabakshya",
        tagline: "Traditional Sweet Havyaka Delight",
        description: "A traditional Havyaka sweet, sold by the 50g pack.",
        pills: ["Traditional sweet"],
        image: "images/products/meal-sapadabakshya.jpg",
        prices: [
          { label: "50g", price: 70 }
        ],
        ingredients: "Wheat Semolina, Ghee, Milk, Jaggery Powder, Banana, Cardamom"
      },
      {
        name: "Moringa Soup",
        tagline: "Nutritious Moringa Herbal Soup",
        description: "A nutritious herbal soup made with moringa leaves, sprouted horsegram, seeds and spices.",
        pills: ["Moringa", "Herbal soup"],
        perUnit: "ml",
        image: "images/products/meal-moringa-soup.jpg",
        prices: [
          { label: "200ml", price: 100 }
        ],
        ingredients: "Moringa Leaves, Sprouted Horsegram, Sabudana, Chia Seeds, Sabja Seeds, Flax Seeds, Pepper, Cumin, Red Rice, Organic Jaggery Powder, Salt"
      }
    ]
  },
  {
    id: "drinks",
    label: "Traditional Drinks",
    icon: "images/icon-drinks.svg",
    photo: "images/cat-drinks.jpg",
    blurb: "Handcrafted traditional drinks.",
    note: "Our mango and tamarind drinks are 165ml each; the Tulasi Health Drink is 110ml.",
    products: [
      {
        name: "Appe Mango Shots",
        kannada: "ಮಾವಿನಕಾಯಿ ನೀರ್ ಗೊಜ್ಜು",
        tagline: "Mavinakaayi Neer Gojju",
        description: "A refreshing traditional Appe mango drink with a sharp, tangy, spicy flavour.",
        supportingLine: "Made from Mandan Gojju",
        pills: ["Appe mango", "Tangy & spicy"],
        perUnit: "ml",
        image: "images/products/mavinakaayi-neer-gojju.webp",
        prices: [
          { label: "165ml", price: 80, perGram: "0.48" }
        ],
        ingredients: "Appe Mango, Dry Bird Eye Chilli, Salt, Coconut Oil, Hing",
        usage: "Serve chilled or at room temperature as a traditional drink."
      },
      {
        name: "Malnad Natural Energy Drink",
        tagline: "Sweet, Sour, Little Spicy & Tasty Energy Drink",
        description: "With Liquid Jaggery, Tamarind and warming spices.",
        pills: ["Tamarind & liquid jaggery", "Sweet, sour & a little spicy"],
        perUnit: "ml",
        image: "images/products/malnad-natural-energy-drink.webp",
        prices: [
          { label: "165ml", price: 80, perGram: "0.48" }
        ],
        ingredients: "Tamarind, Jaggery, Cumin Powder, Dry Ginger Powder, Pepper Powder, Salt",
        usage: "Serve chilled or at room temperature as a traditional drink."
      },
      {
        name: "Mango Pulp Refresher Drink",
        tagline: "Ripe mango pulp drink",
        description: "A sweet-spicy ripe mango drink with jaggery and spices.",
        pills: ["Ripe mango", "Made with jaggery"],
        perUnit: "ml",
        image: "images/products/mango-pulp-drink.webp",
        prices: [
          { label: "165ml", price: 80, perGram: "0.48" }
        ],
        ingredients: "Ripe Mango, Liquid Jaggery, Pepper Powder, Jeera Powder, Dry Ginger Powder, Salt",
        usage: "Serve chilled or at room temperature as a traditional drink."
      },
      {
        name: "Tulasi Health Drink",
        tagline: "Traditional Tulasi Herbal Drink",
        description: "A traditional herbal drink made with tulasi, organic jaggery and warming herbs and spices.",
        pills: ["Tulasi", "Herbal drink"],
        perUnit: "ml",
        image: "images/products/drink-tulasi.jpg",
        prices: [
          { label: "110ml", price: 50 }
        ],
        ingredients: "Organic Jaggery, Tulasi, Coriander Seeds, Cumin, Dry Ginger, Pepper, Omkaalu, Hippali, Neggina Mullu, Chittaratta Beru, Sugandhi Beru, Jeshtamadhu, Vayuvilanga, Ashwagandha, Jaayikaayi, Baje, Lavanga, Elakki, Amruthaballi"
      },
      {
        name: "All Three Drinks Combo",
        badge: "Combo",
        tagline: "One bottle of each drink",
        description: "Appe Mango Shots, Malnad Natural Energy Drink and Mango Pulp Refresher Drink, 165ml each.",
        pills: ["3 drinks", "495ml in total"],
        perUnit: "ml",
        image: "images/combo-drinks.jpg",
        prices: [
          { label: "3 × 165ml", price: 220, save: 20, perGram: "0.44" }
        ]
      }
    ]
  }
];
