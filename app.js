// Kode cuaca WMO dari Open-Meteo -> [deskripsi, ikon, kelompok kasar]
const KODE_CUACA = {
  0: ["Cerah", "☀️", "cerah"],
  1: ["Cerah berawan", "🌤️", "cerah"],
  2: ["Berawan sebagian", "⛅", "berawan"],
  3: ["Mendung", "☁️", "berawan"],
  45: ["Berkabut", "🌫️", "sejuk"],
  48: ["Kabut beku", "🌫️", "sejuk"],
  51: ["Gerimis ringan", "🌦️", "hujan"],
  53: ["Gerimis", "🌦️", "hujan"],
  55: ["Gerimis lebat", "🌧️", "hujan"],
  61: ["Hujan ringan", "🌦️", "hujan"],
  63: ["Hujan", "🌧️", "hujan"],
  65: ["Hujan lebat", "🌧️", "hujan"],
  80: ["Hujan lokal", "🌦️", "hujan"],
  81: ["Hujan lokal sedang", "🌧️", "hujan"],
  82: ["Hujan lokal lebat", "⛈️", "hujan"],
  95: ["Badai petir", "⛈️", "hujan"],
  96: ["Badai petir & hujan es", "⛈️", "hujan"],
  99: ["Badai petir & hujan es", "⛈️", "hujan"],
};

const NAMA_SUASANA = { hujan: "hujan", panas: "panas", sejuk: "sejuk", cerah: "cerah", berawan: "berawan" };

const $ = (id) => document.getElementById(id);
const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const jamDari = (iso) => iso.slice(11, 16).replace(":", ".");

MENU.forEach((m, i) => (m.id = i));

const state = {
  suasana: null,
  cuaca: null, // { desk, ikon, suhu }
  filter: "Semua",
  keranjang: JSON.parse(localStorage.getItem("keranjang") || "{}"), // { id: qty }
};

// ============================================================
//  CUACA
// ============================================================
function infoKode(kode, isDay) {
  const [desk, ikon, kelompok] = KODE_CUACA[kode] || ["Cuaca tidak diketahui", "☕", "berawan"];
  let ik = ikon;
  if (isDay === 0 && kode <= 1) ik = "🌙";
  else if (isDay === 0 && kode === 2) ik = "☁️";
  return { desk, ikon: ik, kelompok };
}

function sapaan() {
  const jam = new Date().getHours();
  if (jam < 11) return "Selamat pagi! ☀️";
  if (jam < 15) return "Selamat siang! 👋";
  if (jam < 18) return "Selamat sore! 🌇";
  return "Selamat malam! 🌙";
}

// Tentukan suasana dari kode cuaca + suhu terasa
function tentukanSuasana(kode, suhuTerasa) {
  const dasar = infoKode(kode).kelompok;
  if (dasar === "hujan") return "hujan";
  if (suhuTerasa >= 31) return "panas";
  if (suhuTerasa <= 23) return "sejuk";
  return dasar;
}

async function ambilCuaca() {
  const { lat, lon } = KEDAI.lokasi;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day` +
    `&hourly=temperature_2m,apparent_temperature,weather_code,is_day` +
    `&forecast_days=2&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Gagal mengambil cuaca");
  return res.json();
}

