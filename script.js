/* ==========================================================================
   SMJ Profaith Printing Services - Main JavaScript

   Features:
   1. Current year in footer
   2. Mobile navigation toggle
   3. Scroll-reveal animations
   4. Inquiry form validation (+ prefill from the service recommender)
   5. FAQ accordion
   6. Hero logo lightbox
   7. Price list toggle and modal
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    setCurrentYear();
    setupMobileMenu();
    setupScrollReveal();
    setupInquiryForm();
    setupFaqAccordion();
    setupLogoLightbox();
    setupPriceListToggle();
    setupPriceListModal();
});


/* ==========================================================================
   1. FOOTER YEAR
   Automatically updates the copyright year.
   ========================================================================== */

function setCurrentYear() {
    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}


/* ==========================================================================
   2. MOBILE NAVIGATION
   Opens and closes the navigation menu on smaller screens.
   ========================================================================== */

function setupMobileMenu() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("site-nav");

    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");

        toggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close the menu after selecting a navigation link.
    nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            nav.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
        });
    });

    // Close the menu when Escape is pressed.
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            nav.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
        }
    });
}


/* ==========================================================================
   3. SCROLL REVEAL
   Displays elements when they enter the visible screen area.
   ========================================================================== */

function setupScrollReveal() {
    const items = document.querySelectorAll(".reveal");

    if (!items.length) return;

    // Show all elements if IntersectionObserver is not supported.
    if (!("IntersectionObserver" in window)) {
        items.forEach((element) => {
            element.classList.add("visible");
        });

        return;
    }

    const observer = new IntersectionObserver(
        (entries, observerInstance) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");

                    // Animate each element only once.
                    observerInstance.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.15
        }
    );

    items.forEach((element) => {
        observer.observe(element);
    });
}


/* ==========================================================================
   4. INQUIRY FORM VALIDATION
   Checks required fields, email format, and Philippine mobile number format.

   IMPORTANT:
   This is front-end validation only. The form is not connected to an email
   service or backend, so it cannot actually send inquiries yet.
   ========================================================================== */

function setupInquiryForm() {
    const form = document.getElementById("inquiry-form");

    if (!form) return;

    const statusElement = document.getElementById("form-status");


    // Prefill from the Products & Services recommender
    // (contact.html?service=Tote%20Bag&request=...)
    const params = new URLSearchParams(window.location.search);
    const prefillText = params.get("request");
    const prefillService = params.get("service");

    if (prefillText && form.elements.details) {
        form.elements.details.value = prefillText.slice(0, 400);
    }

    if (prefillService && form.elements.service) {
        const match = Array.from(form.elements.service.options).find((option) =>
            option.value.toLowerCase() === prefillService.toLowerCase() ||
            option.textContent.trim().toLowerCase() === prefillService.toLowerCase()
        );

        if (match) form.elements.service.value = match.value;
    }


    const rules = {
        name: {
            validate: (value) => value.trim().length >= 2,
            message: "Please enter your name (at least 2 characters)."
        },

        email: {
            validate: (value) =>
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),

            message: "Please enter a valid email address."
        },

        phone: {
            // Phone number is optional.
            // Accepts Philippine mobile formats:
            // 09XXXXXXXXX
            // +639XXXXXXXXX
            // 639XXXXXXXXX

            validate: (value) => {
                const phone = value.replace(/[\s-]/g, "");

                if (phone === "") return true;

                return /^(09\d{9}|\+639\d{9}|639\d{9})$/.test(phone);
            },

            message: "Please enter a valid Philippine mobile number."
        },

        service: {
            validate: (value) => value !== "",
            message: "Please select the service you need."
        },

        details: {
            validate: (value) => value.trim().length >= 10,
            message: "Please describe your project (at least 10 characters)."
        }
    };


    // Displays or clears an individual field error.
    function setFieldError(field, message) {
        const errorElement = document.getElementById(
            `${field.name}-error`
        );

        if (message) {
            field.classList.add("invalid");
            field.setAttribute("aria-invalid", "true");

            if (errorElement) {
                errorElement.textContent = message;
            }

        } else {
            field.classList.remove("invalid");
            field.removeAttribute("aria-invalid");

            if (errorElement) {
                errorElement.textContent = "";
            }
        }
    }


    // Validates one form field.
    function validateField(field) {
        const rule = rules[field.name];

        if (!rule) return true;

        const isValid = rule.validate(field.value);

        setFieldError(field, isValid ? "" : rule.message);

        return isValid;
    }


    // Adds validation feedback when a visitor leaves a field.
    Object.keys(rules).forEach((fieldName) => {
        const field = form.elements[fieldName];

        if (!field) return;

        field.addEventListener("blur", () => {
            validateField(field);
        });

        field.addEventListener("input", () => {
            if (field.classList.contains("invalid")) {
                validateField(field);
            }
        });

        field.addEventListener("change", () => {
            if (field.classList.contains("invalid")) {
                validateField(field);
            }
        });
    });


    // Handles form submission.
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        let firstInvalidField = null;

        Object.keys(rules).forEach((fieldName) => {
            const field = form.elements[fieldName];

            if (!field) return;

            const isValid = validateField(field);

            if (!isValid && !firstInvalidField) {
                firstInvalidField = field;
            }
        });


        // Stop submission if there are invalid fields.
        if (firstInvalidField) {
            if (statusElement) {
                statusElement.textContent =
                    "Please correct the highlighted fields.";

                statusElement.className = "form-status error";
            }

            firstInvalidField.focus();

            return;
        }


        // Validation passed, but the form is not connected to a backend.
        if (statusElement) {
            statusElement.textContent =
                "Your information passed validation. Please contact SMJ Profaith Printing Services directly using the contact details provided on this page to send your inquiry.";

            statusElement.className = "form-status success";
        }

        // Do not reset the form because no actual submission has occurred.
    });
}


