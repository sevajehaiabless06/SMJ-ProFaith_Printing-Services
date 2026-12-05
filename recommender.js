(function () {
  "use strict";

  /* ------------------------------------------------------------------
     CATALOG: only products/services that SMJ Profaith actually offers.
     To add or edit a service, change this list only.
     ------------------------------------------------------------------ */
  const CATALOG = [
    {
      name: "Tote Bag",
      description: "Custom printed tote bags for personal use, giveaways, and promotional needs.",
      priceList: "assets/service-rates/tote-bag.jpg",
      keywords: ["tote", "bag", "giveaway", "give away", "souvenir", "promo", "promotional", "merch", "freebie", "regalo"]
    },
    {
      name: "Invitation",
      description: "Printed invitations for birthdays, weddings, and other special occasions with personalized designs.",
      priceList: "assets/service-rates/invitation.jpg",
      keywords: ["invitation", "invite", "invitations", "birthday", "wedding", "christening", "baptism", "debut", "party", "event", "occasion", "imbitasyon", "kaarawan", "kasal", "binyag"]
    },
    {
      name: "Sticker",
      description: "Customized stickers for packaging, labels, personal projects, and other creative needs.",
      priceList: "assets/service-rates/sticker.jpg",
      keywords: ["sticker", "label", "packaging", "package", "decal", "seal", "product label", "logo sticker"]
    },
    {
      name: "Sintra Board",
      description: "Printed Sintra boards for display and presentation. Ask us about available sizes and printing options.",
      priceList: "assets/service-rates/sintra-board.jpg",
      keywords: ["sintra", "board", "display", "signage", "sign", "presentation", "welcome board", "seating", "standee"]
    },
    {
      name: "Event Backdrop",
      description: "Customized printed backdrops for birthdays, christenings, and other celebrations.",
      priceList: null,
      keywords: ["backdrop", "background", "stage", "photo wall", "celebration", "decor", "decoration", "christening", "birthday", "party", "event", "binyag", "handaan"]
    },
    {
      name: "Photo Calendar",
      description: "Personalized photo calendars to display your memorable pictures in a practical calendar.",
      priceList: null,
      keywords: ["calendar", "photo calendar", "gift", "family photo", "kalendaryo", "regalo"]
    },
    {
      name: "Ring Bind & Document Print",
      description: "Document printing and ring binding for school, office, and business needs.",
      priceList: "assets/service-rates/ring-bind-document-print.jpg",
      keywords: ["document", "documents", "print", "printing", "thesis", "report", "binding", "ring bind", "bind", "school", "office", "module", "handout", "xerox", "photocopy", "copy", "reproduction", "paper"]
    },
    {
      name: "Ref Magnet",
      description: "Printed refrigerator (ref) magnets, good for souvenirs and giveaways.",
      priceList: "assets/service-rates/ref-magnet.jpg",
      keywords: ["magnet", "ref magnet", "fridge", "refrigerator", "souvenir", "giveaway", "give away"]
    },
    {
      name: "Business Card",
      description: "Printed business cards for your business or profession.",
      priceList: "assets/service-rates/business-card.jpg",
      keywords: ["business card", "name card", "calling card", "visiting card", "networking", "contact card", "business", "shop", "branding"]
    },
    {
      name: "Tag / Card",
      description: "Printed tags and cards for products, gifts, and notes.",
      priceList: "assets/service-rates/tag-card.jpg",
      keywords: ["tag", "hang tag", "price tag", "gift tag", "product tag", "thank you card", "greeting card", "card", "cards"]
    },
    {
      name: "Tarpaulin",
      description: "Large-format tarpaulin prints for banners, events, and advertising.",
      priceList: "assets/service-rates/tarpaulin.jpg",
      keywords: ["tarpaulin", "tarp", "banner", "streamer", "billboard", "advertising", "advertisement", "large print", "congratulations", "graduation", "welcome banner"]
    },
    {
      name: "Photo Print",
      description: "Photo printing for keepsakes and display.",
      priceList: "assets/service-rates/photo-print.jpg",
      keywords: ["photo", "photos", "picture", "pictures", "portrait", "keepsake", "id picture", "print photo", "larawan"]
    }
  ];

  /* ------------------------------------------------------------------
     Elements
     ------------------------------------------------------------------ */
  const form = document.getElementById("recommenderForm");
  const input = document.getElementById("needs");
  const submitBtn = form && form.querySelector('button[type="submit"]');
  const clearBtn = document.getElementById("clearBtn");
  const counter = document.getElementById("charCount");
  const result = document.getElementById("recommenderResult");

  if (!form || !input || !submitBtn || !clearBtn || !counter || !result) return;

  /* ------------------------------------------------------------------
     Matching
     ------------------------------------------------------------------ */
  function normalize(text) {
    return text.toLowerCase().replace(/[^a-z0-9\s'-]/g, " ").replace(/\s+/g, " ").trim();
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function matchKeyword(text, keyword) {
    return new RegExp("\\b" + escapeRegex(keyword), "i").test(text);
  }

  function recommend(rawText) {
    const text = normalize(rawText);

    return CATALOG
      .map(function (item) {
        const matched = item.keywords.filter(function (k) {
          return matchKeyword(text, k);
        });

        // Multi-word keywords are more specific, so they score higher.
        const score = matched.reduce(function (sum, k) {
          return sum + k.split(" ").length;
        }, 0);

        return { item: item, matched: matched, score: score };
      })
      .filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 4);
  }

  /* ------------------------------------------------------------------
     Rendering (DOM methods only, so customer text is never run as HTML)
     ------------------------------------------------------------------ */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(href, text, newTab) {
    const a = el("a", "recommender-link", text);
    a.href = href;
    if (newTab) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }

  function priceListButton(src) {
    const button = el("button", "price-list-trigger", "View price list ↗");
    button.type = "button";
    button.setAttribute("data-price-list-open", "");
    button.setAttribute("data-price-list-src", src);
    button.setAttribute("aria-controls", "priceListModal");
    button.setAttribute("aria-expanded", "false");
    return button;
  }

  function showMessage(text, isError) {
    result.innerHTML = "";
    result.appendChild(el("p", "recommender-message" + (isError ? " is-error" : ""), text));
    result.hidden = false;
  }

  function renderResults(matches) {
    // Customer text carried to the Contact page (prefill)
    const requestText = encodeURIComponent(input.value.trim());

    result.innerHTML = "";

    result.appendChild(el("h3", null, "Recommended for you"));
    const list = el("ul");

    matches.forEach(function (m) {
      const item = el("li", null, m.item.name);
      if (m.item.priceList) {
        item.appendChild(priceListButton(m.item.priceList));
      }
      list.appendChild(item);
    });

    result.appendChild(list);

    result.appendChild(el("p", "recommender-note", "These are suggestions only."));

    const cta = el("p", "recommender-note", "For details and pricing, ");
    cta.appendChild(link("contact.html?request=" + requestText, "Contact us to confirm your order →", false));
    result.appendChild(cta);
    result.hidden = false;
  }

  function renderNoMatch() {
    const requestText = encodeURIComponent(input.value.trim());

    result.innerHTML = "";

    result.appendChild(el("h3", null, "We couldn't find an exact match"));
    result.appendChild(el("p", null, "Here is what we currently offer:"));

    const chips = el("ul");
    CATALOG.forEach(function (item) {
      chips.appendChild(el("li", null, item.name));
    });
    result.appendChild(chips);

    const cta = el("p", "recommender-note",
      "Not sure if we can do it? ");
    cta.appendChild(link("contact.html?request=" + requestText, "Contact us and we'll let you know →", false));
    result.appendChild(cta);
    result.hidden = false;
  }

  /* ------------------------------------------------------------------
     Events
     ------------------------------------------------------------------ */
  function submit() {
    const text = input.value.trim();

    if (!text) {
      showMessage("Please describe what you need so we can suggest suitable products and services.", true);
      input.focus();
      return;
    }

    if (text.length < 3) {
      showMessage("Please tell us what you need first.", true);
      input.focus();
      return;
    }

    showMessage("Finding the best match for you…", false);
    submitBtn.disabled = true;

    setTimeout(function () {
      const matches = recommend(text);

      if (matches.length) {
        renderResults(matches);
      } else {
        renderNoMatch();
      }

      submitBtn.disabled = false;
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 400);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    submit();
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  input.addEventListener("input", function () {
    counter.textContent = input.value.length;
  });

  clearBtn.addEventListener("click", function () {
    input.value = "";
    counter.textContent = "0";
    result.innerHTML = "";
    result.hidden = true;
    input.focus();
  });
})();