function tampilkanCuaca(c) {
  const info = infoKode(c.weather_code, c.is_day);
  state.cuaca = { desk: info.desk, ikon: info.ikon, suhu: Math.round(c.temperature_2m) };
  $("weather-icon").textContent = info.ikon;
  $("weather-place").textContent = `📍 ${KEDAI.lokasi.nama}`;
  $("weather-temp").textContent = state.cuaca.suhu;
  $("weather-desc").textContent = `${info.desk} · terasa ${Math.round(c.apparent_temperature)}°C`;
  $("weather-humidity").textContent = `💧 Kelembapan ${c.relative_humidity_2m}%`;
  $("weather-updated").textContent =
    "Diperbarui " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

// Ambil N jam berikutnya dari data hourly
function jamBerikutnya(data) {
  const h = data.hourly;
  const sekarang = data.current.time; // waktu lokal kedai, "YYYY-MM-DDTHH:MM"
  const hasil = [];
  for (let i = 0; i < h.time.length && hasil.length < KEDAI.jamRamalan; i++) {
    if (h.time[i] <= sekarang) continue;
    hasil.push({
      waktu: h.time[i],
      suhu: Math.round(h.temperature_2m[i]),
      kode: h.weather_code[i],
      isDay: h.is_day[i],
      suasana: tentukanSuasana(h.weather_code[i], h.apparent_temperature[i]),
    });
  }
  return hasil;
}

function tampilkanRamalan(jam) {
  const berubahIdx = jam.findIndex((j) => j.suasana !== state.suasana);
  $("forecast").replaceChildren(
    ...jam.map((j, i) => {
      const info = infoKode(j.kode, j.isDay);
      const el = document.createElement("div");
      el.className = "hour" + (i === berubahIdx ? " hour--change" : "");
      el.title = info.desk;
      el.innerHTML = `<div class="hour__time">${jamDari(j.waktu)}</div>
        <div class="hour__icon">${info.ikon}</div><div class="hour__temp">${j.suhu}°</div>`;
      return el;
    })
  );

  const later = $("advice-later");
  if (!jam.length) return (later.hidden = true);
  later.hidden = false;
  if (berubahIdx === -1) {
    const akhir = jam[jam.length - 1];
    later.textContent = `🕒 Cuaca diperkirakan tetap ${NAMA_SUASANA[state.suasana]} sampai pukul ${jamDari(akhir.waktu)}. Santai saja di sini, ya! 😊`;
  } else {
    const j = jam[berubahIdx];
    const saran = pilihanBarista(j.suasana).find((m) => m.kategori !== "Camilan");
    later.textContent =
      `🕒 Sekitar pukul ${jamDari(j.waktu)} diperkirakan ${infoKode(j.kode, j.isDay).desk.toLowerCase()}` +
      (saran ? `. Nanti cocok sekali dengan ${saran.nama}. Mau sekalian dipesan? 😉` : ".");
  }
}

// ============================================================
//  MENU & REKOMENDASI
// ============================================================
function pilihanBarista(suasana) {
  const cocok = MENU.filter((m) => m.cocok.includes(suasana));
  const minuman = cocok.filter((m) => m.kategori !== "Camilan").slice(0, 3);
  const camilan = cocok.find((m) => m.kategori === "Camilan");
  return camilan ? [...minuman, camilan] : minuman;
}

function kontrolJumlah(item) {
  const qty = state.keranjang[item.id] || 0;
  if (!qty) return `<button class="btn btn--add" data-add="${item.id}">+ Tambah</button>`;
  return `<div class="qty"><button data-dec="${item.id}" aria-label="Kurangi">−</button>
    <span>${qty}</span><button data-add="${item.id}" aria-label="Tambah">+</button></div>`;
}

function kartuMenu(item, sorot) {
  const el = document.createElement("article");
  el.className = "card" + (sorot ? " card--pick" : "");
  el.innerHTML = `
    <div class="card__img">
      <img src="${item.gambar}" alt="${item.nama}" loading="lazy" />
      ${sorot ? '<span class="badge">⭐ Cocok untuk cuaca ini</span>' : ""}
    </div>
    <div class="card__body">
      <p class="card__cat">${item.kategori}</p>
      <h3 class="card__name">${item.nama}</h3>
      <p class="card__desc">${item.deskripsi}</p>
      <div class="card__foot">
        <p class="card__price">${rupiah(item.harga)}</p>
        ${kontrolJumlah(item)}
      </div>
    </div>`;
  const img = el.querySelector("img");
  img.addEventListener("error", () =>
    img.replaceWith(Object.assign(document.createElement("div"), { className: "card__fallback", textContent: "☕" }))
  );
  return el;
}

function tampilkanRekomendasi() {
  const s = SUASANA[state.suasana];
  $("advice-title").textContent = s.judul;
  $("advice-text").textContent = s.pesan;
  document.body.dataset.suasana = state.suasana;
  $("picks").replaceChildren(...pilihanBarista(state.suasana).map((m) => kartuMenu(m, true)));
}

function tampilkanFilter() {
  const kategori = ["Semua", ...new Set(MENU.map((m) => m.kategori))];
  $("filters").replaceChildren(
    ...kategori.map((k) => {
      const b = document.createElement("button");
      b.className = "chip" + (k === state.filter ? " chip--active" : "");
      b.textContent = k;
      b.setAttribute("aria-pressed", k === state.filter);
      b.onclick = () => {
        state.filter = k;
        tampilkanFilter();
        tampilkanMenu();
      };
      return b;
    })
  );
}

function tampilkanMenu() {
  const daftar = MENU.filter((m) => state.filter === "Semua" || m.kategori === state.filter);
  $("menu").replaceChildren(...daftar.map((m) => kartuMenu(m, m.cocok.includes(state.suasana))));
}

function renderSemua() {
  if (!state.suasana) return;
  tampilkanRekomendasi();
  tampilkanMenu();
  tampilkanKeranjang();
}

// ============================================================
//  KERANJANG
// ============================================================
function simpanKeranjang() {
  localStorage.setItem("keranjang", JSON.stringify(state.keranjang));
}

function ubahJumlah(id, delta) {
  const qty = (state.keranjang[id] || 0) + delta;
  if (qty <= 0) delete state.keranjang[id];
  else state.keranjang[id] = qty;
  simpanKeranjang();
  renderSemua();
  if (delta > 0) {
    toast(`${MENU[id].nama} masuk keranjang 🧡`);
    const fab = $("cart-open");
    fab.classList.remove("bump");
    void fab.offsetWidth;
    fab.classList.add("bump");
  }
}

function isiKeranjang() {
  return Object.entries(state.keranjang).map(([id, qty]) => ({ item: MENU[id], qty }));
}

function tampilkanKeranjang() {
  const isi = isiKeranjang();
  const jumlah = isi.reduce((a, x) => a + x.qty, 0);
  const total = isi.reduce((a, x) => a + x.qty * x.item.harga, 0);

  $("cart-open").hidden = jumlah === 0;
  $("cart-count").textContent = jumlah;
  $("cart-total-fab").textContent = rupiah(total);
  $("cart-total").textContent = rupiah(total);
  $("cart-empty").hidden = jumlah > 0;
  $("cart-list").replaceChildren(
    ...isi.map(({ item, qty }) => {
      const li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML = `<img src="${item.gambar}" alt="" />
        <div><div class="cart-item__name">${item.nama}</div>
        <div class="cart-item__price">${rupiah(item.harga * qty)}</div></div>
        ${kontrolJumlah(item)}`;
      return li;
    })
  );

  const adaNomor = Boolean(KEDAI.whatsapp);
  $("wa-send").disabled = !adaNomor || jumlah === 0;
  $("wa-hint").hidden = adaNomor;
  $("wa-hint").textContent = "Nomor WhatsApp kedai belum diatur. Untuk sementara, tunjukkan pesanan ini ke kasir ya. 😊";
  $("cart-clear").hidden = jumlah === 0;
}

function bukaKeranjang(buka) {
  $("cart").classList.toggle("open", buka);
  $("cart").setAttribute("aria-hidden", !buka);
  $("cart-backdrop").hidden = !buka;
}

function pesanWhatsApp() {
  const isi = isiKeranjang();
  if (!isi.length || !KEDAI.whatsapp) return;
  const total = isi.reduce((a, x) => a + x.qty * x.item.harga, 0);
  const nama = $("order-name").value.trim();
  const meja = $("order-table").value.trim();
  const catatan = $("order-note").value.trim();
  const baris = [
    `Halo ${KEDAI.nama}! Saya mau pesan:`,
    ...isi.map(({ item, qty }) => `• ${qty}x ${item.nama} (${rupiah(item.harga * qty)})`),
    "",
    `Total: ${rupiah(total)}`,
    nama ? `Nama: ${nama}` : null,
    meja ? `Meja: ${meja}` : null,
    catatan ? `Catatan: ${catatan}` : null,
    "",
    "Terima kasih! ☕",
  ].filter((x) => x !== null);
  const url = `https://wa.me/${KEDAI.whatsapp}?text=${encodeURIComponent(baris.join("\n"))}`;
  window.open(url, "_blank", "noopener");
}

// ============================================================
//  MODE TV
// ============================================================
const tv = { idx: 0, timer: null };

function slideTV() {
  const daftar = pilihanBarista(state.suasana || "berawan");
  if (!daftar.length) return;
  tv.idx %= daftar.length;
  const m = daftar[tv.idx];
  const s = SUASANA[state.suasana || "berawan"];
  $("tv-slide").innerHTML = `
    <div class="tv__img"><img src="${m.gambar.replace("w=600", "w=1200")}" alt="${m.nama}" /></div>
    <div>
      <span class="tv__kicker">⭐ Rekomendasi cuaca hari ini</span>
      <p class="tv__title">${s.judul}</p>
      <h2 class="tv__name">${m.nama}</h2>
      <p class="tv__desc">${m.deskripsi}</p>
      <span class="tv__price">${rupiah(m.harga)}</span>
    </div>`;
  $("tv-dots").innerHTML = daftar.map((_, i) => `<i class="${i === tv.idx ? "on" : ""}"></i>`).join("");
  $("tv-weather").textContent = state.cuaca
    ? `${state.cuaca.ikon} ${KEDAI.lokasi.nama} · ${state.cuaca.suhu}°C · ${state.cuaca.desk}`
    : `☕ ${KEDAI.nama}`;
}

function bukaTV() {
  $("tv").hidden = false;
  tv.idx = 0;
  slideTV();
  clearInterval(tv.timer);
  tv.timer = setInterval(() => {
    tv.idx++;
    slideTV();
  }, KEDAI.tvDetikPerSlide * 1000);
  document.documentElement.requestFullscreen?.().catch(() => {});
}

function tutupTV() {
  $("tv").hidden = true;
  clearInterval(tv.timer);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

// ============================================================
//  UMUM
// ============================================================
let toastTimer;
function toast(teks) {
  const t = $("toast");
  t.textContent = teks;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

async function muat() {
  $("greeting").textContent = sapaan();
  let jam = [];
  try {
    const data = await ambilCuaca();
    tampilkanCuaca(data.current);
    state.suasana = tentukanSuasana(data.current.weather_code, data.current.apparent_temperature);
    jam = jamBerikutnya(data);
  } catch (e) {
    console.warn(e);
    $("weather-place").textContent = `📍 ${KEDAI.lokasi.nama}`;
    $("weather-desc").textContent = "Cuaca belum bisa dimuat, tapi kopi kami selalu siap! ☕";
    state.suasana = "berawan";
  }
  renderSemua();
  tampilkanRamalan(jam);
  if (!$("tv").hidden) slideTV();
}

// Event: tombol tambah/kurang di mana saja
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  const dec = e.target.closest("[data-dec]");
  if (add) ubahJumlah(Number(add.dataset.add), 1);
  if (dec) ubahJumlah(Number(dec.dataset.dec), -1);
});
$("cart-open").onclick = () => bukaKeranjang(true);
$("cart-close").onclick = () => bukaKeranjang(false);
$("cart-backdrop").onclick = () => bukaKeranjang(false);
$("cart-clear").onclick = () => {
  state.keranjang = {};
  simpanKeranjang();
  renderSemua();
  bukaKeranjang(false);
};
$("wa-send").onclick = pesanWhatsApp;
$("tv-open").onclick = bukaTV;
$("tv-close").onclick = tutupTV;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    tutupTV();
    bukaKeranjang(false);
  }
});
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && !$("tv").hidden) tutupTV();
});

// Mulai
$("shop-name").textContent = KEDAI.nama;
$("shop-name-small").textContent = KEDAI.nama;
$("shop-tagline").textContent = KEDAI.tagline;
document.title = `${KEDAI.nama} — Rekomendasi Sesuai Cuaca`;
tampilkanFilter();
muat();
setInterval(muat, KEDAI.refreshMenit * 60 * 1000);
