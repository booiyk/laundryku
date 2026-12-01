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

function getOrderTotal() {
  const pricePerKg = Number(serviceSelect.value);
  const serviceName = serviceSelect.options[serviceSelect.selectedIndex].text.split(" — ")[0];
  const enteredWeight = Number(weightInput.value);
  if (!weightInput.validity.valid || !Number.isFinite(enteredWeight) || enteredWeight <= 0) {
    totalEl.textContent = "—";
    detailEl.textContent = "Isi berat yang valid untuk melihat estimasi.";
    return null;
  }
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
    totalEl.textContent = "—";
    detailEl.textContent = "Berat terlalu besar untuk dihitung. Periksa kembali angkanya.";
    return null;
  }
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

serviceSelect.addEventListener("input", getOrderTotal);
weightInput.addEventListener("input", () => {
  if (getOrderTotal()) clearError(weightError, weightInput);
});
weightInput.addEventListener("blur", () => {
  if (!getOrderTotal()) showError(weightError, "Isi berat positif dalam kelipatan 0,5 kg dan periksa kembali angkanya.", weightInput);
});
[
  [nameInput, nameError, "Isi nama agar operator tahu pesanan ini dari siapa."],
  [addressInput, addressError, "Isi alamat dan patokan untuk penjemputan."],
].forEach(([input, error, message]) => {
  input.addEventListener("input", () => {
    if (input.value.trim()) clearError(error, input);
  });
  input.addEventListener("blur", () => {
    if (!input.disabled && !input.value.trim()) showError(error, message, input);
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
    getOrderTotal();
  });
});
getOrderTotal();

document.getElementById("order-form").addEventListener("submit", (event) => {
  event.preventDefault();
  clearError(nameError, nameInput);
  clearError(addressError, addressInput);
  clearError(weightError, weightInput);

  const order = getOrderTotal();
  if (!order) {
    showError(weightError, "Isi berat positif dalam kelipatan 0,5 kg dan periksa kembali angkanya.", weightInput);
    weightInput.focus();
    return;
  }

  if (!nameInput.value.trim()) {
    showError(nameError, "Isi nama agar operator tahu pesanan ini dari siapa.", nameInput);
    nameInput.focus();
    return;
  }

  const pickup = pickupSelect.value;
  const address = addressInput.value.trim();
  if (pickup === "jemput" && !address) {
    showError(addressError, "Isi alamat dan patokan untuk penjemputan.", addressInput);
    addressInput.focus();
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
  const whatsappWindow = window.open(url, "_blank");
  if (whatsappWindow) whatsappWindow.opener = null;
  else window.location.assign(url);
});

const DEMO_ORDERS = {
  "LDR-1001": { name: "Cuci + Setrika, 4 kg", total: 40000, status: "Selesai, siap diambil / diantar", step: 4, eta: "Contoh estimasi: selesai hari ini, 15.00" },
  "LDR-1002": { name: "Cuci + Setrika, 5 kg", total: 50000, status: "Sedang disetrika", step: 3, eta: "Contoh estimasi: selesai hari ini, 17.00" },
  "LDR-1003": { name: "Cuci Kering, 3 kg", total: 21000, status: "Sedang dicuci", step: 2, eta: "Contoh estimasi: selesai besok, 10.00" },
};
const TRACK_STEPS = ["Diterima", "Dicuci", "Disetrika", "Selesai"];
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
    TRACK_STEPS.forEach((label, index) => {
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
if ("ResizeObserver" in window) new ResizeObserver(syncHeaderHeight).observe(siteHeader);
else window.addEventListener("resize", syncHeaderHeight);

// Tombol mengambang tidak boleh menutupi input atau kontrol form.
if ("IntersectionObserver" in window) {
  const whatsappButton = document.querySelector(".wa-fab");
  const visibleCards = new Set();
  const formObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleCards.add(entry.target);
      else visibleCards.delete(entry.target);
    });
    whatsappButton.hidden = visibleCards.size > 0;
  });
  document.querySelectorAll(".order-card, .tracking-card").forEach((card) => formObserver.observe(card));
}
