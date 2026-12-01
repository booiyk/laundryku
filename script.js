// LaundryKu v9 — kalkulator, order WhatsApp, dan pelacakan demo.
// Ganti nomor contoh ini sebelum situs digunakan sebagai layanan sungguhan.
const WA_NUMBER = "6281234567890";

const rupiah = (amount) => "Rp" + amount.toLocaleString("id-ID");
const serviceSelect = document.getElementById("f-service");
const weightInput = document.getElementById("f-weight");
const totalEl = document.getElementById("total");
const detailEl = document.getElementById("total-detail");
const pickupSelect = document.getElementById("f-pickup");
const addressField = document.getElementById("address-field");
const addressInput = document.getElementById("f-address");
const nameInput = document.getElementById("f-name");
const weightError = document.getElementById("weight-error");
const nameError = document.getElementById("name-error");
const addressError = document.getElementById("address-error");
const orderError = document.getElementById("order-error");
const servicePrice = document.getElementById("service-price");
const orderForm = document.getElementById("order-form");
const orderSubmit = orderForm.querySelector(".submit-button");
let weightIssue = "";
let orderSubmissionPending = false;

function readWeight() {
  const raw = weightInput.value.trim();
  if (!raw) return { error: "Isi perkiraan berat cucian." };
  if (!/^-?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(raw)) {
    return { error: "Gunakan angka desimal, misalnya 3,5 atau 3.5." };
  }
  const value = Number(raw.replace(",", "."));
  if (!Number.isFinite(value)) {
    return { error: "Berat terlalu besar untuk dihitung. Periksa kembali angkanya." };
  }
  if (value <= 0) return { error: "Berat harus lebih dari 0 kg." };
  const fraction = raw.split(/[.,]/)[1] || "";
  if (!/^(?:0*|50*)$/.test(fraction)) return { error: "Isi berat dalam kelipatan 0,5 kg." };
  if (!Number.isSafeInteger(value * 2)) {
    return { error: "Berat terlalu besar untuk dihitung. Periksa kembali angkanya." };
  }
  return { value };
}

function getOrderTotal() {
  const pricePerKg = Number(serviceSelect.value);
  const serviceName = serviceSelect.options[serviceSelect.selectedIndex].text;
  servicePrice.textContent = rupiah(pricePerKg) + " / kg";
  const parsedWeight = readWeight();
  if (parsedWeight.error) {
    weightIssue = parsedWeight.error;
    totalEl.textContent = "—";
    detailEl.textContent = weightIssue;
    return null;
  }
  const enteredWeight = parsedWeight.value;
  const weight = Math.max(3, enteredWeight);
  const addons = [];
  let total = pricePerKg * weight;

  document.querySelectorAll(".addon-row").forEach((row) => {
    const qty = Number(row.dataset.qty || 0);
    if (qty > 0) {
      total += Number(row.dataset.price) * qty;
      addons.push({ label: row.dataset.label, qty });
    }
  });

  if (!Number.isSafeInteger(total)) {
    weightIssue = "Berat terlalu besar untuk dihitung. Periksa kembali angkanya.";
    totalEl.textContent = "—";
    detailEl.textContent = weightIssue;
    return null;
  }
  weightIssue = "";
  totalEl.textContent = rupiah(total);
  detailEl.textContent = serviceName + " × " + weight + " kg" + (addons.length
    ? " + " + addons.map(({ label, qty }) => label + " ×" + qty).join(", ")
    : "");
  return { total, serviceName, weight, enteredWeight, addons };
}

function showError(element, message, input) {
  element.textContent = message;
  element.hidden = false;
  if (input) input.setAttribute("aria-invalid", "true");
}

function clearError(element, input) {
  element.textContent = "";
  element.hidden = true;
  if (input) input.removeAttribute("aria-invalid");
}

function syncAddressField() {
  const needsPickup = pickupSelect.value === "jemput";
  addressField.hidden = !needsPickup;
  addressInput.required = needsPickup;
  addressInput.disabled = !needsPickup;
  if (!needsPickup) clearError(addressError, addressInput);
}

function refreshOrder(reportInvalid = false) {
  const order = getOrderTotal();
  if (order) clearError(weightError, weightInput);
  else if (reportInvalid || weightInput.getAttribute("aria-invalid") === "true") {
    showError(weightError, weightIssue, weightInput);
  }
  clearError(orderError);
  return order;
}

serviceSelect.addEventListener("input", () => refreshOrder());
serviceSelect.addEventListener("change", () => refreshOrder());
weightInput.addEventListener("input", () => refreshOrder());
weightInput.addEventListener("change", () => refreshOrder());
weightInput.addEventListener("blur", () => refreshOrder());
[
  [nameInput, nameError],
  [addressInput, addressError],
].forEach(([input, error]) => {
  input.addEventListener("input", () => {
    if (input.value.trim() && input.value.length <= input.maxLength) clearError(error, input);
    clearError(orderError);
  });
});
pickupSelect.addEventListener("change", syncAddressField);
syncAddressField();

