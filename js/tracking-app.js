// ===== DATA UPBJJ =====
var upbjjList = ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"];

// ===== DATA KATEGORI =====
var kategoriList = ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"];

// ===== DATA PENGIRIMAN =====
var pengirimanList = [
  { kode: "REG", nama: "JNE Reguler (3-5 hari)" },
  { kode: "EXP", nama: "JNE Ekspres (1-2 hari)" }
];

// ===== DATA PAKET =====
var paket = [
  {
    kode: "PAKET-UT-001",
    nama: "PAKET IPS Dasar",
    isi: ["EKMA4116", "EKMA4115"],
    harga: 120000
  },
  {
    kode: "PAKET-UT-002",
    nama: "PAKET IPA Dasar",
    isi: ["BIOL4201", "FISIP4001"],
    harga: 140000
  }
];

// ===== DATA STOK BAHAN AJAR =====
var dataBahanAjar = [
  {
    kode: "EKMA4116",
    judul: "Pengantar Manajemen",
    kategori: "MK Wajib",
    upbjj: "Jakarta",
    lokasiRak: "R1-A3",
    harga: 65000,
    qty: 28,
    safety: 20,
    catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
  },
  {
    kode: "EKMA4115",
    judul: "Pengantar Akuntansi",
    kategori: "MK Wajib",
    upbjj: "Jakarta",
    lokasiRak: "R1-A4",
    harga: 60000,
    qty: 7,
    safety: 15,
    catatanHTML: "<strong>Cover baru</strong>"
  },
  {
    kode: "BIOL4201",
    judul: "Biologi Umum (Praktikum)",
    kategori: "Praktikum",
    upbjj: "Surabaya",
    lokasiRak: "R3-B2",
    harga: 80000,
    qty: 12,
    safety: 10,
    catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
  },
  {
    kode: "FISIP4001",
    judul: "Dasar-Dasar Sosiologi",
    kategori: "MK Pilihan",
    upbjj: "Makassar",
    lokasiRak: "R2-C1",
    harga: 55000,
    qty: 2,
    safety: 8,
    catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
  }
];