/* ==========================================================================
   5. FAQ ACCORDION
   Opens the selected FAQ answer and closes the others.
   ========================================================================== */

function setupFaqAccordion() {
    const questions = document.querySelectorAll(".faq-question");

    if (!questions.length) return;

    questions.forEach((question) => {
        question.addEventListener("click", () => {
            const faqItem = question.closest(".faq-item");

            const isOpen =
                question.getAttribute("aria-expanded") === "true";


            // Close all FAQ items first.
            questions.forEach((otherQuestion) => {
                const otherItem = otherQuestion.closest(".faq-item");

                otherQuestion.setAttribute("aria-expanded", "false");

                if (otherItem) {
                    otherItem.classList.remove("open");
                }
            });


            // Open the selected FAQ item if it was previously closed.
            if (!isOpen) {
                question.setAttribute("aria-expanded", "true");

                if (faqItem) {
                    faqItem.classList.add("open");
                }
            }
        });
    });
}


/* ==========================================================================
   6. HERO LOGO LIGHTBOX
   Opens the company logo in a larger preview when clicked.
   ========================================================================== */

function setupLogoLightbox() {
    const heroCard = document.querySelector(".hero-card");
    const heroLogo = heroCard
        ? heroCard.querySelector("img")
        : null;

    if (!heroLogo) return;


    // Create the lightbox container.
    const lightbox = document.createElement("div");

    lightbox.className = "logo-lightbox";
    lightbox.setAttribute("aria-hidden", "true");

    lightbox.innerHTML = `
        <div
            class="logo-lightbox-content"
            role="dialog"
            aria-modal="true"
            aria-label="SMJ Profaith logo preview"
        >

            <button
                class="logo-lightbox-close"
                type="button"
                aria-label="Close logo preview"
            >
                &times;
            </button>

            <img
                src="${heroLogo.src}"
                alt="${heroLogo.alt || "SMJ Profaith Printing Services logo"}"
            >

        </div>
    `;

    document.body.appendChild(lightbox);


    const closeButton = lightbox.querySelector(
        ".logo-lightbox-close"
    );

    if (!closeButton) return;


    let previouslyFocusedElement = null;


    // Opens the logo preview.
    function openLogoLightbox() {
        previouslyFocusedElement = document.activeElement;

        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        closeButton.focus();
    }


    // Closes the logo preview.
    function closeLogoLightbox() {
        lightbox.classList.remove("open");
        lightbox.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        if (previouslyFocusedElement) {
            previouslyFocusedElement.focus();
        }
    }


    // Open when the logo is clicked.
    heroLogo.addEventListener("click", openLogoLightbox);


    // Make the logo accessible through keyboard navigation.
    heroLogo.setAttribute("tabindex", "0");

    heroLogo.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openLogoLightbox();
        }
    });


    // Close button.
    closeButton.addEventListener("click", (event) => {
        event.stopPropagation();

        closeLogoLightbox();
    });


    // Close when the visitor clicks outside the logo preview.
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
            closeLogoLightbox();
        }
    });


    // Prevent clicks inside the preview from closing it.
    const lightboxContent = lightbox.querySelector(
        ".logo-lightbox-content"
    );

    lightboxContent.addEventListener("click", (event) => {
        event.stopPropagation();
    });


    // Close when Escape is pressed.
    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            lightbox.classList.contains("open")
        ) {
            closeLogoLightbox();
        }
    });
}

