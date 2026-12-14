/* ==========================================================================
   Noor Laundry — laundry-03 interactive client preview panel
   - Floating drawer that never alters the normal public layout until opened.
   - Form data -> window.applyClientData + CLIENT_PREVIEW_UPDATE + localStorage.
   - Guided image/logo slots with upload, URL/path and per-slot reset.
   - Theme picker theme-01 .. theme-10, JSON export and WhatsApp summary.
   - Static "Noor Laundry" markup stays the safe fallback.
   Digital313 — https://wa.me/6285325730777
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "noor-laundry-client-preview-v1";
  var THEME_KEY = "noor-laundry-theme";
  var MAX_IMAGE_BYTES = 3 * 1024 * 1024;
  var IMAGE_MAX_SIDE = 1440;
  var IMAGE_MAX_DATA_URL = 900000;
  var IMAGE_RATIO_TOLERANCE = 0.08;
  var DEFAULT_THEME = "theme-01";
  var CREDIT_WA = "https://wa.me/6285325730777";

  var THEMES = [
    { id: "theme-01", name: "Aqua Fresh", primary: "#0e7490", accent: "#06b6d4" },
    { id: "theme-02", name: "Mint Linen", primary: "#047857", accent: "#34d399" },
    { id: "theme-03", name: "Sunrise Coral", primary: "#c2410c", accent: "#fb923c" },
    { id: "theme-04", name: "Lavender Bloom", primary: "#6d28d9", accent: "#c084fc" },
    { id: "theme-05", name: "Midnight Wash", primary: "#38bdf8", accent: "#fbbf24" },
    { id: "theme-06", name: "Rose Linen", primary: "#be123c", accent: "#fb7185" },
    { id: "theme-07", name: "Citrus Press", primary: "#a16207", accent: "#84cc16" },
    { id: "theme-08", name: "Teal Spa", primary: "#0f766e", accent: "#2dd4bf" },
    { id: "theme-09", name: "Slate Studio", primary: "#1e293b", accent: "#38bdf8" },
    { id: "theme-10", name: "Berry Cream", primary: "#9d174d", accent: "#f59e0b" }
  ];

  var GROUPS = [
    { id: "brand", label: "Logo & Identitas" },
    { id: "utama", label: "Hero, About & CTA" },
    { id: "layanan", label: "Layanan & Peta" },
    { id: "konten", label: "Konten & Blog" }
  ];

  var SLOTS = [
    {
      id: "logo-mark", group: "brand", label: "Logo utama (header & footer)",
      page: "Semua halaman", size: "512 × 512 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Ikon sederhana mesin cuci, gelembung busa, atau monogram. Gunakan SVG/PNG latar transparan agar tajam di tema terang maupun gelap.",
      defaultSrc: "assets/img/logo/mark-noor.svg"
    },
    {
      id: "logo-footer", group: "brand", label: "Logo footer versi terang",
      page: "About, Services, Contact, Blog, Blog detail, Elemen", size: "600 × 200 px", ratio: "3:1", orientation: "Mendatar (landscape)",
      subject: "Wordmark putih atau versi terang untuk latar footer gelap. Sisakan ruang kosong di kiri-kanan agar tidak terpotong.",
      defaultSrc: "assets/img/logo/logo-noor-light.svg"
    },
    {
      id: "favicon", group: "brand", label: "Favicon browser",
      page: "Semua halaman", size: "512 × 512 px (tampil 16–32 px)", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Monogram “N” atau ikon gelembung/busa dengan kontras tinggi. Uji tetap terbaca saat diperkecil menjadi 16 px.",
      defaultSrc: "assets/img/logo/favicon-noor.svg"
    },
    {
      id: "hero-home", group: "utama", label: "Foto hero beranda",
      page: "Beranda", size: "1920 × 1080 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Interior laundry terang, mesin cuci berjajar, atau handuk terlipat rapi. Biarkan sisi kiri lebih lapang untuk judul hero.",
      defaultSrc: "assets/img/hero/h1_hero.png"
    },
    {
      id: "hero-page", group: "utama", label: "Banner halaman dalam",
      page: "About, Services, Contact, Blog, Blog detail, Elemen", size: "1920 × 820 px", ratio: "21:9", orientation: "Wide landscape",
      subject: "Detail tekstur linen bersih atau rak handuk. Pilih area kiri yang lebih gelap agar judul halaman tetap terbaca.",
      defaultSrc: "assets/img/hero/hero2.png"
    },
    {
      id: "about-photo", group: "utama", label: "Foto section Tentang Kami",
      page: "Beranda & About", size: "1200 × 1500 px", ratio: "4:5", orientation: "Tegak (portrait)",
      subject: "Staf sedang melipat pakaian atau merapikan rak handuk. Cahaya alami, latar bersih, dan ekspresi ramah.",
      defaultSrc: "assets/img/gallery/about1.png"
    },
    {
      id: "company-team", group: "utama", label: "Foto tim / perusahaan",
      page: "Beranda & About", size: "1600 × 900 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Tim laundry berfoto bersama di depan mesin dengan seragam rapi. Pastikan wajah tidak terpotong saat crop.",
      defaultSrc: "assets/img/gallery/company-bg.png"
    },
    {
      id: "cta-bg", group: "utama", label: "Latar ajakan pesan (CTA)",
      page: "Beranda, About, Services", size: "1600 × 900 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Handuk putih terlipat atau rak laundry dengan tone gelap. Hindari detail ramai karena ada overlay dan teks putih.",
      defaultSrc: "assets/img/gallery/section_bg01.png"
    },
    {
      id: "footer-bg", group: "utama", label: "Latar footer",
      page: "Semua halaman", size: "1600 × 600 px", ratio: "8:3", orientation: "Wide landscape",
      subject: "Pola kain linen lembut, gelembung sabun, atau tekstur gelap. Kontras rendah agar teks footer tetap nyaman dibaca.",
      defaultSrc: "assets/img/gallery/footer-bg.png"
    },
    {
      id: "testimonial-1", group: "utama", label: "Foto pelanggan 1",
      page: "Beranda, About, Services", size: "400 × 400 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Potret bahu ke atas, senyum natural, latar netral. Gunakan subjek dan lokasi pelanggan yang berbeda untuk tiap slot.",
      defaultSrc: "assets/img/gallery/testimonila1.png"
    },
    {
      id: "testimonial-2", group: "utama", label: "Foto pelanggan 2",
      page: "Beranda, About, Services", size: "400 × 400 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Potret pelanggan dengan pencahayaan serupa slot 1 agar konsisten. Fokus pada wajah, bukan latar.",
      defaultSrc: "assets/img/gallery/testimonila2.png"
    },
    {
      id: "testimonial-3", group: "utama", label: "Foto pelanggan 3",
      page: "Beranda, About, Services", size: "400 × 400 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Potret pelanggan ketiga, variasi usia/gender. Pastikan lingkaran crop tidak memotong dagu atau dahi.",
      defaultSrc: "assets/img/gallery/testimonila3.png"
    },
    {
      id: "process-1", group: "layanan", label: "Ikon proses — jemput cucian",
      page: "Beranda, About, Services", size: "96 × 96 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Line icon kurir, tas laundry, atau motor dengan keranjang. Stroke 2 px dan satu warna agar konsisten.",
      defaultSrc: "assets/img/icon/services-icon1.svg"
    },
    {
      id: "process-2", group: "layanan", label: "Ikon proses — cuci & setrika",
      page: "Beranda, About, Services", size: "96 × 96 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Ikon mesin cuci dengan uap atau setrika uap. Gaya dan ketebalan garis harus sama dengan ikon proses lainnya.",
      defaultSrc: "assets/img/icon/services-icon2.svg"
    },
    {
      id: "process-3", group: "layanan", label: "Ikon proses — antar kembali",
      page: "Beranda, About, Services", size: "96 × 96 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Ikon paket pakaian terlipat atau tangan menyerahkan cucian. Gunakan warna brand untuk aksen utama.",
      defaultSrc: "assets/img/icon/services-icon3.svg"
    },
    {
      id: "offer-kiloan", group: "layanan", label: "Gambar layanan — cuci kiloan",
      page: "Beranda, Services", size: "1000 × 1000 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Timbangan digital dengan keranjang pakaian dan label harga. Dominan warna brand agar menyatu dengan kartu.",
      defaultSrc: "assets/img/gallery/offers1.png"
    },
    {
      id: "offer-satuan", group: "layanan", label: "Gambar layanan — cuci satuan",
      page: "Beranda, Services", size: "1200 × 900 px", ratio: "4:3", orientation: "Mendatar (landscape)",
      subject: "Bed cover atau selimut terlipat di atas kasur. Ambil close-up tekstur kain yang bersih dan lembut.",
      defaultSrc: "assets/img/gallery/offers2.png"
    },
    {
      id: "offer-setrika", group: "layanan", label: "Gambar layanan — cuci setrika",
      page: "Beranda, Services", size: "1200 × 900 px", ratio: "4:3", orientation: "Mendatar (landscape)",
      subject: "Setrika uap menyetrika kemeja dengan uap lembut. Latar terang dan fokus pada kerapian pakaian.",
      defaultSrc: "assets/img/gallery/offers2.png"
    },
    {
      id: "offer-pickup", group: "layanan", label: "Gambar layanan — antar jemput",
      page: "Beranda, Services", size: "1200 × 900 px", ratio: "4:3", orientation: "Mendatar (landscape)",
      subject: "Kurir menyerahkan paket laundry di depan pintu rumah klien. Tunjukkan keramahan dan paket yang rapi.",
      defaultSrc: "assets/img/gallery/offers4.png"
    },
    {
      id: "offer-badge", group: "layanan", label: "Ikon badge kartu layanan",
      page: "Beranda, Services", size: "64 × 64 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Ikon kecil konsisten (keranjang, ember, atau mesin cuci). Gunakan versi ringkas dari ikon proses.",
      defaultSrc: "assets/img/icon/offers-icon1.png"
    },
    {
      id: "icon-call", group: "layanan", label: "Ikon telepon header",
      page: "Semua halaman", size: "64 × 64 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Ikon telepon/gagang sederhana satu warna gelap agar kontras di header terang. Gunakan PNG transparan atau SVG.",
      defaultSrc: "assets/img/icon/call.png"
    },
    {
      id: "icon-call-cta", group: "layanan", label: "Ikon telepon tombol CTA",
      page: "Beranda, About, Services", size: "64 × 64 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Versi terang dari ikon telepon untuk tombol CTA berlatar gelap. Samakan bentuknya dengan ikon header.",
      defaultSrc: "assets/img/icon/call2.png"
    },
    {
      id: "map-illustration", group: "layanan", label: "Ilustrasi peta area layanan",
      page: "About, Services", size: "1600 × 900 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Peta statis area Kebonsari dengan pin lokasi. Beri garis jalan yang jelas dan label area layanan.",
      defaultSrc: "assets/img/gallery/Map.png"
    },
    {
      id: "blog-cover-1", group: "konten", label: "Gambar artikel blog 1",
      page: "Blog", size: "1200 × 675 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Ilustrasi tips laundry (memilah pakaian atau merawat linen). Gaya foto terang dan bersih.",
      defaultSrc: "assets/img/blog/single_blog_1.png"
    },
    {
      id: "blog-cover-2", group: "konten", label: "Gambar artikel blog 2",
      page: "Blog", size: "1200 × 675 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Topik menghilangkan noda membandel. Tunjukkan detail noda/kain dan bahan pembersih.",
      defaultSrc: "assets/img/blog/single_blog_2.png"
    },
    {
      id: "blog-cover-3", group: "konten", label: "Gambar artikel blog 3",
      page: "Blog", size: "1200 × 675 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Topik menyimpan pakaian musim hujan atau wangi tahan lama. Gunakan handuk dan pewangi sebagai properti.",
      defaultSrc: "assets/img/blog/single_blog_3.png"
    },
    {
      id: "blog-cover-4", group: "konten", label: "Gambar artikel blog 4",
      page: "Blog", size: "1200 × 675 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Topik perawatan bed cover dan selimut. Ambil foto tekstur kain dari sudut dekat.",
      defaultSrc: "assets/img/blog/single_blog_4.png"
    },
    {
      id: "blog-cover-5", group: "konten", label: "Gambar artikel blog 5",
      page: "Blog", size: "1200 × 675 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Topik kebiasaan laundry hemat atau jadwal mencuci. Tambahkan properti keranjang dan timer.",
      defaultSrc: "assets/img/blog/single_blog_5.png"
    },
    {
      id: "blog-detail-cover", group: "konten", label: "Gambar utama artikel",
      page: "Blog detail", size: "1200 × 675 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Hero artikel dengan satu fokus utama. Hindari teks kecil di dalam gambar agar tetap jelas di mobile.",
      defaultSrc: "assets/img/blog/single_blog_1.png"
    },
    {
      id: "blog-author", group: "konten", label: "Foto penulis artikel",
      page: "Blog detail", size: "300 × 300 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Potret penulis menghadap kamera, latar polos. Gunakan foto yang sama dengan profil media sosial.",
      defaultSrc: "assets/img/blog/author.png"
    },
    {
      id: "blog-comment-1", group: "konten", label: "Avatar komentar 1",
      page: "Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Avatar pembaca komentar pertama. Wajah jelas di tengah karena ditampilkan dalam lingkaran kecil.",
      defaultSrc: "assets/img/blog/comment_1.png"
    },
    {
      id: "blog-comment-2", group: "konten", label: "Avatar komentar 2",
      page: "Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Avatar pembaca komentar kedua dengan gaya foto serupa komentar 1 agar konsisten.",
      defaultSrc: "assets/img/blog/comment_2.png"
    },
    {
      id: "blog-comment-3", group: "konten", label: "Avatar komentar 3",
      page: "Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Avatar pembaca komentar ketiga. Pastikan kontras cukup saat ditampilkan kecil.",
      defaultSrc: "assets/img/blog/comment_3.png"
    },
    {
      id: "post-preview", group: "konten", label: "Gambar artikel berikutnya",
      page: "Blog detail", size: "800 × 450 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Ilustrasi artikel rekomendasi. Gunakan warna dan gaya yang selaras dengan cover blog.",
      defaultSrc: "assets/img/post/preview.png"
    },
    {
      id: "post-next", group: "konten", label: "Thumbnail navigasi artikel",
      page: "Blog detail", size: "640 × 360 px", ratio: "16:9", orientation: "Mendatar (landscape)",
      subject: "Thumbnail artikel sebelumnya/berikutnya. Fokus pada satu objek utama agar terbaca di kartu kecil.",
      defaultSrc: "assets/img/post/next.png"
    },
    {
      id: "post-thumb-1", group: "konten", label: "Thumbnail postingan 1",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Thumbnail sidebar; subjek harus tetap terbaca setelah crop kecil. Hindari teks di dalam gambar.",
      defaultSrc: "assets/img/post/post_1.png"
    },
    {
      id: "post-thumb-2", group: "konten", label: "Thumbnail postingan 2",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Gunakan satu objek dominan (handuk, mesin, atau keranjang) agar jelas di ukuran kecil.",
      defaultSrc: "assets/img/post/post_2.png"
    },
    {
      id: "post-thumb-3", group: "konten", label: "Thumbnail postingan 3",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Komposisi center agar tidak terpotong. Tone warna seragam dengan thumbnail lain.",
      defaultSrc: "assets/img/post/post_3.png"
    },
    {
      id: "post-thumb-4", group: "konten", label: "Thumbnail postingan 4",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Detail tekstur kain atau alat laundry. Pastikan objek tidak terlalu kecil.",
      defaultSrc: "assets/img/post/post_4.png"
    },
    {
      id: "post-thumb-5", group: "konten", label: "Thumbnail postingan 5",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Thumbnail feed Instagram; pilih foto yang menarik bahkan tanpa keterangan.",
      defaultSrc: "assets/img/post/post_5.png"
    },
    {
      id: "post-thumb-6", group: "konten", label: "Thumbnail postingan 6",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Variasi warna/objek agar grid feed tidak monoton. Jaga tingkat kecerahan serupa.",
      defaultSrc: "assets/img/post/post_6.png"
    },
    {
      id: "post-thumb-7", group: "konten", label: "Thumbnail postingan 7",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Satu fokus visual, tanpa teks kecil. Cocok untuk foto before/after laundry.",
      defaultSrc: "assets/img/post/post_7.png"
    },
    {
      id: "post-thumb-8", group: "konten", label: "Thumbnail postingan 8",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Objek di tengah dengan latar polos. Hindari elemen penting di sudut gambar.",
      defaultSrc: "assets/img/post/post_8.png"
    },
    {
      id: "post-thumb-9", group: "konten", label: "Thumbnail postingan 9",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Foto detail produk/layanan. Kontras cukup agar tetap jelas di layar 390 px.",
      defaultSrc: "assets/img/post/post_9.png"
    },
    {
      id: "post-thumb-10", group: "konten", label: "Thumbnail postingan 10",
      page: "Blog, Blog detail", size: "200 × 200 px", ratio: "1:1", orientation: "Persegi (square)",
      subject: "Thumbnail penutup grid; gunakan foto tim atau suasana toko untuk memperkuat brand.",
      defaultSrc: "assets/img/post/post_10.png"
    }
  ];

  /*
   * Token {{path}} sengaja dipakai pada teks yang diturunkan dari identitas.
   * Selama klien belum mengetik teks sendiri, perubahan nama usaha/alamat akan
   * mengalir otomatis ke judul & paragraf. Begitu diedit manual, nilainya
   * menjadi teks biasa dan tidak lagi ditimpa.
   */
  var DEFAULTS = {
    brand: {
      nama: "Noor Laundry",
      tagline: "Laundry Kiloan & Satuan",
      deskripsi: "{{brand.nama}} melayani cuci kiloan, cuci satuan, setrika, dan antar-jemput untuk warga Malang. Bersih, wangi, rapi, dan tepat waktu."
    },
    kontak: {
      telepon: "0853-2573-0777",
      whatsapp: "0853-2573-0777",
      wa_pesan: "Halo {{brand.nama}}, saya ingin memesan layanan laundry.",
      wa_pesan_pickup: "Halo {{brand.nama}}, saya ingin pesan antar-jemput cucian hari ini.",
      alamat: "Jl. Kebonsari IV No.18A, Malang",
      maps_url: "https://www.google.com/maps/search/?api=1&query=Jl.+Kebonsari+IV+No.18A,+Malang",
      email: "halo@noorlaundry.id"
    },
    seo: {
      title: "{{brand.nama}} — {{brand.tagline}} Malang",
      description: "{{brand.nama}} melayani cuci kiloan, cuci satuan, setrika, dan antar-jemput di Malang. Bersih, wangi, rapi, dan tepat waktu."
    },
    hero: {
      judul: "Laundry bersih, wangi, dan rapi",
      subjudul: "Layanan cuci kiloan dan satuan dengan antar-jemput gratis area Malang.",
      cta_teks: "Lihat Layanan",
      cta_link: "services.html"
    },
    pages: {
      about: {
        hero_title: "About us"
      },
      services: {
        hero_title: "Our Services"
      },
      contact: {
        hero_title: "Contact us",
        title: "Get in Touch",
        message_placeholder: "Enter Message",
        name_placeholder: "Enter your name",
        email_placeholder: "Enter email address",
        subject_placeholder: "Enter Subject",
        submit_label: "Send",
        info_location: "Malang, Jawa Timur",
        info_hours: "Senin - Sabtu 07.00 - 21.00",
        info_email: "Kirim pertanyaan kapan saja"
      }
    },
    sections: {
      process: {
        kicker: "Proses Kami",
        title: "Cara kerja {{brand.nama}}",
        steps: [
          { judul: "Kami jemput cucian", deskripsi: "Pesan lewat WhatsApp, lalu kurir {{brand.nama}} menjemput cucian Anda di rumah." },
          { judul: "Cuci & setrika", deskripsi: "Dicuci dengan deterjen lembut, dikeringkan, disetrika uap, dan diberi pewangi." },
          { judul: "Antar kembali", deskripsi: "Pakaian bersih, wangi, dan rapi diantar kembali ke rumah Anda sesuai jadwal." }
        ]
      },
      offer: {
        kicker: "Layanan",
        title: "Layanan unggulan kami",
        items: [
          {
            nama: "Cloth Laundry",
            deskripsi: "Cuci kering lipat atau cuci setrika dengan harga per kilogram yang jelas.",
            link: "services.html"
          },
          {
            nama: "Cloth Ironing",
            deskripsi: "Pakaian bersih dan rapi dengan setrika uap serta pewangi premium.",
            link: "services.html"
          }
        ]
      },
      about: {
        title: "Tentang {{brand.nama}}",
        paragraph1: "{{brand.nama}} hadir untuk memudahkan urusan cucian warga Malang. Kami melayani cuci kiloan, cuci satuan, setrika, dan antar-jemput dengan proses yang rapi.",
        paragraph2: "Berlokasi di {{kontak.alamat}}, kami menjaga kebersihan, kelembutan bahan, dan ketepatan waktu setiap pesanan.",
        cta_text: "Kenali Kami",
        cta_link: "about.html"
      },
      stats: {
        kicker: "Fun Fact",
        title: "{{brand.nama}} dalam angka",
        items: [
          { nilai: "4000+", label: "Pelanggan puas di Malang dan sekitarnya." },
          { nilai: "300+", label: "Kiloan dicuci setiap minggu dengan standar higienis." },
          { nilai: "95%", label: "Pelanggan kembali lagi untuk layanan berikutnya." }
        ]
      },
      cta: {
        title: "Butuh laundry hari ini?",
        description: "Pesan antar-jemput lewat WhatsApp. Kami jemput, cuci, setrika, lalu antar kembali.",
        button: "Pesan Sekarang"
      }
    },
    blog: {
      list: {
        hero_title: "Blog",
        articles: [
          {
            day: "15",
            month: "Jan",
            title: "Google inks pact for new 35-storey office",
            excerpt: "That dominion stars lights dominion divide years for fourth have don't stars is that he earth it first without heaven in place seed it second morning saying.",
            category: "Travel, Lifestyle",
            comments: "03 Comments"
          },
          {
            day: "15",
            month: "Jan",
            title: "Google inks pact for new 35-storey office",
            excerpt: "That dominion stars lights dominion divide years for fourth have don't stars is that he earth it first without heaven in place seed it second morning saying.",
            category: "Travel, Lifestyle",
            comments: "03 Comments"
          },
          {
            day: "15",
            month: "Jan",
            title: "Google inks pact for new 35-storey office",
            excerpt: "That dominion stars lights dominion divide years for fourth have don't stars is that he earth it first without heaven in place seed it second morning saying.",
            category: "Travel, Lifestyle",
            comments: "03 Comments"
          },
          {
            day: "15",
            month: "Jan",
            title: "Google inks pact for new 35-storey office",
            excerpt: "That dominion stars lights dominion divide years for fourth have don't stars is that he earth it first without heaven in place seed it second morning saying.",
            category: "Travel, Lifestyle",
            comments: "03 Comments"
          },
          {
            day: "15",
            month: "Jan",
            title: "Google inks pact for new 35-storey office",
            excerpt: "That dominion stars lights dominion divide years for fourth have don't stars is that he earth it first without heaven in place seed it second morning saying.",
            category: "Travel, Lifestyle",
            comments: "03 Comments"
          }
        ],
        sidebar: {
          search_button: "Search",
          category_title: "Category",
          recent_title: "Recent Post",
          recent_posts: [
            { title: "From life was you fish...", date: "January 12, 2019" },
            { title: "The Amazing Hubble", date: "02 Hours ago" },
            { title: "Astronomy Or Astrology", date: "03 Hours ago" },
            { title: "Asteroids telescope", date: "01 Hours ago" }
          ],
          tag_title: "Tag Clouds",
          instagram_title: "Instagram Feeds",
          newsletter_title: "Newsletter",
          newsletter_button: "Subscribe"
        }
      },
      detail: {
        hero_title: "Blog Details",
        title: "Second divided from form fish beast made every of seas all gathered us saying he our",
        category: "Travel, Lifestyle",
        comments_count: "03 Comments",
        excerpt: "MCSE boot camps have its supporters and its detractors. Some people do not understand why you should have to spend money on boot camp when you can get the MCSE study materials yourself at a fraction of the camp price. However, who has the willpower",
        paragraph1: "MCSE boot camps have its supporters and its detractors. Some people do not understand why you should have to spend money on boot camp when you can get the MCSE study materials yourself at a fraction of the camp price. However, who has the willpower to actually sit through a self-imposed MCSE training. who has the willpower to actually",
        paragraph2: "MCSE boot camps have its supporters and its detractors. Some people do not understand why you should have to spend money on boot camp when you can get the MCSE study materials yourself at a fraction of the camp price. However, who has the willpower",
        quote: "MCSE boot camps have its supporters and its detractors. Some people do not understand why you should have to spend money on boot camp when you can get the MCSE study materials yourself at a fraction of the camp price. However, who has the willpower to actually sit through a self-imposed MCSE training.",
        paragraph3: "MCSE boot camps have its supporters and its detractors. Some people do not understand why you should have to spend money on boot camp when you can get the MCSE study materials yourself at a fraction of the camp price. However, who has the willpower to actually sit through a self-imposed MCSE training. who has the willpower to actually",
        like_text: "Lily and 4 people like this",
        prev_label: "Prev Post",
        prev_title: "Space The Final Frontier",
        next_label: "Next Post",
        next_title: "Telescopes 101",
        author_name: "Harvard milan",
        author_bio: "Second divided from form fish beast made. Every of seas all gathered use saying you're, he our dominion twon Second divided from",
        comments_title: "05 Comments",
        comments: [
          {
            text: "Multiply sea night grass fourth day sea lesser rule open subdue female fill which them Blessed, give fill lesser bearing multiply sea night grass fourth day sea lesser",
            name: "Emilly Blunt",
            date: "December 4, 2017 at 3:12 pm"
          },
          {
            text: "Multiply sea night grass fourth day sea lesser rule open subdue female fill which them Blessed, give fill lesser bearing multiply sea night grass fourth day sea lesser",
            name: "Emilly Blunt",
            date: "December 4, 2017 at 3:12 pm"
          },
          {
            text: "Multiply sea night grass fourth day sea lesser rule open subdue female fill which them Blessed, give fill lesser bearing multiply sea night grass fourth day sea lesser",
            name: "Emilly Blunt",
            date: "December 4, 2017 at 3:12 pm"
          }
        ],
        reply_heading: "Leave a Reply",
        submit_label: "Post Comment"
      }
    },
    layanan: [
      { nama: "Cuci Kiloan", harga: "Mulai Rp7.000/kg", deskripsi: "Cuci kering lipat atau cuci setrika dengan harga per kilogram." },
      { nama: "Cuci Satuan", harga: "Mulai Rp15.000", deskripsi: "Bed cover, selimut, sprei, jaket, dan pakaian khusus." },
      { nama: "Setrika Saja", harga: "Mulai Rp5.000/kg", deskripsi: "Pakaian rapi dengan setrika uap dan pewangi premium." },
      { nama: "Antar Jemput", harga: "Gratis*", deskripsi: "Gratis antar-jemput untuk area Malang dengan minimal order." }
    ],
    kalender: {
      kicker: "Jadwal & Antar-Jemput",
      title: "Jadwal operasional {{brand.nama}}",
      subtitle: "Cuci, setrika, dan antar-jemput berjalan setiap hari. Pilih slot yang paling nyaman untuk Anda.",
      jam: [
        { hari: "Senin – Jumat", waktu: "07.00 – 21.00", buka: true },
        { hari: "Sabtu", waktu: "07.00 – 20.00", buka: true },
        { hari: "Minggu & hari libur", waktu: "08.00 – 17.00", buka: true }
      ],
      slot: [
        { label: "Pagi", waktu: "08.00 – 10.00" },
        { label: "Siang", waktu: "12.00 – 14.00" },
        { label: "Sore", waktu: "16.00 – 18.00" }
      ],
      catatan: "Libur nasional tetap melayani antar-jemput terbatas. Konfirmasi jadwal lewat WhatsApp agar kurir tidak menunggu.",
      promo: "Antar-jemput gratis untuk area Malang dengan minimal order 3 kg."
    },
    sosmed: {
      kicker: "Terhubung",
      title: "Media sosial & kontak cepat",
      subtitle: "Ikuti kabar terbaru {{brand.nama}} atau hubungi kami langsung untuk jadwal antar-jemput.",
      links: [
        { label: "WhatsApp", value: "0853-2573-0777", url: "https://wa.me/6285325730777", icon: "fab fa-whatsapp" },
        { label: "Instagram", value: "@noorlaundry.id", url: "https://www.instagram.com/noorlaundry.id", icon: "fab fa-instagram" },
        { label: "Email", value: "halo@noorlaundry.id", url: "mailto:halo@noorlaundry.id", icon: "fas fa-envelope" },
        { label: "Alamat", value: "Jl. Kebonsari IV No.18A, Malang", url: "https://www.google.com/maps/search/?api=1&query=Jl.+Kebonsari+IV+No.18A,+Malang", icon: "fas fa-map-marker-alt" }
      ],
      kredit: "Digital313",
      kredit_url: "https://wa.me/6285325730777"
    },
    /*
     * Mode Advance: blok opsional yang dikelola terpisah dari alur Layout.
     * Default nonaktif agar tampilan statis Noor Laundry tetap menjadi fallback
     * saat JS mati atau localStorage kosong.
     */
    blok_html: {
      aktif: false,
      kicker: "Info",
      title: "Informasi tambahan",
      konten: ""
    },
    video: {
      aktif: false,
      kicker: "Video",
      title: "Kenali layanan kami",
      url: "",
      caption: ""
    },
    analytics: {
      aktif: false,
      measurement_id: ""
    }
  };

  /*
   * Metadata ringan untuk pengembangan layout modular ala Blogger/widget.
   * Belum dipakai untuk drag-and-drop, tetapi sudah menjadi kontrak data yang
   * stabil untuk editor tahap berikutnya.
   */
  var WIDGET_SCHEMA = [
    { id: "brand", label: "Identitas usaha", data: "brand", repeatable: false },
    { id: "contact", label: "Kontak & WhatsApp", data: "kontak", repeatable: false },
    { id: "hero", label: "Hero beranda", data: "hero", repeatable: false },
    { id: "process", label: "Cara kerja", data: "sections.process", repeatable: true },
    { id: "services", label: "Layanan & tarif", data: "layanan", repeatable: true },
    { id: "about", label: "Tentang / profil", data: "sections.about", repeatable: false },
    { id: "stats", label: "Statistik", data: "sections.stats", repeatable: true },
    { id: "cta", label: "Ajakan WhatsApp", data: "sections.cta", repeatable: false },
    { id: "map", label: "Peta & alamat", data: "kontak", repeatable: false },
    { id: "kalender", label: "Kalender & jadwal", data: "kalender", repeatable: false },
    { id: "sosmed", label: "Sosial media & kontak cepat", data: "sosmed", repeatable: false },
    { id: "html", label: "Blok HTML kustom", data: "blok_html", repeatable: false },
    { id: "video", label: "Blok video", data: "video", repeatable: false },
    { id: "analytics", label: "Google Analytics", data: "analytics", repeatable: false },
    { id: "footer", label: "Footer & kredit", data: "brand.deskripsi", repeatable: false }
  ];

  /*
   * Layout modular ala Blogger: setiap blok adalah widget dengan id stabil
   * yang dipetakan ke atribut data-cp-toggle yang sudah ada di markup asli.
   * Urutan hanya diterapkan oleh JavaScript; ketika JS mati, HTML tetap pada
   * urutan aslinya. Struktur ini selaras dengan `layout.halaman` di
   * data-klien.json sehingga konfigurasi bisa dipindah antar halaman.
   */
  var LAYOUT_PAGES = [
    {
      id: "index",
      label: "index.html · Beranda",
      blocks: [
        { id: "hero", toggle: "sec-hero", label: "Hero beranda" },
        { id: "process", toggle: "sec-process", label: "Proses / cara kerja" },
        { id: "offers", toggle: "sec-offers", label: "Layanan unggulan" },
        { id: "kalender", toggle: "sec-kalender", label: "Kalender & jadwal", extra: true },
        { id: "video", toggle: "sec-video", label: "Blok video", extra: true },
        { id: "html", toggle: "sec-html", label: "Blok HTML kustom", extra: true },
        { id: "cta", toggle: "sec-cta", label: "Ajakan WhatsApp (CTA)" },
        { id: "testimonials", toggle: "sec-testimonials", label: "Testimoni" },
        { id: "stats", toggle: "sec-stats", label: "Statistik" },
        { id: "about", toggle: "sec-about", label: "Tentang kami" },
        { id: "sosmed", toggle: "sec-sosmed", label: "Sosial media & kontak cepat", extra: true },
        { id: "map", toggle: "sec-map", label: "Peta lokasi" }
      ]
    },
    {
      id: "about",
      label: "about.html · Tentang Kami",
      blocks: [
        { id: "page-hero", toggle: "sec-page-hero", label: "Banner halaman" },
        { id: "about", toggle: "sec-about", label: "Tentang kami" },
        { id: "process", toggle: "sec-process", label: "Proses / cara kerja" },
        { id: "cta", toggle: "sec-cta", label: "Ajakan WhatsApp (CTA)" },
        { id: "testimonials", toggle: "sec-testimonials", label: "Testimoni" },
        { id: "stats", toggle: "sec-stats", label: "Statistik" },
        { id: "kalender", toggle: "sec-kalender", label: "Kalender & jadwal", extra: true },
        { id: "video", toggle: "sec-video", label: "Blok video", extra: true },
        { id: "html", toggle: "sec-html", label: "Blok HTML kustom", extra: true },
        { id: "map", toggle: "sec-map", label: "Peta lokasi" },
        { id: "sosmed", toggle: "sec-sosmed", label: "Sosial media & kontak cepat", extra: true }
      ]
    },
    {
      id: "services",
      label: "services.html · Layanan",
      blocks: [
        { id: "page-hero", toggle: "sec-page-hero", label: "Banner halaman" },
        { id: "process", toggle: "sec-process", label: "Proses / cara kerja" },
        { id: "offers", toggle: "sec-offers", label: "Layanan unggulan" },
        { id: "kalender", toggle: "sec-kalender", label: "Kalender & jadwal", extra: true },
        { id: "video", toggle: "sec-video", label: "Blok video", extra: true },
        { id: "html", toggle: "sec-html", label: "Blok HTML kustom", extra: true },
        { id: "cta", toggle: "sec-cta", label: "Ajakan WhatsApp (CTA)" },
        { id: "testimonials", toggle: "sec-testimonials", label: "Testimoni" },
        { id: "map", toggle: "sec-map", label: "Peta lokasi" },
        { id: "sosmed", toggle: "sec-sosmed", label: "Sosial media & kontak cepat", extra: true }
      ]
    },
    {
      id: "contact",
      label: "contact.html · Kontak",
      blocks: [
        { id: "page-hero", toggle: "sec-page-hero", label: "Banner halaman" },
        { id: "contact", toggle: "sec-contact", label: "Formulir & info kontak" },
        { id: "kalender", toggle: "sec-kalender", label: "Kalender & jadwal", extra: true },
        { id: "video", toggle: "sec-video", label: "Blok video", extra: true },
        { id: "html", toggle: "sec-html", label: "Blok HTML kustom", extra: true },
        { id: "sosmed", toggle: "sec-sosmed", label: "Sosial media & kontak cepat", extra: true }
      ]
    },
    {
      id: "blog",
      label: "blog.html · Daftar Blog",
      blocks: [
        { id: "page-hero", toggle: "sec-page-hero", label: "Banner halaman" },
        { id: "blog", toggle: "sec-blog", label: "Daftar artikel & sidebar" }
      ]
    },
    {
      id: "blog_details",
      label: "blog_details.html · Detail Blog",
      blocks: [
        { id: "page-hero", toggle: "sec-page-hero", label: "Banner halaman" },
        { id: "article", toggle: "sec-article", label: "Isi artikel & sidebar" }
      ]
    }
  ];

  /*
   * Item di dalam widget yang bisa diurutkan. Sumber datanya adalah array di
   * state.data, jadi urutan yang terlihat, ekspor JSON, dan ringkasan
   * WhatsApp selalu memakai urutan yang sama.
   */
  var LAYOUT_ITEMS = [
    { id: "process", label: "Langkah Cara Kerja", hint: "Urutan kartu proses di beranda, About, dan Services.", path: "sections.process.steps", title: "judul", editor: "sections" },
    { id: "offer", label: "Kartu Layanan Unggulan", hint: "Dua kartu pada blok Layanan unggulan.", path: "sections.offer.items", title: "nama", editor: "sections" },
    { id: "layanan", label: "Daftar Layanan & Tarif", hint: "Urutan layanan pada data, JSON, dan ringkasan WhatsApp.", path: "layanan", title: "nama", editor: "services" }
  ];

  var PAGE_FILES = {
    "": "index",
    "index.html": "index",
    "about.html": "about",
    "services.html": "services",
    "contact.html": "contact",
    "blog.html": "blog",
    "blog_details.html": "blog_details"
  };

  function defaultLayoutPages() {
    var pages = {};
    LAYOUT_PAGES.forEach(function (page) {
      pages[page.id] = page.blocks.map(function (block) {
        return block.id;
      });
    });
    return pages;
  }

  var ADVANCED_SECTIONS = [
    {
      id: "process",
      label: "Cara Kerja",
      hint: "Judul, label kecil, dan langkah-langkah proses.",
      open: true,
      fields: [
        { path: "sections.process.kicker", label: "Label kecil (kicker)" },
        { path: "sections.process.title", label: "Judul seksi" }
      ],
      steps: true
    },
    {
      id: "offer",
      label: "Layanan Unggulan (index + services)",
      hint: "Badge, judul, dan dua kartu layanan yang sama di beranda dan halaman Services.",
      open: true,
      fields: [
        { path: "sections.offer.kicker", label: "Badge seksi" },
        { path: "sections.offer.title", label: "Judul seksi" },
        { path: "sections.offer.items.0.nama", label: "Nama kartu 1" },
        { path: "sections.offer.items.0.deskripsi", label: "Deskripsi kartu 1", type: "textarea" },
        { path: "sections.offer.items.0.link", label: "Tautan kartu 1" },
        { path: "sections.offer.items.1.nama", label: "Nama kartu 2" },
        { path: "sections.offer.items.1.deskripsi", label: "Deskripsi kartu 2", type: "textarea" },
        { path: "sections.offer.items.1.link", label: "Tautan kartu 2" }
      ]
    },
    {
      id: "about",
      label: "Tentang / Profil Usaha",
      hint: "Judul, dua paragraf profil, CTA, dan deskripsi footer.",
      open: true,
      fields: [
        { path: "sections.about.title", label: "Judul seksi" },
        { path: "sections.about.paragraph1", label: "Paragraf 1", type: "textarea" },
        { path: "sections.about.paragraph2", label: "Paragraf 2", type: "textarea" },
        { path: "brand.deskripsi", label: "Deskripsi singkat (footer)", type: "textarea" },
        { path: "sections.about.cta_text", label: "Teks tombol" },
        { path: "sections.about.cta_link", label: "Tautan tombol" }
      ]
    },
    {
      id: "stats",
      label: "Statistik",
      hint: "Tiga angka pencapaian yang tampil di beranda.",
      fields: [
        { path: "sections.stats.kicker", label: "Label kecil (kicker)" },
        { path: "sections.stats.title", label: "Judul seksi" },
        { path: "sections.stats.items.0.nilai", label: "Angka 1" },
        { path: "sections.stats.items.0.label", label: "Caption 1" },
        { path: "sections.stats.items.1.nilai", label: "Angka 2" },
        { path: "sections.stats.items.1.label", label: "Caption 2" },
        { path: "sections.stats.items.2.nilai", label: "Angka 3" },
        { path: "sections.stats.items.2.label", label: "Caption 3" }
      ]
    },
    {
      id: "cta",
      label: "Ajakan WhatsApp",
      hint: "Blok ajakan sebelum testimoni.",
      fields: [
        { path: "sections.cta.title", label: "Judul ajakan" },
        { path: "sections.cta.description", label: "Deskripsi", type: "textarea" },
        { path: "sections.cta.button", label: "Teks tombol" }
      ]
    }
  ];

  /*
   * Editor halaman untuk semua menu header. blog.html dan blog_details.html
   * memakai editor blog lengkap di bawah; kelompok di sini melengkapi banner
   * halaman dalam, kartu layanan, dan seluruh isi contact.html.
   */
  var PAGE_EDITORS = [
    {
      id: "page-index",
      label: "index.html · Beranda",
      hint: "Judul hero, subjudul, dan tombol utama. Kartu layanan diatur pada bagian Layanan Unggulan di atas.",
      open: false,
      fields: [
        { path: "hero.judul", label: "Judul hero" },
        { path: "hero.subjudul", label: "Subjudul hero", type: "textarea" },
        { path: "hero.cta_teks", label: "Teks tombol hero" },
        { path: "hero.cta_link", label: "Tautan tombol hero" }
      ]
    },
    {
      id: "page-about",
      label: "about.html · Tentang Kami",
      hint: "Judul banner halaman. Isi profil dan tombol diatur pada bagian Tentang / Profil Usaha.",
      open: false,
      fields: [
        { path: "pages.about.hero_title", label: "Judul banner halaman" }
      ]
    },
    {
      id: "page-services",
      label: "services.html · Layanan",
      hint: "Judul banner halaman. Badge, judul seksi, dan kartu layanan diatur pada bagian Layanan Unggulan di atas.",
      open: false,
      fields: [
        { path: "pages.services.hero_title", label: "Judul banner halaman" }
      ]
    },
    {
      id: "page-contact",
      label: "contact.html · Kontak",
      hint: "Banner, judul formulir, placeholder, tombol kirim, dan tiga keterangan info kontak.",
      open: false,
      fields: [
        { path: "pages.contact.hero_title", label: "Judul banner halaman" },
        { path: "pages.contact.title", label: "Judul seksi kontak" },
        { path: "pages.contact.name_placeholder", label: "Placeholder nama" },
        { path: "pages.contact.email_placeholder", label: "Placeholder email" },
        { path: "pages.contact.subject_placeholder", label: "Placeholder subjek" },
        { path: "pages.contact.message_placeholder", label: "Placeholder pesan", type: "textarea" },
        { path: "pages.contact.submit_label", label: "Teks tombol kirim" },
        { path: "pages.contact.info_location", label: "Keterangan alamat" },
        { path: "pages.contact.info_hours", label: "Keterangan jam operasional" },
        { path: "pages.contact.info_email", label: "Keterangan email" }
      ]
    }
  ];

  var layoutFromStorage = false;
  var storedAdvanceKeys = {};

  /* Dideklarasikan sebelum state dimuat karena sanitasi HTML berjalan saat load. */
  var HTML_ALLOWED_TAGS = {
    A: true, P: true, DIV: true, SPAN: true, STRONG: true, EM: true, B: true, I: true,
    U: true, S: true, SMALL: true, MARK: true, H2: true, H3: true, H4: true,
    UL: true, OL: true, LI: true, BLOCKQUOTE: true, BR: true, HR: true,
    CODE: true, PRE: true, FIGURE: true, FIGCAPTION: true, IMG: true,
    DL: true, DT: true, DD: true
  };

  var HTML_DANGEROUS_TAGS = {
    SCRIPT: true, STYLE: true, IFRAME: true, OBJECT: true, EMBED: true, FORM: true,
    INPUT: true, BUTTON: true, SELECT: true, OPTION: true, TEXTAREA: true, LINK: true,
    META: true, BASE: true, SVG: true, MATH: true, TEMPLATE: true, NOSCRIPT: true,
    AUDIO: true, VIDEO: true, SOURCE: true, TRACK: true, CANVAS: true, PORTAL: true
  };
  var state = loadState();
  var imageSourceCache = {};
  var originals = new WeakMap();
  var originalHidden = new WeakMap();
  var applyTimer = null;
  var toastTimer = null;
  var lastMapKey = "";
  var lastFocus = null;
  var appliedAnalyticsId = "";
  var lastVideoPreviewUrl = "";
  var lastHtmlPreview = "";
  var root = null;
  var els = {};

  /*
   * Kontrol tampil/sembunyi memakai state.hidden berisi id dari atribut
   * data-cp-toggle. Tidak ada file HTML yang dihapus: elemen hanya diberi
   * atribut hidden, sehingga markup asli tetap menjadi fallback saat JS mati.
   */
  var TOGGLE_GROUPS = [
    { id: "nav", label: "Menu navigasi (header)" },
    { id: "footer", label: "Menu footer" },
    { id: "section", label: "Blok seksi halaman" }
  ];

  /* ----------------------------------------------------------------------
     Generic helpers
     ---------------------------------------------------------------------- */
  function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function deepMerge(target, source) {
    if (!isObject(source)) {
      return target;
    }
    Object.keys(source).forEach(function (key) {
      var value = source[key];
      if (isObject(value)) {
        if (!isObject(target[key])) {
          target[key] = {};
        }
        deepMerge(target[key], value);
      } else if (value !== undefined) {
        target[key] = value;
      }
    });
    return target;
  }

  function getPath(data, path) {
    return String(path || "").split(".").reduce(function (value, part) {
      if (value === null || value === undefined) {
        return undefined;
      }
      return value[part];
    }, data);
  }

  function setPath(data, path, value) {
    var parts = String(path || "").split(".");
    var cursor = data;
    for (var index = 0; index < parts.length - 1; index += 1) {
      var key = parts[index];
      var next = parts[index + 1];
      if (!Array.isArray(cursor[key]) && !isObject(cursor[key])) {
        cursor[key] = /^\d+$/.test(next) ? [] : {};
      }
      cursor = cursor[key];
    }
    cursor[parts[parts.length - 1]] = value;
  }

  function resolveTokens(value) {
    var text = String(value === null || value === undefined ? "" : value);
    var guard = 0;
    while (text.indexOf("{{") !== -1 && guard < 4) {
      guard += 1;
      text = text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, function (match, path) {
        var resolved = getPath(state.data, path);
        if (resolved === null || resolved === undefined || isObject(resolved) || Array.isArray(resolved)) {
          return "";
        }
        return String(resolved);
      });
    }
    return text;
  }

  function resolveDeep(value) {
    if (Array.isArray(value)) {
      return value.map(resolveDeep);
    }
    if (isObject(value)) {
      var result = {};
      Object.keys(value).forEach(function (key) {
        result[key] = resolveDeep(value[key]);
      });
      return result;
    }
    return typeof value === "string" ? resolveTokens(value) : value;
  }

  function displayValue(path) {
    var value = getPath(state.data, path);
    return typeof value === "string" ? resolveTokens(value) : value;
  }

  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function intlPhone(value) {
    var digits = digitsOnly(value);
    if (!digits) {
      return "";
    }
    if (digits.indexOf("62") === 0) {
      return digits;
    }
    if (digits.charAt(0) === "0") {
      return "62" + digits.slice(1);
    }
    return "62" + digits;
  }

  function currentTheme() {
    var theme = null;
    try {
      if (typeof window.getLaundryTheme === "function") {
        theme = window.getLaundryTheme();
      }
    } catch (error) {
      theme = null;
    }
    if (!theme) {
      theme = document.documentElement.getAttribute("data-theme");
    }
    return /^theme-(0[1-9]|10)$/.test(theme || "") ? theme : DEFAULT_THEME;
  }

  function themeName(id) {
    for (var index = 0; index < THEMES.length; index += 1) {
      if (THEMES[index].id === id) {
        return THEMES[index].name;
      }
    }
    return id;
  }

  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  /* ----------------------------------------------------------------------
     Persistence
     ---------------------------------------------------------------------- */
  function createState() {
    return {
      data: clone(DEFAULTS),
      images: {},
      hidden: {},
      layout: { pages: defaultLayoutPages() },
      imageMeta: {},
      imageFocus: {}
    };
  }

  function loadState() {
    var fresh = createState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return fresh;
      }
      var parsed = JSON.parse(raw);
      if (!isObject(parsed)) {
        return fresh;
      }
      var incoming = isObject(parsed.data) ? parsed.data : parsed;
      ["blok_html", "video", "analytics"].forEach(function (key) {
        storedAdvanceKeys[key] = isObject(incoming[key]);
      });
      deepMerge(fresh.data, incoming);
      if (isObject(parsed.images)) {
        Object.keys(parsed.images).forEach(function (key) {
          if (typeof parsed.images[key] === "string" && parsed.images[key]) {
            fresh.images[key] = parsed.images[key];
          }
        });
      }
      if (isObject(parsed.hidden)) {
        Object.keys(parsed.hidden).forEach(function (key) {
          if (typeof parsed.hidden[key] === "boolean") {
            fresh.hidden[key] = parsed.hidden[key];
          }
        });
      }
      if (isObject(parsed.imageMeta)) {
        fresh.imageMeta = sanitizeImageMeta(parsed.imageMeta);
      }
      if (isObject(parsed.imageFocus)) {
        Object.keys(parsed.imageFocus).forEach(function (key) {
          fresh.imageFocus[key] = normalizeFocus(parsed.imageFocus[key]);
        });
      }
      var layoutPages = isObject(parsed.layout) && isObject(parsed.layout.pages)
        ? parsed.layout.pages
        : (isObject(parsed.layout) && isObject(parsed.layout.halaman) ? parsed.layout.halaman : null);
      if (layoutPages) {
        fresh.layout.pages = sanitizeLayoutPages(layoutPages);
        layoutFromStorage = true;
      }
    } catch (error) {
      return fresh;
    }
    return sanitizeState(fresh);
  }

  function textOr(value, fallback) {
    return typeof value === "string" && value.trim() ? value : fallback;
  }

  function numberOr(value, fallback) {
    var number = Number(value);
    return isFinite(number) && number > 0 ? Math.round(number) : fallback;
  }

  function normalizeFocus(value) {
    return value === "top" || value === "bottom" ? value : "center";
  }

  function sanitizeImageMeta(input) {
    var result = {};
    if (!isObject(input)) {
      return result;
    }
    Object.keys(input).forEach(function (key) {
      var meta = input[key];
      if (!isObject(meta)) {
        return;
      }
      result[key] = {
        sourceWidth: numberOr(meta.sourceWidth, 0),
        sourceHeight: numberOr(meta.sourceHeight, 0),
        width: numberOr(meta.width, 0),
        height: numberOr(meta.height, 0),
        focus: normalizeFocus(meta.focus),
        warning: typeof meta.warning === "string" ? meta.warning.slice(0, 700) : "",
        hasWarning: meta.hasWarning === true,
        normalized: meta.normalized === true,
        format: typeof meta.format === "string" ? meta.format.slice(0, 40) : ""
      };
    });
    return result;
  }

  /* ----------------------------------------------------------------------
     Mode Advance — sanitasi HTML, video, dan Google Analytics
     Semua nilai disaring ketat sebelum disimpan, dirender, atau diekspor.
     ---------------------------------------------------------------------- */
  function safeUrlScheme(value) {
    var url = String(value == null ? "" : value).replace(/[\u0000-\u0020]+/g, "").trim();
    if (!url) {
      return "";
    }
    var scheme = url.match(/^([a-z][a-z0-9+.-]*):/i);
    if (!scheme) {
      return "relative";
    }
    var name = scheme[1].toLowerCase();
    if (name === "http" || name === "https" || name === "mailto" || name === "tel") {
      return name;
    }
    return "";
  }

  function isSafeHtmlHref(value) {
    var scheme = safeUrlScheme(value);
    return scheme === "http" || scheme === "https" || scheme === "mailto" ||
      scheme === "tel" || scheme === "relative";
  }

  function isSafeHtmlImageSrc(value) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) {
      return false;
    }
    if (/^data:image\/(png|jpe?g|gif|webp|avif);/i.test(raw)) {
      return !/javascript:/i.test(raw);
    }
    var scheme = safeUrlScheme(raw);
    return scheme === "http" || scheme === "https" || scheme === "relative";
  }

  function cleanHtmlNode(parent) {
    Array.prototype.slice.call(parent.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        return;
      }
      if (node.nodeType !== 1) {
        if (node.parentNode) {
          node.parentNode.removeChild(node);
        }
        return;
      }
      var tag = String(node.tagName || "").toUpperCase();
      if (HTML_DANGEROUS_TAGS[tag]) {
        if (node.parentNode) {
          node.parentNode.removeChild(node);
        }
        return;
      }
      if (!HTML_ALLOWED_TAGS[tag]) {
        /* Tag tak dikenal dilepas, tetapi teks aman di dalamnya dipertahankan. */
        cleanHtmlNode(node);
        while (node.firstChild) {
          node.parentNode.insertBefore(node.firstChild, node);
        }
        node.parentNode.removeChild(node);
        return;
      }

      Array.prototype.slice.call(node.attributes).forEach(function (attribute) {
        var name = String(attribute.name || "").toLowerCase();
        var value = attribute.value;
        var keep = false;
        if (tag === "A" && name === "href") {
          keep = isSafeHtmlHref(value);
        } else if (tag === "IMG" && name === "src") {
          keep = isSafeHtmlImageSrc(value);
        } else if (tag === "IMG" && (name === "alt" || name === "title")) {
          keep = true;
        }
        if (!keep) {
          node.removeAttribute(attribute.name);
        }
      });

      if (tag === "A") {
        var href = node.getAttribute("href") || "";
        if (href) {
          node.setAttribute("rel", "noopener noreferrer");
          if (/^https?:/i.test(href)) {
            node.setAttribute("target", "_blank");
          }
        }
      }
      if (tag === "IMG" && !node.getAttribute("src")) {
        node.parentNode.removeChild(node);
        return;
      }
      cleanHtmlNode(node);
    });
  }

  function sanitizeBlockHtml(value) {
    var input = String(value == null ? "" : value);
    if (!input.trim()) {
      return "";
    }
    var holder = document.createElement("div");
    holder.innerHTML = input.slice(0, 30000);
    cleanHtmlNode(holder);
    /* Lapisan kedua menangkap node hasil unwrap yang mungkin tersisip. */
    cleanHtmlNode(holder);
    return holder.innerHTML.slice(0, 20000);
  }

  function videoEmbedUrl(value) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) {
      return "";
    }
    var parsed;
    try {
      parsed = new URL(raw, window.location.href);
    } catch (error) {
      return "";
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    var host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    var videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v") || "";
      } else {
        var pathMatch = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/);
        videoId = pathMatch ? pathMatch[1] : "";
      }
    } else if (host === "vimeo.com") {
      var vimeoMatch = parsed.pathname.match(/^\/(\d{6,12})(?:\/|$)/);
      videoId = vimeoMatch ? vimeoMatch[1] : "";
    } else if (host === "player.vimeo.com") {
      var playerMatch = parsed.pathname.match(/^\/video\/(\d{6,12})(?:\/|$)/);
      videoId = playerMatch ? playerMatch[1] : "";
    }
    if (!/^[A-Za-z0-9_-]{6,32}$/.test(videoId)) {
      return "";
    }
    if (host.indexOf("vimeo") !== -1) {
      return "https://player.vimeo.com/video/" + videoId;
    }
    return "https://www.youtube-nocookie.com/embed/" + videoId + "?rel=0";
  }

  function isValidGaId(value) {
    return /^G-[A-Z0-9]{4,20}$/.test(String(value == null ? "" : value).trim().toUpperCase());
  }

  function sanitizeAdvanceData(data) {
    if (!isObject(data.blok_html)) {
      data.blok_html = clone(DEFAULTS.blok_html);
    }
    var htmlBlock = data.blok_html;
    htmlBlock.aktif = htmlBlock.aktif === true;
    htmlBlock.kicker = String(htmlBlock.kicker == null ? "" : htmlBlock.kicker).slice(0, 80);
    htmlBlock.title = String(htmlBlock.title == null ? "" : htmlBlock.title).slice(0, 160);
    htmlBlock.konten = sanitizeBlockHtml(htmlBlock.konten);

    if (!isObject(data.video)) {
      data.video = clone(DEFAULTS.video);
    }
    var video = data.video;
    video.aktif = video.aktif === true;
    video.kicker = String(video.kicker == null ? "" : video.kicker).slice(0, 80);
    video.title = String(video.title == null ? "" : video.title).slice(0, 160);
    video.url = String(video.url == null ? "" : video.url).trim().slice(0, 500);
    video.caption = String(video.caption == null ? "" : video.caption).slice(0, 300);

    if (!isObject(data.analytics)) {
      data.analytics = clone(DEFAULTS.analytics);
    }
    var analytics = data.analytics;
    analytics.aktif = analytics.aktif === true;
    analytics.measurement_id = String(analytics.measurement_id == null ? "" : analytics.measurement_id)
      .trim().toUpperCase().slice(0, 40);
  }

  function sanitizeLayoutPages(input) {
    var pages = defaultLayoutPages();
    if (!isObject(input)) {
      return pages;
    }
    LAYOUT_PAGES.forEach(function (page) {
      var saved = input[page.id];
      if (!Array.isArray(saved)) {
        return;
      }
      var valid = {};
      page.blocks.forEach(function (block) {
        valid[block.id] = true;
      });
      var seen = {};
      var order = [];
      saved.forEach(function (id) {
        if (typeof id === "string" && valid[id] && !seen[id]) {
          seen[id] = true;
          order.push(id);
        }
      });
      /* Blok baru (mis. kalender/sosmed) disisipkan pada posisi default,
         bukan sekadar ditempel di akhir, agar layout tersimpan tetap rapi. */
      page.blocks.forEach(function (block, defaultIndex) {
        if (seen[block.id]) {
          return;
        }
        var insertAt = order.length;
        for (var next = defaultIndex + 1; next < page.blocks.length; next += 1) {
          var nextAt = order.indexOf(page.blocks[next].id);
          if (nextAt !== -1) {
            insertAt = nextAt;
            break;
          }
        }
        order.splice(insertAt, 0, block.id);
        seen[block.id] = true;
      });
      pages[page.id] = order;
    });
    return pages;
  }

  function sanitizeState(target) {
    var data = target.data;
    if (!isObject(data.brand)) {
      data.brand = clone(DEFAULTS.brand);
    }
    if (!isObject(data.kontak)) {
      data.kontak = clone(DEFAULTS.kontak);
    }
    if (!isObject(data.seo)) {
      data.seo = clone(DEFAULTS.seo);
    }
    if (!isObject(data.hero)) {
      data.hero = clone(DEFAULTS.hero);
    }
    if (!isObject(data.pages)) {
      data.pages = clone(DEFAULTS.pages);
    }
    if (!isObject(data.sections)) {
      data.sections = clone(DEFAULTS.sections);
    }

    data.brand.nama = textOr(data.brand.nama, DEFAULTS.brand.nama);
    data.brand.tagline = textOr(data.brand.tagline, DEFAULTS.brand.tagline);
    data.brand.deskripsi = textOr(data.brand.deskripsi, DEFAULTS.brand.deskripsi);
    data.kontak.telepon = textOr(data.kontak.telepon, DEFAULTS.kontak.telepon);
    data.kontak.whatsapp = textOr(data.kontak.whatsapp, data.kontak.telepon || DEFAULTS.kontak.whatsapp);
    data.kontak.wa_pesan = textOr(data.kontak.wa_pesan, DEFAULTS.kontak.wa_pesan);
    data.kontak.wa_pesan_pickup = textOr(data.kontak.wa_pesan_pickup, DEFAULTS.kontak.wa_pesan_pickup);
    data.kontak.alamat = textOr(data.kontak.alamat, DEFAULTS.kontak.alamat);
    data.kontak.maps_url = textOr(data.kontak.maps_url, DEFAULTS.kontak.maps_url);
    data.kontak.email = textOr(data.kontak.email, DEFAULTS.kontak.email);
    data.seo.title = textOr(data.seo.title, DEFAULTS.seo.title);
    data.seo.description = textOr(data.seo.description, DEFAULTS.seo.description);

    data.hero.judul = textOr(data.hero.judul, DEFAULTS.hero.judul);
    data.hero.subjudul = textOr(data.hero.subjudul, DEFAULTS.hero.subjudul);
    data.hero.cta_teks = textOr(data.hero.cta_teks, DEFAULTS.hero.cta_teks);
    data.hero.cta_link = textOr(data.hero.cta_link, DEFAULTS.hero.cta_link);

    ["about", "services", "contact"].forEach(function (pageId) {
      if (!isObject(data.pages[pageId])) {
        data.pages[pageId] = clone(DEFAULTS.pages[pageId]);
      }
    });
    data.pages.about.hero_title = textOr(data.pages.about.hero_title, DEFAULTS.pages.about.hero_title);
    data.pages.services.hero_title = textOr(data.pages.services.hero_title, DEFAULTS.pages.services.hero_title);
    Object.keys(DEFAULTS.pages.contact).forEach(function (key) {
      data.pages.contact[key] = textOr(data.pages.contact[key], DEFAULTS.pages.contact[key]);
    });

    ["process", "offer", "about", "stats", "cta"].forEach(function (sectionId) {
      if (!isObject(data.sections[sectionId])) {
        data.sections[sectionId] = clone(DEFAULTS.sections[sectionId]);
      }
    });

    var process = data.sections.process;
    process.kicker = textOr(process.kicker, DEFAULTS.sections.process.kicker);
    process.title = textOr(process.title, DEFAULTS.sections.process.title);
    var processSteps = Array.isArray(process.steps) ? process.steps : [];
    process.steps = processSteps.filter(function (item) {
      return isObject(item);
    }).map(function (item) {
      return {
        judul: textOr(item.judul, "Langkah laundry"),
        deskripsi: String(item.deskripsi || "")
      };
    });
    if (!process.steps.length) {
      process.steps = clone(DEFAULTS.sections.process.steps);
    }

    var offer = data.sections.offer;
    offer.kicker = textOr(offer.kicker, DEFAULTS.sections.offer.kicker);
    offer.title = textOr(offer.title, DEFAULTS.sections.offer.title);
    var offerItems = Array.isArray(offer.items) ? offer.items : [];
    offer.items = DEFAULTS.sections.offer.items.map(function (fallback, index) {
      var item = isObject(offerItems[index]) ? offerItems[index] : {};
      return {
        nama: textOr(item.nama, fallback.nama),
        deskripsi: textOr(item.deskripsi, fallback.deskripsi),
        link: textOr(item.link, fallback.link)
      };
    });

    var about = data.sections.about;
    about.title = textOr(about.title, DEFAULTS.sections.about.title);
    about.paragraph1 = textOr(about.paragraph1, DEFAULTS.sections.about.paragraph1);
    about.paragraph2 = textOr(about.paragraph2, DEFAULTS.sections.about.paragraph2);
    about.cta_text = textOr(about.cta_text, DEFAULTS.sections.about.cta_text);
    about.cta_link = textOr(about.cta_link, DEFAULTS.sections.about.cta_link);

    var stats = data.sections.stats;
    stats.kicker = textOr(stats.kicker, DEFAULTS.sections.stats.kicker);
    stats.title = textOr(stats.title, DEFAULTS.sections.stats.title);
    var statItems = Array.isArray(stats.items) ? stats.items : [];
    stats.items = statItems.filter(function (item) {
      return isObject(item);
    }).map(function (item) {
      return {
        nilai: textOr(item.nilai, "0"),
        label: String(item.label || "")
      };
    });
    while (stats.items.length < DEFAULTS.sections.stats.items.length) {
      stats.items.push(clone(DEFAULTS.sections.stats.items[stats.items.length]));
    }

    var cta = data.sections.cta;
    cta.title = textOr(cta.title, DEFAULTS.sections.cta.title);
    cta.description = textOr(cta.description, DEFAULTS.sections.cta.description);
    cta.button = textOr(cta.button, DEFAULTS.sections.cta.button);

    if (!isObject(data.blog)) {
      data.blog = clone(DEFAULTS.blog);
    }
    var blog = data.blog;
    if (!isObject(blog.list)) {
      blog.list = clone(DEFAULTS.blog.list);
    }
    if (!isObject(blog.detail)) {
      blog.detail = clone(DEFAULTS.blog.detail);
    }

    blog.list.hero_title = textOr(blog.list.hero_title, DEFAULTS.blog.list.hero_title);
    var listArticles = Array.isArray(blog.list.articles) ? blog.list.articles : [];
    blog.list.articles = DEFAULTS.blog.list.articles.map(function (fallback, index) {
      var item = isObject(listArticles[index]) ? listArticles[index] : {};
      return {
        day: textOr(item.day, fallback.day),
        month: textOr(item.month, fallback.month),
        title: textOr(item.title, fallback.title),
        excerpt: textOr(item.excerpt, fallback.excerpt),
        category: textOr(item.category, fallback.category),
        comments: textOr(item.comments, fallback.comments)
      };
    });

    if (!isObject(blog.list.sidebar)) {
      blog.list.sidebar = clone(DEFAULTS.blog.list.sidebar);
    }
    var sidebar = blog.list.sidebar;
    sidebar.search_button = textOr(sidebar.search_button, DEFAULTS.blog.list.sidebar.search_button);
    sidebar.category_title = textOr(sidebar.category_title, DEFAULTS.blog.list.sidebar.category_title);
    sidebar.recent_title = textOr(sidebar.recent_title, DEFAULTS.blog.list.sidebar.recent_title);
    var recentPosts = Array.isArray(sidebar.recent_posts) ? sidebar.recent_posts : [];
    sidebar.recent_posts = DEFAULTS.blog.list.sidebar.recent_posts.map(function (fallback, index) {
      var item = isObject(recentPosts[index]) ? recentPosts[index] : {};
      return {
        title: textOr(item.title, fallback.title),
        date: textOr(item.date, fallback.date)
      };
    });
    sidebar.tag_title = textOr(sidebar.tag_title, DEFAULTS.blog.list.sidebar.tag_title);
    sidebar.instagram_title = textOr(sidebar.instagram_title, DEFAULTS.blog.list.sidebar.instagram_title);
    sidebar.newsletter_title = textOr(sidebar.newsletter_title, DEFAULTS.blog.list.sidebar.newsletter_title);
    sidebar.newsletter_button = textOr(sidebar.newsletter_button, DEFAULTS.blog.list.sidebar.newsletter_button);

    var detail = blog.detail;
    Object.keys(DEFAULTS.blog.detail).forEach(function (key) {
      if (key === "comments") {
        return;
      }
      detail[key] = textOr(detail[key], DEFAULTS.blog.detail[key]);
    });
    var detailComments = Array.isArray(detail.comments) ? detail.comments : [];
    detail.comments = DEFAULTS.blog.detail.comments.map(function (fallback, index) {
      var item = isObject(detailComments[index]) ? detailComments[index] : {};
      return {
        text: textOr(item.text, fallback.text),
        name: textOr(item.name, fallback.name),
        date: textOr(item.date, fallback.date)
      };
    });

    var services = Array.isArray(data.layanan) ? data.layanan : [];
    data.layanan = services.filter(function (item) {
      return isObject(item);
    }).map(function (item) {
      return {
        nama: String(item.nama || "Layanan"),
        harga: String(item.harga || ""),
        deskripsi: String(item.deskripsi || "")
      };
    });
    sanitizeAdvanceData(data);
    return target;
  }

  function saveState() {
    try {
      if (isObject(state.data.blok_html)) {
        state.data.blok_html.konten = sanitizeBlockHtml(state.data.blok_html.konten);
      }
      if (isObject(state.data.analytics)) {
        state.data.analytics.measurement_id = String(state.data.analytics.measurement_id || "")
          .trim().toUpperCase().slice(0, 40);
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 2,
        updatedAt: new Date().toISOString(),
        data: state.data,
        images: state.images,
        hidden: state.hidden,
        layout: { pages: state.layout.pages },
        imageMeta: state.imageMeta,
        imageFocus: state.imageFocus,
        widgets: WIDGET_SCHEMA
      }));
      return true;
    } catch (error) {
      showToast("Penyimpanan browser penuh. Gunakan URL/path atau gambar di bawah 3 MB.");
      return false;
    }
  }

  /* ----------------------------------------------------------------------
     Data binding
     ---------------------------------------------------------------------- */
  function buildPayload() {
    var data = resolveDeep(state.data);
    var waNumber = intlPhone(data.kontak.whatsapp || data.kontak.telepon);
    var brandName = data.brand.nama || DEFAULTS.brand.nama;
    var htmlBlock = isObject(data.blok_html) ? data.blok_html : DEFAULTS.blok_html;
    var videoBlock = isObject(data.video) ? data.video : DEFAULTS.video;
    var analytics = isObject(data.analytics) ? data.analytics : DEFAULTS.analytics;
    var embedUrl = videoEmbedUrl(videoBlock.url);
    var gaId = String(analytics.measurement_id || "").trim().toUpperCase();
    return {
      brand: {
        nama: brandName,
        tagline: data.brand.tagline,
        deskripsi: data.brand.deskripsi
      },
      kontak: {
        telepon: data.kontak.telepon || data.kontak.whatsapp,
        whatsapp: data.kontak.whatsapp,
        wa_number: waNumber,
        wa_url: waNumber ? "https://wa.me/" + waNumber : "",
        telepon_link: waNumber ? "+" + waNumber : "",
        alamat: data.kontak.alamat,
        maps_url: data.kontak.maps_url,
        email: data.kontak.email,
        wa_pesan: data.kontak.wa_pesan || ("Halo " + brandName + ", saya ingin memesan layanan laundry."),
        wa_pesan_pickup: data.kontak.wa_pesan_pickup || ""
      },
      seo: data.seo,
      hero: data.hero,
      pages: data.pages,
      sections: data.sections,
      blog: data.blog,
      kalender: data.kalender,
      sosmed: data.sosmed,
      blok_html: {
        aktif: htmlBlock.aktif === true,
        kicker: htmlBlock.kicker || "",
        title: htmlBlock.title || "",
        konten: sanitizeBlockHtml(htmlBlock.konten)
      },
      video: {
        aktif: videoBlock.aktif === true,
        kicker: videoBlock.kicker || "",
        title: videoBlock.title || "",
        url: videoBlock.url || "",
        caption: videoBlock.caption || "",
        embed_url: embedUrl,
        valid: !!embedUrl
      },
      analytics: {
        aktif: analytics.aktif === true,
        measurement_id: gaId,
        valid: isValidGaId(gaId)
      },
      proses: data.sections.process.steps,
      statistik: data.sections.stats.items,
      footer: {
        deskripsi: data.brand.deskripsi,
        kredit: "Digital313",
        kredit_url: CREDIT_WA
      },
      layanan: data.layanan.map(function (item) {
        return {
          nama: item.nama,
          harga: item.harga,
          deskripsi: item.deskripsi || ""
        };
      })
    };
  }

  function applyAnalytics(config) {
    var safe = isObject(config) ? config : {};
    var id = safe.aktif === true && isValidGaId(safe.measurement_id)
      ? String(safe.measurement_id).trim().toUpperCase()
      : "";

    if (!id) {
      if (appliedAnalyticsId) {
        window["ga-disable-" + appliedAnalyticsId] = true;
        qsa('script[data-cp-ga]').forEach(function (node) {
          node.parentNode.removeChild(node);
        });
        appliedAnalyticsId = "";
      }
      return false;
    }

    if (appliedAnalyticsId === id) {
      return true;
    }
    if (appliedAnalyticsId) {
      window["ga-disable-" + appliedAnalyticsId] = true;
    }
    window["ga-disable-" + id] = false;
    qsa('script[data-cp-ga]').forEach(function (node) {
      node.parentNode.removeChild(node);
    });

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", id, { anonymize_ip: true });

    var existing = qs('script[src*="googletagmanager.com/gtag/js"]');
    if (!existing) {
      var script = document.createElement("script");
      script.async = true;
      script.setAttribute("data-cp-ga", id);
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
      script.onerror = function () {
        /* Offline or blocked network: the rest of the preview keeps working. */
      };
      document.head.appendChild(script);
    }
    appliedAnalyticsId = id;
    return true;
  }

  function applyPreview() {
    var payload = buildPayload();

    if (typeof window.applyClientData === "function") {
      try {
        window.applyClientData(payload, { source: "client-preview" });
      } catch (error) {
        /* The static markup remains usable when the loader is unavailable. */
      }
    }

    try {
      window.postMessage({ type: "CLIENT_PREVIEW_UPDATE", data: payload }, "*");
    } catch (error) {
      /* postMessage is optional; applyClientData already ran above. */
    }

    applyProcessRepeaters(payload.sections.process.steps);
    ensureExtraBlocks();
    renderExtraBlocks(payload);
    applyAnalytics(payload.analytics);
    applyLayout();
    updateMapEmbeds();
    refreshAdvancedValues();
    refreshAdvanceStatus(payload);
    applyVisibility();
  }

  function scheduleApply() {
    if (applyTimer) {
      window.clearTimeout(applyTimer);
    }
    applyTimer = window.setTimeout(function () {
      applyTimer = null;
      applyPreview();
      saveState();
      updateExports();
    }, 220);
  }

  /* ----------------------------------------------------------------------
     Show / hide menu items and section blocks
     The state stores booleans: true hides, false explicitly re-shows an
     element that the client hid manually in the markup. Deleting the key
     returns to the authored default, so manual edits stay respected.
     ---------------------------------------------------------------------- */
  function groupOfId(id) {
    var key = String(id || "");
    if (key.indexOf("nav-") === 0) {
      return "nav";
    }
    if (key.indexOf("footer-") === 0) {
      return "footer";
    }
    if (key.indexOf("sec-") === 0) {
      return "section";
    }
    var node = qs('[data-cp-toggle="' + key.replace(/"/g, "") + '"]');
    return (node && node.getAttribute("data-cp-toggle-group")) || "section";
  }

  function hasToggleState(id) {
    return Object.prototype.hasOwnProperty.call(state.hidden, id);
  }

  function toggleIsHidden(element) {
    var id = element.getAttribute("data-cp-toggle");
    if (hasToggleState(id)) {
      return state.hidden[id] === true;
    }
    if (originalHidden.has(element)) {
      return originalHidden.get(element);
    }
    return element.hidden === true || element.hasAttribute("hidden");
  }

  function applyVisibility() {
    qsa("[data-cp-toggle]").forEach(function (element) {
      if (!originalHidden.has(element)) {
        originalHidden.set(element, element.hidden === true || element.hasAttribute("hidden"));
      }
      var id = element.getAttribute("data-cp-toggle");
      var hidden = toggleIsHidden(element);
      element.hidden = hidden;
      element.classList.toggle("cp-toggle-hidden", hidden);
      if (hidden) {
        element.setAttribute("aria-hidden", "true");
      } else {
        element.removeAttribute("aria-hidden");
      }
    });
    refreshTogglePanel();
  }

  function toggleTargets() {
    var seen = {};
    var result = [];
    qsa("[data-cp-toggle]").forEach(function (element) {
      var id = element.getAttribute("data-cp-toggle");
      if (!id || seen[id]) {
        return;
      }
      seen[id] = true;
      result.push({
        id: id,
        label: element.getAttribute("data-cp-toggle-label") || id,
        group: element.getAttribute("data-cp-toggle-group") || groupOfId(id)
      });
    });
    return result;
  }

  function renderToggleGroups() {
    var wrap = qs("[data-cp-toggle-groups]");
    if (!wrap) {
      return;
    }
    var targets = toggleTargets();
    var html = TOGGLE_GROUPS.map(function (group) {
      var items = targets.filter(function (item) {
        return item.group === group.id;
      });
      if (!items.length) {
        return "";
      }
      var rows = items.map(function (item) {
        return '<label class="cp-toggle-row" data-cp-toggle-row="' + escapeAttr(item.id) + '">' +
          '<input type="checkbox" class="cp-toggle-check" data-cp-toggle-input="' + escapeAttr(item.id) + '" checked>' +
          '<span class="cp-toggle-text"><b>' + escapeHtml(item.label) + '</b><small>id: ' + escapeHtml(item.id) + '</small></span>' +
          '<span class="cp-toggle-pill" data-cp-toggle-pill aria-hidden="true">Tampil</span>' +
          '</label>';
      }).join("");
      return '<div class="cp-toggle-group" data-cp-toggle-group-card="' + group.id + '">' +
        '<div class="cp-toggle-group-head">' +
        '<span class="cp-toggle-group-title"><b>' + escapeHtml(group.label) + '</b><small>' + items.length + ' item di halaman ini</small></span>' +
        '<button type="button" class="cp-btn cp-btn-ghost" data-cp-reset-toggle-group="' + group.id + '">Reset</button>' +
        '</div>' +
        '<div class="cp-toggle-list">' + rows + '</div>' +
        '</div>';
    }).join("");

    wrap.innerHTML = html || '<p class="cp-hint">Tidak ada elemen yang bisa diatur di halaman ini.</p>';
    refreshTogglePanel();
  }

  function refreshTogglePanel() {
    qsa("[data-cp-toggle-input]").forEach(function (input) {
      var id = input.getAttribute("data-cp-toggle-input");
      var element = qs('[data-cp-toggle="' + String(id).replace(/"/g, "") + '"]');
      if (!element) {
        return;
      }
      var hidden = toggleIsHidden(element);
      input.checked = !hidden;
      var row = input.closest ? input.closest("[data-cp-toggle-row]") : null;
      if (row) {
        row.classList.toggle("is-hidden", hidden);
      }
      var pill = row ? qs("[data-cp-toggle-pill]", row) : null;
      if (pill) {
        pill.textContent = hidden ? "Disembunyikan" : "Tampil";
      }
    });
  }

  function renderLayoutEditor() {
    var select = qs("[data-cp-layout-page]");
    if (select && !layoutPageByKey(select.value)) {
      select.value = currentPageKey();
    }
    var pageId = select ? select.value : currentPageKey();
    var page = layoutPageByKey(pageId) || LAYOUT_PAGES[0];
    if (!page) {
      return;
    }

    var order = state.layout.pages[page.id] || page.blocks.map(function (block) {
      return block.id;
    });
    var blocksById = {};
    page.blocks.forEach(function (block) {
      blocksById[block.id] = block;
    });

    var editor = qs("[data-cp-layout-editor]");
    if (editor) {
      var rows = order.map(function (id, index) {
        var block = blocksById[id];
        if (!block) {
          return "";
        }
        var element = layoutBlockElement(block);
        var hidden = element ? toggleIsHidden(element) : false;
        return '<div class="cp-layout-row" data-cp-layout-row="' + escapeAttr(block.id) + '">' +
          '<span class="cp-layout-index" aria-hidden="true">' + (index + 1) + '</span>' +
          '<span class="cp-layout-name"><b>' + escapeHtml(block.label) + '</b><small>widget: ' + escapeHtml(block.id) + '</small></span>' +
          '<label class="cp-layout-vis" title="Tampilkan blok ini">' +
          '  <input type="checkbox" data-cp-layout-toggle="' + escapeAttr(block.toggle) + '"' + (hidden ? "" : " checked") + '>' +
          '  <span>Tampil</span>' +
          '</label>' +
          '<span class="cp-layout-actions">' +
          '  <button type="button" class="cp-layout-move" data-cp-layout-move="' + escapeAttr(page.id + "|" + block.id + "|-1") + '" aria-label="Naikkan ' + escapeAttr(block.label) + '"' + (index === 0 ? " disabled" : "") + '>&uarr;</button>' +
          '  <button type="button" class="cp-layout-move" data-cp-layout-move="' + escapeAttr(page.id + "|" + block.id + "|1") + '" aria-label="Turunkan ' + escapeAttr(block.label) + '"' + (index === order.length - 1 ? " disabled" : "") + '>&darr;</button>' +
          '</span>' +
          '</div>';
      }).join("");
      editor.innerHTML = rows || '<p class="cp-hint">Halaman ini tidak memiliki blok yang bisa diurutkan.</p>';
    }

    var itemWrap = qs("[data-cp-layout-items]");
    if (!itemWrap) {
      return;
    }
    itemWrap.innerHTML = LAYOUT_ITEMS.map(function (widget) {
      var items = getWidgetItems(widget.id) || [];
      var itemRows = items.map(function (item, index) {
        var title = item && item[widget.title] ? String(item[widget.title]) : "Item " + (index + 1);
        var extra = widget.id === "layanan" && item && item.harga ? " · " + item.harga : "";
        return '<div class="cp-layout-item-row">' +
          '<span class="cp-layout-index" aria-hidden="true">' + (index + 1) + '</span>' +
          '<span class="cp-layout-name"><b>' + escapeHtml(title) + '</b><small>' + escapeHtml(extra.replace(/^ · /, "") || widget.id) + '</small></span>' +
          '<span class="cp-layout-actions">' +
          '  <button type="button" class="cp-layout-move" data-cp-widget-move="' + escapeAttr(widget.id + "|" + index + "|-1") + '" aria-label="Naikkan item ' + (index + 1) + '"' + (index === 0 ? " disabled" : "") + '>&uarr;</button>' +
          '  <button type="button" class="cp-layout-move" data-cp-widget-move="' + escapeAttr(widget.id + "|" + index + "|1") + '" aria-label="Turunkan item ' + (index + 1) + '"' + (index === items.length - 1 ? " disabled" : "") + '>&darr;</button>' +
          '</span>' +
          '</div>';
      }).join("");
      return '<div class="cp-layout-item-group">' +
        '<div class="cp-layout-item-head"><b>' + escapeHtml(widget.label) + '</b><small>' + escapeHtml(widget.hint) + '</small></div>' +
        '<div class="cp-layout-item-list">' + (itemRows || '<p class="cp-hint">Belum ada item.</p>') + '</div>' +
        '</div>';
    }).join("");
  }

  function setToggleVisibility(id, visible) {
    if (!id) {
      return;
    }
    var element = qs('[data-cp-toggle="' + String(id).replace(/"/g, "") + '"]');
    var manualHidden = !!(element && originalHidden.has(element) && originalHidden.get(element));
    if (visible && !manualHidden) {
      delete state.hidden[id];
    } else {
      state.hidden[id] = !visible;
    }
    saveState();
    applyVisibility();
    updateExports();
  }

  function resetToggleGroup(group) {
    var changed = false;
    Object.keys(state.hidden).forEach(function (id) {
      if (groupOfId(id) === group) {
        delete state.hidden[id];
        changed = true;
      }
    });
    if (!changed) {
      showToast("Tidak ada perubahan tampil/sembunyi pada bagian ini.");
      return;
    }
    saveState();
    applyVisibility();
    updateExports();
    showToast("Tampilan bagian " + group + " dikembalikan ke default.");
  }

  function hiddenIdsByGroup(group) {
    return Object.keys(state.hidden).filter(function (id) {
      return state.hidden[id] === true && groupOfId(id) === group;
    }).sort();
  }

  function hiddenCounts() {
    return {
      total: Object.keys(state.hidden).filter(function (id) {
        return state.hidden[id] === true;
      }).length,
      nav: hiddenIdsByGroup("nav").length,
      footer: hiddenIdsByGroup("footer").length,
      section: hiddenIdsByGroup("section").length
    };
  }

  /* ----------------------------------------------------------------------
     Modular layout (Blogger-style widgets)
     The static markup is never rewritten. Blocks are moved at runtime using
     the existing data-cp-toggle hooks, so the authored order is the fallback.
     ---------------------------------------------------------------------- */
  function currentPageKey() {
    var file = "";
    try {
      var path = window.location.pathname || "";
      file = path.split("/").pop().toLowerCase();
    } catch (error) {
      file = "";
    }
    return PAGE_FILES[file] || "index";
  }

  function layoutPageByKey(key) {
    for (var index = 0; index < LAYOUT_PAGES.length; index += 1) {
      if (LAYOUT_PAGES[index].id === key) {
        return LAYOUT_PAGES[index];
      }
    }
    return null;
  }

  function layoutBlockElement(block) {
    return qs('[data-cp-toggle="' + String(block.toggle).replace(/"/g, "") + '"]');
  }

  function applyLayout() {
    var key = currentPageKey();
    var page = layoutPageByKey(key);
    if (!page) {
      return;
    }
    var order = state.layout.pages[key] || page.blocks.map(function (block) {
      return block.id;
    });
    var blocksById = {};
    page.blocks.forEach(function (block) {
      blocksById[block.id] = block;
    });

    var nodes = [];
    order.forEach(function (id) {
      var block = blocksById[id];
      if (!block) {
        return;
      }
      var node = layoutBlockElement(block);
      if (node && nodes.indexOf(node) === -1) {
        nodes.push(node);
      }
    });
    if (nodes.length < 2) {
      return;
    }

    var groups = [];
    nodes.forEach(function (node) {
      var parent = node.parentNode;
      if (!parent) {
        return;
      }
      var group = null;
      for (var index = 0; index < groups.length; index += 1) {
        if (groups[index].parent === parent) {
          group = groups[index];
          break;
        }
      }
      if (!group) {
        group = { parent: parent, nodes: [] };
        groups.push(group);
      }
      group.nodes.push(node);
    });

    groups.forEach(function (group) {
      var desired = group.nodes;
      if (desired.length < 2) {
        return;
      }
      var current = Array.prototype.filter.call(group.parent.children, function (child) {
        return desired.indexOf(child) !== -1;
      });
      var same = current.length === desired.length && current.every(function (node, index) {
        return node === desired[index];
      });
      if (same) {
        return;
      }
      var anchor = current.length ? current[0].nextSibling : null;
      while (anchor && desired.indexOf(anchor) !== -1) {
        anchor = anchor.nextSibling;
      }
      desired.forEach(function (node) {
        group.parent.insertBefore(node, anchor);
      });
    });
  }

  function layoutOrderLabels(pageKey) {
    var page = layoutPageByKey(pageKey);
    if (!page) {
      return [];
    }
    var order = state.layout.pages[pageKey] || page.blocks.map(function (block) {
      return block.id;
    });
    var blocksById = {};
    page.blocks.forEach(function (block) {
      blocksById[block.id] = block;
    });
    return order.map(function (id) {
      return blocksById[id] ? blocksById[id].label : id;
    });
  }

  function getWidgetItems(widgetId) {
    if (widgetId === "process") {
      return state.data.sections.process.steps;
    }
    if (widgetId === "offer") {
      return state.data.sections.offer.items;
    }
    if (widgetId === "layanan") {
      return state.data.layanan;
    }
    return null;
  }

  function moveLayoutBlock(pageId, blockId, direction) {
    var page = layoutPageByKey(pageId);
    if (!page) {
      return;
    }
    var order = (state.layout.pages[pageId] || []).slice();
    var index = order.indexOf(blockId);
    var target = index + direction;
    if (index < 0 || target < 0 || target >= order.length) {
      return;
    }
    order.splice(index, 1);
    order.splice(target, 0, blockId);
    state.layout.pages[pageId] = order;
    saveState();
    applyLayout();
    updateExports();
    renderLayoutEditor();
    showToast("Urutan blok disimpan.");
  }

  function moveWidgetItem(widgetId, index, direction) {
    var items = getWidgetItems(widgetId);
    if (!items || index < 0 || index >= items.length) {
      return;
    }
    var target = index + direction;
    if (target < 0 || target >= items.length) {
      return;
    }
    var moved = items.splice(index, 1)[0];
    items.splice(target, 0, moved);
    if (widgetId === "layanan") {
      renderServicesEditor();
    } else {
      renderSectionsEditor();
    }
    saveState();
    scheduleApply();
    updateExports();
    renderLayoutEditor();
    showToast("Urutan item widget disimpan.");
  }

  function resetLayoutPage(pageId) {
    var defaults = defaultLayoutPages();
    if (!defaults[pageId]) {
      return;
    }
    state.layout.pages[pageId] = defaults[pageId];
    saveState();
    applyLayout();
    updateExports();
    renderLayoutEditor();
    showToast("Urutan layout halaman dikembalikan ke default.");
  }

  function resetLayoutAll() {
    state.layout.pages = defaultLayoutPages();
    saveState();
    applyLayout();
    updateExports();
    renderLayoutEditor();
    showToast("Semua urutan layout & widget dikembalikan ke default.");
  }

  /* ----------------------------------------------------------------------
     Blok tambahan jalur utama: Kalender & Sosmed
     Markup disuntikkan oleh JavaScript ke dalam <main>, sehingga HTML statis
     tetap utuh saat JS mati. Konten berasal dari state.data agar ikut
     tersimpan, diekspor ke JSON, dan muncul di ringkasan WhatsApp.
     ---------------------------------------------------------------------- */
  var EXTRA_BLOCKS = {
    kalender: { label: "Kalender & jadwal", toggle: "sec-kalender" },
    sosmed: { label: "Sosial media & kontak cepat", toggle: "sec-sosmed" },
    html: { label: "Blok HTML kustom", toggle: "sec-html" },
    video: { label: "Blok video", toggle: "sec-video" }
  };

  function extraBlockEnabled(kind) {
    var data = resolveDeep(state.data);
    if (kind === "html") {
      var htmlBlock = isObject(data.blok_html) ? data.blok_html : DEFAULTS.blok_html;
      return htmlBlock.aktif === true && !!sanitizeBlockHtml(htmlBlock.konten);
    }
    if (kind === "video") {
      var videoBlock = isObject(data.video) ? data.video : DEFAULTS.video;
      return videoBlock.aktif === true && !!videoEmbedUrl(videoBlock.url);
    }
    return true;
  }

  function pageBlockExists(page, kind) {
    var found = false;
    page.blocks.forEach(function (block) {
      if (block.id === kind) {
        found = true;
      }
    });
    return found;
  }

  function pageHasAuthoredBlocks(page) {
    for (var index = 0; index < page.blocks.length; index += 1) {
      var block = page.blocks[index];
      if (!block.extra && layoutBlockElement(block)) {
        return true;
      }
    }
    return false;
  }

  function ensureExtraBlocks() {
    var page = layoutPageByKey(currentPageKey());
    var main = qs("main");
    if (!page || !main) {
      return;
    }
    var allowed = pageHasAuthoredBlocks(page);
    Object.keys(EXTRA_BLOCKS).forEach(function (kind) {
      var config = EXTRA_BLOCKS[kind];
      var wanted = allowed && pageBlockExists(page, kind) && extraBlockEnabled(kind);
      var existing = qs('[data-cp-extra-block="' + kind + '"]');
      if (!wanted) {
        if (existing && existing.parentNode) {
          existing.parentNode.removeChild(existing);
        }
        return;
      }
      if (existing) {
        return;
      }
      var section = document.createElement("section");
      section.className = "cp-extra cp-extra-" + kind;
      section.setAttribute("data-cp-extra-block", kind);
      section.setAttribute("data-cp-toggle", config.toggle);
      section.setAttribute("data-cp-toggle-group", "section");
      section.setAttribute("data-cp-toggle-label", config.label);
      main.appendChild(section);
    });
  }

  function extraBlockHeadHtml(data, fallbackTitle) {
    return '<div class="cp-extra-head">' +
      (data.kicker ? '<span class="cp-extra-kicker">' + escapeHtml(data.kicker) + '</span>' : '') +
      '<h2 class="cp-extra-title">' + escapeHtml(data.title || fallbackTitle) + '</h2>' +
      (data.subtitle ? '<p class="cp-extra-sub">' + escapeHtml(data.subtitle) + '</p>' : '') +
      '</div>';
  }

  function safeLinkHref(value) {
    var url = String(value == null ? "" : value).trim();
    if (!url) {
      return "";
    }
    if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) {
      return url;
    }
    if (/^[a-z0-9][a-z0-9-]*(\.html|\.php)?$/i.test(url) || /^[./][a-z0-9][a-z0-9./_-]*$/i.test(url)) {
      return url;
    }
    return "";
  }

  function kalenderBlockHtml(data) {
    var jam = Array.isArray(data.jam) ? data.jam : [];
    var slot = Array.isArray(data.slot) ? data.slot : [];
    var hours = jam.map(function (item) {
      var isOpen = item.buka !== false;
      return '<li class="' + (isOpen ? "is-open" : "is-closed") + '">' +
        '<span class="cp-cal-day">' + escapeHtml(item.hari || "-") + '</span>' +
        '<span class="cp-cal-time">' + escapeHtml(item.waktu || "-") + '</span>' +
        '<span class="cp-cal-flag">' + (isOpen ? "Buka" : "Tutup") + '</span>' +
        '</li>';
    }).join("");
    var slots = slot.map(function (item) {
      return '<span class="cp-cal-slot">' +
        '<b>' + escapeHtml(item.label || "Slot") + '</b>' +
        '<small>' + escapeHtml(item.waktu || "-") + '</small>' +
        '</span>';
    }).join("");

    return '<div class="cp-extra-inner">' +
      extraBlockHeadHtml(data, "Jadwal operasional") +
      '<div class="cp-cal-grid">' +
      '<div class="cp-cal-card">' +
      '<h3 class="cp-cal-card-title"><i class="fas fa-clock" aria-hidden="true"></i> Jam buka</h3>' +
      (hours ? '<ul class="cp-cal-hours">' + hours + '</ul>' : '<p class="cp-cal-empty">Jadwal belum diisi.</p>') +
      '</div>' +
      '<div class="cp-cal-card">' +
      '<h3 class="cp-cal-card-title"><i class="fas fa-truck" aria-hidden="true"></i> Slot antar-jemput</h3>' +
      (slots ? '<div class="cp-cal-slots">' + slots + '</div>' : '<p class="cp-cal-empty">Slot belum diisi.</p>') +
      '<p class="cp-cal-hint">Pilih slot lalu konfirmasi lewat WhatsApp.</p>' +
      '</div>' +
      '</div>' +
      '<div class="cp-cal-notes">' +
      (data.catatan ? '<p class="cp-cal-note"><i class="fas fa-circle-info" aria-hidden="true"></i><span>' + escapeHtml(data.catatan) + '</span></p>' : '') +
      (data.promo ? '<p class="cp-cal-promo"><i class="fas fa-tags" aria-hidden="true"></i><span>' + escapeHtml(data.promo) + '</span></p>' : '') +
      '</div>' +
      '</div>';
  }

  function sosmedBlockHtml(data, payload) {
    var links = Array.isArray(data.links) ? data.links : [];
    var cards = links.map(function (item) {
      var href = safeLinkHref(item.url);
      var icon = /^[a-z0-9 -]+$/i.test(String(item.icon || "")) ? String(item.icon) : "fas fa-link";
      var inner = '<span class="cp-sos-icon"><i class="' + escapeAttr(icon) + '" aria-hidden="true"></i></span>' +
        '<span class="cp-sos-text"><b>' + escapeHtml(item.label || "Tautan") + '</b>' +
        '<small>' + escapeHtml(item.value || "") + '</small></span>';
      if (href) {
        return '<a class="cp-sos-card" href="' + escapeAttr(href) + '" target="_blank" rel="noopener">' + inner + '</a>';
      }
      return '<span class="cp-sos-card is-static">' + inner + '</span>';
    }).join("");

    var alamat = payload && payload.kontak && payload.kontak.alamat
      ? payload.kontak.alamat
      : DEFAULTS.kontak.alamat;
    var waNumber = payload && payload.kontak && payload.kontak.wa_number
      ? payload.kontak.wa_number
      : "6285325730777";
    var waUrl = "https://wa.me/" + waNumber;
    var kredit = data.kredit || "Digital313";
    var kreditUrl = safeLinkHref(data.kredit_url) || CREDIT_WA;

    return '<div class="cp-extra-inner">' +
      extraBlockHeadHtml(data, "Media sosial & kontak cepat") +
      '<div class="cp-sos-grid">' + (cards || '<p class="cp-cal-empty">Tautan belum diisi.</p>') + '</div>' +
      '<div class="cp-sos-foot">' +
      '<p class="cp-sos-address"><i class="fas fa-map-marker-alt" aria-hidden="true"></i> <span>' + escapeHtml(alamat) + '</span></p>' +
      '<p class="cp-sos-credit">Dibuat oleh <a href="' + escapeAttr(kreditUrl) + '" target="_blank" rel="noopener">' +
      escapeHtml(kredit) + '</a> · <a href="' + escapeAttr(waUrl) + '" target="_blank" rel="noopener">WhatsApp 085325730777</a></p>' +
      '</div>' +
      '</div>';
  }

  function htmlBlockHtml(data) {
    var safe = isObject(data) ? data : {};
    var content = sanitizeBlockHtml(safe.konten);
    if (!content) {
      return '<div class="cp-extra-inner"><p class="cp-cal-empty">Blok HTML belum diisi.</p></div>';
    }
    return '<div class="cp-extra-inner">' +
      extraBlockHeadHtml(safe, "Informasi tambahan") +
      '<div class="cp-html-card"><div class="cp-html-body">' + content + '</div></div>' +
      '</div>';
  }

  function videoBlockHtml(data) {
    var safe = isObject(data) ? data : {};
    var embedUrl = videoEmbedUrl(safe.url);
    if (!embedUrl) {
      return '<div class="cp-extra-inner">' +
        extraBlockHeadHtml(safe, "Video") +
        '<p class="cp-cal-empty">Tautan video belum valid. Gunakan tautan YouTube atau Vimeo.</p>' +
        '</div>';
    }
    return '<div class="cp-extra-inner">' +
      extraBlockHeadHtml(safe, "Video") +
      '<div class="cp-video-card">' +
      '<div class="cp-video-frame">' +
      '<iframe src="' + escapeAttr(embedUrl) + '" title="' + escapeAttr(safe.title || "Video") + '" ' +
      'loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +
      'allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
      '</div>' +
      (safe.caption ? '<p class="cp-video-caption">' + escapeHtml(safe.caption) + '</p>' : "") +
      '</div>' +
      '</div>';
  }

  function renderExtraBlocks(payload) {
    var kalender = qs('[data-cp-extra-block="kalender"]');
    if (kalender) {
      kalender.innerHTML = kalenderBlockHtml(payload.kalender || DEFAULTS.kalender);
    }
    var sosmed = qs('[data-cp-extra-block="sosmed"]');
    if (sosmed) {
      sosmed.innerHTML = sosmedBlockHtml(payload.sosmed || DEFAULTS.sosmed, payload);
    }
    var htmlBlock = qs('[data-cp-extra-block="html"]');
    if (htmlBlock) {
      htmlBlock.innerHTML = htmlBlockHtml(payload.blok_html || DEFAULTS.blok_html);
    }
    var video = qs('[data-cp-extra-block="video"]');
    if (video) {
      video.innerHTML = videoBlockHtml(payload.video || DEFAULTS.video);
    }
  }

  /* ----------------------------------------------------------------------
     Section repeaters (Cara Kerja)
     Existing markup is reused; extra cards are cloned and surplus cards are
     hidden. This keeps the static HTML safe when JavaScript is disabled.
     ---------------------------------------------------------------------- */
  function applyProcessRepeaters(steps) {
    var safeSteps = Array.isArray(steps) && steps.length ? steps : DEFAULTS.sections.process.steps;
    qsa("[data-cp-process-list]").forEach(function (list) {
      var items = qsa("[data-cp-process-item]", list);
      if (!items.length) {
        return;
      }
      var template = items[0];
      safeSteps.forEach(function (step, index) {
        var item = items[index];
        if (!item) {
          item = template.cloneNode(true);
          item.removeAttribute("data-bind");
          list.appendChild(item);
          items.push(item);
        }
        item.hidden = false;
        item.setAttribute("data-cp-process-index", String(index));
        var title = qs("[data-cp-process-title]", item);
        var description = qs("[data-cp-process-desc]", item);
        if (title) {
          title.textContent = step.judul;
        }
        if (description) {
          description.textContent = step.deskripsi;
        }
      });
      for (var index = safeSteps.length; index < items.length; index += 1) {
        items[index].hidden = true;
      }
    });
  }

  function refreshAdvancedValues() {
    qsa("[data-cp-advanced] [data-cp-field], [data-cp-adv] [data-cp-field]").forEach(function (field) {
      if (document.activeElement === field) {
        return;
      }
      var path = field.getAttribute("data-cp-field");
      var value = displayValue(path);
      if (value === undefined || value === null) {
        return;
      }
      if (field.value !== String(value)) {
        field.value = String(value);
      }
    });
  }

  /* ----------------------------------------------------------------------
     Google Maps embed
     ---------------------------------------------------------------------- */
  function extractMapQuery(value) {
    var url = String(value || "").trim();
    if (!url) {
      return "";
    }
    try {
      var parsed = new URL(url, window.location.href);
      var q = parsed.searchParams.get("q") || parsed.searchParams.get("query");
      if (q) {
        return q;
      }
      var place = parsed.pathname.match(/\/place\/([^/]+)/);
      if (place) {
        return decodeURIComponent(place[1].replace(/\+/g, " "));
      }
      var coords = url.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      if (coords) {
        return coords[1] + "," + coords[2];
      }
    } catch (error) {
      return /^https?:/i.test(url) ? "" : url;
    }
    return /^https?:/i.test(url) ? "" : url;
  }

  function updateMapEmbeds() {
    var iframes = qsa('iframe[src*="google.com/maps"], .Map-area iframe, .map-embed iframe');
    var status = qs("[data-cp-embed-status]");
    if (!iframes.length) {
      if (status) {
        status.textContent = "Halaman ini tidak memuat embed peta. Tautan alamat di footer tetap diperbarui.";
      }
      return;
    }

    var data = resolveDeep(state.data);
    var customMaps = data.kontak.maps_url && data.kontak.maps_url !== DEFAULTS.kontak.maps_url;
    var query = (customMaps ? extractMapQuery(data.kontak.maps_url) : "") || data.kontak.alamat;
    if (!query) {
      return;
    }
    var mapTitle = "Lokasi " + data.brand.nama + ", " + data.kontak.alamat;
    var key = query + "|" + data.kontak.alamat + "|" + mapTitle;
    if (status) {
      status.textContent = "Embed peta terdeteksi dan diperbarui otomatis dari alamat/tautan Maps.";
    }
    if (key === lastMapKey) {
      return;
    }
    lastMapKey = key;
    var src = "https://www.google.com/maps?q=" + encodeURIComponent(query) + "&output=embed";
    iframes.forEach(function (frame) {
      frame.setAttribute("src", src);
      var currentTitle = frame.getAttribute("title") || "";
      if (!currentTitle || /^Lokasi\b/i.test(currentTitle) || frame.hasAttribute("data-map-title-auto")) {
        frame.setAttribute("title", mapTitle);
      }
    });
  }

  /* ----------------------------------------------------------------------
     Image slots
     ---------------------------------------------------------------------- */
  function currentImage(slot) {
    return state.images[slot.id] || slot.defaultSrc;
  }

  function captureOriginal(element) {
    if (originals.has(element)) {
      return originals.get(element);
    }

    var record = { kind: "none", value: "" };
    if (element.tagName === "LINK") {
      record = { kind: "link", value: element.getAttribute("href") || "" };
    } else if (element.tagName === "IMG") {
      record = { kind: "img", value: element.getAttribute("src") || "" };
    } else if (element.getAttribute("data-img-type") === "logo") {
      record = { kind: "logo", value: element.innerHTML };
    } else if (element.hasAttribute("data-background")) {
      record = { kind: "bg", value: element.getAttribute("data-background") || "" };
    }

    originals.set(element, record);
    return record;
  }

  function restoreOriginal(element, record) {
    if (record.kind === "img") {
      if (record.value) {
        element.setAttribute("src", record.value);
      }
    } else if (record.kind === "link") {
      if (record.value) {
        element.setAttribute("href", record.value);
      }
    } else if (record.kind === "logo") {
      element.innerHTML = record.value;
    } else if (record.kind === "bg" && record.value) {
      element.style.backgroundImage = 'url("' + record.value.replace(/"/g, "%22") + '")';
      element.style.backgroundSize = "";
      element.style.backgroundPosition = "";
      element.style.backgroundRepeat = "";
    } else {
      element.style.backgroundImage = "";
      element.style.backgroundSize = "";
      element.style.backgroundPosition = "";
      element.style.backgroundRepeat = "";
    }
  }

  function applySlot(slotId) {
    var nodes = qsa('[data-img-slot="' + slotId + '"]');
    var url = state.images[slotId];
    nodes.forEach(function (element) {
      var record = captureOriginal(element);
      if (!url) {
        restoreOriginal(element, record);
        return;
      }

      if (record.kind === "img") {
        element.setAttribute("src", url);
      } else if (record.kind === "link") {
        element.setAttribute("href", url);
      } else if (record.kind === "logo") {
        element.innerHTML = "";
        var img = document.createElement("img");
        img.className = "cp-logo-img";
        img.src = url;
        img.alt = "";
        element.appendChild(img);
      } else {
        element.style.backgroundImage = 'url("' + url.replace(/"/g, "%22") + '")';
        element.style.backgroundSize = "cover";
        element.style.backgroundPosition = "center center";
        element.style.backgroundRepeat = "no-repeat";
      }
    });
  }

  function applyImages() {
    SLOTS.forEach(function (slot) {
      applySlot(slot.id);
    });
  }

  function isSafeImageUrl(value) {
    var url = String(value || "").trim();
    if (!url) {
      return false;
    }
    if (/^(javascript|vbscript|data:text\/html)/i.test(url)) {
      return false;
    }
    if (/^data:/i.test(url) && !/^data:image\//i.test(url)) {
      return false;
    }
    return true;
  }

  function slotById(slotId) {
    for (var index = 0; index < SLOTS.length; index += 1) {
      if (SLOTS[index].id === slotId) {
        return SLOTS[index];
      }
    }
    return null;
  }

  function parseSlotDimensions(slot) {
    var match = String(slot && slot.size || "").match(/(\d+)\s*[×x]\s*(\d+)/i);
    var width = match ? Number(match[1]) : 1200;
    var height = match ? Number(match[2]) : 800;
    if (!width || !height) {
      width = 1200;
      height = 800;
    }
    return { width: width, height: height, ratio: width / height };
  }

  function greatestCommonDivisor(a, b) {
    var x = Math.abs(Math.round(a));
    var y = Math.abs(Math.round(b));
    while (y) {
      var temp = y;
      y = x % y;
      x = temp;
    }
    return x || 1;
  }

  function ratioLabel(width, height) {
    var divisor = greatestCommonDivisor(width, height);
    return Math.round(width / divisor) + ":" + Math.round(height / divisor);
  }

  function orientationLabel(width, height) {
    var largest = Math.max(width, height);
    if (Math.abs(width - height) <= largest * 0.02) {
      return "persegi";
    }
    return width > height ? "mendatar" : "tegak";
  }

  function focusLabel(value) {
    if (value === "top") {
      return "atas";
    }
    if (value === "bottom") {
      return "bawah";
    }
    return "tengah";
  }

  function loadImageElement(dataUrl) {
    return new Promise(function (resolve, reject) {
      var image = new Image();
      image.onload = function () {
        resolve(image);
      };
      image.onerror = function () {
        reject(new Error("Gambar tidak dapat dibaca."));
      };
      image.src = dataUrl;
    });
  }

  function computeImageBox(slot, sourceWidth, sourceHeight) {
    var target = parseSlotDimensions(slot);
    var width = target.width;
    var height = target.height;
    var cap = Math.min(1, IMAGE_MAX_SIDE / Math.max(width, height));
    width = Math.max(1, Math.round(width * cap));
    height = Math.max(1, Math.round(height * cap));

    /* Jangan memperbesar gambar kecil melebihi sisi terpanjang aslinya. */
    var upscaleLimit = Math.min(1, Math.max(sourceWidth, sourceHeight) / Math.max(width, height));
    if (upscaleLimit < 1) {
      width = Math.max(1, Math.round(width * upscaleLimit));
      height = Math.max(1, Math.round(height * upscaleLimit));
    }
    return { width: width, height: height, target: target };
  }

  function buildImageMeta(slot, sourceWidth, sourceHeight, outputWidth, outputHeight, focus, normalized, format) {
    var target = parseSlotDimensions(slot);
    var sourceRatio = sourceWidth / sourceHeight;
    var targetRatio = target.width / target.height;
    var ratioGap = Math.abs(sourceRatio - targetRatio) / targetRatio;
    var sourceOrientation = orientationLabel(sourceWidth, sourceHeight);
    var targetOrientation = orientationLabel(target.width, target.height);
    var isVector = format === "image/svg+xml";
    var lowResolution = !isVector && (sourceWidth < target.width * 0.6 || sourceHeight < target.height * 0.6);
    var reasons = [];

    if (ratioGap > IMAGE_RATIO_TOLERANCE) {
      reasons.push("rasio asli " + ratioLabel(sourceWidth, sourceHeight) + " berbeda dari saran " + slot.ratio);
    }
    if (sourceOrientation !== targetOrientation && ratioGap > 0.02) {
      reasons.push("orientasi asli " + sourceOrientation + " sedangkan slot menyarankan " + targetOrientation);
    }
    if (lowResolution) {
      reasons.push("resolusi asli " + sourceWidth + "×" + sourceHeight + " px lebih kecil dari saran " + target.width + "×" + target.height + " px");
    }

    var warning = reasons.length
      ? "Ukuran gambar belum ideal. Ukuran asli " + sourceWidth + "×" + sourceHeight + " px (rasio " +
        ratioLabel(sourceWidth, sourceHeight) + ", " + sourceOrientation + "); saran slot " + slot.size +
        " (rasio " + slot.ratio + ", " + slot.orientation + "). " + reasons.join("; ") + ". "
      : "";
    if (format === "image/svg+xml") {
      warning += "Gambar SVG dipertahankan sebagai vektor dengan dimensi asli " + sourceWidth + "×" + sourceHeight +
        " px; pastikan rasio dan area amannya sesuai saran slot.";
    } else {
      warning += "Gambar otomatis disesuaikan menjadi " + outputWidth + "×" + outputHeight + " px (rasio " +
        ratioLabel(outputWidth, outputHeight) + ") dengan fokus " + focusLabel(focus) +
        " agar preview tetap rapi dan hemat memori.";
    }
    if (reasons.length) {
      warning += " Untuk hasil terbaik, gunakan gambar " + slot.size + " (rasio " + slot.ratio + ", " +
        slot.orientation + ") atau ubah posisi fokus lalu unggah ulang.";
    }

    return {
      sourceWidth: sourceWidth,
      sourceHeight: sourceHeight,
      width: outputWidth,
      height: outputHeight,
      focus: normalizeFocus(focus),
      warning: warning,
      hasWarning: reasons.length > 0,
      normalized: !!normalized,
      format: format || ""
    };
  }

  function encodeCanvas(canvas, preferredType) {
    var type = preferredType;
    var quality = type === "image/jpeg" ? 0.86 : 0.9;
    var dataUrl = canvas.toDataURL(type, quality);

    if (type === "image/webp" && dataUrl.indexOf("data:image/webp") !== 0) {
      type = "image/png";
      dataUrl = canvas.toDataURL(type);
    }

    var attempts = 0;
    while (dataUrl.length > IMAGE_MAX_DATA_URL && attempts < 3 && (type === "image/jpeg" || type === "image/webp")) {
      quality = Math.max(0.52, quality - 0.12);
      attempts += 1;
      dataUrl = canvas.toDataURL(type, quality);
    }
    return { dataUrl: dataUrl, format: type };
  }

  function normalizeUploadedImage(slot, dataUrl, sourceType, focus) {
    return loadImageElement(dataUrl).then(function (image) {
      var sourceWidth = image.naturalWidth || image.width || 0;
      var sourceHeight = image.naturalHeight || image.height || 0;
      if (!sourceWidth || !sourceHeight) {
        throw new Error("Dimensi gambar tidak terbaca.");
      }

      /* SVG tetap dipertahankan sebagai vektor; tidak dirasterisasi. */
      if (/^image\/svg\+xml$/i.test(sourceType)) {
        var svgMeta = buildImageMeta(slot, sourceWidth, sourceHeight, sourceWidth, sourceHeight, focus, false, "image/svg+xml");
        return { dataUrl: dataUrl, meta: svgMeta };
      }

      var box = computeImageBox(slot, sourceWidth, sourceHeight);
      var canvas = document.createElement("canvas");
      canvas.width = box.width;
      canvas.height = box.height;
      var context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Canvas tidak tersedia.");
      }

      var targetRatio = box.width / box.height;
      var sourceRatio = sourceWidth / sourceHeight;
      var cropWidth = sourceWidth;
      var cropHeight = sourceHeight;
      var sourceX = 0;
      var sourceY = 0;

      if (sourceRatio > targetRatio) {
        cropWidth = Math.max(1, Math.round(sourceHeight * targetRatio));
        cropHeight = sourceHeight;
        sourceX = Math.round((sourceWidth - cropWidth) / 2);
      } else {
        cropWidth = sourceWidth;
        cropHeight = Math.max(1, Math.round(sourceWidth / targetRatio));
        if (focus === "top") {
          sourceY = 0;
        } else if (focus === "bottom") {
          sourceY = Math.max(0, sourceHeight - cropHeight);
        } else {
          sourceY = Math.round((sourceHeight - cropHeight) / 2);
        }
      }

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(image, sourceX, sourceY, cropWidth, cropHeight, 0, 0, box.width, box.height);

      var preferredType = /^image\/jpe?g$/i.test(sourceType) ? "image/jpeg" : "image/webp";
      var encoded = encodeCanvas(canvas, preferredType);
      var meta = buildImageMeta(slot, sourceWidth, sourceHeight, box.width, box.height, focus, true, encoded.format);
      return { dataUrl: encoded.dataUrl, meta: meta };
    });
  }

  function setSlotImage(slotId, url, meta, options) {
    if (!isSafeImageUrl(url)) {
      showToast("URL gambar tidak diizinkan. Gunakan file gambar atau URL http(s)/path lokal.");
      return;
    }
    state.images[slotId] = String(url).trim();
    if (meta) {
      state.imageMeta[slotId] = meta;
    } else {
      delete state.imageMeta[slotId];
    }
    var saved = saveState();
    applySlot(slotId);
    refreshSlotCard(slotId);
    updateSlotCounts();
    updateExports();
    var message;
    if (!saved) {
      message = "Gambar tampil, tetapi belum tersimpan permanen. Gunakan gambar lebih kecil atau URL/path.";
    } else if (options && options.message) {
      message = options.message;
    } else {
      message = "Gambar slot berhasil diperbarui.";
    }
    showToast(message);
  }

  function resetSlot(slotId) {
    delete state.images[slotId];
    delete state.imageMeta[slotId];
    delete state.imageFocus[slotId];
    delete imageSourceCache[slotId];
    saveState();
    applySlot(slotId);
    refreshSlotCard(slotId);
    updateSlotCounts();
    updateExports();
    showToast("Slot dikembalikan ke gambar default.");
  }

  function handleFileInput(slotId, file) {
    if (!file) {
      return;
    }
    if (!/^image\//i.test(file.type || "")) {
      showToast("File harus berupa gambar (JPG, PNG, WebP, atau SVG).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      showToast("Ukuran gambar maksimal 3 MB agar aman disimpan di browser.");
      return;
    }

    var slot = slotById(slotId);
    if (!slot) {
      showToast("Slot gambar tidak dikenali.");
      return;
    }
    var focus = normalizeFocus(state.imageFocus[slotId] || "center");
    var sourceType = file.type || "";
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || "");
      if (!raw) {
        showToast("Gagal membaca file gambar. Coba file lain.");
        return;
      }
      imageSourceCache[slotId] = { dataUrl: raw, type: sourceType };
      showToast("Memproses gambar dan menyesuaikan ukuran slot…");
      normalizeUploadedImage(slot, raw, sourceType, focus).then(function (result) {
        state.imageFocus[slotId] = focus;
        setSlotImage(slotId, result.dataUrl, result.meta, {
          message: result.meta.hasWarning
            ? "Gambar dinormalisasi, tetapi ukuran aslinya belum ideal. Lihat catatan pada kartu gambar."
            : "Gambar dinormalisasi dan disimpan."
        });
      }).catch(function () {
        setSlotImage(slotId, raw, null, {
          message: "Gambar tampil tanpa normalisasi otomatis. Coba format JPG, PNG, atau WebP lain."
        });
      });
    };
    reader.onerror = function () {
      showToast("Gagal membaca file gambar. Coba file lain.");
    };
    reader.readAsDataURL(file);
  }

  function setSlotFocus(slotId, focus) {
    var slot = slotById(slotId);
    if (!slot) {
      return;
    }
    var nextFocus = normalizeFocus(focus);
    state.imageFocus[slotId] = nextFocus;
    var source = imageSourceCache[slotId];

    if (!source || !state.images[slotId]) {
      var existingMeta = state.imageMeta[slotId];
      if (existingMeta && existingMeta.hasWarning && existingMeta.warning) {
        existingMeta.focus = nextFocus;
        existingMeta.warning = existingMeta.warning
          .replace(/dengan fokus (tengah|atas|bawah)/, "dengan fokus " + focusLabel(nextFocus))
          .replace(/\s*Preferensi fokus[^.]*\.\s*$/, " ");
        existingMeta.warning += " Preferensi fokus " + focusLabel(nextFocus) + " tersimpan; unggah ulang gambar asli agar crop baru diterapkan.";
      }
      saveState();
      refreshSlotCard(slotId);
      updateExports();
      showToast("Fokus crop disimpan. Unggah gambar agar posisi fokus diterapkan.");
      return;
    }

    normalizeUploadedImage(slot, source.dataUrl, source.type, nextFocus).then(function (result) {
      setSlotImage(slotId, result.dataUrl, result.meta, {
        message: "Fokus crop diubah ke " + focusLabel(nextFocus) + ". " +
          (result.meta.hasWarning ? "Ukuran asli masih perlu disesuaikan." : "Gambar berhasil dirapikan.")
      });
    }).catch(function () {
      saveState();
      showToast("Fokus crop disimpan, tetapi gambar belum bisa diproses ulang.");
    });
  }

  /* ----------------------------------------------------------------------
     Panel markup
     ---------------------------------------------------------------------- */
  function fieldHtml(label, path, value, hint) {
    var shown = typeof value === "string" ? resolveTokens(value) : value;
    return '<label class="cp-field"><span>' + escapeHtml(label) + '</span>' +
      '<input class="cp-input" type="text" data-cp-field="' + escapeAttr(path) + '" value="' + escapeAttr(shown) + '">' +
      (hint ? '<span class="cp-hint">' + escapeHtml(hint) + '</span>' : "") +
      '</label>';
  }

  function textareaFieldHtml(label, path, value, hint) {
    var shown = typeof value === "string" ? resolveTokens(value) : value;
    return '<label class="cp-field"><span>' + escapeHtml(label) + '</span>' +
      '<textarea class="cp-input cp-textarea" rows="3" data-cp-field="' + escapeAttr(path) + '">' + escapeHtml(shown) + '</textarea>' +
      (hint ? '<span class="cp-hint">' + escapeHtml(hint) + '</span>' : "") +
      '</label>';
  }

  function advanceSwitchHtml(label, path, checked, hint) {
    return '<label class="cp-adv-switch">' +
      '<input type="checkbox" data-cp-adv-toggle="' + escapeAttr(path) + '"' + (checked ? " checked" : "") + '>' +
      '<span class="cp-adv-switch-track" aria-hidden="true"></span>' +
      '<span class="cp-adv-switch-text"><b>' + escapeHtml(label) + '</b>' +
      (hint ? '<small>' + escapeHtml(hint) + '</small>' : "") +
      '</span>' +
      '</label>';
  }

  function advanceEditorHtml() {
    var htmlBlock = isObject(state.data.blok_html) ? state.data.blok_html : DEFAULTS.blok_html;
    var video = isObject(state.data.video) ? state.data.video : DEFAULTS.video;
    var analytics = isObject(state.data.analytics) ? state.data.analytics : DEFAULTS.analytics;

    return '' +
      '<div class="cp-adv-card" data-cp-adv-card="html">' +
      '  <div class="cp-adv-card-head"><span class="cp-adv-badge">HTML</span><h3>Blok HTML kustom</h3></div>' +
      advanceSwitchHtml("Tampilkan blok HTML", "blok_html.aktif", htmlBlock.aktif === true, "Hanya muncul di halaman yang memuat blok ini.") +
      '  <p class="cp-hint">Tag berbahaya seperti <code>&lt;script&gt;</code>, atribut <code>on*</code>, dan tautan <code>javascript:</code> dibuang otomatis. Gunakan teks, daftar, tautan, atau gambar biasa.</p>' +
      fieldHtml("Label kecil", "blok_html.kicker", htmlBlock.kicker, "") +
      fieldHtml("Judul blok", "blok_html.title", htmlBlock.title, "") +
      textareaFieldHtml("Isi HTML", "blok_html.konten", htmlBlock.konten, "Disarankan memakai paragraf, daftar, atau tautan. HTML disaring ketat sebelum tampil dan diekspor.") +
      '  <div class="cp-adv-status" data-cp-adv-html-status aria-live="polite"></div>' +
      '  <div class="cp-adv-preview"><div class="cp-html-card"><div class="cp-html-body" data-cp-adv-html-preview></div></div></div>' +
      '  <div class="cp-btn-row"><button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="html">Reset blok HTML</button></div>' +
      '</div>' +
      '<div class="cp-adv-card" data-cp-adv-card="video">' +
      '  <div class="cp-adv-card-head"><span class="cp-adv-badge">Video</span><h3>Blok video 16:9</h3></div>' +
      advanceSwitchHtml("Tampilkan blok video", "video.aktif", video.aktif === true, "Bingkai responsif 16:9, aman di lebar 390px.") +
      '  <p class="cp-hint">Tempel tautan YouTube atau Vimeo (watch, short, atau embed). URL lain ditolak agar iframe tetap aman.</p>' +
      fieldHtml("Label kecil", "video.kicker", video.kicker, "") +
      fieldHtml("Judul blok", "video.title", video.title, "") +
      fieldHtml("URL / embed video", "video.url", video.url, "Contoh: https://www.youtube.com/watch?v=… atau https://vimeo.com/…") +
      fieldHtml("Keterangan video", "video.caption", video.caption, "Teks kecil di bawah video, opsional.") +
      '  <div class="cp-adv-status" data-cp-adv-video-status aria-live="polite"></div>' +
      '  <div class="cp-adv-preview" data-cp-adv-video-preview></div>' +
      '  <div class="cp-btn-row"><button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="video">Reset blok video</button></div>' +
      '</div>' +
      '<div class="cp-adv-card" data-cp-adv-card="analytics">' +
      '  <div class="cp-adv-card-head"><span class="cp-adv-badge">GA4</span><h3>Google Analytics</h3></div>' +
      advanceSwitchHtml("Aktifkan Google Analytics", "analytics.aktif", analytics.aktif === true, "Script hanya dimuat jika Measurement ID valid.") +
      '  <p class="cp-hint">Gunakan Measurement ID format <code>G-XXXXXXXXXX</code>. Saat kosong atau tidak valid, tidak ada script analytics yang dimuat dan status akan menampilkan peringatan.</p>' +
      fieldHtml("Measurement ID", "analytics.measurement_id", analytics.measurement_id, "Huruf otomatis diubah menjadi kapital.") +
      '  <div class="cp-adv-status" data-cp-adv-ga-status aria-live="polite"></div>' +
      '  <div class="cp-btn-row"><button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="analytics">Reset Google Analytics</button></div>' +
      '</div>';
  }

  function renderAdvanceEditor() {
    var holder = qs("[data-cp-adv-editor]");
    if (!holder) {
      return;
    }
    holder.innerHTML = advanceEditorHtml();
    refreshAdvanceStatus(buildPayload());
  }

  function refreshAdvanceStatus(payload) {
    var htmlBlock = payload && payload.blok_html ? payload.blok_html : DEFAULTS.blok_html;
    var video = payload && payload.video ? payload.video : DEFAULTS.video;
    var analytics = payload && payload.analytics ? payload.analytics : DEFAULTS.analytics;

    var htmlStatus = qs("[data-cp-adv-html-status]");
    if (htmlStatus) {
      var content = sanitizeBlockHtml(htmlBlock.konten);
      htmlStatus.className = "cp-adv-status " + (htmlBlock.aktif && content ? "is-ok" : "is-idle");
      htmlStatus.innerHTML = htmlBlock.aktif
        ? (content
          ? '<i class="fas fa-circle-check" aria-hidden="true"></i> Aktif · ' + content.replace(/<[^>]*>/g, "").trim().length + ' karakter teks setelah sanitasi.'
          : '<i class="fas fa-circle-info" aria-hidden="true"></i> Nonaktif karena isi HTML masih kosong.')
        : '<i class="fas fa-circle-info" aria-hidden="true"></i> Blok HTML belum diaktifkan.';
    }
    var htmlPreview = qs("[data-cp-adv-html-preview]");
    if (htmlPreview) {
      var safePreview = sanitizeBlockHtml(htmlBlock.konten);
      if (safePreview !== lastHtmlPreview) {
        lastHtmlPreview = safePreview;
        htmlPreview.innerHTML = safePreview || '<p class="cp-cal-empty">Pratinjau HTML akan muncul di sini.</p>';
      }
    }

    var videoStatus = qs("[data-cp-adv-video-status]");
    if (videoStatus) {
      var embedUrl = videoEmbedUrl(video.url);
      if (!video.url) {
        videoStatus.className = "cp-adv-status is-idle";
        videoStatus.innerHTML = '<i class="fas fa-circle-info" aria-hidden="true"></i> Belum ada URL video.';
      } else if (!embedUrl) {
        videoStatus.className = "cp-adv-status is-error";
        videoStatus.innerHTML = '<i class="fas fa-triangle-exclamation" aria-hidden="true"></i> URL tidak dikenali. Gunakan tautan YouTube atau Vimeo yang valid.';
      } else if (!video.aktif) {
        videoStatus.className = "cp-adv-status is-idle";
        videoStatus.innerHTML = '<i class="fas fa-circle-info" aria-hidden="true"></i> URL valid, tetapi blok video belum diaktifkan.';
      } else {
        videoStatus.className = "cp-adv-status is-ok";
        videoStatus.innerHTML = '<i class="fas fa-circle-check" aria-hidden="true"></i> URL valid dan blok video aktif.';
      }
    }
    var videoPreview = qs("[data-cp-adv-video-preview]");
    if (videoPreview) {
      var previewUrl = videoEmbedUrl(video.url);
      var previewKey = previewUrl + "|" + (video.aktif ? "1" : "0");
      if (previewKey !== lastVideoPreviewUrl) {
        lastVideoPreviewUrl = previewKey;
        videoPreview.innerHTML = previewUrl && video.aktif
          ? '<div class="cp-video-card"><div class="cp-video-frame"><iframe src="' + escapeAttr(previewUrl) + '" title="Pratinjau video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></div>'
          : '<p class="cp-cal-empty">' + (previewUrl
            ? 'URL valid. Aktifkan blok video untuk melihat pratinjau 16:9.'
            : 'Pratinjau video 16:9 akan muncul di sini.') + '</p>';
      }
    }

    var gaStatus = qs("[data-cp-adv-ga-status]");
    if (gaStatus) {
      var gaId = String(analytics.measurement_id || "").trim().toUpperCase();
      if (!gaId) {
        gaStatus.className = "cp-adv-status is-idle";
        gaStatus.innerHTML = '<i class="fas fa-circle-info" aria-hidden="true"></i> Measurement ID kosong. Google Analytics tidak dimuat.';
      } else if (!isValidGaId(gaId)) {
        gaStatus.className = "cp-adv-status is-error";
        gaStatus.innerHTML = '<i class="fas fa-triangle-exclamation" aria-hidden="true"></i> Format tidak valid. Contoh yang benar: <b>G-XXXXXXXXXX</b>.';
      } else if (!analytics.aktif) {
        gaStatus.className = "cp-adv-status is-idle";
        gaStatus.innerHTML = '<i class="fas fa-circle-info" aria-hidden="true"></i> ID valid, tetapi analytics belum diaktifkan.';
      } else {
        gaStatus.className = "cp-adv-status is-ok";
        gaStatus.innerHTML = '<i class="fas fa-circle-check" aria-hidden="true"></i> Aktif untuk <b>' + escapeHtml(gaId) + '</b>. Script dimuat dari Google Tag Manager.';
      }
    }
  }


  function buildPanelHtml() {
    return '' +
      '<div id="cp-root">' +
      '  <div class="cp-backdrop" data-cp-close aria-hidden="true"></div>' +
      '  <aside class="cp-drawer" id="cp-drawer" role="dialog" aria-modal="true" aria-labelledby="cp-title" aria-hidden="true">' +
      '    <div class="cp-drawer-head">' +
      '      <span class="cp-eyebrow">Panel Uji Coba · Digital313</span>' +
      '      <h2 id="cp-title">Sesuaikan Website Klien</h2>' +
      '      <p>Ubah data, gambar, dan tema secara langsung. Perubahan tersimpan di browser ini.</p>' +
      '      <button type="button" class="cp-close" data-cp-close aria-label="Tutup panel uji coba">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>' +
      '      </button>' +
      '    </div>' +
      '    <div class="cp-tabs" role="tablist" aria-label="Bagian panel uji coba">' +
      '      <button type="button" class="cp-tab" id="cp-tab-data" role="tab" aria-selected="true" aria-controls="cp-pane-data" data-cp-tab="data">Data Klien</button>' +
      '      <button type="button" class="cp-tab" id="cp-tab-gambar" role="tab" aria-selected="false" aria-controls="cp-pane-gambar" data-cp-tab="gambar">Gambar &amp; Logo</button>' +
      '      <button type="button" class="cp-tab" id="cp-tab-tema" role="tab" aria-selected="false" aria-controls="cp-pane-tema" data-cp-tab="tema">Tema &amp; Ekspor</button>' +
      '      <button type="button" class="cp-tab" id="cp-tab-tampil" role="tab" aria-selected="false" aria-controls="cp-pane-tampil" data-cp-tab="tampil">Tampil</button>' +
      '      <button type="button" class="cp-tab" id="cp-tab-layout" role="tab" aria-selected="false" aria-controls="cp-pane-layout" data-cp-tab="layout">Layout</button>' +
      '      <button type="button" class="cp-tab" id="cp-tab-advance" role="tab" aria-selected="false" aria-controls="cp-pane-advance" data-cp-tab="advance">Advance</button>' +
      '    </div>' +
      '    <div class="cp-body">' +
      '      <section class="cp-pane" id="cp-pane-data" role="tabpanel" aria-labelledby="cp-tab-data">' +
      '        <p class="cp-intro">Data ini menggantikan identitas statis <strong>Noor Laundry</strong> tanpa menghapus fallback HTML. Semua field terhubung ke <code>window.applyClientData</code> dan event <code>CLIENT_PREVIEW_UPDATE</code>.</p>' +
      '        <p class="cp-note">Format nomor WhatsApp bebas, misalnya <b>085325730777</b> atau <b>+62 853-2573-0777</b>. Tautan otomatis dinormalisasi ke <b>62…</b>.</p>' +
               fieldHtml("Nama usaha", "brand.nama", state.data.brand.nama, "") +
               fieldHtml("Tagline", "brand.tagline", state.data.brand.tagline, "Tampil di bawah logo header dan footer.") +
      '        <div class="cp-grid-2">' +
                 fieldHtml("Nomor HP / WhatsApp", "kontak.whatsapp", state.data.kontak.whatsapp, "") +
                 fieldHtml("Email (opsional)", "kontak.email", state.data.kontak.email, "") +
      '        </div>' +
               fieldHtml("Alamat", "kontak.alamat", state.data.kontak.alamat, "Alamat ini juga dipakai sebagai tautan Google Maps di footer.") +
               fieldHtml("Tautan Google Maps", "kontak.maps_url", state.data.kontak.maps_url, "Tempel tautan share/search Maps. Embed peta diperbarui bila halaman memilikinya.") +
      '        <span class="cp-hint" data-cp-embed-status>Memeriksa embed peta…</span>' +
      '        <div class="cp-services-head">' +
      '          <span class="cp-label">Daftar layanan &amp; tarif</span>' +
      '          <span class="cp-service-tools">' +
      '            <button type="button" class="cp-btn cp-btn-ghost" data-cp-reset-section="layanan">Reset</button>' +
      '            <button type="button" class="cp-btn" data-cp-add-service>+ Tambah</button>' +
      '          </span>' +
      '        </div>' +
      '        <div data-cp-services></div>' +
      '        <p class="cp-hint">Nama layanan, tarif, dan deskripsi tersimpan ke JSON serta ringkasan WhatsApp. Gunakan tombol hapus untuk mengurangi baris.</p>' +
      '        <details class="cp-advanced" data-cp-advanced>' +
      '          <summary>' +
      '            <span class="cp-advanced-title"><span class="cp-advanced-badge">Advanced</span><strong>Edit konten seksi</strong></span>' +
      '            <span class="cp-advanced-sub">Cara Kerja, Layanan Unggulan, Tentang, statistik, ajakan WhatsApp, dan seluruh halaman menu header. Tertutup secara default agar panel tetap ringkas.</span>' +
      '          </summary>' +
      '          <div class="cp-advanced-body">' +
      '            <p class="cp-intro">Gunakan token <code>{{brand.nama}}</code> atau <code>{{kontak.alamat}}</code> agar teks ikut berubah otomatis. Jika Anda mengetik teks biasa, isian tersebut dianggap khusus dan tidak akan ditimpa.</p>' +
      '            <div data-cp-sections-editor></div>' +
      '            <h3 class="cp-section-title">Editor halaman (menu header)</h3>' +
      '            <p class="cp-intro">Edit langsung isi <b>index.html</b>, <b>about.html</b>, <b>services.html</b>, dan <b>contact.html</b>. <b>blog.html</b> dan <b>blog_details.html</b> punya editor lengkap di bagian Konten halaman blog di bawah.</p>' +
      '            <div data-cp-pages-editor></div>' +
      '            <h3 class="cp-section-title">Konten halaman blog</h3>' +
      '            <p class="cp-intro">Edit teks utama <b>blog.html</b> dan <b>blog_details.html</b> langsung di live preview. Nilai khusus yang Anda ketik disimpan di browser ini dan tidak ditimpa saat nama brand, alamat, atau WhatsApp berubah.</p>' +
      '            <div data-cp-blog-editor></div>' +
      '            <div class="cp-btn-row">' +
      '              <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="blog">Reset semua konten blog</button>' +
      '              <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-all>Reset semua data</button>' +
      '            </div>' +
      '          </div>' +
      '        </details>' +
      '        <p class="cp-note"><b>Fallback aman:</b> jika JavaScript panel dimatikan atau localStorage gagal, website tetap menampilkan identitas default Noor Laundry beserta tautan WhatsApp 085325730777.</p>' +
      '      </section>' +
      '      <section class="cp-pane" id="cp-pane-gambar" role="tabpanel" aria-labelledby="cp-tab-gambar" hidden>' +
      '        <p class="cp-intro">Panduan lengkap setiap slot gambar dan logo pada template. Klik salah satu slot untuk mengunggah file lokal, memakai URL/path, atau mengembalikannya ke default.</p>' +
      '        <div class="cp-slot-toolbar">' +
      '          <input class="cp-input" type="search" placeholder="Cari slot, mis. hero, logo, blog…" data-cp-slot-search aria-label="Cari slot gambar">' +
      '          <span class="cp-slot-count" data-cp-slot-count>0 slot</span>' +
      '        </div>' +
      '        <div data-cp-slot-groups></div>' +
      '      </section>' +
      '      <section class="cp-pane" id="cp-pane-tampil" role="tabpanel" aria-labelledby="cp-tab-tampil" hidden>' +
      '        <p class="cp-intro">Sembunyikan atau tampilkan item menu navigasi/footer dan blok seksi tanpa menghapus file HTML. Pilihan tersimpan di browser ini, ikut diekspor ke JSON, dan bisa direset per bagian.</p>' +
      '        <p class="cp-note">Default klien: semua item tampil. Elemen yang memang sudah disembunyikan manual di HTML tidak akan dipaksa muncul kecuali Anda mencentangnya sendiri.</p>' +
      '        <div data-cp-toggle-groups></div>' +
      '        <div class="cp-btn-row">' +
      '          <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-toggle-group="nav">Reset menu</button>' +
      '          <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-toggle-group="footer">Reset footer</button>' +
      '          <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-toggle-group="section">Reset seksi</button>' +
      '        </div>' +
      '        <p class="cp-hint">Reset semua juga mengembalikan seluruh pengaturan tampil/sembunyi ke default.</p>' +
      '      </section>' +
      '      <section class="cp-pane" id="cp-pane-layout" role="tabpanel" aria-labelledby="cp-tab-layout" hidden>' +
      '        <p class="cp-intro">Susun blok halaman seperti widget Blogger. Urutan disimpan di browser ini, diterapkan saat halaman dibuka, dan tidak mengubah markup asli saat JavaScript mati.</p>' +
      '        <p class="cp-note">Blok dan item di bawah ini juga diselaraskan dengan <code>data-klien.json</code>. Gunakan panah untuk memindahkan urutan; perubahan langsung terlihat di halaman yang sedang dibuka.</p>' +
      '        <label class="cp-field"><span>Halaman yang diatur</span>' +
      '          <select class="cp-input" data-cp-layout-page aria-label="Pilih halaman untuk layout">' +
                   LAYOUT_PAGES.map(function (page) {
                     return '<option value="' + escapeAttr(page.id) + '">' + escapeHtml(page.label) + '</option>';
                   }).join("") +
      '          </select>' +
      '        </label>' +
      '        <div class="cp-layout-toolbar">' +
      '          <span class="cp-label">Urutan blok &amp; visibilitas</span>' +
      '          <button type="button" class="cp-btn cp-btn-ghost" data-cp-layout-reset>Reset halaman ini</button>' +
      '        </div>' +
      '        <div data-cp-layout-editor></div>' +
      '        <div class="cp-btn-row">' +
      '          <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-layout-reset-all>Reset semua layout</button>' +
      '        </div>' +
      '        <h3 class="cp-section-title">Urutan item widget</h3>' +
      '        <p class="cp-intro">Atur urutan item yang berulang. Urutan ini ikut tersimpan, diekspor ke JSON, dan tampil di ringkasan WhatsApp.</p>' +
      '        <div data-cp-layout-items></div>' +
      '        <p class="cp-note"><b>Fallback aman:</b> pengurutan hanya berjalan di browser. Jika JavaScript atau localStorage gagal, website tetap tampil dengan urutan HTML asli dan identitas default Noor Laundry.</p>' +
      '      </section>' +
      '      <section class="cp-pane" id="cp-pane-advance" role="tabpanel" aria-labelledby="cp-tab-advance" hidden>' +
      '        <p class="cp-intro"><b>Mode Advance</b> mengelola tiga blok opsional: HTML kustom, video 16:9, dan Google Analytics. Blok ini terpisah dari alur utama tab Layout agar penyusunan halaman tetap sederhana.</p>' +
      '        <p class="cp-note">Semua blok nonaktif secara default. Setelah diaktifkan, blok HTML dan video dapat diurutkan serta disembunyikan lewat tab <b>Layout</b>. Pengaturan tersimpan di localStorage, ikut diekspor ke JSON, dan masuk ringkasan WhatsApp.</p>' +
      '        <div data-cp-adv data-cp-adv-editor></div>' +
      '      </section>' +
      '      <section class="cp-pane" id="cp-pane-tema" role="tabpanel" aria-labelledby="cp-tab-tema" hidden>' +
      '        <h3 class="cp-section-title">Pilih tema (theme-01 – theme-10)</h3>' +
      '        <p class="cp-intro">Uji data dan gambar yang sama di seluruh palet. Pilihan tema langsung diterapkan dan diingat browser.</p>' +
      '        <div class="cp-theme-grid" data-cp-theme-grid></div>' +
      '        <h3 class="cp-section-title">Export / Copy JSON</h3>' +
      '        <p class="cp-intro">Konfigurasi siap dikirim ke Digital313. Data gambar yang diunggah ikut tersimpan sebagai data URL.</p>' +
      '        <textarea class="cp-json" data-cp-json readonly aria-label="JSON konfigurasi"></textarea>' +
      '        <div class="cp-btn-row">' +
      '          <button type="button" class="cp-btn cp-btn-primary" data-cp-copy-json>Salin JSON</button>' +
      '          <button type="button" class="cp-btn" data-cp-download-json>Unduh .json</button>' +
      '        </div>' +
      '        <h3 class="cp-section-title">Ringkasan untuk WhatsApp</h3>' +
      '        <textarea class="cp-json" data-cp-wa readonly aria-label="Ringkasan WhatsApp"></textarea>' +
      '        <div class="cp-btn-row">' +
      '          <button type="button" class="cp-btn cp-btn-primary" data-cp-copy-wa>Salin Ringkasan WA</button>' +
      '          <a class="cp-btn" data-cp-wa-link href="' + CREDIT_WA + '" target="_blank" rel="noopener">Kirim ke Digital313</a>' +
      '        </div>' +
      '        <div class="cp-meta-row">' +
      '          <span>Template <b>laundry-03</b> · kredit <b>Digital313</b><br>WhatsApp 085325730777 · Noor Laundry</span>' +
      '          <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-all>Reset semua</button>' +
      '        </div>' +
      '      </section>' +
      '    </div>' +
      '  </aside>' +
      '  <button type="button" class="cp-fab" id="cp-fab" aria-expanded="false" aria-controls="cp-drawer" aria-label="Buka panel uji coba calon klien">' +
      '    <span class="cp-fab-pulse" aria-hidden="true"></span>' +
      '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '      <path d="M4 7h10M18 7h2M4 17h2M10 17h10"></path>' +
      '      <circle cx="16" cy="7" r="2.4"></circle>' +
      '      <circle cx="8" cy="17" r="2.4"></circle>' +
      '    </svg>' +
      '    <span>Uji Coba</span>' +
      '  </button>' +
      '  <div class="cp-toast" role="status" aria-live="polite"></div>' +
      '</div>';
  }

  function stepEditorHtml(steps) {
    var rows = steps.map(function (step, index) {
      return '<div class="cp-step-card" data-cp-step-card="' + index + '">' +
        '<div class="cp-step-head">' +
        '  <span>Langkah ' + (index + 1) + '</span>' +
        '  <button type="button" class="cp-step-remove" data-cp-remove-step="' + index + '" aria-label="Hapus langkah ' + (index + 1) + '">Hapus</button>' +
        '</div>' +
        fieldHtml("Judul langkah", "sections.process.steps." + index + ".judul", step.judul, "") +
        textareaFieldHtml("Deskripsi", "sections.process.steps." + index + ".deskripsi", step.deskripsi, "") +
        '</div>';
    }).join("");

    return '<div class="cp-steps-editor" data-cp-steps-editor>' + rows + '</div>' +
      '<button type="button" class="cp-btn cp-step-add" data-cp-add-step>+ Tambah langkah</button>';
  }

  function renderSectionsEditor() {
    var wrap = qs("[data-cp-sections-editor]");
    if (!wrap) {
      return;
    }

    var openState = {};
    qsa("[data-cp-adv-section]", wrap).forEach(function (section) {
      openState[section.getAttribute("data-cp-adv-section")] = section.open;
    });

    wrap.innerHTML = ADVANCED_SECTIONS.map(function (section) {
      var isOpen = openState[section.id];
      if (isOpen === undefined) {
        isOpen = !!section.open;
      }
      var fields = section.fields.map(function (field) {
        if (field.type === "textarea") {
          return textareaFieldHtml(field.label, field.path, getPath(state.data, field.path), "Token otomatis didukung.");
        }
        return fieldHtml(field.label, field.path, getPath(state.data, field.path), "");
      }).join("");

      if (section.steps) {
        fields += stepEditorHtml(state.data.sections.process.steps);
      }

      return '<details class="cp-adv-section" data-cp-adv-section="' + section.id + '"' + (isOpen ? " open" : "") + '>' +
        '<summary>' +
        '  <span><strong>' + escapeHtml(section.label) + '</strong><small>' + escapeHtml(section.hint) + '</small></span>' +
        '  <span class="cp-adv-chevron" aria-hidden="true"></span>' +
        '</summary>' +
        '<div class="cp-adv-section-body">' +
        '  <div class="cp-adv-section-tools">' +
        '    <span class="cp-hint">Reset hanya bagian ini.</span>' +
        '    <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="' + section.id + '">Reset bagian</button>' +
        '  </div>' +
        fields +
        '</div>' +
        '</details>';
    }).join("");
  }

  function renderPageEditor() {
    var wrap = qs("[data-cp-pages-editor]");
    if (!wrap) {
      return;
    }

    var openState = {};
    qsa("[data-cp-page-section]", wrap).forEach(function (section) {
      openState[section.getAttribute("data-cp-page-section")] = section.open;
    });

    wrap.innerHTML = PAGE_EDITORS.map(function (page) {
      var isOpen = openState[page.id];
      if (isOpen === undefined) {
        isOpen = !!page.open;
      }
      var fields = page.fields.map(function (field) {
        if (field.type === "textarea") {
          return textareaFieldHtml(field.label, field.path, getPath(state.data, field.path), "Token otomatis didukung.");
        }
        return fieldHtml(field.label, field.path, getPath(state.data, field.path), "");
      }).join("");

      return '<details class="cp-adv-section" data-cp-page-section="' + page.id + '"' + (isOpen ? " open" : "") + '>' +
        '<summary>' +
        '  <span><strong>' + escapeHtml(page.label) + '</strong><small>' + escapeHtml(page.hint) + '</small></span>' +
        '  <span class="cp-adv-chevron" aria-hidden="true"></span>' +
        '</summary>' +
        '<div class="cp-adv-section-body">' +
        '  <div class="cp-adv-section-tools">' +
        '    <span class="cp-hint">Reset hanya halaman ini.</span>' +
        '    <button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="' + page.id + '">Reset halaman</button>' +
        '  </div>' +
        fields +
        '</div>' +
        '</details>';
    }).join("");
  }

  function renderBlogEditor() {
    var wrap = qs("[data-cp-blog-editor]");
    if (!wrap) {
      return;
    }

    var openState = {};
    qsa("[data-cp-blog-group]", wrap).forEach(function (group) {
      openState[group.getAttribute("data-cp-blog-group")] = group.open;
    });

    var list = state.data.blog.list;
    var detail = state.data.blog.detail;

    var articleFields = list.articles.map(function (article, index) {
      return '<p class="cp-label">Artikel ' + (index + 1) + '</p>' +
        '<div class="cp-grid-2">' +
        fieldHtml("Tanggal", "blog.list.articles." + index + ".day", article.day, "") +
        fieldHtml("Bulan", "blog.list.articles." + index + ".month", article.month, "") +
        '</div>' +
        fieldHtml("Judul artikel", "blog.list.articles." + index + ".title", article.title, "") +
        textareaFieldHtml("Ringkasan artikel", "blog.list.articles." + index + ".excerpt", article.excerpt, "") +
        '<div class="cp-grid-2">' +
        fieldHtml("Kategori", "blog.list.articles." + index + ".category", article.category, "") +
        fieldHtml("Jumlah komentar", "blog.list.articles." + index + ".comments", article.comments, "") +
        '</div>';
    }).join("");

    var recentFields = list.sidebar.recent_posts.map(function (post, index) {
      return fieldHtml("Judul postingan " + (index + 1), "blog.list.sidebar.recent_posts." + index + ".title", post.title, "") +
        fieldHtml("Tanggal postingan " + (index + 1), "blog.list.sidebar.recent_posts." + index + ".date", post.date, "");
    }).join("");

    var commentFields = detail.comments.map(function (comment, index) {
      return '<p class="cp-label">Komentar ' + (index + 1) + '</p>' +
        textareaFieldHtml("Isi komentar", "blog.detail.comments." + index + ".text", comment.text, "") +
        '<div class="cp-grid-2">' +
        fieldHtml("Nama", "blog.detail.comments." + index + ".name", comment.name, "") +
        fieldHtml("Tanggal", "blog.detail.comments." + index + ".date", comment.date, "") +
        '</div>';
    }).join("");

    function groupOpen(id, fallback) {
      return openState[id] === undefined ? fallback : openState[id];
    }

    wrap.innerHTML =
      '<details class="cp-adv-section" data-cp-blog-group="list"' + (groupOpen("list", true) ? " open" : "") + '>' +
      '<summary><span><strong>blog.html · Daftar artikel</strong><small>Banner, 5 kartu artikel, dan widget sidebar.</small></span><span class="cp-adv-chevron" aria-hidden="true"></span></summary>' +
      '<div class="cp-adv-section-body">' +
      '<div class="cp-adv-section-tools"><span class="cp-hint">Reset hanya konten blog.html.</span>' +
      '<button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="blog-list">Reset bagian</button></div>' +
      fieldHtml("Judul banner halaman", "blog.list.hero_title", list.hero_title, "") +
      articleFields +
      '<p class="cp-label">Sidebar</p>' +
      fieldHtml("Judul widget kategori", "blog.list.sidebar.category_title", list.sidebar.category_title, "") +
      fieldHtml("Judul widget postingan terbaru", "blog.list.sidebar.recent_title", list.sidebar.recent_title, "") +
      recentFields +
      fieldHtml("Judul widget tag", "blog.list.sidebar.tag_title", list.sidebar.tag_title, "") +
      fieldHtml("Judul widget Instagram", "blog.list.sidebar.instagram_title", list.sidebar.instagram_title, "") +
      fieldHtml("Judul widget newsletter", "blog.list.sidebar.newsletter_title", list.sidebar.newsletter_title, "") +
      fieldHtml("Label tombol cari", "blog.list.sidebar.search_button", list.sidebar.search_button, "") +
      fieldHtml("Label tombol newsletter", "blog.list.sidebar.newsletter_button", list.sidebar.newsletter_button, "") +
      '</div></details>' +
      '<details class="cp-adv-section" data-cp-blog-group="detail"' + (groupOpen("detail", false) ? " open" : "") + '>' +
      '<summary><span><strong>blog_details.html · Isi artikel</strong><small>Judul, paragraf, kutipan, penulis, komentar, dan formulir.</small></span><span class="cp-adv-chevron" aria-hidden="true"></span></summary>' +
      '<div class="cp-adv-section-body">' +
      '<div class="cp-adv-section-tools"><span class="cp-hint">Reset hanya konten blog_details.html.</span>' +
      '<button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-reset-section="blog-detail">Reset bagian</button></div>' +
      fieldHtml("Judul banner halaman", "blog.detail.hero_title", detail.hero_title, "") +
      fieldHtml("Judul artikel", "blog.detail.title", detail.title, "") +
      '<div class="cp-grid-2">' +
      fieldHtml("Kategori", "blog.detail.category", detail.category, "") +
      fieldHtml("Jumlah komentar", "blog.detail.comments_count", detail.comments_count, "") +
      '</div>' +
      textareaFieldHtml("Ringkasan pembuka", "blog.detail.excerpt", detail.excerpt, "") +
      textareaFieldHtml("Paragraf 1", "blog.detail.paragraph1", detail.paragraph1, "") +
      textareaFieldHtml("Paragraf 2", "blog.detail.paragraph2", detail.paragraph2, "") +
      textareaFieldHtml("Kutipan", "blog.detail.quote", detail.quote, "") +
      textareaFieldHtml("Paragraf 3", "blog.detail.paragraph3", detail.paragraph3, "") +
      fieldHtml("Teks suka", "blog.detail.like_text", detail.like_text, "") +
      '<div class="cp-grid-2">' +
      fieldHtml("Label artikel sebelumnya", "blog.detail.prev_label", detail.prev_label, "") +
      fieldHtml("Judul artikel sebelumnya", "blog.detail.prev_title", detail.prev_title, "") +
      fieldHtml("Label artikel berikutnya", "blog.detail.next_label", detail.next_label, "") +
      fieldHtml("Judul artikel berikutnya", "blog.detail.next_title", detail.next_title, "") +
      '</div>' +
      '<p class="cp-label">Penulis</p>' +
      fieldHtml("Nama penulis", "blog.detail.author_name", detail.author_name, "") +
      textareaFieldHtml("Bio penulis", "blog.detail.author_bio", detail.author_bio, "") +
      '<p class="cp-label">Komentar</p>' +
      fieldHtml("Judul komentar", "blog.detail.comments_title", detail.comments_title, "") +
      commentFields +
      '<p class="cp-label">Formulir komentar</p>' +
      fieldHtml("Judul formulir", "blog.detail.reply_heading", detail.reply_heading, "") +
      fieldHtml("Label tombol kirim", "blog.detail.submit_label", detail.submit_label, "") +
      '</div></details>';
  }

  function renderServicesEditor() {
    var wrap = qs("[data-cp-services]");
    if (!wrap) {
      return;
    }
    var html = "";

    if (!state.data.layanan.length) {
      html = '<p class="cp-hint">Belum ada layanan. Klik <b>+ Tambah</b> untuk menambahkan.</p>';
    } else {
      state.data.layanan.forEach(function (item, index) {
        html += '<div class="cp-service-row" data-cp-service-row="' + index + '">' +
          '<input class="cp-input" type="text" data-cp-service-index="' + index + '" data-cp-service-field="nama" value="' + escapeAttr(item.nama) + '" placeholder="Nama layanan" aria-label="Nama layanan ' + (index + 1) + '">' +
          '<input class="cp-input cp-service-price" type="text" data-cp-service-index="' + index + '" data-cp-service-field="harga" value="' + escapeAttr(item.harga) + '" placeholder="Tarif, mis. Rp7.000/kg" aria-label="Tarif layanan ' + (index + 1) + '">' +
          '<button type="button" class="cp-service-remove" data-cp-remove-service="' + index + '" aria-label="Hapus layanan ' + (index + 1) + '">×</button>' +
          '<input class="cp-input cp-service-desc" type="text" data-cp-service-index="' + index + '" data-cp-service-field="deskripsi" value="' + escapeAttr(item.deskripsi) + '" placeholder="Deskripsi singkat" aria-label="Deskripsi layanan ' + (index + 1) + '">' +
          '</div>';
      });
    }

    wrap.innerHTML = html;
  }

  function slotFocusSelectHtml(slot) {
    var current = normalizeFocus(state.imageFocus[slot.id] || "center");
    return '<label class="cp-slot-focus"><span>Fokus crop</span>' +
      '<select class="cp-input" data-cp-slot-focus="' + escapeAttr(slot.id) + '" aria-label="Posisi fokus crop untuk ' + escapeAttr(slot.label) + '">' +
      '<option value="center"' + (current === "center" ? " selected" : "") + '>Tengah</option>' +
      '<option value="top"' + (current === "top" ? " selected" : "") + '>Atas</option>' +
      '<option value="bottom"' + (current === "bottom" ? " selected" : "") + '>Bawah</option>' +
      '</select></label>';
  }

  function slotCardHtml(slot) {
    var custom = !!state.images[slot.id];
    var meta = state.imageMeta[slot.id];
    var thumb = currentImage(slot);
    var urlValue = custom && !/^data:/i.test(thumb) ? thumb : "";
    var status = custom
      ? (meta
        ? "<b>Diganti</b> · " + meta.width + "×" + meta.height + " px" + (meta.hasWarning ? " · perlu perhatian" : " · sesuai slot")
        : "<b>Diganti</b> · tersimpan di browser ini")
      : "Masih memakai gambar default template";
    var warning = meta && meta.hasWarning ? meta.warning : "";

    return '<details class="cp-slot' + (custom ? " is-custom" : "") + '" data-cp-slot="' + slot.id + '">' +
      '<summary>' +
      '<span class="cp-slot-thumb"><img src="' + escapeAttr(thumb) + '" alt="" loading="lazy" data-cp-slot-thumb></span>' +
      '<span class="cp-slot-meta">' +
      '<strong>' + escapeHtml(slot.label) + '</strong>' +
      '<span class="cp-slot-spec">' + escapeHtml(slot.size) + ' · ' + escapeHtml(slot.ratio) + ' · ' + escapeHtml(slot.orientation) + '</span>' +
      '<span class="cp-slot-page">' + escapeHtml(slot.page) + '</span>' +
      '</span>' +
      '<span class="cp-slot-flag" aria-hidden="true"></span>' +
      '</summary>' +
      '<div class="cp-slot-body">' +
      '<p class="cp-slot-subject"><b>Rekomendasi:</b> ' + escapeHtml(slot.size) + ', rasio ' + escapeHtml(slot.ratio) + ', ' + escapeHtml(slot.orientation) + '.<br>' +
      '<b>Saran isi:</b> ' + escapeHtml(slot.subject) + '</p>' +
      '<div class="cp-slot-file"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-cp-slot-file="' + slot.id + '" aria-label="Unggah gambar untuk ' + escapeAttr(slot.label) + '"></div>' +
      slotFocusSelectHtml(slot) +
      '<p class="cp-slot-warning" data-cp-slot-warning' + (warning ? "" : " hidden") + '>' + escapeHtml(warning) + '</p>' +
      '<div class="cp-slot-url">' +
      '<input class="cp-input" type="text" data-cp-slot-url="' + slot.id + '" value="' + escapeAttr(urlValue) + '" placeholder="https://… atau assets/img/…" aria-label="URL atau path gambar ' + escapeAttr(slot.label) + '">' +
      '<button type="button" class="cp-btn" data-cp-slot-apply="' + slot.id + '">Pakai</button>' +
      '</div>' +
      '<div class="cp-slot-actions">' +
      '<span class="cp-slot-status" data-cp-slot-status>' + status + '</span>' +
      '<button type="button" class="cp-btn cp-btn-ghost cp-btn-danger" data-cp-slot-reset="' + slot.id + '">Reset slot</button>' +
      '</div>' +
      '</div>' +
      '</details>';
  }

  function renderSlotGroups() {
    var wrap = qs("[data-cp-slot-groups]");
    if (!wrap) {
      return;
    }
    var html = "";
    GROUPS.forEach(function (group) {
      var slots = SLOTS.filter(function (slot) {
        return slot.group === group.id;
      });
      html += '<details class="cp-group" open data-cp-group="' + group.id + '">' +
        '<summary>' + escapeHtml(group.label) + ' · ' + slots.length + ' slot</summary>' +
        '<div class="cp-group-body">';
      slots.forEach(function (slot) {
        html += slotCardHtml(slot);
      });
      html += '</div></details>';
    });
    wrap.innerHTML = html;
    updateSlotCounts();
  }

  function refreshSlotCard(slotId) {
    var card = qs('[data-cp-slot="' + slotId + '"]');
    if (!card) {
      return;
    }
    var slot = null;
    for (var index = 0; index < SLOTS.length; index += 1) {
      if (SLOTS[index].id === slotId) {
        slot = SLOTS[index];
        break;
      }
    }
    if (!slot) {
      return;
    }

    var custom = !!state.images[slotId];
    var meta = state.imageMeta[slotId];
    var thumb = currentImage(slot);
    card.classList.toggle("is-custom", custom);

    var thumbImg = qs("[data-cp-slot-thumb]", card);
    if (thumbImg) {
      thumbImg.setAttribute("src", thumb);
    }
    var urlInput = qs("[data-cp-slot-url]", card);
    if (urlInput) {
      urlInput.value = custom && !/^data:/i.test(thumb) ? thumb : "";
    }
    var fileInput = qs("[data-cp-slot-file]", card);
    if (fileInput) {
      fileInput.value = "";
    }
    var focusSelect = qs("[data-cp-slot-focus]", card);
    if (focusSelect) {
      focusSelect.value = normalizeFocus(state.imageFocus[slotId] || "center");
    }
    var warningEl = qs("[data-cp-slot-warning]", card);
    if (warningEl) {
      var warning = meta && meta.hasWarning ? meta.warning : "";
      warningEl.textContent = warning;
      warningEl.hidden = !warning;
    }
    var statusEl = qs("[data-cp-slot-status]", card);
    if (statusEl) {
      if (!custom) {
        statusEl.textContent = "Masih memakai gambar default template";
      } else if (meta) {
        statusEl.innerHTML = "<b>Diganti</b> · " + meta.width + "×" + meta.height + " px" +
          (meta.hasWarning ? " · perlu perhatian" : " · sesuai slot");
      } else {
        statusEl.innerHTML = "<b>Diganti</b> · tersimpan di browser ini";
      }
    }
  }

  function updateSlotCounts() {
    var custom = SLOTS.filter(function (slot) {
      return !!state.images[slot.id];
    }).length;
    var onPage = SLOTS.filter(function (slot) {
      return qs('[data-img-slot="' + slot.id + '"]') !== null;
    }).length;
    var counter = qs("[data-cp-slot-count]");
    if (counter) {
      counter.textContent = onPage + " di halaman · " + custom + "/" + SLOTS.length + " diganti";
    }
  }

  function filterSlots(term) {
    var query = String(term || "").toLowerCase().trim();
    var visibleTotal = 0;

    qsa("[data-cp-group]").forEach(function (group) {
      var visible = 0;
      qsa("[data-cp-slot]", group).forEach(function (card) {
        var haystack = card.textContent.toLowerCase();
        var match = !query || haystack.indexOf(query) !== -1;
        card.hidden = !match;
        if (match) {
          visible += 1;
        }
      });
      group.hidden = visible === 0;
      if (query && visible > 0) {
        group.open = true;
      }
      visibleTotal += visible;
    });

    if (!query) {
      updateSlotCounts();
      return;
    }

    var counter = qs("[data-cp-slot-count]");
    if (counter) {
      counter.textContent = visibleTotal + " hasil · " + SLOTS.filter(function (slot) {
        return !!state.images[slot.id];
      }).length + " diganti";
    }
  }

  /* ----------------------------------------------------------------------
     Theme picker
     ---------------------------------------------------------------------- */
  function renderThemes() {
    var grid = qs("[data-cp-theme-grid]");
    if (!grid) {
      return;
    }
    var active = currentTheme();
    grid.innerHTML = THEMES.map(function (theme) {
      return '<button type="button" class="cp-theme" data-cp-theme="' + theme.id + '" aria-pressed="' + (theme.id === active ? "true" : "false") + '">' +
        '<span class="cp-theme-swatch" style="--swatch:' + escapeAttr(theme.primary) + ';--swatch-accent:' + escapeAttr(theme.accent) + '"></span>' +
        '<span class="cp-theme-name"><b>' + escapeHtml(theme.name) + '</b><span>' + escapeHtml(theme.id) + '</span></span>' +
        '</button>';
    }).join("");
  }

  function syncThemeButtons() {
    var active = currentTheme();
    qsa("[data-cp-theme]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-cp-theme") === active ? "true" : "false");
    });
  }

  function selectTheme(themeId) {
    if (!/^theme-(0[1-9]|10)$/.test(themeId || "")) {
      return;
    }
    if (typeof window.setLaundryTheme === "function") {
      window.setLaundryTheme(themeId, { persist: true, source: "client-preview-panel" });
    } else {
      document.documentElement.setAttribute("data-theme", themeId);
      document.documentElement.style.colorScheme = themeId === "theme-05" ? "dark" : "light";
      try {
        window.localStorage.setItem(THEME_KEY, themeId);
      } catch (error) {
        /* Theme still applies for the current page view. */
      }
    }
    syncThemeButtons();
    updateExports();
    showToast("Tema " + themeId + " · " + themeName(themeId) + " diterapkan.");
  }

  /* ----------------------------------------------------------------------
     Export + WhatsApp summary
     ---------------------------------------------------------------------- */
  function buildConfig() {
    var payload = buildPayload();
    var replaced = Object.keys(state.images).filter(function (key) {
      return !!state.images[key];
    });
    return {
      template: "laundry-03",
      versi_data: 2,
      dibuat: new Date().toISOString(),
      kredit: "Digital313",
      kontak_digital313: CREDIT_WA,
      tema: currentTheme(),
      brand: payload.brand,
      kontak: payload.kontak,
      seo: payload.seo,
      hero: payload.hero,
      pages: payload.pages,
      halaman: {
        index: payload.hero,
        about: payload.pages.about,
        services: payload.pages.services,
        blog: payload.blog.list,
        blog_details: payload.blog.detail,
        contact: payload.pages.contact
      },
      sections: payload.sections,
      blog: payload.blog,
      kalender: payload.kalender,
      sosmed: payload.sosmed,
      blok_html: payload.blok_html,
      video: payload.video,
      analytics: payload.analytics,
      proses: payload.proses,
      statistik: payload.statistik,
      layanan: payload.layanan,
      layout: {
        mode: "blogger-widget-ready",
        urutan: WIDGET_SCHEMA.map(function (widget) {
          return widget.id;
        }),
        halaman: clone(state.layout.pages),
        halaman_aktif: currentPageKey(),
        widgets: WIDGET_SCHEMA.map(function (widget) {
          var entry = clone(widget);
          if (widget.id === "process") {
            entry.items = state.data.sections.process.steps.map(function (item) {
              return item.judul;
            });
          } else if (widget.id === "services") {
            entry.items = state.data.layanan.map(function (item) {
              return item.nama;
            });
          } else if (widget.id === "stats") {
            entry.items = state.data.sections.stats.items.map(function (item) {
              return item.nilai + " — " + item.label;
            });
          }
          return entry;
        }),
        item: {
          process: state.data.sections.process.steps.map(function (item) {
            return item.judul;
          }),
          offer: state.data.sections.offer.items.map(function (item) {
            return item.nama;
          }),
          layanan: state.data.layanan.map(function (item) {
            return item.nama;
          })
        }
      },
      gambar: {
        total_slot: SLOTS.length,
        diganti: replaced.length,
        slot: clone(state.images),
        meta: clone(state.imageMeta),
        fokus: clone(state.imageFocus)
      },
      tampilan: {
        disembunyikan: Object.keys(state.hidden).filter(function (id) {
          return state.hidden[id] === true;
        }).sort(),
        menu: hiddenIdsByGroup("nav"),
        footer: hiddenIdsByGroup("footer"),
        seksi: hiddenIdsByGroup("section"),
        total_tersembunyi: hiddenCounts().total
      }
    };
  }

  function buildWhatsAppSummary(config) {
    var lines = [];
    var process = config.sections.process;
    var about = config.sections.about;
    lines.push("*Uji Coba Website — " + config.brand.nama + "*");
    lines.push("Template: laundry-03 (10 tema siap pakai)");
    lines.push("Tagline: " + config.brand.tagline);
    lines.push("WhatsApp: " + (config.kontak.whatsapp || "-"));
    lines.push("Alamat: " + config.kontak.alamat);
    lines.push("Maps: " + config.kontak.maps_url);
    lines.push("Tema aktif: " + config.tema + " · " + themeName(config.tema));
    lines.push("");
    lines.push("*Layanan & tarif:*");
    config.layanan.forEach(function (item, index) {
      lines.push((index + 1) + ". " + item.nama + " — " + (item.harga || "tarif menyusul"));
    });
    if (config.sections && config.sections.offer) {
      lines.push("");
      lines.push("*" + config.sections.offer.title + ":*");
      config.sections.offer.items.forEach(function (item, index) {
        lines.push((index + 1) + ". " + item.nama + " — " + (item.deskripsi || ""));
      });
    }
    if (config.pages && config.pages.contact) {
      lines.push("");
      lines.push("*Halaman kontak:* " + config.pages.contact.title + " · " + config.pages.contact.submit_label);
    }
    lines.push("");
    lines.push("*" + process.title + ":*");
    process.steps.forEach(function (step, index) {
      lines.push((index + 1) + ". " + step.judul + " — " + (step.deskripsi || ""));
    });
    lines.push("");
    lines.push("*" + about.title + ":*");
    lines.push(about.paragraph1);
    lines.push(about.paragraph2);
    lines.push("");
    if (config.blog && config.blog.list && config.blog.list.articles) {
      lines.push("*Konten blog (" + config.blog.list.articles.length + " artikel):*");
      lines.push("Judul halaman: " + config.blog.list.hero_title);
      config.blog.list.articles.forEach(function (item, index) {
        lines.push((index + 1) + ". " + item.title + " — " + item.category + " · " + item.comments);
      });
      lines.push("Artikel detail: " + config.blog.detail.title);
      lines.push("Penulis: " + config.blog.detail.author_name + " · " + config.blog.detail.comments_title);
      lines.push("");
    }
    if (config.layout && config.layout.halaman) {
      lines.push("*Layout & widget:*");
      lines.push("Urutan beranda: " + layoutOrderLabels("index").join(" → "));
      lines.push("Urutan langkah: " + config.layout.item.process.join(" → "));
      lines.push("Urutan kartu layanan: " + config.layout.item.offer.join(" → "));
      lines.push("Urutan daftar layanan: " + config.layout.item.layanan.join(" → "));
      lines.push("");
    }
    if (config.kalender) {
      lines.push("*Jadwal operasional:*");
      (config.kalender.jam || []).forEach(function (item) {
        lines.push("- " + item.hari + ": " + item.waktu + (item.buka === false ? " (tutup)" : ""));
      });
      if (config.kalender.slot && config.kalender.slot.length) {
        lines.push("Slot antar-jemput: " + config.kalender.slot.map(function (item) {
          return item.label + " " + item.waktu;
        }).join(" · "));
      }
      if (config.kalender.catatan) {
        lines.push("Catatan: " + config.kalender.catatan);
      }
      if (config.kalender.promo) {
        lines.push("Promo: " + config.kalender.promo);
      }
      lines.push("");
    }
    if (config.sosmed) {
      lines.push("*Sosmed & kontak cepat:*");
      (config.sosmed.links || []).forEach(function (item) {
        lines.push("- " + item.label + ": " + item.value);
      });
      lines.push("");
    }
    if (config.blok_html) {
      var htmlStatus = config.blok_html.aktif
        ? (config.blok_html.konten ? "aktif (" + String(config.blok_html.konten).replace(/<[^>]*>/g, "").trim().length + " karakter teks, tersanitasi)" : "aktif tetapi kosong")
        : "nonaktif";
      lines.push("Blok HTML kustom: " + htmlStatus);
    }
    if (config.video) {
      var videoStatus = !config.video.url ? "belum diisi" : (config.video.valid ? "valid" : "URL tidak valid");
      lines.push("Blok video: " + videoStatus + (config.video.url ? " · " + config.video.url : ""));
      lines.push("Status video: " + (config.video.aktif ? "aktif" : "nonaktif") + " · rasio 16:9");
    }
    if (config.analytics) {
      var gaStatus = !config.analytics.measurement_id
        ? "belum diisi"
        : (config.analytics.valid ? "ID valid" : "format tidak valid");
      lines.push("Google Analytics: " + (config.analytics.measurement_id || "-") + " · " + gaStatus +
        " · " + (config.analytics.aktif && config.analytics.valid ? "aktif" : "tidak dimuat"));
    }
    lines.push("");
    lines.push("Gambar diganti: " + config.gambar.diganti + " dari " + config.gambar.total_slot + " slot.");
    var imageMetaKeys = Object.keys(config.gambar.meta || {});
    var normalizedCount = imageMetaKeys.filter(function (key) {
      return config.gambar.meta[key].normalized === true;
    }).length;
    var warningCount = imageMetaKeys.filter(function (key) {
      return config.gambar.meta[key].hasWarning === true;
    }).length;
    if (normalizedCount) {
      lines.push("Gambar dinormalisasi otomatis: " + normalizedCount + " slot (crop + resize + kompresi ringan).");
    }
    if (warningCount) {
      lines.push("Catatan ukuran gambar: " + warningCount + " slot belum ideal dan sudah dipotong otomatis agar rapi.");
    }
    var focusNotes = Object.keys(config.gambar.fokus || {}).filter(function (key) {
      return config.gambar.fokus[key] && config.gambar.fokus[key] !== "center";
    }).map(function (key) {
      return key + "=" + focusLabel(config.gambar.fokus[key]);
    });
    if (focusNotes.length) {
      lines.push("Fokus crop non-tengah: " + focusNotes.join(", "));
    }
    if (config.tampilan && config.tampilan.total_tersembunyi) {
      lines.push("Disembunyikan: " + config.tampilan.total_tersembunyi + " item (menu " + config.tampilan.menu.length +
        " · footer " + config.tampilan.footer.length + " · seksi " + config.tampilan.seksi.length + ").");
    } else {
      lines.push("Disembunyikan: tidak ada (semua menu & seksi tampil).");
    }
    lines.push("");
    lines.push("Ringkasan dibuat dari panel uji coba Digital313.");
    lines.push("WhatsApp Digital313: 085325730777");
    return lines.join("\n");
  }

  function updateExports() {
    var config = buildConfig();
    var jsonEl = qs("[data-cp-json]");
    if (jsonEl) {
      jsonEl.value = JSON.stringify(config, null, 2);
    }
    var waEl = qs("[data-cp-wa]");
    var summary = buildWhatsAppSummary(config);
    if (waEl) {
      waEl.value = summary;
    }
    var waLink = qs("[data-cp-wa-link]");
    if (waLink) {
      waLink.setAttribute("href", CREDIT_WA + "?text=" + encodeURIComponent(summary));
    }
  }

  function copyText(text, successMessage) {
    var payload = String(text || "");
    if (!payload) {
      return;
    }

    function fallback() {
      var area = document.createElement("textarea");
      area.value = payload;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      area.style.top = "0";
      document.body.appendChild(area);
      area.select();
      var copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (error) {
        copied = false;
      }
      area.remove();
      showToast(copied ? successMessage : "Tidak dapat menyalin otomatis. Pilih teks lalu salin manual.");
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(payload).then(function () {
        showToast(successMessage);
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  function downloadJson() {
    var config = buildConfig();
    var blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "laundry-03-config.json";
    document.body.appendChild(link);
    link.click();
    window.setTimeout(function () {
      URL.revokeObjectURL(link.href);
      link.remove();
    }, 400);
    showToast("File JSON konfigurasi diunduh.");
  }

  /* ----------------------------------------------------------------------
     Reset helpers
     ---------------------------------------------------------------------- */
  function resetSection(sectionId) {
    if (sectionId === "nav" || sectionId === "footer" || sectionId === "section") {
      resetToggleGroup(sectionId);
      return;
    }

    if (sectionId === "layanan") {
      state.data.layanan = clone(DEFAULTS.layanan);
      renderServicesEditor();
      saveState();
      scheduleApply();
      showToast("Daftar layanan dikembalikan ke default.");
      return;
    }

    if (sectionId === "offer") {
      state.data.sections.offer = clone(DEFAULTS.sections.offer);
      renderSectionsEditor();
      saveState();
      scheduleApply();
      showToast("Bagian layanan unggulan dikembalikan ke default.");
      return;
    }

    if (sectionId === "page-index") {
      state.data.hero = clone(DEFAULTS.hero);
      renderPageEditor();
      saveState();
      scheduleApply();
      showToast("Konten index.html dikembalikan ke default.");
      return;
    }

    if (sectionId === "page-about" || sectionId === "page-services" || sectionId === "page-contact") {
      var pageKey = sectionId.replace("page-", "");
      state.data.pages[pageKey] = clone(DEFAULTS.pages[pageKey]);
      renderPageEditor();
      saveState();
      scheduleApply();
      showToast("Konten " + pageKey + ".html dikembalikan ke default.");
      return;
    }

    if (sectionId === "blog" || sectionId === "blog-list" || sectionId === "blog-detail") {
      if (sectionId === "blog") {
        state.data.blog = clone(DEFAULTS.blog);
      } else if (sectionId === "blog-list") {
        state.data.blog.list = clone(DEFAULTS.blog.list);
      } else {
        state.data.blog.detail = clone(DEFAULTS.blog.detail);
      }
      renderBlogEditor();
      saveState();
      scheduleApply();
      showToast(sectionId === "blog" ? "Semua konten blog dikembalikan ke default." : "Konten " + sectionId.replace("blog-", "blog.") + " dikembalikan ke default.");
      return;
    }

    if (sectionId === "html" || sectionId === "video" || sectionId === "analytics") {
      var advanceKey = sectionId === "html" ? "blok_html" : sectionId;
      state.data[advanceKey] = clone(DEFAULTS[advanceKey]);
      lastHtmlPreview = "";
      lastVideoPreviewUrl = "";
      renderAdvanceEditor();
      saveState();
      scheduleApply();
      showToast("Blok Advance " + sectionId + " dikembalikan ke default.");
      return;
    }

    if (sectionId === "about") {
      state.data.sections.about = clone(DEFAULTS.sections.about);
      state.data.brand.deskripsi = DEFAULTS.brand.deskripsi;
    } else if (sectionId === "process") {
      state.data.sections.process = clone(DEFAULTS.sections.process);
    } else if (sectionId === "stats") {
      state.data.sections.stats = clone(DEFAULTS.sections.stats);
    } else if (sectionId === "cta") {
      state.data.sections.cta = clone(DEFAULTS.sections.cta);
    } else {
      return;
    }

    renderSectionsEditor();
    saveState();
    scheduleApply();
    showToast("Bagian " + sectionId + " dikembalikan ke default.");
  }

  function resetAll() {
    var confirmed = window.confirm("Hapus semua data, gambar, konten Advanced, tema, dan pengaturan tampil/sembunyi uji coba?");
    if (!confirmed) {
      return;
    }

    state = createState();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(THEME_KEY);
    } catch (error) {
      /* In-memory reset still works when storage is blocked. */
    }

    if (typeof window.setLaundryTheme === "function") {
      window.setLaundryTheme(DEFAULT_THEME, { persist: false, source: "client-preview-reset" });
    }
    renderServicesEditor();
    renderSectionsEditor();
    renderPageEditor();
    renderBlogEditor();
    renderThemes();
    renderToggleGroups();
    renderLayoutEditor();
    renderAdvanceEditor();
    applyImages();
    applyPreview();
    saveState();
    updateExports();
    updateSlotCounts();
    showToast("Semua data uji coba sudah direset.");
  }

  /* ----------------------------------------------------------------------
     Toast
     ---------------------------------------------------------------------- */
  function showToast(message) {
    var toast = qs(".cp-toast");
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  /* ----------------------------------------------------------------------
     Open / close / tabs
     ---------------------------------------------------------------------- */
  function openPanel() {
    if (!els.drawer) {
      return;
    }
    lastFocus = document.activeElement;
    els.drawer.classList.add("is-open");
    els.drawer.setAttribute("aria-hidden", "false");
    if (els.backdrop) {
      els.backdrop.classList.add("is-open");
    }
    if (els.fab) {
      els.fab.setAttribute("aria-expanded", "true");
    }
    document.body.classList.add("cp-panel-open");
    updateExports();
    updateSlotCounts();
    window.setTimeout(function () {
      var firstTab = qs("[data-cp-tab]");
      if (firstTab) {
        firstTab.focus();
      }
    }, 60);
  }

  function closePanel() {
    if (!els.drawer) {
      return;
    }
    els.drawer.classList.remove("is-open");
    els.drawer.setAttribute("aria-hidden", "true");
    if (els.backdrop) {
      els.backdrop.classList.remove("is-open");
    }
    if (els.fab) {
      els.fab.setAttribute("aria-expanded", "false");
    }
    document.body.classList.remove("cp-panel-open");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function activateTab(name) {
    qsa("[data-cp-tab]").forEach(function (tab) {
      tab.setAttribute("aria-selected", tab.getAttribute("data-cp-tab") === name ? "true" : "false");
    });
    qsa(".cp-pane").forEach(function (pane) {
      pane.hidden = pane.id !== "cp-pane-" + name;
    });
    if (name === "tema") {
      renderThemes();
      updateExports();
    }
    if (name === "gambar") {
      updateSlotCounts();
    }
    if (name === "tampil") {
      renderToggleGroups();
    }
    if (name === "layout") {
      renderLayoutEditor();
    }
    if (name === "advance") {
      renderAdvanceEditor();
    }
  }

  /* ----------------------------------------------------------------------
     Events
     ---------------------------------------------------------------------- */
  function handleRootClick(event) {
    var target = event.target.closest ? event.target.closest(
      ".cp-fab, [data-cp-close], [data-cp-tab], [data-cp-add-service], [data-cp-remove-service], " +
      "[data-cp-slot-apply], [data-cp-slot-reset], [data-cp-theme], [data-cp-copy-json], " +
      "[data-cp-download-json], [data-cp-copy-wa], [data-cp-reset-all], [data-cp-reset-section], " +
      "[data-cp-add-step], [data-cp-remove-step], [data-cp-reset-toggle-group], " +
      "[data-cp-layout-move], [data-cp-widget-move], [data-cp-layout-reset], [data-cp-layout-reset-all]"
    ) : null;

    if (!target) {
      return;
    }

    if (target.matches(".cp-fab")) {
      openPanel();
      return;
    }
    if (target.hasAttribute("data-cp-close")) {
      closePanel();
      return;
    }
    if (target.hasAttribute("data-cp-tab")) {
      activateTab(target.getAttribute("data-cp-tab"));
      return;
    }
    if (target.hasAttribute("data-cp-add-service")) {
      state.data.layanan.push({ nama: "Layanan Baru", harga: "Mulai Rp0", deskripsi: "" });
      renderServicesEditor();
      saveState();
      scheduleApply();
      var rows = qsa("[data-cp-service-row]");
      var last = rows[rows.length - 1];
      if (last) {
        var input = qs('input[data-cp-service-field="nama"]', last);
        if (input) {
          input.focus();
          input.select();
        }
      }
      showToast("Layanan baru ditambahkan.");
      return;
    }
    if (target.hasAttribute("data-cp-remove-service")) {
      var removeIndex = Number(target.getAttribute("data-cp-remove-service"));
      state.data.layanan.splice(removeIndex, 1);
      renderServicesEditor();
      saveState();
      scheduleApply();
      showToast("Layanan dihapus dari daftar.");
      return;
    }
    if (target.hasAttribute("data-cp-slot-apply")) {
      var applyId = target.getAttribute("data-cp-slot-apply");
      var input = qs('[data-cp-slot-url="' + applyId + '"]');
      var url = input ? input.value.trim() : "";
      if (!url) {
        showToast("Isi URL atau path gambar terlebih dahulu.");
        return;
      }
      delete imageSourceCache[applyId];
      setSlotImage(applyId, url);
      return;
    }
    if (target.hasAttribute("data-cp-slot-reset")) {
      resetSlot(target.getAttribute("data-cp-slot-reset"));
      return;
    }
    if (target.hasAttribute("data-cp-theme")) {
      selectTheme(target.getAttribute("data-cp-theme"));
      return;
    }
    if (target.hasAttribute("data-cp-copy-json")) {
      updateExports();
      copyText(qs("[data-cp-json]").value, "JSON konfigurasi disalin.");
      return;
    }
    if (target.hasAttribute("data-cp-download-json")) {
      downloadJson();
      return;
    }
    if (target.hasAttribute("data-cp-copy-wa")) {
      updateExports();
      copyText(qs("[data-cp-wa]").value, "Ringkasan WhatsApp disalin.");
      return;
    }
    if (target.hasAttribute("data-cp-add-step")) {
      state.data.sections.process.steps.push({
        judul: "Langkah baru",
        deskripsi: "Tulis penjelasan langkah ini."
      });
      renderSectionsEditor();
      saveState();
      scheduleApply();
      var stepRows = qsa("[data-cp-step-card]");
      var lastStep = stepRows[stepRows.length - 1];
      if (lastStep) {
        var stepInput = qs("[data-cp-field]", lastStep);
        if (stepInput) {
          stepInput.focus();
          stepInput.select();
        }
      }
      showToast("Langkah baru ditambahkan.");
      return;
    }
    if (target.hasAttribute("data-cp-remove-step")) {
      var stepIndex = Number(target.getAttribute("data-cp-remove-step"));
      if (state.data.sections.process.steps.length <= 1) {
        showToast("Minimal satu langkah harus tetap ada.");
        return;
      }
      state.data.sections.process.steps.splice(stepIndex, 1);
      renderSectionsEditor();
      saveState();
      scheduleApply();
      showToast("Langkah dihapus.");
      return;
    }
    if (target.hasAttribute("data-cp-reset-section")) {
      resetSection(target.getAttribute("data-cp-reset-section"));
      return;
    }
    if (target.hasAttribute("data-cp-reset-toggle-group")) {
      resetToggleGroup(target.getAttribute("data-cp-reset-toggle-group"));
      return;
    }
    if (target.hasAttribute("data-cp-layout-move")) {
      var layoutMove = String(target.getAttribute("data-cp-layout-move")).split("|");
      if (layoutMove.length === 3) {
        moveLayoutBlock(layoutMove[0], layoutMove[1], Number(layoutMove[2]));
      }
      return;
    }
    if (target.hasAttribute("data-cp-widget-move")) {
      var widgetMove = String(target.getAttribute("data-cp-widget-move")).split("|");
      if (widgetMove.length === 3) {
        moveWidgetItem(widgetMove[0], Number(widgetMove[1]), Number(widgetMove[2]));
      }
      return;
    }
    if (target.hasAttribute("data-cp-layout-reset")) {
      var layoutSelect = qs("[data-cp-layout-page]");
      resetLayoutPage(layoutSelect ? layoutSelect.value : currentPageKey());
      return;
    }
    if (target.hasAttribute("data-cp-layout-reset-all")) {
      resetLayoutAll();
      return;
    }
    if (target.hasAttribute("data-cp-reset-all")) {
      resetAll();
    }
  }

  function handleRootInput(event) {
    var field = event.target.closest ? event.target.closest("[data-cp-field]") : null;
    if (field) {
      var path = field.getAttribute("data-cp-field");
      var value = field.value;
      setPath(state.data, path, value);
      if (path === "kontak.whatsapp") {
        state.data.kontak.telepon = value;
      }
      scheduleApply();
      return;
    }

    var serviceField = event.target.closest ? event.target.closest("[data-cp-service-field]") : null;
    if (serviceField) {
      var serviceIndex = Number(serviceField.getAttribute("data-cp-service-index"));
      var key = serviceField.getAttribute("data-cp-service-field");
      if (state.data.layanan[serviceIndex]) {
        state.data.layanan[serviceIndex][key] = serviceField.value;
        scheduleApply();
      }
      return;
    }

    var search = event.target.closest ? event.target.closest("[data-cp-slot-search]") : null;
    if (search) {
      filterSlots(search.value);
    }
  }

  function handleRootChange(event) {
    var advToggle = event.target.closest ? event.target.closest("[data-cp-adv-toggle]") : null;
    if (advToggle) {
      setPath(state.data, advToggle.getAttribute("data-cp-adv-toggle"), advToggle.checked);
      saveState();
      scheduleApply();
      return;
    }

    var layoutPage = event.target.closest ? event.target.closest("[data-cp-layout-page]") : null;
    if (layoutPage) {
      renderLayoutEditor();
      return;
    }

    var layoutToggle = event.target.closest ? event.target.closest("[data-cp-layout-toggle]") : null;
    if (layoutToggle) {
      setToggleVisibility(layoutToggle.getAttribute("data-cp-layout-toggle"), layoutToggle.checked);
      renderLayoutEditor();
      renderToggleGroups();
      return;
    }

    var toggleInput = event.target.closest ? event.target.closest("[data-cp-toggle-input]") : null;
    if (toggleInput) {
      setToggleVisibility(toggleInput.getAttribute("data-cp-toggle-input"), toggleInput.checked);
      return;
    }

    var focusSelect = event.target.closest ? event.target.closest("[data-cp-slot-focus]") : null;
    if (focusSelect) {
      setSlotFocus(focusSelect.getAttribute("data-cp-slot-focus"), focusSelect.value);
      return;
    }

    var fileInput = event.target.closest ? event.target.closest("[data-cp-slot-file]") : null;
    if (fileInput && fileInput.files && fileInput.files[0]) {
      handleFileInput(fileInput.getAttribute("data-cp-slot-file"), fileInput.files[0]);
    }
  }

  function handleRootKeydown(event) {
    var urlInput = event.target.closest ? event.target.closest("[data-cp-slot-url]") : null;
    if (urlInput && event.key === "Enter") {
      event.preventDefault();
      var id = urlInput.getAttribute("data-cp-slot-url");
      if (urlInput.value.trim()) {
        setSlotImage(id, urlInput.value.trim());
      }
    }
  }

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */
  function bindEvents() {
    root.addEventListener("click", handleRootClick);
    root.addEventListener("input", handleRootInput);
    root.addEventListener("change", handleRootChange);
    root.addEventListener("keydown", handleRootKeydown);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && els.drawer && els.drawer.classList.contains("is-open")) {
        closePanel();
      }
    });

    document.addEventListener("noor:themechange", function () {
      syncThemeButtons();
      updateExports();
    });

    document.addEventListener("noor:clientdata", function (event) {
      var source = event.detail && event.detail.source;
      if (source === "json") {
        var incomingData = event.detail && event.detail.data;
        if (isObject(incomingData)) {
          ["kalender", "sosmed"].forEach(function (key) {
            if (isObject(incomingData[key])) {
              state.data[key] = deepMerge(clone(DEFAULTS[key]), incomingData[key]);
            }
          });
          /* Advance: data-klien.json mengisi nilai awal, tetapi perubahan
             pengguna di localStorage tidak ditimpa saat halaman dimuat ulang. */
          ["blok_html", "video", "analytics"].forEach(function (key) {
            if (!storedAdvanceKeys[key] && isObject(incomingData[key])) {
              state.data[key] = deepMerge(clone(DEFAULTS[key]), incomingData[key]);
            }
          });
          sanitizeAdvanceData(state.data);
          renderAdvanceEditor();
          saveState();
        }
        if (!layoutFromStorage) {
          var incomingLayout = event.detail && event.detail.data && event.detail.data.layout;
          var incomingPages = incomingLayout && (incomingLayout.halaman || incomingLayout.pages);
          if (isObject(incomingPages)) {
            state.layout.pages = sanitizeLayoutPages(incomingPages);
            saveState();
            renderLayoutEditor();
          }
        }
        /* Re-assert saved preview values after data-klien.json finishes loading. */
        applyPreview();
        applyImages();
        updateMapEmbeds();
      }
    });

    window.addEventListener("load", function () {
      /* main.js applies data-background images on load; re-assert our slots last. */
      applyImages();
      updateMapEmbeds();
      syncThemeButtons();
    });

    window.addEventListener("storage", function (event) {
      if (event.key === THEME_KEY) {
        syncThemeButtons();
        updateExports();
      }
    });
  }

  function init() {
    if (document.getElementById("cp-root")) {
      return;
    }

    var holder = document.createElement("div");
    holder.innerHTML = buildPanelHtml();
    root = holder.firstElementChild;
    document.body.appendChild(root);

    els.drawer = qs("#cp-drawer", root);
    els.backdrop = qs(".cp-backdrop", root);
    els.fab = qs("#cp-fab", root);

    renderServicesEditor();
    renderSectionsEditor();
    renderPageEditor();
    renderBlogEditor();
    renderSlotGroups();
    renderThemes();
    ensureExtraBlocks();
    renderToggleGroups();
    renderLayoutEditor();
    renderAdvanceEditor();
    bindEvents();

    applyImages();
    applyPreview();
    updateExports();
    updateSlotCounts();
  }

  window.NOOR_CLIENT_PREVIEW = {
    open: openPanel,
    close: closePanel,
    getConfig: buildConfig,
    getState: function () {
      return clone(state);
    },
    getWidgets: function () {
      return clone(WIDGET_SCHEMA);
    },
    getHidden: function () {
      return clone(state.hidden);
    },
    getLayout: function () {
      return clone(state.layout);
    },
    getLayoutPages: function () {
      return clone(LAYOUT_PAGES);
    },
    getAdvance: function () {
      return clone({
        blok_html: state.data.blok_html,
        video: state.data.video,
        analytics: state.data.analytics
      });
    },
    setHidden: setToggleVisibility,
    resetToggleGroup: resetToggleGroup,
    resetLayoutPage: resetLayoutPage,
    resetLayoutAll: resetLayoutAll,
    resetSection: resetSection,
    resetAll: resetAll
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