// ===== DATA TRACKING DO =====
var dataTracking = [
  {
    nomorDO: "DO2025-001",
    nim: "123456789",
    nama: "Rina Wulandari",
    ekspedisi: "JNE Reguler (3-5 hari)",
    kodePaket: "PAKET-UT-001",
    namaPaket: "PAKET IPS Dasar",
    tanggalKirim: "2025-08-25",
    totalHarga: 120000,
    status: "Dalam Perjalanan",
    perjalanan: [
      { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
      { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
      { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
    ]
  }
];

// ===== TRACKING-APP.JS — Vue.js App untuk Halaman Tracking DO =====
const trackingApp = Vue.createApp({
  data() {
    return {
      // --- Data utama ---
      daftarTracking: dataTracking.map(t => ({...t})),

      // --- Cari tracking ---
      inputCari: '',
      hasilTracking: null,
      tidakDitemukan: false,

      // --- Form tambah DO ---
      showFormDO: false,
      formDO: {
        nim: '',
        nama: '',
        ekspedisi: '',
        kodePaket: '',
        tanggalKirim: new Date().toISOString().split('T')[0]
      },
      formDOErrors: {},

      // --- Detail paket yang dipilih ---
      paketDipilih: null,

      // --- Referensi data ---
      paketList: paket,
      ekspedisiList: pengirimanList,

      // --- Watcher log ---
      paketLog: '',
      inputLog: ''
    };
  },

  // ===== COMPUTED =====
  computed: {
    // Generate nomor DO otomatis
    nomorDOBaru() {
      const tahun = new Date().getFullYear();
      const existing = this.daftarTracking.filter(t => t.nomorDO.startsWith(`DO${tahun}-`));
      const seq = existing.length + 1;
      return `DO${tahun}-${String(seq).padStart(3, '0')}`;
    },

    // Total harga dari paket yang dipilih
    totalHargaDipilih() {
      if (!this.formDO.kodePaket) return 0;
      const p = this.paketList.find(p => p.kode === this.formDO.kodePaket);
      return p ? p.harga : 0;
    },

    // Format total harga
    totalHargaFormatted() {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(this.totalHargaDipilih);
    },

    // Cek apakah form sudah lengkap
    formLengkap() {
      return this.formDO.nim && this.formDO.nama && this.formDO.ekspedisi && this.formDO.kodePaket && this.formDO.tanggalKirim;
    }
  },

  // ===== METHODS =====
  methods: {
    // Format harga
    formatHarga(harga) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(harga);
    },

    // ===== CARI TRACKING =====
    cariTracking() {
      const keyword = this.inputCari.trim().toUpperCase();
      if (!keyword) {
        Swal.fire({ title: 'Nomor DO Kosong', text: 'Masukkan Nomor DO atau Nama untuk mencari.', icon: 'warning' });
        return;
      }

      const hasil = this.daftarTracking.find(
        t => t.nomorDO.toUpperCase() === keyword ||
          t.nama.toUpperCase().includes(keyword) ||
          t.nim === keyword
      );

      if (hasil) {
        this.hasilTracking = hasil;
        this.tidakDitemukan = false;
      } else {
        this.hasilTracking = null;
        this.tidakDitemukan = true;
        Swal.fire({ title: 'Data Tidak Ditemukan', text: `"${this.inputCari}" tidak ditemukan dalam sistem.`, icon: 'error' });
      }
    },

    // Status badge
    statusKelas(status) {
      if (status === 'Terkirim') return 'badge-sukses';
      if (status === 'Dalam Perjalanan') return 'badge-proses';
      return 'badge-default';
    },

    // ===== TAMBAH DO =====
    submitDO() {
      this.formDOErrors = {};

      if (!this.formDO.nim) this.formDOErrors.nim = 'NIM wajib diisi.';
      else if (!/^\d{9,12}$/.test(this.formDO.nim)) this.formDOErrors.nim = 'NIM harus 9-12 digit angka.';

      if (!this.formDO.nama) this.formDOErrors.nama = 'Nama wajib diisi.';
      if (!this.formDO.ekspedisi) this.formDOErrors.ekspedisi = 'Ekspedisi wajib dipilih.';
      if (!this.formDO.kodePaket) this.formDOErrors.kodePaket = 'Paket bahan ajar wajib dipilih.';
      if (!this.formDO.tanggalKirim) this.formDOErrors.tanggalKirim = 'Tanggal kirim wajib diisi.';

      if (Object.keys(this.formDOErrors).length > 0) return;

      const p = this.paketList.find(p => p.kode === this.formDO.kodePaket);
      const nomorBaru = this.nomorDOBaru;

      const doBaru = {
        nomorDO: nomorBaru,
        nim: this.formDO.nim,
        nama: this.formDO.nama,
        ekspedisi: this.formDO.ekspedisi,
        kodePaket: p.kode,
        namaPaket: p.nama,
        tanggalKirim: this.formDO.tanggalKirim,
        totalHarga: p.harga,
        status: 'Dalam Perjalanan',
        perjalanan: [
          {
            waktu: new Date().toLocaleString('id-ID').replace(/\./g, ':'),
            keterangan: `Penerimaan DO ${nomorBaru} di Loket: TANGERANG SELATAN. Pengirim: Universitas Terbuka`
          }
        ]
      };

      this.daftarTracking.push(doBaru);

      Swal.fire({
        title: 'DO Berhasil Dibuat!',
        html: `Nomor DO: <b>${nomorBaru}</b><br>Silakan gunakan nomor ini untuk tracking.`,
        icon: 'success'
      });

      // Reset form
      this.formDO = { nim: '', nama: '', ekspedisi: '', kodePaket: '', tanggalKirim: new Date().toISOString().split('T')[0] };
      this.paketDipilih = null;
      this.showFormDO = false;
    },

    // Reset pencarian
    resetCari() {
      this.inputCari = '';
      this.hasilTracking = null;
      this.tidakDitemukan = false;
    }
  },

  // ===== WATCHERS =====
  watch: {
    // Watcher 1: Saat paket dipilih, tampilkan detail isi paket
    'formDO.kodePaket'(newKode) {
      if (newKode) {
        this.paketDipilih = this.paketList.find(p => p.kode === newKode) || null;
        this.paketLog = `Paket dipilih: ${this.paketDipilih ? this.paketDipilih.nama : '-'}`;
        console.log('[Watcher kodePaket]', this.paketLog);
      } else {
        this.paketDipilih = null;
      }
    },

    // Watcher 2: Pantau input pencarian — clear hasil saat input dikosongkan
    inputCari(newVal) {
      if (!newVal.trim()) {
        this.hasilTracking = null;
        this.tidakDitemukan = false;
        this.inputLog = 'Input pencarian dikosongkan, hasil direset.';
        console.log('[Watcher inputCari]', this.inputLog);
      }
    },

    // Watcher 3: Pantau jumlah data tracking (misal untuk notif)
    'daftarTracking.length'(newLen, oldLen) {
      if (newLen > oldLen) {
        console.log(`[Watcher daftarTracking] DO baru ditambahkan. Total: ${newLen}`);
      }
    }
  }
});

trackingApp.mount('#tracking-app');
