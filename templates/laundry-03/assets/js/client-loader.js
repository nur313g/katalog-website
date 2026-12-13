/* Noor Laundry · laundry-03 client loader
   Supports window.applyClientData, window.loadClientData and the
   CLIENT_PREVIEW_UPDATE postMessage event.
   Digital313 */
(function () {
  "use strict";

  var DEFAULT_URL = "data-klien.json";
  var STORAGE_KEY = "noor-laundry-theme";
  var VALID_THEME = /^theme-(0[1-9]|10)$/;
  var currentData = null;

  function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function deepMerge(target, source) {
    if (!isObject(source)) {
      return target;
    }

    Object.keys(source).forEach(function (key) {
      var value = source[key];
      if (isObject(value)) {
        if (!isObject(target[key])) {
          target[key] = {};
        }
        deepMerge(target[key], value);
      } else if (value !== undefined) {
        target[key] = value;
      }
    });

    return target;
  }

  function getPath(data, path) {
    if (!path) {
      return undefined;
    }

    return path.split(".").reduce(function (value, part) {
      if (value === null || value === undefined) {
        return undefined;
      }
      return value[part];
    }, data);
  }

  function stringValue(value) {
    if (value === null || value === undefined) {
      return null;
    }
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    if (typeof value === "object") {
      return null;
    }
    return String(value);
  }

  function isTheme(value) {
    return typeof value === "string" && VALID_THEME.test(value);
  }

  function extractTheme(data) {
    if (!isObject(data)) {
      return null;
    }
    var candidates = [
      data.tema,
      data.theme,
      data.themeVariant,
      data.brand && data.brand.tema,
      data.site && data.site.themeVariant
    ];
    for (var index = 0; index < candidates.length; index += 1) {
      if (isTheme(candidates[index])) {
        return candidates[index];
      }
    }
    return null;
  }

  function themeIsLocked() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (isTheme(params.get("theme")) || isTheme(params.get("tema"))) {
        return true;
      }
      return isTheme(window.localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      return false;
    }
  }

  function applyThemeFallback(theme) {
    var root = document.documentElement;
    var body = document.body;
    root.setAttribute("data-theme", theme);
    root.dataset.theme = theme;
    root.style.colorScheme = theme === "theme-05" ? "dark" : "light";

    if (body) {
      var classes = Array.prototype.slice.call(body.classList);
      for (var index = 0; index < classes.length; index += 1) {
        if (VALID_THEME.test(classes[index])) {
          body.classList.remove(classes[index]);
        }
      }
      body.classList.add(theme);
      body.setAttribute("data-theme", theme);
      body.dataset.theme = theme;
    }

    var selects = document.querySelectorAll("[data-theme-select]");
    for (var selectIndex = 0; selectIndex < selects.length; selectIndex += 1) {
      selects[selectIndex].value = theme;
    }
  }

  function applyTheme(theme) {
    if (!isTheme(theme)) {
      return;
    }
    if (typeof window.setLaundryTheme === "function") {
      window.setLaundryTheme(theme, { persist: false, source: "client-loader" });
    } else {
      applyThemeFallback(theme);
    }
  }

  function bindText(data) {
    var nodes = document.querySelectorAll("[data-bind]");
    for (var index = 0; index < nodes.length; index += 1) {
      var node = nodes[index];
      var value = stringValue(getPath(data, node.getAttribute("data-bind")));
      if (value === null) {
        continue;
      }

      if (node.tagName === "INPUT" || node.tagName === "TEXTAREA" || node.tagName === "SELECT") {
        if (node.value !== value) {
          node.value = value;
        }
      } else if (node.textContent !== value) {
        node.textContent = value;
      }
    }

    var htmlNodes = document.querySelectorAll("[data-bind-html]");
    for (var htmlIndex = 0; htmlIndex < htmlNodes.length; htmlIndex += 1) {
      var htmlValue = stringValue(getPath(data, htmlNodes[htmlIndex].getAttribute("data-bind-html")));
      if (htmlValue !== null) {
        htmlNodes[htmlIndex].innerHTML = htmlValue;
      }
    }
  }

  function bindAttributes(data) {
    var nodes = document.querySelectorAll("[data-bind-attr]");
    for (var index = 0; index < nodes.length; index += 1) {
      var node = nodes[index];
      var pairs = (node.getAttribute("data-bind-attr") || "").split(",");
      for (var pairIndex = 0; pairIndex < pairs.length; pairIndex += 1) {
        var pair = pairs[pairIndex].split(":");
        if (pair.length !== 2) {
          continue;
        }
        var attribute = pair[0].trim();
        var value = stringValue(getPath(data, pair[1].trim()));
        if (attribute && value !== null) {
          node.setAttribute(attribute, value);
        }
      }
    }

    var hrefNodes = document.querySelectorAll("[data-bind-href]");
    for (var hrefIndex = 0; hrefIndex < hrefNodes.length; hrefIndex += 1) {
      var href = stringValue(getPath(data, hrefNodes[hrefIndex].getAttribute("data-bind-href")));
      if (href !== null) {
        hrefNodes[hrefIndex].setAttribute("href", href);
      }
    }

    var srcNodes = document.querySelectorAll("[data-bind-src]");
    for (var srcIndex = 0; srcIndex < srcNodes.length; srcIndex += 1) {
      var src = stringValue(getPath(data, srcNodes[srcIndex].getAttribute("data-bind-src")));
      if (src !== null) {
        srcNodes[srcIndex].setAttribute("src", src);
      }
    }

    var backgroundNodes = document.querySelectorAll("[data-bind-background]");
    for (var backgroundIndex = 0; backgroundIndex < backgroundNodes.length; backgroundIndex += 1) {
      var background = stringValue(getPath(data, backgroundNodes[backgroundIndex].getAttribute("data-bind-background")));
      if (background) {
        backgroundNodes[backgroundIndex].style.backgroundImage = "url(\"" + background + "\")";
      }
    }
  }

  function normalisePhone(value) {
    return String(value || "").replace(/[^\d+]/g, "");
  }

  function bindContactLinks(data) {
    var contact = data.kontak || {};
    var brand = data.brand || {};
    var payload = data.footer || {};
    var phone = normalisePhone(contact.telepon_link || contact.wa_number || contact.whatsapp);
    var email = contact.email;
    var maps = contact.maps_url;
    var waNumber = String(contact.wa_number || contact.whatsapp || "").replace(/\D/g, "");
    var waText = contact.wa_pesan || ("Halo " + (brand.nama || "Noor Laundry") + ", saya ingin memesan layanan laundry.");

    window.__CLIENT_WA__ = waNumber;
    window.__CLIENT_BRAND__ = brand.nama || "Noor Laundry";
    window.__CLIENT_CREDIT__ = payload.kredit || "Digital313";

    var phoneNodes = document.querySelectorAll("[data-phone-link]");
    for (var phoneIndex = 0; phoneIndex < phoneNodes.length; phoneIndex += 1) {
      if (phone) {
        phoneNodes[phoneIndex].setAttribute("href", "tel:" + phone);
      }
    }

    var emailNodes = document.querySelectorAll("[data-email-link]");
    for (var emailIndex = 0; emailIndex < emailNodes.length; emailIndex += 1) {
      if (email) {
        emailNodes[emailIndex].setAttribute("href", "mailto:" + email);
      }
    }

    var mapNodes = document.querySelectorAll("[data-address-link]");
    for (var mapIndex = 0; mapIndex < mapNodes.length; mapIndex += 1) {
      if (maps) {
        mapNodes[mapIndex].setAttribute("href", maps);
      }
    }

    var waNodes = document.querySelectorAll("[data-wa-link]");
    for (var waIndex = 0; waIndex < waNodes.length; waIndex += 1) {
      var node = waNodes[waIndex];
      var message = node.getAttribute("data-wa-text") || waText;
      var bindTextPath = node.getAttribute("data-wa-text-bind");
      if (bindTextPath) {
        message = stringValue(getPath(data, bindTextPath)) || message;
      }
      if (waNumber) {
        node.setAttribute("href", "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(message));
      }
    }
  }

  function bindYear() {
    var year = String(new Date().getFullYear());
    var nodes = document.querySelectorAll("[data-year]");
    for (var index = 0; index < nodes.length; index += 1) {
      nodes[index].textContent = year;
    }
  }

  function setMeta(selector, value) {
    if (!value) {
      return;
    }
    var node = document.head.querySelector(selector);
    if (node) {
      node.setAttribute("content", value);
    }
  }

  function bindMetadata(data) {
    var seo = data.seo || {};
    if (seo.title) {
      document.title = seo.title;
      setMeta('meta[property="og:title"]', seo.title);
    }
    setMeta('meta[name="description"]', seo.description || "");
    setMeta('meta[property="og:description"]', seo.description || "");
    if (seo.keywords) {
      setMeta('meta[name="keywords"]', Array.isArray(seo.keywords) ? seo.keywords.join(", ") : seo.keywords);
    }
    if (seo.theme_color) {
      setMeta('meta[name="theme-color"]', seo.theme_color);
    }
    if (seo.og_image) {
      setMeta('meta[property="og:image"]', seo.og_image);
      setMeta('meta[name="twitter:image"]', seo.og_image);
    }
  }

  function bindThemeOptions(data) {
    if (data.tema_tersedia && typeof window.setLaundryThemes === "function") {
      window.setLaundryThemes(data.tema_tersedia);
    }
  }

  function applyClientData(data, options) {
    if (!isObject(data)) {
      return currentData;
    }

    var opts = options || {};
    var incomingTheme = extractTheme(data);

    if (!currentData) {
      currentData = {};
    }
    deepMerge(currentData, data);

    window.__CLIENT_DATA__ = currentData;
    document.documentElement.dataset.clientLoaded = "true";

    if (incomingTheme && (opts.forceTheme || !themeIsLocked())) {
      applyTheme(incomingTheme);
    }

    bindThemeOptions(currentData);
    bindText(currentData);
    bindAttributes(currentData);
    bindContactLinks(currentData);
    bindMetadata(currentData);
    bindYear();

    try {
      document.dispatchEvent(new CustomEvent("noor:clientdata", {
        detail: { data: currentData, source: opts.source || "api" }
      }));
    } catch (error) {
      /* CustomEvent is available in all supported browsers. */
    }

    return currentData;
  }

  function loadClientData(url) {
    var endpoint = url || DEFAULT_URL;

    if (typeof window.fetch !== "function") {
      return Promise.resolve(null);
    }

    return window.fetch(endpoint, { cache: "no-store", credentials: "same-origin" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        return applyClientData(data, { source: "json" });
      })
      .catch(function (error) {
        /* Static HTML is the safe fallback when JSON cannot be loaded. */
        if (window.console && typeof window.console.info === "function") {
          window.console.info("[Noor Laundry] data-klien.json tidak dimuat; fallback statis dipakai.", error);
        }
        return null;
      });
  }

  function previewPayload(message) {
    if (!isObject(message)) {
      return null;
    }
    var candidates = [message.data, message.payload, message.client, message.clientData, message];
    for (var index = 0; index < candidates.length; index += 1) {
      if (isObject(candidates[index]) && (
        candidates[index].brand ||
        candidates[index].kontak ||
        candidates[index].hero ||
        candidates[index].seo ||
        candidates[index].footer ||
        candidates[index].tema ||
        candidates[index].theme ||
        candidates[index].tema_tersedia
      )) {
        return candidates[index];
      }
    }
    return null;
  }

  window.addEventListener("message", function (event) {
    var message = event.data;
    if (!isObject(message) || message.type !== "CLIENT_PREVIEW_UPDATE") {
      return;
    }
    var payload = previewPayload(message);
    if (payload) {
      applyClientData(payload, { source: "preview", forceTheme: true });
    }
  });

  window.applyClientData = applyClientData;
  window.loadClientData = loadClientData;
  window.getClientData = function () {
    return currentData;
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      loadClientData();
    });
  } else {
    loadClientData();
  }
})();