document.querySelectorAll(".step-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const row = button.closest(".addon-row");
    const qty = Math.max(0, Math.min(9, Number(row.dataset.qty || 0) + Number(button.dataset.step)));
    row.dataset.qty = String(qty);
    row.querySelector(".step-qty").textContent = String(qty);
    row.querySelector('[data-step="-1"]').disabled = qty === 0;
    row.querySelector('[data-step="1"]').disabled = qty === 9;
    refreshOrder();
  });
});
getOrderTotal();

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (orderSubmissionPending) return;
  clearError(nameError, nameInput);
  clearError(addressError, addressInput);
  clearError(weightError, weightInput);
  clearError(orderError);

  const order = refreshOrder(true);
  if (!order) {
    focusInvalidField(weightInput, weightError);
    return;
  }

  if (!nameInput.value.trim()) {
    showError(nameError, "Isi nama agar operator tahu pesanan ini dari siapa.", nameInput);
    focusInvalidField(nameInput, nameError);
    return;
  }
  if (nameInput.value.length > nameInput.maxLength) {
    showError(nameError, "Nama maksimal 100 karakter.", nameInput);
    focusInvalidField(nameInput, nameError);
    return;
  }

  const pickup = pickupSelect.value;
  const address = addressInput.value.trim();
  if (pickup === "jemput" && !address) {
    showError(addressError, "Isi alamat dan patokan untuk penjemputan.", addressInput);
    focusInvalidField(addressInput, addressError);
    return;
  }
  if (pickup === "jemput" && addressInput.value.length > addressInput.maxLength) {
    showError(addressError, "Alamat maksimal 500 karakter. Ringkas alamat dan patokannya.", addressInput);
    focusInvalidField(addressInput, addressError);
    return;
  }

  const { total, serviceName, weight, enteredWeight, addons } = order;
  const lines = [
    "Halo LaundryKu, saya mau order:",
    "Nama: " + nameInput.value.trim(),
    "Layanan: " + serviceName + " × " + weight + " kg",
  ];
  if (enteredWeight < 3) lines.push("Berat perkiraan: " + enteredWeight + " kg (tagihan minimum 3 kg)");
  if (addons.length) lines.push("Tambahan: " + addons.map(({ label, qty }) => label + " ×" + qty).join(", "));
  lines.push("Total estimasi: " + rupiah(total));
  lines.push(pickup === "jemput" ? "Antar-jemput: Dijemput kurir" : "Antar-jemput: Saya antar ke outlet");
  if (pickup === "jemput") lines.push("Alamat jemput: " + address);

  const url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  if (url.length > 6000) {
    showError(orderError, "Pesan terlalu panjang. Ringkas nama atau alamat sebelum melanjutkan.");
    orderError.focus();
    orderError.scrollIntoView({ block: "center", inline: "nearest" });
    return;
  }
  orderSubmissionPending = true;
  orderSubmit.disabled = true;
  const whatsappWindow = window.open(url, "_blank");
  if (whatsappWindow) whatsappWindow.opener = null;
  else window.location.assign(url);
  window.setTimeout(() => {
    orderSubmissionPending = false;
    orderSubmit.disabled = false;
  }, 1200);
});

const DEMO_ORDERS = {
  "LDR-1001": { name: "Cuci + Setrika, 4 kg", total: 40000, status: "Selesai, siap diambil / diantar", steps: ["Diterima", "Dicuci", "Disetrika", "Selesai"], step: 4, eta: "Contoh estimasi: selesai hari ini, 15.00" },
  "LDR-1002": { name: "Cuci + Setrika, 5 kg", total: 50000, status: "Sedang disetrika", steps: ["Diterima", "Dicuci", "Disetrika", "Selesai"], step: 3, eta: "Contoh estimasi: selesai hari ini, 17.00" },
  "LDR-1003": { name: "Cuci Kering, 3 kg", total: 21000, status: "Sedang dicuci", steps: ["Diterima", "Dicuci", "Dikeringkan", "Selesai"], step: 2, eta: "Contoh estimasi: selesai besok, 10.00" },
};
const trackInput = document.getElementById("track-code");
const trackResult = document.getElementById("track-result");
const trackError = document.getElementById("track-error");
const trackingEmpty = document.getElementById("tracking-empty");

function appendTrackText(parent, tagName, text, className) {
  const node = document.createElement(tagName);
  node.textContent = text;
  if (className) node.className = className;
  parent.appendChild(node);
  return node;
}

