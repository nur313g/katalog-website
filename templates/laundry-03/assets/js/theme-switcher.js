/* Noor Laundry · laundry-03 theme switcher
   Global API: window.setLaundryTheme(id, { persist }), window.getLaundryTheme()
   Digital313 */
(function () {
  "use strict";

  var STORAGE_KEY = "noor-laundry-theme";
  var DEFAULT_THEME = "theme-01";
  var VALID_THEME = /^theme-(0[1-9]|10)$/;

  var THEMES = [
    { id: "theme-01", nama: "Aqua Fresh", primaryColor: "#0e7490" },
    { id: "theme-02", nama: "Mint Linen", primaryColor: "#047857" },
    { id: "theme-03", nama: "Sunrise Coral", primaryColor: "#c2410c" },
    { id: "theme-04", nama: "Lavender Bloom", primaryColor: "#6d28d9" },
    { id: "theme-05", nama: "Midnight Wash", primaryColor: "#38bdf8" },
    { id: "theme-06", nama: "Rose Linen", primaryColor: "#be123c" },
    { id: "theme-07", nama: "Citrus Press", primaryColor: "#a16207" },
    { id: "theme-08", nama: "Teal Spa", primaryColor: "#0f766e" },
    { id: "theme-09", nama: "Slate Studio", primaryColor: "#1e293b" },
    { id: "theme-10", nama: "Berry Cream", primaryColor: "#9d174d" }
  ];

  var currentTheme = DEFAULT_THEME;

  function isTheme(value) {
    return typeof value === "string" && VALID_THEME.test(value);
  }

  function readStorage() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* Storage can be unavailable in private modes. */
    }
  }

  function readUrlTheme() {
    try {
      var params = new URLSearchParams(window.location.search);
      var value = params.get("theme") || params.get("tema");
      return isTheme(value) ? value : null;
    } catch (error) {
      return null;
    }
  }

  function rootTheme() {
    var value = document.documentElement.getAttribute("data-theme");
    return isTheme(value) ? value : null;
  }

  function getThemeMeta(theme) {
    for (var index = 0; index < THEMES.length; index += 1) {
      if (THEMES[index].id === theme) {
        return THEMES[index];
      }
    }
    return null;
  }

  function normalizeThemeList(list) {
    if (!Array.isArray(list)) {
      return [];
    }

    var seen = {};
    return list.reduce(function (result, item) {
      var id = typeof item === "string" ? item : item && (item.id || item.tema);
      if (!isTheme(id) || seen[id]) {
        return result;
      }
      seen[id] = true;
      result.push({
        id: id,
        nama: (item && (item.nama || item.name || item.label)) || id,
        primaryColor: (item && (item.primaryColor || item.primary || item.warna)) || null
      });
      return result;
    }, []);
  }

  function syncSelects(theme) {
    var selects = document.querySelectorAll("[data-theme-select]");
    for (var index = 0; index < selects.length; index += 1) {
      var select = selects[index];
      if (select.value !== theme) {
        select.value = theme;
      }
    }
  }

  function updateMetaColor(theme) {
    var meta = getThemeMeta(theme);
    if (!meta || !meta.primaryColor) {
      return;
    }
    var nodes = document.querySelectorAll('meta[name="theme-color"]');
    for (var index = 0; index < nodes.length; index += 1) {
      nodes[index].setAttribute("content", meta.primaryColor);
    }
  }

  function applyTheme(theme, options) {
    if (!isTheme(theme)) {
      return currentTheme;
    }

    var opts = options || {};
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

    currentTheme = theme;
    syncSelects(theme);
    updateMetaColor(theme);

    if (opts.persist) {
      writeStorage(theme);
    }

    if (opts.dispatch !== false) {
      try {
        document.dispatchEvent(new CustomEvent("noor:themechange", {
          detail: { theme: theme, source: opts.source || "api" }
        }));
      } catch (error) {
        /* CustomEvent is available in all supported browsers. */
      }
    }

    return theme;
  }

  function setLaundryTheme(theme, options) {
    var opts = options || {};
    if (!isTheme(theme)) {
      return currentTheme;
    }
    return applyTheme(theme, {
      persist: opts.persist !== false,
      dispatch: opts.dispatch !== false,
      source: opts.source || "api"
    });
  }

  function getLaundryTheme() {
    return currentTheme;
  }

  function populateSelects(force) {
    var selects = document.querySelectorAll("[data-theme-select]");
    for (var index = 0; index < selects.length; index += 1) {
      var select = selects[index];
      if (!force && select.options.length === THEMES.length) {
        select.value = currentTheme;
        continue;
      }

      var previous = select.value;
      select.innerHTML = "";

      for (var themeIndex = 0; themeIndex < THEMES.length; themeIndex += 1) {
        var theme = THEMES[themeIndex];
        var option = document.createElement("option");
        option.value = theme.id;
        option.textContent = theme.id.slice(-2) + " · " + theme.nama;
        select.appendChild(option);
      }

      select.value = isTheme(previous) ? previous : currentTheme;
    }
  }

  function setLaundryThemes(list, options) {
    var normalized = normalizeThemeList(list);
    if (!normalized.length) {
      return THEMES.slice();
    }
    THEMES = normalized;
    window.NOOR_THEMES = THEMES.slice();
    populateSelects(true);
    syncSelects(currentTheme);
    return THEMES.slice();
  }

  function bindSelects() {
    var selects = document.querySelectorAll("[data-theme-select]");
    for (var index = 0; index < selects.length; index += 1) {
      if (selects[index].dataset.themeBound === "true") {
        continue;
      }
      selects[index].dataset.themeBound = "true";
      selects[index].addEventListener("change", function (event) {
        setLaundryTheme(event.target.value, { persist: true, source: "picker" });
      });
    }
  }

  function ensureDock() {
    if (document.querySelector("[data-theme-select]") || !document.body) {
      return;
    }

    var dock = document.createElement("div");
    dock.className = "theme-dock";
    dock.innerHTML = '<label for="theme-dock-select">Tema</label>' +
      '<div class="theme-select-wrap"><select id="theme-dock-select" class="theme-select" data-theme-select aria-label="Pilih tema"></select></div>';
    document.body.appendChild(dock);
    populateSelects(true);
    bindSelects();
  }

  function init() {
    var initial = readUrlTheme() || readStorage() || rootTheme() || DEFAULT_THEME;
    applyTheme(initial, { persist: false, dispatch: false, source: "initial" });
    populateSelects(false);
    ensureDock();
    bindSelects();

    if (window.__CLIENT_DATA__ && window.__CLIENT_DATA__.tema_tersedia) {
      setLaundryThemes(window.__CLIENT_DATA__.tema_tersedia);
    }
  }

  window.setLaundryTheme = setLaundryTheme;
  window.getLaundryTheme = getLaundryTheme;
  window.setLaundryThemes = setLaundryThemes;
  window.NOOR_THEMES = THEMES.slice();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY && isTheme(event.newValue)) {
      applyTheme(event.newValue, { persist: false, source: "storage" });
    }
  });

  document.addEventListener("noor:clientdata", function (event) {
    var data = event.detail && event.detail.data;
    if (data && data.tema_tersedia) {
      setLaundryThemes(data.tema_tersedia);
    }
  });
})();
