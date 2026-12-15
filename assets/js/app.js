/**
 * QuickToolls Core UI Engine (v2)
 * - Strictly localized UI strings (zero language leaks)
 * - Persistent Light/Dark theme
 * - Ctrl+K / Cmd+K Quick Command Palette across all pages
 * - Pinned Favorite Tools (localStorage)
 * - Live Homepage Search & Category Filter
 */
(function () {
  "use strict";

  const UI_STRINGS = {
    en: {
      copied: "Copied!",
      copy: "Copy",
      themeLabel: "Toggle color theme",
      cmdPlaceholder: "Jump to any tool or guide...",
      cmdEsc: "ESC",
      pinTitle: "Pin to favorites",
      unpinTitle: "Remove from favorites"
    },
    ar: {
      copied: "تم النسخ!",
      copy: "نسخ",
      themeLabel: "تبديل الوضع الليلي والنهاري",
      cmdPlaceholder: "انتقل بسرعة إلى أي أداة أو دليل...",
      cmdEsc: "خروج",
      pinTitle: "تثبيت في المفضلة",
      unpinTitle: "إزالة من المفضلة"
    },
    es: {
      copied: "¡Copiado!",
      copy: "Copiar",
      themeLabel: "Cambiar tema de color",
      cmdPlaceholder: "Ir a cualquier herramienta o guía...",
      cmdEsc: "ESC",
      pinTitle: "Fijar en favoritos",
      unpinTitle: "Quitar de favoritos"
    }
  };

  function getLang() {
    const raw = (document.documentElement.lang || "en").toLowerCase().slice(0, 2);
    return UI_STRINGS[raw] ? raw : "en";
  }

  const lang = getLang();
  window.QT_I18N = UI_STRINGS[lang];

  // 1. AdSense Slot Toggle
  if (window.QT_CONFIG && window.QT_CONFIG.ADS_ENABLED === true) {
    document.body.classList.add("ads-enabled");
  }

  // 2. Theme Toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("qt_theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = savedTheme || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", initialTheme);

  const themeBtn = document.getElementById("themeToggle");
  function updateThemeIcon(theme) {
    if (!themeBtn) return;
    themeBtn.innerHTML =
      theme === "dark"
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    themeBtn.setAttribute("aria-label", window.QT_I18N.themeLabel);
  }
  updateThemeIcon(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("qt_theme", next);
      updateThemeIcon(next);
    });
  }

  // 3. Mobile Nav
  const menuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 4. Homepage Search, Category Filter & Pinned Favorites
  const searchInput = document.getElementById("toolSearch");
  const filterBtns = document.querySelectorAll("[data-filter]");
  const cardWraps = document.querySelectorAll(".tool-card-wrap");
  const emptyState = document.getElementById("emptyState");
  const pinnedSection = document.getElementById("pinnedSection");
  const pinnedGrid = document.getElementById("pinnedGrid");

  let activeCategory = "all";

  function getPinnedIds() {
    try {
      return JSON.parse(localStorage.getItem("qt_pinned_tools") || "[]");
    } catch (_) {
      return [];
    }
  }

  function savePinnedIds(ids) {
    localStorage.setItem("qt_pinned_tools", JSON.stringify(ids));
  }

  function renderPinned() {
    if (!pinnedSection || !pinnedGrid || !cardWraps.length) return;
    const pinned = getPinnedIds();
    pinnedGrid.innerHTML = "";
    let count = 0;

    cardWraps.forEach(function (wrap) {
      const id = wrap.getAttribute("data-tool-id");
      const pinBtn = wrap.querySelector(".pin-btn");
      const isPinned = pinned.includes(id);

      if (pinBtn) {
        pinBtn.classList.toggle("pinned", isPinned);
        pinBtn.setAttribute("title", isPinned ? window.QT_I18N.unpinTitle : window.QT_I18N.pinTitle);
      }

      if (isPinned) {
        const clone = wrap.cloneNode(true);
        const cloneBtn = clone.querySelector(".pin-btn");
        if (cloneBtn) {
          cloneBtn.addEventListener("click", function (e) {
            e.preventDefault();
            togglePin(id);
          });
        }
        pinnedGrid.appendChild(clone);
        count++;
      }
    });

    pinnedSection.classList.toggle("has-items", count > 0);
  }

  function togglePin(id) {
    if (!id) return;
    const pinned = getPinnedIds();
    const idx = pinned.indexOf(id);
    if (idx >= 0) {
      pinned.splice(idx, 1);
    } else {
      pinned.push(id);
    }
    savePinnedIds(pinned);
    renderPinned();
  }

  cardWraps.forEach(function (wrap) {
    const id = wrap.getAttribute("data-tool-id");
    const pinBtn = wrap.querySelector(".pin-btn");
    if (pinBtn) {
      pinBtn.addEventListener("click", function (e) {
        e.preventDefault();
        togglePin(id);
      });
    }
  });

  renderPinned();

  function applyToolFilters() {
    if (!cardWraps.length) return;
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    cardWraps.forEach(function (wrap) {
      const card = wrap.querySelector(".tool-card");
      const cat = (card ? card.getAttribute("data-category") : "").toLowerCase();
      const text = wrap.textContent.toLowerCase();
      const matchesCat = activeCategory === "all" || cat === activeCategory;
      const matchesQuery = !query || text.includes(query);

      if (matchesCat && matchesQuery) {
        wrap.style.display = "flex";
        visibleCount++;
      } else {
        wrap.style.display = "none";
      }
    });

    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyToolFilters);
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      activeCategory = btn.getAttribute("data-filter") || "all";
      applyToolFilters();
    });
  });

  // 5. Command Palette (Ctrl+K / Cmd+K)
  const rootPrefix = document.body.getAttribute("data-root") || "./";
  const CMD_ITEMS = {
    en: [
      { title: "Word & Character Counter", cat: "Text", url: rootPrefix + "tools/word-counter/index.html" },
      { title: "JSON Formatter & Validator", cat: "Developer", url: rootPrefix + "tools/json-formatter/index.html" },
      { title: "Image Compressor & WebP Converter", cat: "Image", url: rootPrefix + "tools/image-compressor/index.html" },
      { title: "Guide: WebP vs. AVIF vs. JPEG", cat: "Guide", url: rootPrefix + "guides/webp-vs-avif-guide/index.html" },
      { title: "Guide: How to Fix & Validate Broken JSON", cat: "Guide", url: rootPrefix + "guides/json-validation-guide/index.html" },
      { title: "All Guides & Tutorials", cat: "Resources", url: rootPrefix + "guides/index.html" }
    ],
    ar: [
      { title: "عداد الكلمات والحروف", cat: "نصوص", url: rootPrefix + "ar/tools/word-counter/index.html" },
      { title: "منسّق وفاحص JSON", cat: "مطورون", url: rootPrefix + "ar/tools/json-formatter/index.html" },
      { title: "ضغط الصور وتحويلها إلى WebP", cat: "صور", url: rootPrefix + "ar/tools/image-compressor/index.html" },
      { title: "دليل: مقارنة WebP و AVIF و JPEG", cat: "مقال", url: rootPrefix + "guides/webp-vs-avif-guide/index.html" }
    ],
    es: [
      { title: "Contador de Palabras y Caracteres", cat: "Texto", url: rootPrefix + "tools/word-counter/index.html" },
      { title: "Formateador y Validador JSON", cat: "Desarrollo", url: rootPrefix + "tools/json-formatter/index.html" },
      { title: "Compresor de Imágenes y WebP", cat: "Imágenes", url: rootPrefix + "tools/image-compressor/index.html" }
    ]
  };

  function buildCommandPalette() {
    const backdrop = document.createElement("div");
    backdrop.className = "cmd-backdrop";
    backdrop.id = "cmdBackdrop";
    backdrop.innerHTML =
      '<div class="cmd-dialog" role="dialog" aria-modal="true">' +
        '<div class="cmd-input-wrap">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
          '<input type="text" class="cmd-input" id="cmdInput" placeholder="' + window.QT_I18N.cmdPlaceholder + '">' +
          '<span class="kbd-badge">' + window.QT_I18N.cmdEsc + "</span>" +
        "</div>" +
        '<div class="cmd-results" id="cmdResults"></div>' +
      "</div>";
    document.body.appendChild(backdrop);

    const cmdInput = document.getElementById("cmdInput");
    const cmdResults = document.getElementById("cmdResults");
    const items = CMD_ITEMS[lang] || CMD_ITEMS.en;

    function renderCmd(q) {
      const term = (q || "").trim().toLowerCase();
      const filtered = items.filter(function (it) {
        return !term || it.title.toLowerCase().includes(term) || it.cat.toLowerCase().includes(term);
      });
      cmdResults.innerHTML = filtered
        .map(function (it) {
          return '<a class="cmd-item" href="' + it.url + '"><span>' + it.title + '</span><span class="cmd-cat">' + it.cat + "</span></a>";
        })
        .join("");
    }

    window.openCommandPalette = function () {
      backdrop.classList.add("open");
      cmdInput.value = "";
      renderCmd("");
      setTimeout(function () { cmdInput.focus(); }, 20);
    };

    window.closeCommandPalette = function () {
      backdrop.classList.remove("open");
    };

    cmdInput.addEventListener("input", function () {
      renderCmd(cmdInput.value);
    });

    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) window.closeCommandPalette();
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.classList.contains("open")) {
          window.closeCommandPalette();
        } else {
          window.openCommandPalette();
        }
      } else if (e.key === "Escape" && backdrop.classList.contains("open")) {
        window.closeCommandPalette();
      }
    });

    const triggerBtn = document.getElementById("cmdTrigger");
    if (triggerBtn) {
      triggerBtn.addEventListener("click", window.openCommandPalette);
    }
  }

  buildCommandPalette();

  // 6. Localized Copy Helper
  window.qtCopyText = async function (text, buttonEl) {
    const t = window.QT_I18N;
    if (!text || !text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    if (buttonEl) {
      const original = buttonEl.getAttribute("data-original-label") || buttonEl.textContent;
      buttonEl.setAttribute("data-original-label", original);
      buttonEl.textContent = t.copied;
      setTimeout(function () {
        buttonEl.textContent = original;
      }, 1500);
    }
  };
})();