function showTrack(rawCode) {
  const code = rawCode.trim().toUpperCase();
  trackResult.replaceChildren();
  trackingEmpty.hidden = false;
  trackError.hidden = true;
  trackError.textContent = "";

  if (!code) {
    trackError.textContent = "Masukkan kode yang tertera pada order.";
    trackError.hidden = false;
    trackInput.setAttribute("aria-invalid", "true");
    trackInput.focus();
    return;
  }

  trackInput.removeAttribute("aria-invalid");
  const order = DEMO_ORDERS[code];
  if (!order) {
    appendTrackText(trackResult, "h3", "Kode " + code + " tidak ditemukan");
    appendTrackText(trackResult, "p", "Periksa kembali kode order. Kode yang tersedia untuk demo: LDR-1001, LDR-1002, dan LDR-1003.", "muted");
  } else {
    appendTrackText(trackResult, "h3", "Order " + code);
    appendTrackText(trackResult, "p", order.name + " · " + rupiah(order.total), "muted");
    appendTrackText(trackResult, "p", order.status, "status");
    const steps = document.createElement("ol");
    steps.className = "tracking-steps";
    order.steps.forEach((label, index) => {
      const item = document.createElement("li");
      item.textContent = label;
      if (index < order.step - 1) item.className = "done";
      if (index === order.step - 1) item.setAttribute("aria-current", "step");
      steps.appendChild(item);
    });
    trackResult.appendChild(steps);
    appendTrackText(trackResult, "p", order.eta, "muted eta");
  }

  trackingEmpty.hidden = true;
}

document.getElementById("track-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showTrack(trackInput.value);
});
trackInput.addEventListener("input", () => {
  if (trackInput.value.trim()) clearError(trackError, trackInput);
});
document.querySelectorAll("[data-code]").forEach((button) => {
  button.addEventListener("click", () => {
    trackInput.value = button.dataset.code;
    showTrack(button.dataset.code);
  });
});

// Jaga target anchor tetap terlihat ketika tinggi header berubah di layar kecil.
const siteHeader = document.querySelector(".site-header");
function syncHeaderHeight() {
  document.documentElement.style.setProperty("--header-height", siteHeader.getBoundingClientRect().height + "px");
}
syncHeaderHeight();
if (typeof window.ResizeObserver === "function") new ResizeObserver(syncHeaderHeight).observe(siteHeader);
else window.addEventListener("resize", syncHeaderHeight);

// Tombol mengambang tidak boleh menutupi input atau kontrol form.
if (typeof window.IntersectionObserver === "function") {
  const whatsappButton = document.querySelector(".wa-fab");
  const visibleCards = new Set();
  function updateWhatsappButton() {
    const hiddenByLayout = visibleCards.size > 0 || window.innerHeight <= 500;
    whatsappButton.hidden = hiddenByLayout;
    if (hiddenByLayout) return;
    // Measure the visible button; display:none otherwise produces an empty rectangle.
    const active = document.activeElement;
    const fabRect = whatsappButton.getBoundingClientRect();
    const activeRect = active && active !== document.body && active !== whatsappButton
      ? active.getBoundingClientRect()
      : null;
    const focusOverlaps = activeRect && fabRect.width && fabRect.height
      && activeRect.left < fabRect.right && activeRect.right > fabRect.left
      && activeRect.top < fabRect.bottom && activeRect.bottom > fabRect.top;
    whatsappButton.hidden = Boolean(focusOverlaps);
  }
  const formObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleCards.add(entry.target);
      else visibleCards.delete(entry.target);
    });
    updateWhatsappButton();
  });
  document.querySelectorAll(".order-card, .tracking-card, .site-footer").forEach((card) => formObserver.observe(card));
  document.addEventListener("focusin", () => window.requestAnimationFrame(updateWhatsappButton));
  document.addEventListener("focusout", () => window.requestAnimationFrame(updateWhatsappButton));
  window.addEventListener("resize", updateWhatsappButton);
} else {
  // Older browsers still get every form control unobstructed.
  document.querySelector(".wa-fab").hidden = true;
}

function syncRestoredOrderState() {
  syncAddressField();
  document.querySelectorAll(".addon-row").forEach((row) => {
    const qty = Number(row.dataset.qty || 0);
    row.querySelector('[data-step="-1"]').disabled = qty === 0;
    row.querySelector('[data-step="1"]').disabled = qty === 9;
  });
  refreshOrder();
}

// Browsers may restore native form values after the initial script has run.
window.addEventListener("pageshow", () => {
  window.setTimeout(syncRestoredOrderState, 0);
  window.requestAnimationFrame(() => window.requestAnimationFrame(syncRestoredOrderState));
});
orderForm.addEventListener("reset", () => {
  window.setTimeout(() => {
    document.querySelectorAll(".addon-row").forEach((row) => {
      row.dataset.qty = "0";
      row.querySelector(".step-qty").textContent = "0";
    });
    clearError(nameError, nameInput);
    clearError(addressError, addressInput);
    clearError(weightError, weightInput);
    clearError(orderError);
    syncRestoredOrderState();
  }, 0);
});

function focusInvalidField(input, error) {
  input.focus({ preventScroll: true });
  input.scrollIntoView({ block: "center", inline: "nearest" });
  error.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// Form baru aktif setelah seluruh handler siap; tanpa JS tidak ada data masuk URL.
document.getElementById("order-controls").disabled = false;
document.getElementById("track-controls").disabled = false;
document.getElementById("order-availability").hidden = true;
document.getElementById("track-availability").hidden = true;
