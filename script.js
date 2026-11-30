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

function getOrderTotal() {
  const pricePerKg = Number(serviceSelect.value);
  const serviceName = serviceSelect.options[serviceSelect.selectedIndex].text.split(" — ")[0];
  const enteredWeight = Number(weightInput.value);
  const weight = Math.max(3, Number.isFinite(enteredWeight) ? enteredWeight : 3);
  const addons = [];
  let total = pricePerKg * weight;

  document.querySelectorAll(".addon-row").forEach((row) => {
    const qty = Number(row.dataset.qty || 0);
    if (qty > 0) {
      total += Number(row.dataset.price) * qty;
      addons.push({ label: row.dataset.label, qty });
    }
  });

  totalEl.textContent = rupiah(total);
  detailEl.textContent = serviceName + " × " + weight + " kg" + (addons.length
    ? " + " + addons.map(({ label, qty }) => label + " ×" + qty).join(", ")
    : "");
  return { total, serviceName, weight, addons };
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
  if (!needsPickup) clearError(document.getElementById("form-error"), addressInput);
}

serviceSelect.addEventListener("input", getOrderTotal);
weightInput.addEventListener("input", () => {
  getOrderTotal();
  clearError(document.getElementById("weight-error"), weightInput);
});
weightInput.addEventListener("blur", () => {
  if (weightInput.value && !weightInput.validity.valid) {
    showError(document.getElementById("weight-error"), "Gunakan minimal 3 kg dengan kelipatan 0,5 kg.", weightInput);
  }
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
  const formError = document.getElementById("form-error");
  const weightError = document.getElementById("weight-error");
  const nameInput = document.getElementById("f-name");
  clearError(formError, nameInput);
  clearError(formError, addressInput);
  clearError(weightError, weightInput);

  if (!weightInput.validity.valid || !weightInput.value) {
    showError(weightError, "Gunakan minimal 3 kg dengan kelipatan 0,5 kg.", weightInput);
    weightInput.focus();
    return;
  }

  if (!nameInput.value.trim()) {
    showError(formError, "Isi nama agar operator tahu pesanan ini dari siapa.", nameInput);
    nameInput.focus();
    return;
  }

  const pickup = pickupSelect.value;
  const address = addressInput.value.trim();
  if (pickup === "jemput" && !address) {
    showError(formError, "Isi alamat dan patokan untuk penjemputan.", addressInput);
    addressInput.focus();
    return;
  }

  const { total, serviceName, weight, addons } = getOrderTotal();
  const lines = [
    "Halo LaundryKu, saya mau order:",
    "Nama: " + nameInput.value.trim(),
    "Layanan: " + serviceName + " × " + weight + " kg",
  ];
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
  trackResult.hidden = true;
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

  trackResult.hidden = false;
  trackingEmpty.hidden = true;
}

document.getElementById("track-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showTrack(trackInput.value);
});
document.querySelectorAll("[data-code]").forEach((button) => {
  button.addEventListener("click", () => {
    trackInput.value = button.dataset.code;
    showTrack(button.dataset.code);
  });
});
