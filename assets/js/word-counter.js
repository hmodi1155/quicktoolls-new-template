(function () {
  "use strict";

  const input = document.getElementById("wcInput");
  if (!input) return;

  const elWords = document.getElementById("statWords");
  const elChars = document.getElementById("statChars");
  const elCharsNoSpace = document.getElementById("statCharsNoSpace");
  const elSentences = document.getElementById("statSentences");
  const elParagraphs = document.getElementById("statParagraphs");
  const elReadTime = document.getElementById("statReadTime");
  const keywordList = document.getElementById("keywordList");

  const btnCopy = document.getElementById("btnCopy");
  const btnClear = document.getElementById("btnClear");
  const btnDownload = document.getElementById("btnDownload");
  const btnTrim = document.getElementById("btnTrim");
  const btnUpper = document.getElementById("btnUpper");
  const btnLower = document.getElementById("btnLower");

  const lang = (document.documentElement.lang || "en").slice(0, 2);
  const UNIT_MIN = lang === "ar" ? "دقيقة" : lang === "es" ? "min" : "min";
  const EMPTY_KW = lang === "ar"
    ? "ابدأ الكتابة أو لصق النص لعرض أكثر الكلمات تكراراً."
    : lang === "es"
      ? "Escribe o pega texto para ver las palabras más frecuentes."
      : "Start typing or paste text to inspect top keyword density.";

  const STOP_WORDS = new Set([
    "the", "and", "for", "that", "with", "this", "from", "your", "have", "are", "was", "not", "but", "you", "all",
    "في", "من", "على", "إلى", "عن", "مع", "هذا", "هذه", "التي", "الذي", "كان", "بعد", "قبل", "بين", "حول", "مثل",
    "los", "las", "para", "con", "una", "por", "que", "del", "como", "pero", "sus", "más"
  ]);

  function analyze() {
    const text = input.value;
    const trimmed = text.trim();

    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, "").length;
    const sentences = trimmed ? trimmed.split(/[.!?؟]+/).map(s => s.trim()).filter(Boolean).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).length : 0;
    const readMinutes = words.length ? Math.max(1, Math.ceil(words.length / 200)) : 0;

    if (elWords) elWords.textContent = words.length.toLocaleString();
    if (elChars) elChars.textContent = chars.toLocaleString();
    if (elCharsNoSpace) elCharsNoSpace.textContent = charsNoSpace.toLocaleString();
    if (elSentences) elSentences.textContent = sentences.toLocaleString();
    if (elParagraphs) elParagraphs.textContent = paragraphs.toLocaleString();
    if (elReadTime) elReadTime.textContent = readMinutes + " " + UNIT_MIN;

    if (keywordList) {
      if (!words.length) {
        keywordList.innerHTML = '<span style="color:var(--text-muted);font-size:0.9rem;">' + EMPTY_KW + "</span>";
        return;
      }
      const freq = new Map();
      words.forEach(function (w) {
        const clean = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
        if (clean.length >= 3 && !STOP_WORDS.has(clean)) {
          freq.set(clean, (freq.get(clean) || 0) + 1);
        }
      });

      const sorted = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
      if (!sorted.length) {
        keywordList.innerHTML = '<span style="color:var(--text-muted);font-size:0.9rem;">' + EMPTY_KW + "</span>";
        return;
      }

      keywordList.innerHTML = sorted
        .map(function (entry) {
          const pct = ((entry[1] / words.length) * 100).toFixed(1);
          return '<span class="keyword-chip"><span>' + escapeHtml(entry[0]) + "</span><strong>" + entry[1] + " (" + pct + "%)</strong></span>";
        })
        .join("");
    }
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  input.addEventListener("input", analyze);

  if (btnTrim) {
    btnTrim.addEventListener("click", function () {
      input.value = input.value.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
      analyze();
    });
  }
  if (btnUpper) {
    btnUpper.addEventListener("click", function () {
      input.value = input.value.toUpperCase();
      analyze();
    });
  }
  if (btnLower) {
    btnLower.addEventListener("click", function () {
      input.value = input.value.toLowerCase();
      analyze();
    });
  }
  if (btnCopy) {
    btnCopy.addEventListener("click", function () {
      window.qtCopyText(input.value, btnCopy);
    });
  }
  if (btnClear) {
    btnClear.addEventListener("click", function () {
      input.value = "";
      analyze();
      input.focus();
    });
  }
  if (btnDownload) {
    btnDownload.addEventListener("click", function () {
      if (!input.value.trim()) return;
      const blob = new Blob([input.value], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "quicktoolls-text.txt";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  analyze();
})();
