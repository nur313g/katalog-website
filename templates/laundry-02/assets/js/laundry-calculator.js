(function () {
  const WA_NUMBER = "6281234567890";

  const form = document.getElementById("laundry-calc-form");
  if (!form) return;

  const packageSelect = document.getElementById("calc-package");
  const weightInput = document.getElementById("calc-weight");
  const qtyBedcover = document.getElementById("calc-bedcover");
  const qtyShoes = document.getElementById("calc-shoes");
  const qtyBlanket = document.getElementById("calc-blanket");
  const pickupSelect = document.getElementById("calc-pickup");
  const zoneSelect = document.getElementById("calc-zone");
  const nameInput = document.getElementById("calc-name");
  const addressInput = document.getElementById("calc-address");
  const noteInput = document.getElementById("calc-note");

  const summaryKiloEl = document.getElementById("summary-kilo");
  const summaryUnitEl = document.getElementById("summary-unit");
  const summaryDeliveryEl = document.getElementById("summary-delivery");
  const summaryTotalEl = document.getElementById("summary-total");
  const waBtn = document.getElementById("calc-wa-submit");

  const UNIT_PRICES = {
    bedcover: 30000,
    shoes: 35000,
    blanket: 18000,
  };

  function formatRupiah(amount) {
    return "Rp" + Number(amount || 0).toLocaleString("id-ID");
  }

  function getSelectedPackageInfo() {
    const opt = packageSelect.options[packageSelect.selectedIndex];
    return {
      label: opt ? opt.textContent.trim() : "Reguler Cuci Setrika",
      price: Number(opt ? opt.value : 7500),
    };
  }

  function calculateTotals() {
    const pkg = getSelectedPackageInfo();
    const rawWeight = Math.max(0, Number(weightInput.value) || 0);
    const effectiveWeight = rawWeight > 0 && rawWeight < 3 ? 3 : rawWeight;
    const kiloSubtotal = effectiveWeight * pkg.price;

    const bedcoverCount = Math.max(0, parseInt(qtyBedcover.value, 10) || 0);
    const shoesCount = Math.max(0, parseInt(qtyShoes.value, 10) || 0);
    const blanketCount = Math.max(0, parseInt(qtyBlanket.value, 10) || 0);

    const unitSubtotal =
      bedcoverCount * UNIT_PRICES.bedcover +
      shoesCount * UNIT_PRICES.shoes +
      blanketCount * UNIT_PRICES.blanket;

    const deliveryFee = Number(pickupSelect.value) || 0;
    const grandTotal = kiloSubtotal + unitSubtotal + deliveryFee;

    summaryKiloEl.textContent = `${formatRupiah(kiloSubtotal)} (${effectiveWeight} kg)`;
    summaryUnitEl.textContent = formatRupiah(unitSubtotal);
    summaryDeliveryEl.textContent = deliveryFee === 0 ? "Gratis" : formatRupiah(deliveryFee);
    summaryTotalEl.textContent = formatRupiah(grandTotal);

    return {
      pkg,
      rawWeight,
      effectiveWeight,
      kiloSubtotal,
      bedcoverCount,
      shoesCount,
      blanketCount,
      unitSubtotal,
      deliveryFee,
      grandTotal,
    };
  }

  document.querySelectorAll("[data-step-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.stepTarget);
      if (!target) return;
      const step = Number(btn.dataset.stepDelta) || 1;
      const min = Number(target.min || 0);
      const next = Math.max(min, (Number(target.value) || 0) + step);
      target.value = next;
      calculateTotals();
    });
  });

  [packageSelect, weightInput, qtyBedcover, qtyShoes, qtyBlanket, pickupSelect].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", calculateTotals);
    el.addEventListener("change", calculateTotals);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const calc = calculateTotals();
    const customerName = (nameInput.value || "").trim() || "-";
    const customerAddress = (addressInput.value || "").trim() || "-";
    const zoneLabel = zoneSelect.options[zoneSelect.selectedIndex]?.textContent.trim() || "-";
    const pickupLabel = pickupSelect.options[pickupSelect.selectedIndex]?.textContent.trim() || "-";
    const note = (noteInput.value || "").trim() || "-";

    const unitLines = [];
    if (calc.bedcoverCount > 0) unitLines.push(`- Bed Cover: ${calc.bedcoverCount} pcs`);
    if (calc.shoesCount > 0) unitLines.push(`- Cuci Sepatu: ${calc.shoesCount} pasang`);
    if (calc.blanketCount > 0) unitLines.push(`- Selimut/Sprei: ${calc.blanketCount} pcs`);

    const lines = [
      "Halo KiloanKu Laundry, saya ingin order & jadwalkan jemput cucian:",
      "",
      `*Nama:* ${customerName}`,
      `*Zona Area:* ${zoneLabel}`,
      `*Alamat Jemput:* ${customerAddress}`,
      `*Layanan Antar-Jemput:* ${pickupLabel}`,
      "",
      `*Paket Kiloan:* ${calc.pkg.label}`,
      `*Estimasi Berat:* ${calc.effectiveWeight} kg (${formatRupiah(calc.kiloSubtotal)})`,
    ];

    if (unitLines.length > 0) {
      lines.push("*Layanan Satuan:*");
      lines.push(...unitLines);
    }

    lines.push(`*Estimasi Total:* ${formatRupiah(calc.grandTotal)}`);
    lines.push(`*Catatan:* ${note}`);

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  });

  if (waBtn) {
    calculateTotals();
  }
})();
