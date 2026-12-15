(function () {
  "use strict";

  const dropzone = document.getElementById("imgDropzone");
  const fileInput = document.getElementById("imgFileInput");
  if (!dropzone || !fileInput) return;

  const qualityRange = document.getElementById("imgQuality");
  const qualityVal = document.getElementById("imgQualityVal");
  const formatSelect = document.getElementById("imgFormat");
  const maxWidthInput = document.getElementById("imgMaxWidth");
  const resultBox = document.getElementById("imgResultBox");
  const statOrig = document.getElementById("statOrigSize");
  const statNew = document.getElementById("statNewSize");
  const statSaved = document.getElementById("statSavedPct");
  const previewImg = document.getElementById("imgPreview");
  const downloadBtn = document.getElementById("btnDownloadImg");

  let loadedImage = null;
  let originalBytes = 0;
  let originalName = "image";
  let outputBlobUrl = null;

  function formatBytes(bytes) {
    if (!bytes) return "0 KB";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function compress() {
    if (!loadedImage) return;
    const q = parseInt(qualityRange.value, 10) / 100;
    qualityVal.textContent = qualityRange.value + "%";
    const mime = formatSelect.value;
    const maxW = parseInt(maxWidthInput.value, 10) || 0;

    let w = loadedImage.naturalWidth;
    let h = loadedImage.naturalHeight;
    if (maxW > 0 && w > maxW) {
      h = Math.round((h * maxW) / w);
      w = maxW;
    }

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (mime === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(loadedImage, 0, 0, w, h);

    canvas.toBlob(function (blob) {
      if (!blob) return;
      if (outputBlobUrl) URL.revokeObjectURL(outputBlobUrl);
      outputBlobUrl = URL.createObjectURL(blob);

      statOrig.textContent = formatBytes(originalBytes);
      statNew.textContent = formatBytes(blob.size);
      const saved = originalBytes > 0 ? Math.max(0, Math.round(((originalBytes - blob.size) / originalBytes) * 100)) : 0;
      statSaved.textContent = saved + "%";

      previewImg.src = outputBlobUrl;
      const ext = mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : "jpg";
      downloadBtn.href = outputBlobUrl;
      downloadBtn.download = originalName.replace(/\.[^.]+$/, "") + "-quicktoolls." + ext;
      resultBox.style.display = "block";
    }, mime, q);
  }

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    originalBytes = file.size;
    originalName = file.name;
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        loadedImage = img;
        compress();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => handleFile(fileInput.files[0]));

  dropzone.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  qualityRange.addEventListener("input", compress);
  formatSelect.addEventListener("change", compress);
  maxWidthInput.addEventListener("input", compress);
})();
