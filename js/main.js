/* ==========================================================================
   Havyaka Swaada — Site Script
   v1.2.5
   ========================================================================== */

(function () {
  "use strict";

  var DEFAULT_ORDER_MESSAGE = "Hello Havyaka Swaada, I want to place an order.";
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

  /* ---------------- Pre-order: time slot + Porter choice ----------------
     Slots are hourly windows that start at least MIN_GAP_MIN minutes from now (India time),
     inside the kitchen's working hours. Only SLOT_COUNT options are shown. */
  var MIN_GAP_MIN = 60;
  var SLOT_COUNT = 3;
  var OPEN_HOUR = 8;     // first slot starts at 8 AM
  var CLOSE_HOUR = 22;   // last slot ends at 10 PM
  var PORTER_OPTIONS = {
    pickup: { label: "I'll collect it myself", sub: "Pick up from J P Nagar VIII Phase, behind Sri Sri Academy. No Porter fee.", msg: "I will collect it myself (self pickup)" },
    own:  { label: "I'll book my own Porter", sub: "Book a Porter to collect your order from us. No Porter fee to pay us.", msg: "I will book my own Porter" },
    book: { label: "Book the Porter for me", sub: "I'll pay the Porter fee, based on distance:",
            rates: ["Within 3 km \u00B7 \u20B950", "Within 5 km \u00B7 \u20B975", "Beyond 5 km \u00B7 custom price"],
            note: "We'll confirm the exact fee on WhatsApp once we have your location.",
            msg: "Please book the Porter for me. Fee to be confirmed by distance (\u20B950 within 3 km, \u20B975 within 5 km, custom price beyond 5 km)" }
  };
  var sel = { slot: null, porter: null };
  var form = { name: "", flat: "", area: "", landmark: "", pincode: "", alt: "", pin: "" };
  var pinStatus = "";
  var PICKUP_AREA = "J P Nagar VIII Phase, behind Sri Sri Academy, Bengaluru";

  function phoneDigits(v) {
    var d = String(v || "").replace(/\D/g, "");
    if (d.length > 10) d = d.slice(-10);
    return d;
  }

  function istWallNow() {
    var f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    var p = {};
    f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
  }

  function hourLabel(h) { return ((h % 12) || 12) + " " + (h % 24 < 12 ? "AM" : "PM"); }

  function computeSlots() {
    var now = istWallNow();
    var todayStart = Math.floor(now / 86400000) * 86400000;
    var t = new Date(now + MIN_GAP_MIN * 60000);
    var h = t.getUTCHours();
    if (t.getUTCMinutes() > 0 || t.getUTCSeconds() > 0) h++;
    var dayMs = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
    while (h >= 24) { h -= 24; dayMs += 86400000; }
    var out = [];
    while (out.length < SLOT_COUNT) {
      if (h < OPEN_HOUR) h = OPEN_HOUR;
      if (h >= CLOSE_HOUR) { dayMs += 86400000; h = OPEN_HOUR; continue; }
      var diff = Math.round((dayMs - todayStart) / 86400000);
      var date = new Date(dayMs).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(",", "");
      out.push({
        key: dayMs + "-" + h,
        day: diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : date,
        date: date,
        time: hourLabel(h) + " \u2013 " + hourLabel(h + 1)
      });
      h++;
    }
    return out;
  }

  function currentSlot() {
    var slots = computeSlots();
    for (var i = 0; i < slots.length; i++) if (slots[i].key === sel.slot) return slots[i];
    return null;
  }

  // What is still missing before the pre-order can be sent (null = complete)
  function firstMissing() {
    if (!currentSlot()) return { id: "optSlot", msg: "Please choose a pickup time slot to continue." };
    if (!sel.porter) return { id: "optPorter", msg: "Please choose how you would like to receive it." };
    if (sel.porter === "book") {
      if (form.flat.trim().length < 2) return { id: "fFlat", msg: "Please enter your house / flat number and building name." };
      if (form.area.trim().length < 3) return { id: "fArea", msg: "Please enter your street and area." };
      if (form.landmark.trim().length < 2) return { id: "fLandmark", msg: "Please add a landmark near your address." };
      if (!/^56\d{4}$/.test(form.pincode)) return { id: "fPin", msg: "Please enter a valid 6-digit Bengaluru pincode (starts with 56)." };
      if (phoneDigits(form.alt).length !== 10) return { id: "fAlt", msg: "Please enter a valid 10-digit alternate phone number." };
    }
    return null;
  }
  function orderComplete() { return !firstMissing(); }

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

    var slot = currentSlot();
    var porter = sel.porter ? PORTER_OPTIONS[sel.porter] : null;
    var msg =
      "Hello Havyaka Swaada, I want to place a pre-order:\n\n" +
      lines.join("\n") +
      "\n\nTotal items: " + units +
      "\nItems total: \u20B9" + cartTotalAmount();
    if (sel.porter === "book") msg += "\nPorter fee: To be confirmed by distance (not included above)";
    else if (sel.porter === "own") msg += "\nPorter fee: Not applicable (own Porter)";
    else if (sel.porter === "pickup") msg += "\nPorter fee: Not applicable (self pickup)";
    msg += "\nTotal Amount: \u20B9" + cartTotalAmount() + (sel.porter === "book" ? " + Porter fee" : "");
    if (slot) msg += "\n\nPre-order pickup slot: " + slot.date + ", " + slot.time;
    if (sel.porter === "pickup") msg += "\nCollection: I will collect it myself (self pickup)";
    else if (sel.porter === "own") msg += "\nPorter: I will book my own Porter and it will reach you within this slot";
    else if (sel.porter === "book") {
      msg += "\nPorter: Please book the Porter for me. Fee to be confirmed by distance (\u20B950 within 3 km, \u20B975 within 5 km, custom price beyond 5 km)";
      msg += "\n\nDelivery details:";
      if (form.name.trim()) msg += "\nName: " + form.name.trim();
      msg += "\nHouse / Flat: " + form.flat.trim();
      msg += "\nStreet / Area: " + form.area.trim();
      msg += "\nLandmark: " + form.landmark.trim();
      msg += "\nCity: Bengaluru";
      msg += "\nPincode: " + form.pincode;
      msg += "\nAlternate phone: " + phoneDigits(form.alt);
      if (form.pin) msg += "\nLocation pin: " + form.pin;
    }
    return msg;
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
    wrap.innerHTML = itemsHtml;
  }

  /* ---------------- Pre-order options inside the order panel ---------------- */
  function renderOrderOptions() {
    var box = document.getElementById("orderBarOptions");
    if (!box) return;
    if (Object.keys(cart).length === 0) { box.innerHTML = ""; return; }
    var slots = computeSlots();
    if (sel.slot && !slots.some(function (s) { return s.key === sel.slot; })) sel.slot = null;

    var slotHtml = slotChipsHtml(slots);

    var porterHtml = Object.keys(PORTER_OPTIONS).map(function (k) {
      var o = PORTER_OPTIONS[k], on = sel.porter === k;
      var rates = o.rates
        ? '<ul class="porter-rates">' + o.rates.map(function (r) { return "<li>" + r + "</li>"; }).join("") + '</ul><small class="porter-note">' + o.note + '</small>'
        : "";
      return '<button type="button" class="porter-opt' + (on ? " is-on" : "") + '" role="radio" aria-checked="' + on + '" data-porter="' + k + '">' +
        '<span class="porter-opt__dot"></span>' +
        '<span class="porter-opt__text"><strong>' + o.label + '</strong><small>' + o.sub + '</small>' + rates + '</span></button>';
    }).join("");

    box.innerHTML =
      '<div class="preorder-note"><span class="preorder-note__tag">Pre-order</span> Your order is prepared fresh, so please choose a pickup time. This is when you, your Porter or ours will collect it from us.</div>' +
      '<div class="opt-block" id="optSlot"><h5>1. Choose your pickup time</h5><div class="slot-grid" id="slotGrid" role="radiogroup" aria-label="Pickup time slot">' + slotHtml + '</div>' +
      '<p class="opt-help">Earliest pickup is at least 1 hour from now.</p></div>' +
      '<div class="opt-block" id="optPorter"><h5>2. How would you like to receive it?</h5><div class="porter-list" role="radiogroup" aria-label="Porter option">' + porterHtml + '</div></div>' +
      '<div class="recv-detail" id="recvDetail"></div>' +
      '<div class="order-bar__totals" id="orderBarTotals"></div>';
    renderDetail();
    renderTotals();
  }

  function slotChipsHtml(slots) {
    return slots.map(function (s) {
      var on = s.key === sel.slot;
      return '<button type="button" class="slot-chip' + (on ? " is-on" : "") + '" role="radio" aria-checked="' + on + '" data-slot="' + s.key + '">' +
        '<span class="slot-chip__day">' + s.day + '</span><span class="slot-chip__time">' + s.time + '</span></button>';
    }).join("");
  }

  // Refresh only the slot chips (used by the timer so typing in the form is never disturbed)
  function renderSlotGrid() {
    var grid = document.getElementById("slotGrid");
    if (!grid) return;
    var slots = computeSlots(), before = sel.slot;
    if (sel.slot && !slots.some(function (s) { return s.key === sel.slot; })) sel.slot = null;
    grid.innerHTML = slotChipsHtml(slots);
    if (before !== sel.slot) renderDetail();
  }

  // Inline pincode message so the person knows why Send is disabled
  function pinError(final) {
    var v = form.pincode;
    if (!v) return final ? "Please enter your 6-digit pincode." : "";
    if (v.length >= 2 && v.slice(0, 2) !== "56") return "Sorry, we deliver only within Bengaluru. Bengaluru pincodes start with 56.";
    if (final && v.length < 6) return "Pincode must be 6 digits.";
    return "";
  }
  function showPinError(final) {
    var el = document.getElementById("pinErr"), inp = document.getElementById("fPin");
    if (!el) return;
    var m = pinError(final);
    el.hidden = !m; el.textContent = m;
    if (inp) inp.classList.toggle("is-invalid", !!m);
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

  // Instructions / form shown right under the "how would you like to receive it" choice
  function renderDetail() {
    var box = document.getElementById("recvDetail");
    if (!box) return;
    if (!sel.porter) { box.innerHTML = ""; return; }
    var slot = currentSlot();
    var when = slot ? slot.time : null;
    var dayTxt = slot ? (slot.day === "Today" || slot.day === "Tomorrow" ? slot.day + ", " + slot.date : slot.date) : "";
    var pick = !slot ? '<p class="recv-card__line">Choose a pickup time above and we will show you exactly when to come.</p>' : "";

    if (sel.porter === "pickup") {
      box.innerHTML = '<div class="recv-card"><span class="recv-card__tag">Self pickup</span>' +
        (slot ? '<strong>Please arrive between ' + when + '</strong><span class="recv-card__day">' + dayTxt + '</span>' : "") + pick +
        '<p class="recv-card__line">Pick up at <b>' + PICKUP_AREA + '</b>.</p>' +
        '<p class="recv-card__small">We will share the exact location pin on WhatsApp once we confirm your pre-order.</p></div>';
      return;
    }
    if (sel.porter === "own") {
      box.innerHTML = '<div class="recv-card"><span class="recv-card__tag">Your Porter</span>' +
        (slot ? '<strong>Please book your Porter to reach us between ' + when + '</strong><span class="recv-card__day">' + dayTxt + '</span>' : "") + pick +
        '<p class="recv-card__line">Pickup address: <b>' + PICKUP_AREA + '</b>.</p>' +
        '<p class="recv-card__small">We will share the exact location pin on WhatsApp once we confirm, so you can add it in the Porter app. Please make sure the driver arrives within your slot.</p></div>';
      return;
    }
    // Book the Porter for me
    box.innerHTML = '<div class="recv-card"><span class="recv-card__tag">We book the Porter</span>' +
      (slot ? '<strong>Our Porter will collect your order between ' + when + '</strong><span class="recv-card__day">' + dayTxt + '</span>' : "") + pick +
      '<p class="recv-card__small">Delivery time depends on distance. We will confirm the Porter fee and arrival on WhatsApp.</p></div>' +
      '<div class="recv-form"><h5>Where should we deliver?</h5>' +
        '<label for="fName">Your name <em>(optional)</em></label>' +
        '<input id="fName" data-field="name" type="text" autocomplete="name" value="' + esc(form.name) + '">' +
        '<label for="fFlat">House / Flat no. &amp; building <b>*</b></label>' +
        '<input id="fFlat" data-field="flat" type="text" autocomplete="address-line1" placeholder="e.g. 12, Sri Nilaya, 2nd Floor" value="' + esc(form.flat) + '">' +
        '<label for="fArea">Street &amp; area <b>*</b></label>' +
        '<input id="fArea" data-field="area" type="text" autocomplete="address-line2" placeholder="e.g. 3rd Cross, J P Nagar 7th Phase" value="' + esc(form.area) + '">' +
        '<label for="fLandmark">Landmark <b>*</b></label>' +
        '<input id="fLandmark" data-field="landmark" type="text" placeholder="e.g. opposite the temple / near the metro" value="' + esc(form.landmark) + '">' +
        '<div class="recv-row"><div><label for="fCity">City</label>' +
        '<input id="fCity" type="text" value="Bengaluru" readonly tabindex="-1" aria-readonly="true"></div>' +
        '<div><label for="fPin">Pincode <b>*</b></label>' +
        '<input id="fPin" data-field="pincode" type="text" inputmode="numeric" maxlength="6" autocomplete="postal-code" placeholder="560xxx" aria-describedby="pinErr" value="' + esc(form.pincode) + '"></div></div>' +
        '<p class="recv-form__err" id="pinErr" role="alert" hidden></p>' +
        '<p class="recv-form__help">We deliver within Bengaluru only.</p>' +
        '<label for="fAlt">Alternate phone number <b>*</b></label>' +
        '<input id="fAlt" data-field="alt" type="tel" inputmode="numeric" placeholder="For the Porter driver to call" autocomplete="tel" value="' + esc(form.alt) + '">' +
        '<p class="recv-form__help">Can be the same as your WhatsApp number.</p>' +
        '<div class="pin-row">' +
          (form.pin
            ? '<span class="pin-ok">&#10003; Location pin added</span><button type="button" class="pin-btn pin-btn--ghost" data-clear-pin>Remove</button>'
            : '<button type="button" class="pin-btn" data-share-loc>&#9906; Share my current location <em>(optional)</em></button>') +
        '</div>' +
        '<p class="recv-form__help" id="pinStatus">' + esc(pinStatus) + '</p>' +
      '</div>';
  }

  function renderTotals() {
    var t = document.getElementById("orderBarTotals");
    if (!t) return;
    var fee = sel.porter === "book" ? "Based on distance" : sel.porter ? "&mdash;" : "Choose option";
    var label = sel.porter === "book" ? "Total (+ Porter fee)" : "Total Amount";
    t.innerHTML =
      '<div><span>Items total</span><span>&#8377;' + cartTotalAmount() + '</span></div>' +
      '<div><span>Porter fee</span><span>' + fee + '</span></div>' +
      '<div class="order-bar__total"><span>' + label + '</span><strong>&#8377;' + cartTotalAmount() + '</strong></div>';
  }

  function updateSendState() {
    var sendBtn = document.getElementById("orderBarSend");
    var hint = document.getElementById("orderBarHint");
    var hasItems = Object.keys(cart).length > 0;
    var ok = !hasItems || orderComplete();
    if (sendBtn) { sendBtn.classList.toggle("is-disabled", !ok); sendBtn.setAttribute("aria-disabled", ok ? "false" : "true"); }
    if (hint) {
      if (ok) { if (!hint.classList.contains("is-ok")) hint.hidden = true; }
      else {
        hint.hidden = false;
        hint.classList.remove("is-ok");
        hint.textContent = firstMissing().msg;
      }
    }
    var label = document.getElementById("orderBarLabel"), bubble = document.getElementById("orderBarBubble");
    if (label && bubble) {
      var n = cartTotalQty();
      label.hidden = n === 0;
      bubble.classList.toggle("has-items", n > 0);
      label.textContent = n > 0 ? "View pre-order \u00B7 \u20B9" + cartTotalAmount() : "";
    }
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
    renderOrderOptions();
    updateSendState();
  }

  // Re-point the WhatsApp links after a selection change (no panel re-render)
  function refreshOrderLinks_light() {
    var link = waLink(buildOrderMessage());
    document.querySelectorAll("[data-whatsapp-cta]").forEach(function (el) { el.href = link; });
    var sendBtn = document.getElementById("orderBarSend");
    if (sendBtn) sendBtn.href = link;
    updateSendState();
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
        sel = { slot: null, porter: null }; form = { name: "", flat: "", area: "", landmark: "", pincode: "", alt: "", pin: "" }; pinStatus = "";
        Object.keys(cart).forEach(function (key) { setQty(key, 0); });
        panel.hidden = true;
      });
    }

    // Time slot / receive-option / location choices (updated in place so the panel stays open)
    panel.addEventListener("click", function (e) {
      var slotBtn = e.target.closest("[data-slot]");
      var porterBtn = e.target.closest("[data-porter]");
      var shareBtn = e.target.closest("[data-share-loc]");
      var clearPin = e.target.closest("[data-clear-pin]");
      if (!slotBtn && !porterBtn && !shareBtn && !clearPin) return;
      e.stopPropagation();
      if (shareBtn) {
        if (!navigator.geolocation) { pinStatus = "Location sharing is not available. Please type your address."; renderDetail(); return; }
        pinStatus = "Getting your location\u2026"; renderDetail();
        navigator.geolocation.getCurrentPosition(function (pos) {
          form.pin = "https://maps.google.com/?q=" + pos.coords.latitude.toFixed(6) + "," + pos.coords.longitude.toFixed(6);
          pinStatus = "This is your current location. Please make sure the address above is where you want delivery."; renderDetail(); refreshOrderLinks_light();
        }, function () {
          pinStatus = "Could not get your location. Please type your address instead."; renderDetail();
        }, { enableHighAccuracy: true, timeout: 10000 });
        return;
      }
      if (clearPin) { form.pin = ""; pinStatus = ""; renderDetail(); refreshOrderLinks_light(); return; }
      if (slotBtn) sel.slot = slotBtn.getAttribute("data-slot");
      if (porterBtn) sel.porter = porterBtn.getAttribute("data-porter");
      panel.querySelectorAll("[data-slot]").forEach(function (b) {
        var on = b.getAttribute("data-slot") === sel.slot; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on);
      });
      panel.querySelectorAll("[data-porter]").forEach(function (b) {
        var on = b.getAttribute("data-porter") === sel.porter; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on);
      });
      renderDetail();
      renderTotals();
      refreshOrderLinks_light();
    });

    panel.addEventListener("focusout", function (e) { if (e.target.id === "fPin") showPinError(true); });

    // Typing in the delivery form
    panel.addEventListener("input", function (e) {
      var f = e.target.getAttribute && e.target.getAttribute("data-field");
      if (!f) return;
      if (f === "pincode") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6);
      form[f] = e.target.value;
      if (f === "pincode") showPinError(false);
      refreshOrderLinks_light();
    });

    // Any "Order on WhatsApp" button: if something is still missing, open the panel and point to it
    document.addEventListener("click", function (e) {
      var cta = e.target.closest("[data-whatsapp-cta], #orderBarSend");
      if (!cta) return;
      if (cartTotalQty() === 0) return;
      var missing = firstMissing();
      if (!missing) {
        if (cta.id === "orderBarSend") {
          var h = document.getElementById("orderBarHint");
          if (h) { h.hidden = false; h.classList.add("is-ok"); h.textContent = "Opening WhatsApp\u2026 we will confirm your pre-order there and share the exact pickup location pin."; }
        }
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      panel.hidden = false;
      var target = document.getElementById(missing.id);
      if (target) {
        var block = target.closest(".opt-block, .recv-form") || target;
        block.classList.remove("is-nudged"); void block.offsetWidth; block.classList.add("is-nudged");
        target.scrollIntoView({ block: "center", behavior: "smooth" });
        if (/^f/.test(missing.id)) target.focus({ preventScroll: true });
        if (missing.id === "fPin") showPinError(true);
      }
    }, true);

    // Keep the slot list fresh while the page stays open
    setInterval(function () { if (cartTotalQty() > 0) { renderSlotGrid(); updateSendState(); refreshOrderLinks_light(); } }, 30000);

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

  function wireAddThaali() {
    var btn = document.getElementById("addThaali");
    if (!btn) return;
    var valEl = document.getElementById("heroQtyValue");
    var minus = document.getElementById("heroQtyMinus");
    var plus = document.getElementById("heroQtyPlus");
    var n = 1;
    function show() {
      valEl.textContent = String(n);
      minus.disabled = n <= 1;
      plus.disabled = n >= MAX_QTY;
    }
    minus.addEventListener("click", function () { if (n > 1) { n--; show(); } });
    plus.addEventListener("click", function () { if (n < MAX_QTY) { n++; show(); } });
    btn.addEventListener("click", function () {
      var key = cartKey("havyaka-thaali", 0);
      var cur = cart[key] ? cart[key].qty : 0;
      setQty(key, cur + n);
      var q = cart[key] ? cart[key].qty : 0;
      btn.textContent = "Added \u2713 (" + q + " in order)";
      n = 1; show();
      setTimeout(function () { var pnl = document.getElementById("orderBarPanel"); if (pnl) pnl.hidden = false; }, 0);
      setTimeout(function () { btn.textContent = "Add Thaali to Order"; }, 2200);
    });
    show();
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
    [".tastes-band__box", "zoom", 0],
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
    wireAddThaali();
    wireNavToggle();
    wireHeaderScroll();
    wireScrollSpy();
    wireReveal();
    wireCountUp();
    setYear();
  });
})();
