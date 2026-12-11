function sendPrompt(message) {
      console.log(message);
    }

    const cursor = document.getElementById("cursor");
    const trail = document.getElementById("trail");
    const cartKey = "scoopsDreamsCart";
    const wishlistKey = "scoopsDreamsWishlist";
    let checkoutItems = [];
    let checkoutMode = "selected";
    let toastTimer;
    const whatsappNumber = "919876543210";
    const customizeMessage = encodeURIComponent("Hi Scoops & Dreams! I want to customize my own ice cream.");
    const shopLocation = {
      label: "Scoops & Dreams, Anna Nagar, Chennai",
      query: "Scoops & Dreams Anna Nagar Chennai",
      lat: 13.0843,
      lng: 80.2107
    };

    const customizeLink = document.createElement("a");
    customizeLink.className = "whatsapp-customize";
    customizeLink.href = `https://wa.me/${whatsappNumber}?text=${customizeMessage}`;
    customizeLink.target = "_blank";
    customizeLink.rel = "noopener noreferrer";
    customizeLink.textContent = "Customize Ice Cream";
    document.body.appendChild(customizeLink);

    const showMessage = (message) => {
      let toast = document.querySelector(".toast-message");
      if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast-message";
        document.body.appendChild(toast);
      }

      toast.textContent = message;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
    };

    const getValidationLabel = (field) => {
      const label = field.getAttribute("aria-label")
        || field.placeholder
        || field.querySelector?.("option[value='']")?.textContent
        || field.name
        || "This field";
      return label
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[*:]/g, "")
        .trim();
    };

    const getValidationMessage = (field) => {
      const value = field.value.trim();
      const label = getValidationLabel(field);

      if (field.required && !value) return `${label} is required`;
      if (!value) return "";
      if (field.type === "email" && !field.validity.valid) return "Enter a valid email address";
      if (field.type === "tel") {
        const digitCount = value.replace(/\D/g, "").length;
        if (digitCount < 10 || digitCount > 15) return "Enter a valid phone number";
      }
      if (field.type === "number" && field.validity.rangeUnderflow) return `${label} must be at least ${field.min}`;
      if (field.type === "number" && field.validity.rangeOverflow) return `${label} must be ${field.max} or less`;
      if (field.validity.typeMismatch) return `Enter a valid ${label.toLowerCase()}`;
      if (field.validity.patternMismatch) return `${label} format is not valid`;
      return "";
    };

    const ensureValidationShell = (field) => {
      if (field.closest(".field-shell")) return field.closest(".field-shell");
      const shell = document.createElement("div");
      shell.className = "field-shell";
      if (field.classList.contains("full-field") || field.tagName === "TEXTAREA") shell.classList.add("full-field");
      field.insertAdjacentElement("beforebegin", shell);
      shell.appendChild(field);
      return shell;
    };

    const getFieldError = (field) => {
      const shell = ensureValidationShell(field);
      let error = shell.querySelector(".field-error");
      if (!error) {
        error = document.createElement("small");
        error.className = "field-error";
        error.id = `field-error-${Math.random().toString(36).slice(2)}`;
        shell.appendChild(error);
        field.setAttribute("aria-describedby", error.id);
      }
      return error;
    };

    const shouldValidateField = (field) => {
      return !field.disabled && !["button", "submit", "reset", "hidden", "checkbox", "radio"].includes(field.type);
    };

    const validateField = (field, force = false) => {
      if (!shouldValidateField(field)) return true;
      const error = getFieldError(field);
      const message = getValidationMessage(field);
      const shouldShow = force || field.dataset.touched === "true" || Boolean(field.value.trim());
      field.classList.toggle("is-invalid", Boolean(message) && shouldShow);
      field.classList.toggle("is-valid", !message && Boolean(field.value.trim()));
      field.setAttribute("aria-invalid", Boolean(message) && shouldShow ? "true" : "false");
      error.textContent = shouldShow ? message : "";
      return !message;
    };

    const getValidationFields = (container) => {
      return Array.from(container.querySelectorAll("input, textarea, select")).filter(shouldValidateField);
    };

    const validateContainer = (container, force = true) => {
      const fields = getValidationFields(container);
      return fields.reduce((isValid, field) => validateField(field, force) && isValid, true);
    };

    const clearValidationState = (container) => {
      getValidationFields(container).forEach((field) => {
        field.dataset.touched = "false";
        field.classList.remove("is-valid", "is-invalid");
        field.setAttribute("aria-invalid", "false");
        const error = field.closest(".field-shell")?.querySelector(".field-error");
        if (error) error.textContent = "";
      });
    };

    const initLiveValidation = (scope = document) => {
      scope.querySelectorAll("form, .cta-form").forEach((container) => {
        if (container.tagName === "FORM") container.setAttribute("novalidate", "");
        getValidationFields(container).forEach((field) => {
          if (field.dataset.liveValidationReady === "true") return;
          field.dataset.liveValidationReady = "true";
          ensureValidationShell(field);
          field.addEventListener("input", () => {
            field.dataset.touched = "true";
            validateField(field);
          });
          field.addEventListener("change", () => {
            field.dataset.touched = "true";
            validateField(field);
          });
          field.addEventListener("blur", () => {
            field.dataset.touched = "true";
            validateField(field, true);
          });
        });

        if (container.tagName === "FORM" && container.dataset.liveSubmitReady !== "true") {
          container.dataset.liveSubmitReady = "true";
          container.addEventListener("submit", (event) => {
            if (!validateContainer(container, true)) {
              event.preventDefault();
              event.stopImmediatePropagation();
              container.querySelector(".is-invalid")?.focus();
            }
          }, true);
        }
      });
    };

    initLiveValidation();

    document.querySelectorAll(".live-location-btn").forEach((button) => {
      const contactSection = button.closest(".contact-section");
      const status = contactSection?.querySelector(".live-location-status");
      const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shopLocation.query)}`;

      button.addEventListener("click", () => {
        if (!navigator.geolocation) {
          if (status) status.textContent = "Location access is not available here. Opening shop location on Google Maps.";
          window.open(fallbackUrl, "_blank", "noopener,noreferrer");
          return;
        }

        button.disabled = true;
        if (status) status.textContent = "Getting your current location...";

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${shopLocation.lat},${shopLocation.lng}&travelmode=driving`;
            if (status) status.textContent = "Opening live directions from your current location.";
            button.disabled = false;
            window.open(directionsUrl, "_blank", "noopener,noreferrer");
          },
          () => {
            if (status) status.textContent = "Location permission was not allowed. Opening the shop location instead.";
            button.disabled = false;
            window.open(fallbackUrl, "_blank", "noopener,noreferrer");
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      });
    });

    document.querySelectorAll(".contact-form").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        sendPrompt(`Contact request from ${formData.get("name")} (${formData.get("phone")}, ${formData.get("email")}). Type: ${formData.get("requestType")}. Branch: ${formData.get("branch")}. Date/time: ${formData.get("date") || "not set"} ${formData.get("time") || ""}. People/quantity: ${formData.get("guests") || "not set"}. Flavour: ${formData.get("flavour") || "not set"}. Budget: ${formData.get("budget") || "not set"}. Address: ${formData.get("address") || "not set"}. Message: ${formData.get("message")}`);
        form.reset();
        clearValidationState(form);
        showMessage("Message sent successfully");
      });
    });

    document.querySelectorAll(".cta-form").forEach((form) => {
      const emailInput = form.querySelector("input[type='email']");
      const submitButton = form.querySelector("button");
      const successMessage = form.parentElement?.querySelector(".cta-success");

      emailInput?.addEventListener("input", () => {
        successMessage?.classList.remove("show");
        if (successMessage) successMessage.textContent = "";
      });

      submitButton?.addEventListener("click", () => {
        if (!validateContainer(form, true)) {
          successMessage?.classList.remove("show");
          if (successMessage) successMessage.textContent = "";
          emailInput?.focus();
          return;
        }

        const email = emailInput.value.trim();
        sendPrompt(`Newsletter signup from ${email}`);
        emailInput.value = "";
        clearValidationState(form);
        if (successMessage) {
          successMessage.textContent = "Success! Sweet deals will reach your inbox soon.";
          successMessage.classList.add("show");
        }
        showMessage("Successfully joined the club");
      });
    });

    const getCart = () => JSON.parse(localStorage.getItem(cartKey) || "[]");
    const saveCart = (cart) => localStorage.setItem(cartKey, JSON.stringify(cart));
    const getWishlist = () => JSON.parse(localStorage.getItem(wishlistKey) || "[]");
    const saveWishlist = (items) => localStorage.setItem(wishlistKey, JSON.stringify(items));
    const heartIcon = `
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 1 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"></path>
      </svg>
    `;
    const bagIcon = `
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path d="M7 8h10l1 12H6L7 8Z"></path>
        <path d="M9 8a3 3 0 0 1 6 0"></path>
      </svg>
    `;
    const parsePrice = (price) => Number(String(price).match(/\d+/)?.[0] || 0);
    const formatPrice = (amount) => `₹${amount}`;
    const toppingAdjustmentOptions = ["Chocolate syrup", "Sprinkles"];

    const getFlavorDetails = (card) => ({
      name: card.querySelector(".flavor-name")?.textContent?.trim() || "Ice cream",
      price: card.querySelector(".flavor-price")?.textContent?.trim() || "Price on request",
      desc: card.querySelector(".flavor-desc")?.textContent?.trim() || "",
      image: card.querySelector(".flavor-photo")?.src || ""
    });

    const getFlavorDetailsByName = (name) => {
      const card = Array.from(document.querySelectorAll(".flavor-card")).find((item) => {
        return item.querySelector(".flavor-name")?.textContent?.trim() === name;
      });

      if (card) return getFlavorDetails(card);
      return {
        name,
        price: "Price on request",
        desc: "A saved Scoops & Dreams favourite.",
        image: ""
      };
    };

    const getCartScoopCount = (items) => items.reduce((total, item) => total + (Number(item.options?.scoopCount || 1) * item.quantity), 0);
    const hasToppingAdjustment = (items) => getCartScoopCount(items) >= 2;
    const getItemDiscount = (item, adjustmentActive) => {
      if (!adjustmentActive || !item.options?.toppings?.length) return 0;
      const hasAdjustedTopping = item.options.toppings.some((topping) => toppingAdjustmentOptions.includes(topping));
      return hasAdjustedTopping ? Math.min(...item.options.toppings.filter((topping) => toppingAdjustmentOptions.includes(topping)).map((topping) => toppingPrices[topping])) : 0;
    };
    const getItemUnitPrice = (item) => item.unitPrice || parsePrice(item.price);
    const getItemTotal = (item, adjustmentActive = false) => Math.max(0, getItemUnitPrice(item) - getItemDiscount(item, adjustmentActive)) * item.quantity;
    const getCartTotal = (items) => {
      const adjustmentActive = hasToppingAdjustment(items);
      return items.reduce((total, item) => total + getItemTotal(item, adjustmentActive), 0);
    };
    const getOptionsSummary = (item) => {
      if (!item.options) return "";
      const toppings = item.options.toppings?.length ? item.options.toppings.join(", ") : "No toppings";
      return `${item.options.serving} · ${item.options.scoopCount || 1} scoop${(item.options.scoopCount || 1) > 1 ? "s" : ""} · ${toppings} · Pay: ${item.options.payment || "GPay"}`;
    };
    const getCartSignature = (details) => JSON.stringify({
      name: details.name,
      serving: details.options?.serving || "Cup",
      scoopCount: Number(details.options?.scoopCount || 1),
      toppings: [...(details.options?.toppings || [])].sort(),
      payment: details.options?.payment || "GPay"
    });
    const shouldOpenGPayWhatsapp = (items) => items.some((item) => item.options?.payment === "GPay");
    const openGPayWhatsapp = ({ items, total, name, phone, address }) => {
      const orderSummary = items.map((item) => `${item.quantity} x ${item.name}${getOptionsSummary(item) ? ` (${getOptionsSummary(item)})` : ""}`).join(", ");
      const message = encodeURIComponent(`Hi Scoops & Dreams! I placed an order with GPay payment.\n\nOrder: ${orderSummary}\nTotal: ${total}\nName: ${name}\nPhone: ${phone}\nAddress: ${address}\n\nPlease share the GPay payment details.`);
      window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank", "noopener,noreferrer");
    };

    document.querySelectorAll("button.nav-btn").forEach((button) => {
      button.textContent = "Order Now";
      button.setAttribute("aria-label", "View ice cream flavours");

      let actions = button.parentElement?.classList.contains("nav-actions") ? button.parentElement : null;
      if (!actions) {
        actions = document.createElement("div");
        actions.className = "nav-actions";
        button.insertAdjacentElement("beforebegin", actions);
        actions.appendChild(button);
      }

      if (!actions.querySelector(".nav-wishlist-btn")) {
        const wishlistButton = document.createElement("button");
        wishlistButton.className = "nav-icon-btn nav-wishlist-btn";
        wishlistButton.type = "button";
        wishlistButton.setAttribute("aria-label", "Open wishlist");
        wishlistButton.innerHTML = `
          ${heartIcon}
          <span class="nav-icon-count nav-wishlist-count is-empty">0</span>
        `;
        actions.appendChild(wishlistButton);
      }

      if (!actions.querySelector(".nav-bag-btn")) {
        const bagButton = document.createElement("button");
        bagButton.className = "nav-icon-btn nav-bag-btn";
        bagButton.type = "button";
        bagButton.setAttribute("aria-label", "Open cart");
        bagButton.innerHTML = `
          ${bagIcon}
          <span class="nav-icon-count nav-bag-count is-empty">0</span>
        `;
        actions.appendChild(bagButton);
      }
    });

    const wishlistModal = document.createElement("div");
    wishlistModal.className = "wishlist-modal";
    wishlistModal.innerHTML = `
      <div class="wishlist-panel" role="dialog" aria-modal="true" aria-label="Wishlist">
        <button class="wishlist-close" type="button" aria-label="Close wishlist">×</button>
        <p class="section-label">Wishlist</p>
        <h2 class="cart-title">Saved scoops</h2>
        <div class="wishlist-items"></div>
        <div class="cart-actions">
          <button class="btn-outline wishlist-clear" type="button">Clear Wishlist</button>
        </div>
      </div>
    `;
    document.body.appendChild(wishlistModal);

    const cartModal = document.createElement("div");
    cartModal.className = "cart-modal";
    cartModal.innerHTML = `
      <div class="cart-panel" role="dialog" aria-modal="true" aria-label="Order cart">
        <button class="cart-close" type="button" aria-label="Close cart">×</button>
        <aside class="cart-shop-card" aria-label="Shop details">
          <img src="https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?auto=format&fit=crop&w=700&q=80" alt="Scoops and Dreams ice cream shop counter">
          <div class="cart-shop-info">
            <span>Fresh today</span>
            <h3>Scoops & Dreams</h3>
            <p>Anna Nagar shop open till 10:30 PM. Pickup and delivery available.</p>
          </div>
        </aside>
        <div class="cart-main">
          <div class="cart-view cart-list-view">
            <p class="section-label">Your Cart</p>
            <h2 class="cart-title">Scoops ready to order</h2>
            <p class="cart-help">Select the scoops you want to order now, or order the full cart.</p>
            <div class="cart-items"></div>
            <div class="cart-total"></div>
            <div class="cart-actions">
              <button class="btn-outline cart-clear" type="button">Clear</button>
              <button class="btn-outline cart-selected" type="button">Order Selected</button>
              <button class="btn-primary cart-all" type="button">Order All</button>
            </div>
          </div>
          <form class="cart-view location-form">
            <p class="section-label">Delivery Details</p>
            <h2 class="cart-title">Where should we bring it?</h2>
            <input class="cta-input" name="name" type="text" placeholder="Full name" required>
            <input class="cta-input" name="phone" type="tel" placeholder="Phone number" required>
            <input class="cta-input" name="address" type="text" placeholder="Delivery address" required>
            <input class="cta-input" name="landmark" type="text" placeholder="Landmark">
            <div class="cart-actions">
              <button class="btn-outline cart-back" type="button">Back to cart</button>
              <button class="btn-primary" type="submit">Place Order</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(cartModal);
    initLiveValidation(cartModal);

    const cartItems = cartModal.querySelector(".cart-items");
    const cartTotal = cartModal.querySelector(".cart-total");
    const listView = cartModal.querySelector(".cart-list-view");
    const locationForm = cartModal.querySelector(".location-form");
    const wishlistItems = wishlistModal.querySelector(".wishlist-items");

    const updateWishlistCount = () => {
      const count = getWishlist().length;
      document.querySelectorAll(".nav-wishlist-btn").forEach((button) => {
        const countBadge = button.querySelector(".nav-wishlist-count");
        button.setAttribute("aria-label", count ? `Open wishlist with ${count} items` : "Open wishlist");
        if (!countBadge) return;
        countBadge.textContent = count;
        countBadge.classList.toggle("is-empty", !count);
      });
    };

    const renderWishlist = () => {
      const wishlist = getWishlist();
      if (!wishlist.length) {
        wishlistItems.innerHTML = `<p class="empty-cart">Your wishlist is empty. Tap a heart on any flavour.</p>`;
        wishlistModal.querySelector(".wishlist-clear").disabled = true;
      } else {
        wishlistItems.innerHTML = wishlist.map((name) => `
          <button class="wishlist-item" type="button" data-wishlist-flavor="${name}">
            <span>${heartIcon}</span>
            <strong>${name}</strong>
          </button>
        `).join("");
        wishlistModal.querySelector(".wishlist-clear").disabled = false;
      }
      updateWishlistCount();
    };

    const openWishlist = () => {
      renderWishlist();
      wishlistModal.classList.add("open");
    };

    const updateCartCount = () => {
      const count = getCart().reduce((total, item) => total + item.quantity, 0);
      document.querySelectorAll(".nav-bag-btn").forEach((button) => {
        const countBadge = button.querySelector(".nav-bag-count");
        button.setAttribute("aria-label", count ? `Open cart with ${count} items` : "Open cart");
        if (!countBadge) return;
        countBadge.textContent = count;
        countBadge.classList.toggle("is-empty", !count);
      });
    };

    const renderCart = () => {
      const cart = getCart();
      const adjustmentActive = hasToppingAdjustment(cart);
      if (!cart.length) {
        cartItems.innerHTML = `<p class="empty-cart">Your cart is empty. Add a scoop first.</p>`;
        cartTotal.innerHTML = "";
        cartModal.querySelector(".cart-selected").disabled = true;
        cartModal.querySelector(".cart-all").disabled = true;
      } else {
        cartItems.innerHTML = cart.map((item, index) => `
          <div class="cart-item">
            <label class="cart-select">
              <input type="checkbox" data-cart-select data-index="${index}" ${item.selected === false ? "" : "checked"}>
              <span>
                <strong>${item.name}</strong>
                <small>${getOptionsSummary(item) || "Classic scoop"}</small>
                <small>${formatPrice(getItemUnitPrice(item))} each · ${formatPrice(getItemTotal(item, adjustmentActive))}</small>
              </span>
            </label>
            <div class="cart-qty">
              <button type="button" data-cart-action="minus" data-index="${index}">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-cart-action="plus" data-index="${index}">+</button>
            </div>
          </div>
        `).join("");
        cartTotal.innerHTML = `
          <span>Total</span>
          <strong>${formatPrice(getCartTotal(cart))}</strong>
        `;
        const hasSelected = cart.some((item) => item.selected !== false);
        cartModal.querySelector(".cart-selected").disabled = !hasSelected;
        cartModal.querySelector(".cart-all").disabled = false;
      }
      updateCartCount();
    };

    const openCart = (showForm = false) => {
      renderCart();
      cartModal.classList.add("open");
      listView.classList.toggle("is-hidden", showForm);
      locationForm.classList.toggle("is-visible", showForm);
    };

    const addToCart = (details) => {
      const cart = getCart();
      const signature = getCartSignature(details);
      const existingItem = cart.find((item) => (item.signature || getCartSignature(item)) === signature);
      if (existingItem) {
        existingItem.quantity += 1;
        existingItem.selected = true;
        existingItem.signature = signature;
      } else {
        cart.push({ ...details, signature, quantity: 1, selected: true });
      }
      saveCart(cart);
      renderCart();
      showMessage(`${details.name} added to cart`);
    };

    const flavorImages = {
      "Strawberry Dream": "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=900&q=80",
      "Mint Chip Bliss": "https://images.unsplash.com/photo-1592864042311-a3babede6944?auto=format&fit=crop&w=900&q=80",
      "Dark Choco Fudge": "https://images.unsplash.com/photo-1618923850107-d1a234d7a73a?auto=format&fit=crop&w=900&q=80",
      "Madagascar Vanilla": "https://images.unsplash.com/photo-1563911031973-b8a624fe1bb2?auto=format&fit=crop&w=900&q=80",
      "Blueberry Cheesecake": "https://images.unsplash.com/photo-1684135347630-82c37ed5c7b8?auto=format&fit=crop&w=900&q=80",
      "Mango Lassi Swirl": "https://images.unsplash.com/photo-1591677445539-840cc64705f3?auto=format&fit=crop&w=900&q=80",
      "Cookies & Cream": "https://images.unsplash.com/photo-1642646669923-074199898e3c?auto=format&fit=crop&w=900&q=80",
      "Salted Caramel": "https://images.unsplash.com/photo-1558586538-5d88218be34c?auto=format&fit=crop&w=900&q=80",
      "Pistachio Rose": "https://images.unsplash.com/photo-1603736029103-dafad0eb0906?auto=format&fit=crop&w=900&q=80",
      "Watermelon Cooler": "https://images.unsplash.com/photo-1572837663132-76c0ccd9cb6f?auto=format&fit=crop&w=900&q=80",
      "Mocha Brownie": "https://images.unsplash.com/photo-1618923850107-d1a234d7a73a?auto=format&fit=crop&w=900&q=80",
      "Taro Coconut Dream": "https://images.unsplash.com/photo-1495121482123-ea92d0a1df0d?auto=format&fit=crop&w=900&q=80"
    };

    const toppingPrices = {
      "Chocolate syrup": 20,
      "Caramel syrup": 20,
      Nuts: 25,
      Sprinkles: 15
    };

    const detailModal = document.createElement("div");
    detailModal.className = "detail-modal";
    detailModal.innerHTML = `
      <div class="detail-panel" role="dialog" aria-modal="true" aria-label="Flavour details">
        <button class="detail-close" type="button" aria-label="Close details">×</button>
        <img class="detail-image" alt="">
        <div class="detail-body">
          <p class="section-label">Build Your Scoop</p>
          <h2 class="detail-title"></h2>
          <p class="detail-desc"></p>
          <div class="detail-meta">
            <span class="detail-price"></span>
            <span>Allergy: contains milk. Nuts optional.</span>
          </div>
          <div class="option-group">
            <span class="option-label">Serve in</span>
            <label><input type="radio" name="serving" value="Cup" checked> Cup</label>
            <label><input type="radio" name="serving" value="Cone"> Cone</label>
          </div>
          <div class="option-group scoop-builder-row">
            <span class="option-label">Scoops</span>
            <div class="scoop-stepper">
              <button type="button" data-scoop-step="-1" aria-label="Remove one scoop">−</button>
              <input name="scoopCount" type="number" min="1" max="5" value="1" aria-label="Scoop count">
              <button type="button" data-scoop-step="1" aria-label="Add one scoop">+</button>
            </div>
            <small>Build up to 5 scoops in one cup or cone.</small>
          </div>
          <div class="option-group">
            <span class="option-label">Add-ons</span>
            <label><input type="checkbox" name="topping" value="Chocolate syrup"> Chocolate syrup (+₹20)</label>
            <label><input type="checkbox" name="topping" value="Caramel syrup"> Caramel syrup (+₹20)</label>
            <label><input type="checkbox" name="topping" value="Nuts"> Nuts (+₹25)</label>
            <label><input type="checkbox" name="topping" value="Sprinkles"> Sprinkles (+₹15 with 2 scoops)</label>
          </div>
          <div class="option-group payment-options">
            <span class="option-label">Payment</span>
            <label><input type="radio" name="payment" value="GPay" checked> GPay</label>
            <label><input type="radio" name="payment" value="Cash on Delivery"> Cash on Delivery</label>
          </div>
          <div class="detail-total">
            <span>Total</span>
            <strong></strong>
          </div>
          <div class="detail-actions">
            <button class="btn-outline detail-add" type="button">Add to Cart</button>
            <button class="btn-primary detail-buy" type="button">Buy Now</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(detailModal);

    let activeFlavor = null;

    const getCustomizerSelection = () => {
      const serving = detailModal.querySelector("input[name='serving']:checked")?.value || "Cup";
      const scoopCount = Math.min(5, Math.max(1, Number(detailModal.querySelector("input[name='scoopCount']").value) || 1));
      const toppings = Array.from(detailModal.querySelectorAll("input[name='topping']:checked")).map((input) => input.value);
      const payment = detailModal.querySelector("input[name='payment']:checked")?.value || "GPay";
      const addonTotal = toppings.reduce((total, topping) => total + toppingPrices[topping], 0);
      return { serving, scoopCount, toppings, payment, addonTotal };
    };

    const updateDetailTotal = () => {
      if (!activeFlavor) return;
      const selection = getCustomizerSelection();
      detailModal.querySelector("input[name='scoopCount']").value = selection.scoopCount;
      detailModal.querySelector(".detail-total strong").textContent = formatPrice((activeFlavor.basePrice * selection.scoopCount) + selection.addonTotal);
    };

    const buildCartDetails = () => {
      const selection = getCustomizerSelection();
      const unitPrice = (activeFlavor.basePrice * selection.scoopCount) + selection.addonTotal;
      return {
        name: activeFlavor.name,
        price: `${formatPrice(unitPrice)} / item`,
        basePrice: activeFlavor.basePrice,
        unitPrice,
        options: {
          serving: selection.serving,
          scoopCount: selection.scoopCount,
          toppings: selection.toppings,
          payment: selection.payment
        }
      };
    };

    const openFlavorDetails = (details, mode = "view") => {
      activeFlavor = {
        ...details,
        basePrice: parsePrice(details.price)
      };
      detailModal.querySelector(".detail-image").src = details.image || flavorImages[details.name] || "assets/ice-cream-card.svg";
      detailModal.querySelector(".detail-image").alt = `${details.name} ice cream`;
      detailModal.querySelector(".detail-title").textContent = details.name;
      detailModal.querySelector(".detail-desc").textContent = details.desc;
      detailModal.querySelector(".detail-price").textContent = details.price;
      detailModal.querySelector("input[value='Cup']").checked = true;
      detailModal.querySelector("input[value='GPay']").checked = true;
      detailModal.querySelector("input[name='scoopCount']").value = "1";
      detailModal.querySelectorAll("input[name='topping']").forEach((input) => { input.checked = false; });
      detailModal.dataset.mode = mode;
      updateDetailTotal();
      detailModal.classList.add("open");
    };

    detailModal.addEventListener("change", updateDetailTotal);
    detailModal.querySelector("input[name='scoopCount']").addEventListener("input", updateDetailTotal);
    detailModal.querySelectorAll("[data-scoop-step]").forEach((button) => {
      button.addEventListener("click", () => {
        const input = detailModal.querySelector("input[name='scoopCount']");
        input.value = Math.min(5, Math.max(1, Number(input.value || 1) + Number(button.dataset.scoopStep)));
        updateDetailTotal();
      });
    });
    detailModal.querySelector(".detail-close").addEventListener("click", () => detailModal.classList.remove("open"));
    detailModal.addEventListener("click", (event) => {
      if (event.target === detailModal) detailModal.classList.remove("open");
    });
    detailModal.querySelector(".detail-add").addEventListener("click", () => {
      if (!activeFlavor) return;
      addToCart(buildCartDetails());
      detailModal.classList.remove("open");
    });
    detailModal.querySelector(".detail-buy").addEventListener("click", () => {
      if (!activeFlavor) return;
      const item = buildCartDetails();
      addToCart(item);
      checkoutMode = "direct";
      checkoutItems = getCart().filter((cartItem) => cartItem.signature === getCartSignature(item));
      detailModal.classList.remove("open");
      openCart(true);
    });

    document.querySelectorAll(".flavor-card").forEach((card) => {
      const flavorName = getFlavorDetails(card).name;

      if (!card.querySelector(".flavor-photo")) {
        const photo = document.createElement("img");
        photo.className = "flavor-photo";
        photo.src = flavorImages[flavorName] || "assets/ice-cream-card.svg";
        photo.alt = `${flavorName} ice cream`;
        photo.loading = "lazy";
        card.insertAdjacentElement("afterbegin", photo);
      }

      if (!card.querySelector(".wishlist-btn")) {
        const wishlistButton = document.createElement("button");
        wishlistButton.className = "wishlist-btn";
        wishlistButton.type = "button";
        wishlistButton.setAttribute("aria-label", `Add ${flavorName} to wishlist`);
        wishlistButton.innerHTML = heartIcon;
        card.insertAdjacentElement("afterbegin", wishlistButton);
      }

      const wishlistButton = card.querySelector(".wishlist-btn");
      const refreshWishlistButton = () => {
        const isSaved = getWishlist().includes(flavorName);
        wishlistButton.classList.toggle("active", isSaved);
        wishlistButton.innerHTML = heartIcon;
        wishlistButton.setAttribute("aria-label", `${isSaved ? "Remove" : "Add"} ${flavorName} ${isSaved ? "from" : "to"} wishlist`);
        updateWishlistCount();
      };
      refreshWishlistButton();

      wishlistButton.addEventListener("click", (event) => {
        event.stopPropagation();
        const wishlist = getWishlist();
        const isSaved = wishlist.includes(flavorName);
        const nextWishlist = isSaved ? wishlist.filter((item) => item !== flavorName) : [...wishlist, flavorName];
        saveWishlist(nextWishlist);
        refreshWishlistButton();
        showMessage(isSaved ? `${flavorName} removed from wishlist` : `${flavorName} saved to wishlist`);
      });

      const addButton = card.querySelector(".add-btn");
      if (!addButton || card.querySelector(".buy-btn")) return;

      card.addEventListener("click", () => {
        openFlavorDetails(getFlavorDetails(card), "view");
      });

      addButton.addEventListener("click", (event) => {
        event.stopPropagation();
        openFlavorDetails(getFlavorDetails(card), "add");
      });

      const buyButton = document.createElement("button");
      buyButton.className = "buy-btn";
      buyButton.type = "button";
      buyButton.textContent = "Buy Now";
      buyButton.addEventListener("click", (event) => {
        event.stopPropagation();
        openFlavorDetails(getFlavorDetails(card), "buy");
      });

      addButton.insertAdjacentElement("afterend", buyButton);
    });

    document.querySelectorAll("button.nav-btn").forEach((button) => {
      button.addEventListener("click", () => {
        window.location.href = "flavours.html";
      });
    });

    document.querySelectorAll("button.nav-bag-btn").forEach((button) => {
      button.addEventListener("click", () => openCart(false));
    });

    document.querySelectorAll("button.nav-wishlist-btn").forEach((button) => {
      button.addEventListener("click", openWishlist);
    });

    wishlistModal.querySelector(".wishlist-close").addEventListener("click", () => {
      wishlistModal.classList.remove("open");
    });

    wishlistModal.addEventListener("click", (event) => {
      if (event.target === wishlistModal) wishlistModal.classList.remove("open");
    });

    wishlistModal.querySelector(".wishlist-clear").addEventListener("click", () => {
      saveWishlist([]);
      document.querySelectorAll(".wishlist-btn").forEach((button) => {
        const flavorName = button.closest(".flavor-card")?.querySelector(".flavor-name")?.textContent?.trim() || "flavour";
        button.classList.remove("active");
        button.innerHTML = heartIcon;
        button.setAttribute("aria-label", `Add ${flavorName} to wishlist`);
      });
      renderWishlist();
      showMessage("Wishlist cleared");
    });

    wishlistItems.addEventListener("click", (event) => {
      const wishlistItem = event.target.closest("[data-wishlist-flavor]");
      if (!wishlistItem) return;
      wishlistModal.classList.remove("open");
      openFlavorDetails(getFlavorDetailsByName(wishlistItem.dataset.wishlistFlavor), "view");
    });

    cartModal.querySelector(".cart-close").addEventListener("click", () => {
      cartModal.classList.remove("open");
    });

    cartModal.addEventListener("click", (event) => {
      if (event.target === cartModal) cartModal.classList.remove("open");
    });

    cartItems.addEventListener("click", (event) => {
      const selectInput = event.target.closest("[data-cart-select]");
      if (selectInput) {
        const cart = getCart();
        const index = Number(selectInput.dataset.index);
        if (!cart[index]) return;
        cart[index].selected = selectInput.checked;
        saveCart(cart);
        renderCart();
        return;
      }

      const actionButton = event.target.closest("[data-cart-action]");
      if (!actionButton) return;

      const cart = getCart();
      const index = Number(actionButton.dataset.index);
      if (!cart[index]) return;

      if (actionButton.dataset.cartAction === "plus") {
        cart[index].quantity += 1;
      } else {
        cart[index].quantity -= 1;
        if (cart[index].quantity <= 0) cart.splice(index, 1);
      }

      saveCart(cart);
      renderCart();
    });

    cartModal.querySelector(".cart-clear").addEventListener("click", () => {
      saveCart([]);
      renderCart();
    });

    cartModal.querySelector(".cart-selected").addEventListener("click", () => {
      checkoutMode = "selected";
      checkoutItems = getCart().filter((item) => item.selected !== false);
      if (!checkoutItems.length) return;
      listView.classList.add("is-hidden");
      locationForm.classList.add("is-visible");
    });

    cartModal.querySelector(".cart-all").addEventListener("click", () => {
      checkoutMode = "all";
      checkoutItems = getCart();
      if (!checkoutItems.length) return;
      listView.classList.add("is-hidden");
      locationForm.classList.add("is-visible");
    });

    cartModal.querySelector(".cart-back").addEventListener("click", () => {
      listView.classList.remove("is-hidden");
      locationForm.classList.remove("is-visible");
    });

    locationForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(locationForm);
      const orderSummary = checkoutItems.map((item) => `${item.quantity} x ${item.name}${getOptionsSummary(item) ? ` (${getOptionsSummary(item)})` : ""}`).join(", ");
      const orderTotal = formatPrice(getCartTotal(checkoutItems));
      sendPrompt(`Order placed for ${orderSummary}. Total ${orderTotal}. Deliver to ${formData.get("name")}, ${formData.get("phone")}, ${formData.get("address")}.`);
      if (shouldOpenGPayWhatsapp(checkoutItems)) {
        openGPayWhatsapp({
          items: checkoutItems,
          total: orderTotal,
          name: formData.get("name"),
          phone: formData.get("phone"),
          address: formData.get("address")
        });
      }
      if (checkoutMode === "all") {
        saveCart([]);
      } else if (checkoutMode === "direct") {
        const orderedSignatures = checkoutItems.map((item) => item.signature || getCartSignature(item));
        saveCart(getCart().filter((item) => !orderedSignatures.includes(item.signature || getCartSignature(item))));
      } else {
        saveCart(getCart().filter((item) => item.selected === false));
      }
      checkoutItems = [];
      locationForm.reset();
      clearValidationState(locationForm);
      renderCart();
      cartModal.classList.remove("open");
      showMessage("Order placed successfully");
    });

    const orderSection = document.querySelector(".order-section");
    if (orderSection) {
      const orderItems = orderSection.querySelector(".order-items");
      const orderList = orderSection.querySelector(".order-list");
      const orderForm = orderSection.querySelector(".order-form");
      const orderProceed = orderSection.querySelector(".order-proceed");

      const renderOrderPage = () => {
        const cart = getCart();
        if (!cart.length) {
          orderItems.innerHTML = `<p class="empty-cart">Your cart is empty. Add a scoop from our collection first.</p>`;
          orderProceed.disabled = true;
        } else {
          orderItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
              <div>
                <strong>${item.name}</strong>
                <small>${getOptionsSummary(item) || "Classic scoop"}</small>
                <small>${formatPrice(getItemUnitPrice(item))} each · ${formatPrice(getItemTotal(item, hasToppingAdjustment(cart)))}</small>
              </div>
              <div class="cart-qty">
                <button type="button" data-order-action="minus" data-index="${index}">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-order-action="plus" data-index="${index}">+</button>
              </div>
            </div>
          `).join("");
          orderProceed.disabled = false;
        }
        updateCartCount();
      };

      orderItems.addEventListener("click", (event) => {
        const actionButton = event.target.closest("[data-order-action]");
        if (!actionButton) return;

        const cart = getCart();
        const index = Number(actionButton.dataset.index);
        if (!cart[index]) return;

        if (actionButton.dataset.orderAction === "plus") {
          cart[index].quantity += 1;
        } else {
          cart[index].quantity -= 1;
          if (cart[index].quantity <= 0) cart.splice(index, 1);
        }

        saveCart(cart);
        renderOrderPage();
      });

      orderSection.querySelector(".order-clear").addEventListener("click", () => {
        saveCart([]);
        renderOrderPage();
      });

      orderProceed.addEventListener("click", () => {
        if (!getCart().length) return;
        orderList.classList.add("is-hidden");
        orderForm.classList.add("is-visible");
      });

      orderSection.querySelector(".order-back").addEventListener("click", () => {
        orderList.classList.remove("is-hidden");
        orderForm.classList.remove("is-visible");
      });

      orderForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(orderForm);
        const cart = getCart();
        const orderSummary = cart.map((item) => `${item.quantity} x ${item.name}${getOptionsSummary(item) ? ` (${getOptionsSummary(item)})` : ""}`).join(", ");
        const orderTotal = formatPrice(getCartTotal(cart));
        sendPrompt(`Order placed for ${orderSummary}. Total ${orderTotal}. Deliver to ${formData.get("name")}, ${formData.get("phone")}, ${formData.get("address")}.`);
        if (shouldOpenGPayWhatsapp(cart)) {
          openGPayWhatsapp({
            items: cart,
            total: orderTotal,
            name: formData.get("name"),
            phone: formData.get("phone"),
            address: formData.get("address")
          });
        }
        saveCart([]);
        orderForm.reset();
        clearValidationState(orderForm);
        orderForm.classList.remove("is-visible");
        orderList.classList.remove("is-hidden");
        renderOrderPage();
      });

      renderOrderPage();
    }

    updateCartCount();
    updateWishlistCount();

    document.addEventListener("mousemove", (event) => {
      if (!cursor || !trail) return;
      cursor.style.left = event.clientX + "px";
      cursor.style.top = event.clientY + "px";
      setTimeout(() => {
        trail.style.left = event.clientX + "px";
        trail.style.top = event.clientY + "px";
      }, 120);
    });

    document.querySelectorAll("button, a").forEach((element) => {
      element.addEventListener("mouseenter", () => {
        if (cursor) cursor.style.transform = "translate(-50%,-50%) scale(1.8)";
      });
      element.addEventListener("mouseleave", () => {
        if (cursor) cursor.style.transform = "translate(-50%,-50%) scale(1)";
      });
    });

    const colors = ["#ff6b8a", "#a8e6cf", "#d4baff", "#fff0c2", "#b3e5fc", "#ffd6d6"];
    document.addEventListener("click", (event) => {
      for (let i = 0; i < 8; i++) {
        const sprinkle = document.createElement("div");
        sprinkle.className = "sprinkle";
        sprinkle.style.cssText = `left:${event.clientX + (-20 + Math.random() * 40)}px;top:${event.clientY - 10}px;width:${4 + Math.random() * 6}px;height:${8 + Math.random() * 10}px;background:${colors[Math.floor(Math.random() * colors.length)]};transform:rotate(${Math.random() * 360}deg);animation-delay:${Math.random() * 0.2}s;`;
        document.body.appendChild(sprinkle);
        setTimeout(() => sprinkle.remove(), 1200);
      }
    });

    const emojiList = ["🍓", "🌿", "🍫", "🌼", "🫐", "🥭", "🍦", "🧁", "🍰", "🍬"];
    const container = document.getElementById("scoopContainer");

    setInterval(() => {
      if (!container) return;
      const scoop = document.createElement("div");
      scoop.className = "scoop";
      const size = 20 + Math.random() * 30;
      scoop.style.cssText = `left:${Math.random() * 100}%;font-size:${size}px;animation-duration:${6 + Math.random() * 6}s;`;
      scoop.textContent = emojiList[Math.floor(Math.random() * emojiList.length)];
      container.appendChild(scoop);
      setTimeout(() => scoop.remove(), 12000);
    }, 800);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    }, { threshold: 0.15 });

    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

    const filterButtons = document.querySelectorAll(".filter-btn");
    const flavorCards = document.querySelectorAll(".flavor-card");

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selectedFilter = button.dataset.filter;
        filterButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");

        flavorCards.forEach((card) => {
          const categories = (card.dataset.category || "").split(" ");
          const shouldShow = selectedFilter === "all" || categories.includes(selectedFilter);
          card.classList.toggle("is-hidden", !shouldShow);
        });
      });
    });

    const galleryFilters = document.querySelectorAll(".gallery-filter");
    const galleryCards = Array.from(document.querySelectorAll(".gallery-card"));
    const galleryMore = document.querySelector(".gallery-more");
    let galleryFilter = "all";
    let visibleGalleryCount = 8;

    const renderGallery = () => {
      const matchingCards = galleryCards.filter((card) => {
        const categories = (card.dataset.galleryCategory || "").split(" ");
        return galleryFilter === "all" || categories.includes(galleryFilter);
      });

      galleryCards.forEach((card) => card.classList.add("is-hidden"));
      matchingCards.slice(0, visibleGalleryCount).forEach((card) => {
        card.classList.remove("is-hidden");
      });

      if (galleryMore) {
        galleryMore.classList.toggle("is-hidden", matchingCards.length <= visibleGalleryCount);
      }
    };

    if (galleryCards.length) {
      renderGallery();
    }

    galleryFilters.forEach((button) => {
      button.addEventListener("click", () => {
        galleryFilter = button.dataset.galleryFilter;
        visibleGalleryCount = 8;
        galleryFilters.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        renderGallery();
      });
    });

    if (galleryMore) {
      galleryMore.addEventListener("click", () => {
        visibleGalleryCount += 4;
        renderGallery();
      });
    }

    const waffle = document.querySelector(".waffle-circle");
    if (waffle) {
      waffle.addEventListener("mouseenter", () => { waffle.style.animationPlayState = "paused"; });
      waffle.addEventListener("mouseleave", () => { waffle.style.animationPlayState = "running"; });
    }