/* ==========================================================================
   7. PRICE LIST TOGGLE
   Shows the first four price cards by default and toggles the rest.
   ========================================================================== */

function setupPriceListToggle() {
    const grid = document.getElementById("rate-card-grid");
    const toggle = document.getElementById("rate-list-toggle");

    if (!grid || !toggle) return;

    const cards = grid.querySelectorAll(".rate-card");

    if (cards.length <= 4) {
        toggle.hidden = true;
        return;
    }

    const hiddenCards = Array.from(cards).slice(4);
    hiddenCards.forEach((card) => {
        card.classList.add("rate-card-hidden");
    });

    toggle.addEventListener("click", () => {
        const isExpanded = toggle.getAttribute("aria-expanded") === "true";

        hiddenCards.forEach((card) => {
            card.classList.toggle("rate-card-hidden", isExpanded);
        });

        toggle.setAttribute("aria-expanded", String(!isExpanded));
        toggle.textContent = isExpanded ? "See more" : "See less";
    });
}

function setupPriceListModal() {
    const modal = document.getElementById("priceListModal");
    const closeButton = modal && modal.querySelector(".price-list-modal-close");
    const select = modal && modal.querySelector("#priceListSelect");
    const image = modal && modal.querySelector("#priceListImage");

    if (!modal || !closeButton || !select || !image) return;

    const priceLists = [
        ["Sintra Board", "assets/service-rates/sintra-board.jpg"],
        ["Tote Bag", "assets/service-rates/tote-bag.jpg"],
        ["Ring Bind & Document Print", "assets/service-rates/ring-bind-document-print.jpg"],
        ["Ref Magnet", "assets/service-rates/ref-magnet.jpg"],
        ["Business Card", "assets/service-rates/business-card.jpg"],
        ["Invitation", "assets/service-rates/invitation.jpg"],
        ["Tag / Card", "assets/service-rates/tag-card.jpg"],
        ["Sticker", "assets/service-rates/sticker.jpg"],
        ["Tarpaulin", "assets/service-rates/tarpaulin.jpg"],
        ["Photo Print", "assets/service-rates/photo-print.jpg"]
    ];

    priceLists.forEach(([name, src]) => {
        const option = document.createElement("option");
        option.value = src;
        option.textContent = name;
        select.appendChild(option);
    });

    let activeTrigger = null;

    function updateImage() {
        const selected = priceLists.find((item) => item[1] === select.value);

        image.hidden = !selected;

        if (selected) {
            image.src = selected[1];
            image.alt = `${selected[0]} price list`;
        } else {
            image.removeAttribute("src");
            image.alt = "";
        }
    }

    function openModal(trigger) {
        activeTrigger = trigger;
        select.value = trigger.getAttribute("data-price-list-src") || "";
        updateImage();

        trigger.setAttribute("aria-expanded", "true");
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        setTimeout(() => {
            if (modal.classList.contains("active")) closeButton.focus();
        }, 50);
    }

    function closeModal() {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");

        if (activeTrigger) {
            activeTrigger.setAttribute("aria-expanded", "false");
            activeTrigger.focus();
            activeTrigger = null;
        }
    }

    select.addEventListener("change", updateImage);
    closeButton.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-price-list-open]");
        if (trigger) openModal(trigger);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("active")) {
            closeModal();
        }
    });
}