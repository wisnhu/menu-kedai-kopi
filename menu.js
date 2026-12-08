// ============================================================
//  PENGATURAN KEDAI — ubah bagian ini sesuai kedai Anda
// ============================================================
const KEDAI = {
  nama: "Kedai Kopi Senja",
  tagline: "Secangkir kopi yang pas untuk cuaca hari ini.",
  // Lokasi kedai (dipakai untuk mengambil cuaca). Default: Jakarta.
  lokasi: { nama: "Jakarta", lat: -6.2088, lon: 106.8456 },
  // Cuaca diperbarui otomatis setiap N menit (berguna untuk layar di kasir/meja).
  refreshMenit: 15,
  // Nomor WhatsApp kedai untuk menerima pesanan, format internasional tanpa "+"
  // atau spasi, mis. "6281234567890". Kosongkan jika belum ada.
  whatsapp: "",
  // Mode TV: berapa detik setiap menu tampil sebelum berganti.
  tvDetikPerSlide: 8,
  // Jumlah jam ramalan cuaca yang ditampilkan.
  jamRamalan: 6,
};

// ============================================================
//  DAFTAR MENU
//  cocok: suasana cuaca yang pas untuk menu ini
//    "hujan" | "panas" | "sejuk" | "cerah" | "berawan"
// ============================================================
const UNSPLASH = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=70`;

const MENU = [
  {
    nama: "Cappuccino Hangat",
    kategori: "Kopi Panas",
    harga: 28000,
    deskripsi: "Espresso, susu hangat, dan busa lembut. Teman setia saat gerimis.",
    gambar: UNSPLASH("photo-1572442388796-11668a67e53d"),
    cocok: ["hujan", "sejuk", "berawan"],
  },
  {
    nama: "Caffè Latte",
    kategori: "Kopi Panas",
    harga: 30000,
    deskripsi: "Lembut, creamy, dengan latte art cantik dari barista kami.",
    gambar: UNSPLASH("photo-1541167760496-1628856ab772"),
    cocok: ["sejuk", "berawan", "hujan"],
  },
  {
    nama: "Kopi Tubruk Gula Aren",
    kategori: "Kopi Panas",
    harga: 18000,
    deskripsi: "Kopi robusta tubruk dengan manisnya gula aren asli. Hangat sampai ke hati.",
    gambar: UNSPLASH("photo-1514432324607-a09d9b4aefdd"),
    cocok: ["hujan", "sejuk"],
  },
  {
    nama: "Es Kopi Susu Aren",
    kategori: "Kopi Dingin",
    harga: 24000,
    deskripsi: "Favorit semua orang: espresso, susu segar, gula aren, dan es batu.",
    gambar: UNSPLASH("photo-1461023058943-07fcbe16d735"),
    cocok: ["panas", "cerah", "berawan"],
  },
  {
    nama: "Cold Brew",
    kategori: "Kopi Dingin",
    harga: 27000,
    deskripsi: "Diseduh dingin 18 jam. Ringan, segar, dan tidak pahit.",
    gambar: UNSPLASH("photo-1517701604599-bb29b565090c"),
    cocok: ["panas", "cerah"],
  },
  {
    nama: "Flat White",
    kategori: "Kopi Panas",
    harga: 29000,
    deskripsi: "Double espresso dengan susu tipis yang halus. Rasa kopinya lebih tegas.",
    gambar: UNSPLASH("photo-1497636577773-f1231844b336"),
    cocok: ["sejuk", "berawan"],
  },
  {
    nama: "Cokelat Panas",
    kategori: "Non-Kopi",
    harga: 25000,
    deskripsi: "Cokelat pekat dan susu hangat. Pelukan dalam cangkir.",
    gambar: UNSPLASH("photo-1542990253-0d0f5be5f0ed"),
    cocok: ["hujan", "sejuk"],
  },
  {
    nama: "Teh Susu Hangat & Kukis",
    kategori: "Non-Kopi",
    harga: 24000,
    deskripsi: "Teh hitam dengan susu hangat, ditemani dua kukis oat buatan sendiri.",
    gambar: UNSPLASH("photo-1544787219-7f47ccb76574"),
    cocok: ["hujan", "sejuk"],
  },
  {
    nama: "Matcha Latte",
    kategori: "Non-Kopi",
    harga: 29000,
    deskripsi: "Matcha Jepang dengan susu hangat. Lembut, sedikit manis, menenangkan.",
    gambar: UNSPLASH("photo-1536256263959-770b48d82b0a"),
    cocok: ["sejuk", "berawan", "hujan"],
  },
  {
    nama: "Es Teh Jeruk Nipis",
    kategori: "Non-Kopi",
    harga: 20000,
    deskripsi: "Teh dingin dengan perasan jeruk nipis segar. Pas untuk siang yang terik.",
    gambar: UNSPLASH("photo-1556679343-c7306c1976bc"),
    cocok: ["panas", "cerah"],
  },
  {
    nama: "Croissant Mentega",
    kategori: "Camilan",
    harga: 23000,
    deskripsi: "Renyah di luar, lembut di dalam. Paling enak ditemani kopi panas.",
    gambar: UNSPLASH("photo-1555507036-ab1f4038808a"),
    cocok: ["hujan", "sejuk", "berawan", "cerah"],
  },
  {
    nama: "Pancake Pisang Madu",
    kategori: "Camilan",
    harga: 32000,
    deskripsi: "Tumpukan pancake lembut dengan pisang, blueberry, dan siraman madu.",
    gambar: UNSPLASH("photo-1528207776546-365bb710ee93"),
    cocok: ["panas", "cerah", "berawan"],
  },
];

// ============================================================
//  PESAN RAMAH PER SUASANA CUACA
// ============================================================
const SUASANA = {
  hujan: {
    judul: "Hujan-hujan begini, enaknya yang hangat ☔",
    pesan:
      "Di luar sedang basah, di sini tetap hangat. Duduk santai dulu, biar barista kami buatkan minuman hangat yang menenangkan.",
  },
  panas: {
    judul: "Udara gerah? Segarkan dulu, yuk! 🧊",
    pesan:
      "Hari ini terasa panas sekali. Minuman dingin kami siap menyegarkan suasana, dan juga hati Anda.",
  },
  sejuk: {
    judul: "Udara sejuk, waktunya menghangatkan diri 🍂",
    pesan:
      "Cuaca adem seperti ini paling pas ditemani secangkir kopi panas dan camilan hangat.",
  },
  cerah: {
    judul: "Cerah dan menyenangkan, seperti senyum Anda ☀️",
    pesan:
      "Hari yang indah untuk mencoba sesuatu yang segar. Ini pilihan favorit pelanggan kami untuk hari cerah.",
  },
  berawan: {
    judul: "Langit sedikit mendung, kopi tetap juara ⛅",
    pesan:
      "Cuaca teduh cocok untuk apa saja, panas atau dingin. Kami pilihkan yang paling seimbang untuk Anda.",
  },
};
