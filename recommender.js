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
  const input = document.getElementById("recommender-input");
  const submitBtn = document.getElementById("recommender-submit");
  const clearBtn = document.getElementById("recommender-clear");
  const counter = document.getElementById("recommender-count");
  const result = document.getElementById("recommender-result");

  if (!input || !submitBtn || !clearBtn || !counter || !result) return;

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

  function showMessage(text, isError) {
    result.innerHTML = "";
    result.appendChild(el("p", "recommender-message" + (isError ? " is-error" : ""), text));
  }

  function renderResults(matches) {
    // Customer text carried to the Contact page (prefill)
    const requestText = encodeURIComponent(input.value.trim());

    result.innerHTML = "";

    const panel = el("div", "recommender-panel");
    panel.appendChild(el("h3", "recommender-heading", "Recommended for you"));
    panel.appendChild(el("p", "recommender-subtext",
      "Based on what you described, these are the products and services we offer that may fit your needs:"));

    const list = el("div", "recommender-cards");

    matches.forEach(function (m, index) {
      const card = el("article", "recommender-card");

      if (index === 0) card.appendChild(el("span", "recommender-badge", "Best match"));

      card.appendChild(el("h4", "recommender-card-title", m.item.name));
      card.appendChild(el("p", "recommender-card-text", m.item.description));

      const why = m.matched.slice(0, 3).join(", ");
      card.appendChild(el("p", "recommender-why", "Matched: " + why));

      const links = el("div", "recommender-links");

      if (m.item.priceList) {
        links.appendChild(link(m.item.priceList, "View price list ↗", true));
      }

      links.appendChild(
        link("contact.html?service=" + encodeURIComponent(m.item.name) + "&request=" + requestText, "Inquire →", false)
      );

      card.appendChild(links);
      list.appendChild(card);
    });

    panel.appendChild(list);

    const cta = el("p", "recommender-note",
      "These are suggestions only. Final details, sizes, and pricing are confirmed with SMJ Profaith Printing Services. ");
    cta.appendChild(link("contact.html?request=" + requestText, "Contact us to confirm your order →", false));
    panel.appendChild(cta);

    result.appendChild(panel);
  }

  function renderNoMatch() {
    const requestText = encodeURIComponent(input.value.trim());

    result.innerHTML = "";

    const panel = el("div", "recommender-panel");
    panel.appendChild(el("h3", "recommender-heading", "We couldn't find an exact match"));
    panel.appendChild(el("p", "recommender-subtext",
      "We couldn't match your request to our listed products and services. Here is what we currently offer:"));

    const chips = el("ul", "recommender-chips");
    CATALOG.forEach(function (item) {
      chips.appendChild(el("li", null, item.name));
    });
    panel.appendChild(chips);

    const cta = el("p", "recommender-note",
      "Not sure if we can do it? Send us your request and we'll let you know. ");
    cta.appendChild(link("contact.html?request=" + requestText, "Contact us →", false));
    panel.appendChild(cta);

    result.appendChild(panel);
  }

  /* ------------------------------------------------------------------
     Events
     ------------------------------------------------------------------ */
  function submit() {
    const text = input.value.trim();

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

  submitBtn.addEventListener("click", submit);

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      submit();
    }
  });

  input.addEventListener("input", function () {
    counter.textContent = input.value.length + " / " + input.maxLength;
  });

  clearBtn.addEventListener("click", function () {
    input.value = "";
    counter.textContent = "0 / " + input.maxLength;
    result.innerHTML = "";
    input.focus();
  });
})();