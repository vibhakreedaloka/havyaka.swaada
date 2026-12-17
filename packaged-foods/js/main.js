/* ==========================================================================
   Havyaka Swaada Packaged Foods — Site Script
   v1.2.5
   ========================================================================== */

(function () {
  "use strict";

  var DEFAULT_ORDER_MESSAGE = "Hello Havyaka Swaada Packaged Foods, I want to place an order.";
  var MAX_QTY = 20;

  // cart[slug] = { name, variantLabel, price, qty }
  var cart = {};

  function waLink(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  }

  function slugify(str) {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function parseGrams(label) {
    var match = /^(\d+(?:\.\d+)?)\s*g\b/i.exec(label.trim());
    return match ? parseFloat(match[1]) : null;
  }

  /* Savings badge: compares each larger pack's price against what it would
     cost at the smallest pack's per-gram rate. Only used for products with
     showSavings: true and weight-based labels (e.g. "100g", "200g"). */
  function computeSavings(product) {
    if (!product.showSavings || product.prices.length < 2) return [];
    var baseGrams = parseGrams(product.prices[0].label);
    var baseRate = baseGrams ? product.prices[0].price / baseGrams : null;
    return product.prices.map(function (p, i) {
      if (i === 0 || !baseRate) return null;
      var grams = parseGrams(p.label);
      if (!grams) return null;
      var equivalent = baseRate * grams;
      var amount = Math.round(equivalent - p.price);
      if (amount <= 0) return null;
      var percent = Math.round((amount / equivalent) * 100);
      return { amount: amount, percent: percent };
    });
  }

  function whatsAppIconSVG() {
    return '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.02 3C9.4 3 4.02 8.37 4.02 15c0 2.36.65 4.56 1.78 6.44L4 29l7.74-1.75A11.9 11.9 0 0 0 16.02 27C22.65 27 28 21.63 28 15S22.65 3 16.02 3Zm0 21.7c-2.02 0-3.9-.58-5.5-1.58l-.4-.24-4.6 1.04 1.05-4.48-.26-.42A9.6 9.6 0 0 1 6.34 15c0-5.34 4.35-9.68 9.68-9.68 5.34 0 9.68 4.34 9.68 9.68 0 5.34-4.34 9.7-9.68 9.7Zm5.32-7.24c-.29-.15-1.72-.85-1.99-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.22-.45-2.33-1.44-.86-.77-1.44-1.72-1.61-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.59-.9-2.18-.24-.57-.48-.5-.66-.51h-.56c-.2 0-.51.07-.78.37-.27.29-1.02 1-1.02 2.44s1.05 2.83 1.19 3.03c.15.2 2.06 3.14 4.98 4.4.7.3 1.24.48 1.67.61.7.22 1.34.19 1.84.12.56-.08 1.72-.7 1.96-1.38.24-.68.24-1.26.17-1.38-.07-.13-.26-.2-.55-.34Z"/></svg>';
  }

  /* ---------------- Message building ---------------- */

  function cartTotalAmount() {
    return Object.keys(cart).reduce(function (sum, k) { return sum + (cart[k].price || 0) * cart[k].qty; }, 0);
  }

  function buildOrderMessage() {
    var keys = Object.keys(cart);
    if (keys.length === 0) return DEFAULT_ORDER_MESSAGE;

    var units = 0;
    var lines = keys.map(function (key, i) {
      var item = cart[key];
      units += item.qty;
      var variant = item.variantLabel ? " (" + item.variantLabel + ")" : "";
      return (i + 1) + ". " + item.name + variant + "\n" +
        "   \u20B9" + item.price + " x " + item.qty + " = \u20B9" + (item.price * item.qty);
    });

    return (
      "Hello Havyaka Swaada Packaged Foods, I want to place an order:\n\n" +
      lines.join("\n") +
      "\n\nTotal items: " + units +
      "\nTotal Amount: \u20B9" + cartTotalAmount() + " (excluding delivery)"
    );
  }

  function cartTotalQty() {
    return Object.keys(cart).reduce(function (sum, k) { return sum + cart[k].qty; }, 0);
  }

  /* ---------------- Order bar (floating cart + WhatsApp send) ---------------- */

  function renderOrderBarItems() {
    var wrap = document.getElementById("orderBarItems");
    if (!wrap) return;
    var keys = Object.keys(cart);

    if (keys.length === 0) {
      wrap.innerHTML = '<p style="font-size:0.85rem;color:var(--ink-soft);">No items selected yet. Choose a quantity on any product to add it here.</p>';
      return;
    }

    var itemsHtml = keys.map(function (key) {
      var item = cart[key];
      var variant = item.variantLabel ? item.variantLabel + " · " : "";
      return (
        '<div class="order-bar__item">' +
          '<div>' +
            '<div class="order-bar__item-name">' + item.name + '</div>' +
            '<div class="order-bar__item-meta">' + variant + "Qty " + item.qty + (item.price ? " · &#8377;" + (item.price * item.qty) : "") + '</div>' +
          '</div>' +
          '<button type="button" class="order-bar__item-remove" data-remove-key="' + key + '" aria-label="Remove ' + item.name + '">&times;</button>' +
        '</div>'
      );
    }).join("");
    wrap.innerHTML = itemsHtml +
      '<div class="order-bar__total"><span>Total (excl. delivery)</span><strong>&#8377;' + cartTotalAmount() + '</strong></div>';
  }

  function refreshOrderLinks() {
    var link = waLink(buildOrderMessage());
    document.querySelectorAll("[data-whatsapp-cta]").forEach(function (el) {
      el.href = link;
      el.target = "_blank";
      el.rel = "noopener";
    });

    var sendBtn = document.getElementById("orderBarSend");
    if (sendBtn) sendBtn.href = link;

    var total = cartTotalQty();
    var badge = document.getElementById("orderBarBadge");
    if (badge) {
      if (total > 0) {
        badge.hidden = false;
        badge.textContent = String(total);
      } else {
        badge.hidden = true;
      }
    }

    renderOrderBarItems();
  }

  function wireOrderBar() {
    var bubble = document.getElementById("orderBarBubble");
    var panel = document.getElementById("orderBarPanel");
    var clearBtn = document.getElementById("orderBarClear");
    if (!bubble || !panel) return;

    bubble.addEventListener("click", function () {
      var total = cartTotalQty();
      if (total === 0) {
        window.open(waLink(DEFAULT_ORDER_MESSAGE), "_blank", "noopener");
        return;
      }
      panel.hidden = !panel.hidden;
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        Object.keys(cart).forEach(function (key) { setQty(key, 0); });
        panel.hidden = true;
      });
    }

    document.addEventListener("click", function (e) {
      var wrap = document.getElementById("orderBar");
      if (!wrap || panel.hidden) return;
      if (!wrap.contains(e.target)) panel.hidden = true;
    });

    document.addEventListener("click", function (e) {
      var removeBtn = e.target.closest("[data-remove-key]");
      if (!removeBtn) return;
      setQty(removeBtn.dataset.removeKey, 0);
    });
  }

  /* ---------------- Cart state helpers ----------------
     Cart key format: "<productSlug>::<variantIndex>" — each pack size/variant
     of a product is tracked independently, so e.g. 1 Shot + 2 Medium + 1 Full
     of the same drink can all be in the order at once. */

  function cartKey(slug, variantIndex) {
    return slug + "::" + variantIndex;
  }

  function setQty(key, qty) {
    qty = Math.max(0, Math.min(MAX_QTY, qty));
    var parts = key.split("::");
    var slug = parts[0];
    var variantIndex = parseInt(parts[1], 10);

    var card = document.querySelector('[data-product-slug="' + slug + '"]');
    var product = card ? JSON.parse(card.dataset.product) : null;
    var variant = product ? (product.prices[variantIndex] || product.prices[0]) : null;

    if (qty === 0) {
      delete cart[key];
    } else if (product && variant) {
      cart[key] = {
        name: product.name,
        variantLabel: variant.label,
        price: variant.price,
        qty: qty
      };
    }

    var row = document.querySelector('[data-cart-key="' + key + '"]');
    if (row) {
      var qtyEl = row.querySelector(".qty-value");
      if (qtyEl) qtyEl.textContent = String(qty);
      var minusBtn = row.querySelector('[data-step="-1"]');
      if (minusBtn) minusBtn.disabled = qty === 0;
      row.classList.toggle("is-active", qty > 0);
    }

    if (card) {
      var anySelected = card.querySelectorAll(".variant-row.is-active").length > 0;
      card.classList.toggle("has-selection", anySelected);
      var addedEl = card.querySelector(".added-indicator");
      if (addedEl) addedEl.hidden = !anySelected;
    }

    refreshOrderLinks();
  }

  /* ---------------- Product rendering ---------------- */

  function buildVariantRows(product, slug) {
    var savings = computeSavings(product);
    return product.prices.map(function (p, i) {
      var extraBadge = p.highlight ? '<span class="extra-badge">' + p.highlight + "</span>" : "";
      var saveBadge = "";
      if (p.save) {
        saveBadge = '<span class="save-badge">Save &#8377;' + Number(p.save).toLocaleString("en-IN") + "</span>";
      } else if (savings[i]) {
        saveBadge = '<span class="save-badge">Save &#8377;' + savings[i].amount + " &middot; " + savings[i].percent + "%</span>";
      }
      var perGram = p.perGram ? '<span class="pergram-badge">&#8377;' + p.perGram + "/" + (product.perUnit || "g") + "</span>" : "";
      var key = cartKey(slug, i);
      var control = product.soldOut
        ? '<span class="soldout-tag">Out of stock</span>'
        : '<div class="qty-stepper">' +
            '<button type="button" data-step="-1" disabled aria-label="Decrease ' + p.label + ' quantity">&minus;</button>' +
            '<span class="qty-value">0</span>' +
            '<button type="button" data-step="1" aria-label="Increase ' + p.label + ' quantity">&plus;</button>' +
          "</div>";
      return (
        '<div class="variant-row' + (product.soldOut ? " is-soldout" : "") + (p.image ? " has-photo" : "") + '" data-cart-key="' + key + '"' + (p.image ? ' data-photo="' + p.image + '" data-photo-label="' + p.label + '"' : "") + ">" +
          '<span class="variant-row__label">' +
            '<span class="variant-row__price-line">' + p.label + '<b>&#8377;' + Number(p.price).toLocaleString("en-IN") + "</b></span>" +
            ((extraBadge || saveBadge || perGram) ? '<span class="badge-line">' + perGram + saveBadge + extraBadge + "</span>" : "") +
          "</span>" +
          control +
        "</div>"
      );
    }).join("");
  }

  function buildHowTo(product) {
    var h = product.howTo;
    if (!h || !h.steps || !h.steps.length) return "";
    var items = h.steps.map(function (s, i) {
      return '<li><span class="howto-num">' + (i + 1) + '</span><div><strong>' + s.title + "</strong><p>" + s.text + "</p></div></li>";
    }).join("");
    return '<details class="product-details product-howto"><summary>' + (h.title || "How to use") + '</summary><ol class="howto-list">' + items + "</ol></details>";
  }

  function buildDetails(product) {
    var rows = "";
    if (product.ingredients) rows += "<dt>Ingredients</dt><dd>" + product.ingredients + "</dd>";
    if (product.usage) rows += "<dt>How to use</dt><dd>" + product.usage + "</dd>";
    if (product.netQty) rows += "<dt>Net Quantity</dt><dd>" + product.netQty + "</dd>";
    if (product.bestBefore) rows += "<dt>Best Before</dt><dd>" + product.bestBefore + "</dd>";
    if (product.storage) rows += "<dt>Storage</dt><dd>" + product.storage + "</dd>";
    var out = "";
    if (rows) out += '<details class="product-details"><summary>Ingredients &amp; details</summary><dl>' + rows + "</dl></details>";
    return buildHowTo(product) + out;
  }

  function buildProductCard(product) {
    var slug = slugify(product.name);
    var kannada = product.kannada ? '<p class="kannada">' + product.kannada + "</p>" : "";
    var supporting = product.supportingLine ? '<p class="tagline">' + product.supportingLine + "</p>" : "";
    var badge = product.soldOut
      ? '<span class="product-badge product-badge--soldout">Out of stock</span>'
      : (product.badge ? '<span class="product-badge">' + product.badge + "</span>" : "");

    var photo = product.image
      ? '<figure class="product-photo"><img src="' + product.image + '" alt="' + product.name + '" loading="lazy" decoding="async"></figure>'
      : "";
    var pills = product.pills && product.pills.length
      ? '<ul class="pill-row">' + product.pills.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>"
      : "";

    return (
      '<article class="product-card reveal' + (product.image ? " has-photo" : "") + (product.soldOut ? " is-soldout" : "") + '" data-product-slug="' + slug + '" data-product=\'' + JSON.stringify(product).replace(/'/g, "&#39;") + "'>" +
        photo +
        '<div class="product-card__body">' +
          badge +
          "<h3>" + product.name + "</h3>" +
          kannada +
          '<p class="tagline">' + product.tagline + "</p>" +
          supporting +
          '<p class="desc">' + product.description + "</p>" +
          pills +
          '<div class="price-row">' + buildVariantRows(product, slug) + "</div>" +
          (product.soldOut ? '<p class="soldout-note">Currently out of stock. Message us on WhatsApp to know when it is back.</p>' : "") +
          '<p class="added-indicator" hidden>Added to your order</p>' +
          buildDetails(product) +
        "</div>" +
      "</article>"
    );
  }

  function renderCategoryPreview() {
    var wrap = document.getElementById("categoryPreview");
    if (!wrap) return;
    wrap.innerHTML = PRODUCT_CATEGORIES.map(function (cat) {
      var arch = cat.photo
        ? '<img src="' + cat.photo + '" alt="" loading="lazy">'
        : '<span class="cat-card__icon"><img src="' + cat.icon + '" alt="" loading="lazy"></span>';
      return (
        '<a class="cat-card reveal" href="#cat-' + cat.id + '">' +
          '<span class="cat-card__arch' + (cat.photo ? "" : " is-empty") + '">' + arch + "</span>" +
          "<h4>" + cat.label + "</h4>" +
          "<p>" + cat.blurb + "</p>" +
          '<span class="cat-card__cta">Explore <i aria-hidden="true">&rarr;</i></span>' +
        "</a>"
      );
    }).join("");
  }

  function renderCatJump() {
    var wrap = document.getElementById("catJump");
    if (!wrap) return;
    wrap.innerHTML = PRODUCT_CATEGORIES.map(function (cat) {
      return '<a href="#cat-' + cat.id + '">' + cat.label + "</a>";
    }).join("");
  }

  function renderProductSections() {
    var wrap = document.getElementById("productPanels");
    if (!wrap) return;

    wrap.innerHTML = PRODUCT_CATEGORIES.map(function (cat, i) {
      var divider = i === 0 ? "" : '<img class="category-divider" src="images/leaf-divider.svg" alt="" aria-hidden="true">';
      var note = cat.note ? '<p class="tab-panel-note">' + cat.note + "</p>" : "";
      var cards = cat.products.map(buildProductCard).join("");
      var banner = cat.banner
        ? '<figure class="category-banner reveal"><img src="' + cat.banner + '" alt="' + (cat.bannerAlt || cat.label) + '" loading="lazy" decoding="async"></figure>'
        : "";
      var thumb = cat.photo
        ? '<img class="category-thumb" src="' + cat.photo + '" alt="" loading="lazy">'
        : '<img src="' + cat.icon + '" alt="">';
      return (
        divider +
        '<div class="category-section" id="cat-' + cat.id + '">' +
          '<div class="category-section-head">' +
            thumb +
            "<div><h3>" + cat.label + "</h3><p>" + cat.blurb + "</p></div>" +
          "</div>" +
          note +
          banner +
          '<div class="product-grid">' + cards + "</div>" +
        "</div>"
      );
    }).join("");
  }

  function wireProductInteractions() {
    var wrap = document.getElementById("productPanels");
    if (!wrap) return;

    wrap.addEventListener("click", function (e) {
      /* Tapping a size row swaps the card photo to that size's pack shot */
      var photoRow = e.target.closest(".variant-row[data-photo]");
      if (photoRow) {
        var card = photoRow.closest(".product-card");
        var img = card && card.querySelector(".product-photo img");
        var next = photoRow.getAttribute("data-photo");
        if (img && next && img.getAttribute("src") !== next) {
          img.classList.add("is-swapping");
          var pre = new Image();
          pre.onload = function () {
            img.setAttribute("src", next);
            img.alt = card.querySelector("h3").textContent + " " + photoRow.getAttribute("data-photo-label");
            img.classList.remove("is-swapping");
          };
          pre.src = next;
        }
        card.querySelectorAll(".variant-row.is-viewing").forEach(function (el) { el.classList.remove("is-viewing"); });
        photoRow.classList.add("is-viewing");
      }
      var stepBtn = e.target.closest("[data-step]");
      if (!stepBtn) return;
      var row = stepBtn.closest(".variant-row");
      if (!row) return;
      var key = row.dataset.cartKey;
      var current = parseInt(row.querySelector(".qty-value").textContent, 10);
      var delta = parseInt(stepBtn.dataset.step, 10);
      setQty(key, current + delta);
    });
  }

  function wireOrderButtons() {
    refreshOrderLinks();
  }

  function wireNavToggle() {
    var toggle = document.getElementById("navToggle");
    var header = document.getElementById("siteHeader");
    if (!toggle || !header) return;
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      header.classList.toggle("is-open", !expanded);
    });
    header.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        header.classList.remove("is-open");
      });
    });
  }

  function setYear() {
    var el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------- Header shadow once the page scrolls ---------------- */
  function wireHeaderScroll() {
    var header = document.getElementById("siteHeader");
    if (!header) return;
    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Sticky category bar: highlight the section in view ---------------- */
  function wireScrollSpy() {
    var bar = document.getElementById("catJump");
    var sections = document.querySelectorAll(".category-section");
    if (!bar || !sections.length || !("IntersectionObserver" in window)) return;

    var links = {};
    bar.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });

    function activate(id) {
      Object.keys(links).forEach(function (k) { links[k].classList.toggle("is-active", k === id); });
      var active = links[id];
      if (active && bar.scrollWidth > bar.clientWidth) {
        var target = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
        bar.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
      }
    }

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) activate(entry.target.id);
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- Scroll reveal (slide in from up / left / right / zoom, staggered) ----------------
     Same feel as the Uppittu site: slow 1s ease, 50-60px travel, soft stagger. */
  var REVEAL_MAP = [
    [".section-head", "up", 0],
    [".cat-jump-wrap", "up", 0],
    [".category-section-head", "left", 0],
    [".category-banner", "zoom", 0],
    [".product-card", "up", 3],
    [".trust-bar", "up", 0],
    [".spotlight__copy", "left", 0],
    [".spotlight li", "up", 1],
    [".cat-card", "up", 3],
    [".storage-card", "up", 1],
    [".hero-badge", "up", 0],
    [".intro-copy", "left", 0],
    [".intro-point", "up", 1],
    [".about-visual", "left", 0],
    [".about-copy", "right", 0],
    [".step-card", "up", 1],
    [".how-to-order-cta", "up", 0],
    [".faq-item", "up", 1],
    [".contact-card", "left", 0],
    [".contact-cta", "right", 0],
    [".footer-grid > *", "up", 1]
  ];

  function tagReveals() {
    REVEAL_MAP.forEach(function (rule) {
      var sel = rule[0], anim = rule[1], group = rule[2];
      var seen = new Map();
      document.querySelectorAll(sel).forEach(function (el) {
        el.classList.add("reveal");
        if (!el.hasAttribute("data-anim")) el.setAttribute("data-anim", anim);
        if (group) {
          var p = el.parentElement, n = seen.get(p) || 0;
          seen.set(p, n + 1);
          // group = 1 means stagger every sibling; group = N means stagger per column of N
          var step = group === 1 ? n : n % group;
          el.style.setProperty("--d", (Math.min(step, 5) * 0.12).toFixed(2) + "s");
        }
      });
    });
  }

  function wireReveal() {
    tagReveals();
    var items = document.querySelectorAll(".reveal");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    function show(el) {
      el.classList.add("is-in");
      // Drop the stagger delay once revealed so hover effects stay instant
      setTimeout(function () { el.style.setProperty("--d", "0s"); }, 1600);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { show(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -40px 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
    // Safety net: never leave on-screen content hidden
    setTimeout(function () {
      items.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) show(el); });
    }, 2500);
  }

  /* ---------------- Count-up numbers (About stats) ---------------- */
  function wireCountUp() {
    var els = document.querySelectorAll("[data-count]");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function run(el) {
      var end = parseInt(el.getAttribute("data-count"), 10), suffix = el.getAttribute("data-suffix") || "";
      if (reduce) { el.textContent = end + suffix; return; }
      var start = null, dur = 1600;
      function step(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    els.forEach(function (el) { co.observe(el); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderCategoryPreview();
    renderCatJump();
    renderProductSections();
    wireProductInteractions();
    wireOrderBar();
    wireOrderButtons();
    wireNavToggle();
    wireHeaderScroll();
    wireScrollSpy();
    wireReveal();
    setYear();
  });
})();
