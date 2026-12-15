(function () {
  "use strict";

  const area = document.getElementById("jsonInput");
  if (!area) return;

  const status = document.getElementById("jsonStatus");
  const btnFormat2 = document.getElementById("btnFormat2");
  const btnFormat4 = document.getElementById("btnFormat4");
  const btnMinify = document.getElementById("btnMinify");
  const btnSample = document.getElementById("btnSample");
  const btnCopy = document.getElementById("btnCopyJson");
  const btnDownload = document.getElementById("btnDownloadJson");
  const btnClear = document.getElementById("btnClearJson");

  const lang = (document.documentElement.lang || "en").slice(0, 2);
  const MSG = {
    en: { valid: "Valid JSON — formatted cleanly.", err: "Syntax Error: ", empty: "Please paste JSON data first." },
    ar: { valid: "بيانات JSON صحيحة — تم التنسيق بنجاح.", err: "خطأ في الصياغة: ", empty: "يرجى لصق كود JSON أولاً." },
    es: { valid: "JSON válido — formateado correctamente.", err: "Error de sintaxis: ", empty: "Pega código JSON primero." }
  }[lang] || { valid: "Valid JSON.", err: "Syntax Error: ", empty: "Empty input." };

  function showStatus(ok, text) {
    if (!status) return;
    status.className = "status-banner " + (ok ? "ok" : "err");
    status.textContent = text;
  }

  function processJson(indent) {
    const raw = area.value.trim();
    if (!raw) {
      showStatus(false, MSG.empty);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      area.value = indent === 0 ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
      showStatus(true, MSG.valid);
    } catch (e) {
      showStatus(false, MSG.err + e.message);
    }
  }

  if (btnFormat2) btnFormat2.addEventListener("click", () => processJson(2));
  if (btnFormat4) btnFormat4.addEventListener("click", () => processJson(4));
  if (btnMinify) btnMinify.addEventListener("click", () => processJson(0));

  if (btnSample) {
    btnSample.addEventListener("click", function () {
      area.value = JSON.stringify({
        platform: "QuickToolls",
        domain: "quicktoolls.com",
        clientSideOnly: true,
        supportedLanguages: ["en", "ar", "es"],
        metrics: { totalUtilities: 82, serverUploads: 0 }
      }, null, 2);
      showStatus(true, MSG.valid);
    });
  }

  if (btnCopy) btnCopy.addEventListener("click", () => window.qtCopyText(area.value, btnCopy));
  if (btnClear) btnClear.addEventListener("click", () => { area.value = ""; status.className = "status-banner"; });
  if (btnDownload) {
    btnDownload.addEventListener("click", function () {
      if (!area.value.trim()) return;
      const blob = new Blob([area.value], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "quicktoolls-formatted.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }
})();
