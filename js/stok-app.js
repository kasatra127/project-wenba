// ===== DATA UPBJJ =====
var upbjjList = ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"];

// ===== DATA KATEGORI =====
var kategoriList = ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"];

// ===== DATA PENGIRIMAN =====
var pengirimanList = [
  { kode: "REG", nama: "Reguler (3-5 hari)" },
  { kode: "EXP", nama: "Ekspres (1-2 hari)" }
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
    ekspedisi: "Reguler (3-5 hari)",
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

// ===== STOK-APP.JS — Vue.js App untuk Halaman Stok Bahan Ajar =====
const stokApp = Vue.createApp({
  data() {
    return {
      // --- Data utama ---
      daftarStok: [...dataBahanAjar],

      // --- Filter & Sort ---
      filterUpbjj: '',
      filterKategori: '',
      filterReorder: '',
      sortBy: '',
      sortDir: 'asc',

      // --- Edit ---
      editIndex: null,
      editData: {},

      // --- Form tambah ---
      showForm: false,
      formBaru: {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        qty: '',
        safety: '',
        harga: '',
        catatanHTML: ''
      },
      formErrors: {},

      // --- Referensi data ---
      upbjjList: upbjjList,
      kategoriList: kategoriList,

      // --- Watcher log ---
      filterLog: '',
      sortLog: ''
    };
  },

  // ===== COMPUTED =====
  computed: {
    // Kategori yang tersedia berdasarkan UPBJJ yang dipilih (dependent options)
    filteredKategoriList() {
      if (!this.filterUpbjj) return [];
      const kategoriBerkaitan = this.daftarStok
        .filter(item => item.upbjj === this.filterUpbjj)
        .map(item => item.kategori);
      return [...new Set(kategoriBerkaitan)];
    },

    filteredData() {
      let hasil = [...this.daftarStok];

      // Filter UPBJJ
      if (this.filterUpbjj) {
        hasil = hasil.filter(item => item.upbjj === this.filterUpbjj);
      }

      // Filter Kategori (hanya muncul jika UPBJJ dipilih)
      if (this.filterUpbjj && this.filterKategori) {
        hasil = hasil.filter(item => item.kategori === this.filterKategori);
      }

      // Filter Reorder
      if (this.filterReorder === 'menipis') {
        hasil = hasil.filter(item => item.qty > 0 && item.qty < item.safety);
      } else if (this.filterReorder === 'kosong') {
        hasil = hasil.filter(item => item.qty === 0);
      } else if (this.filterReorder === 'semua-reorder') {
        hasil = hasil.filter(item => item.qty < item.safety);
      }

      // Sort
      if (this.sortBy) {
        hasil.sort((a, b) => {
          let valA = a[this.sortBy];
          let valB = b[this.sortBy];
          if (typeof valA === 'string') valA = valA.toLowerCase();
          if (typeof valB === 'string') valB = valB.toLowerCase();
          if (valA < valB) return this.sortDir === 'asc' ? -1 : 1;
          if (valA > valB) return this.sortDir === 'asc' ? 1 : -1;
          return 0;
        });
      }

      return hasil;
    },

    // Ringkasan statistik
    totalItems() { return this.daftarStok.length; },
    itemAman() { return this.daftarStok.filter(i => i.qty >= i.safety).length; },
    itemMenipis() { return this.daftarStok.filter(i => i.qty > 0 && i.qty < i.safety).length; },
    itemKosong() { return this.daftarStok.filter(i => i.qty === 0).length; }
  },

  // ===== METHODS =====
  methods: {
    // Status stok
    statusStok(item) {
      if (item.qty === 0) return { label: 'Kosong', kelas: 'status-kosong'};
      if (item.qty < item.safety) return { label: 'Menipis', kelas: 'status-menipis'};
      return { label: 'Aman', kelas: 'status-aman'};
    },

    // Format harga
    formatHarga(harga) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(harga);
    },

    // Reset filter
    resetFilter() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = '';
      this.sortBy = '';
      this.sortDir = 'asc';
    },

    // Toggle sort direction
    setSort(field) {
      if (this.sortBy === field) {
        this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortBy = field;
        this.sortDir = 'asc';
      }
    },

    sortIcon(field) {
      if (this.sortBy !== field) return '↕';
      return this.sortDir === 'asc' ? '↑' : '↓';
    },

    // ===== EDIT =====
    bukaEdit(index) {
      // Cari index di daftarStok berdasarkan item dari filteredData
      const item = this.filteredData[index];
      this.editIndex = this.daftarStok.findIndex(d => d.kode === item.kode);
      this.editData = { ...this.daftarStok[this.editIndex] };
    },

    simpanEdit() {
      if (!this.validasiEdit()) return;
      this.editData.qty = Number(this.editData.qty);
      this.editData.safety = Number(this.editData.safety);
      this.editData.harga = Number(this.editData.harga);
      this.daftarStok[this.editIndex] = { ...this.editData };
      this.editIndex = null;
      this.editData = {};
      Swal.fire({ title: 'Berhasil!', text: 'Data berhasil diperbarui.', icon: 'success', timer: 1800, showConfirmButton: false });
    },

    batalEdit() {
      this.editIndex = null;
      this.editData = {};
    },

    validasiEdit() {
      if (!this.editData.kode || !this.editData.judul) {
        Swal.fire({ title: 'Validasi Gagal', text: 'Kode dan judul wajib diisi.', icon: 'error' });
        return false;
      }
      if (this.editData.qty < 0 || this.editData.safety < 0) {
        Swal.fire({ title: 'Validasi Gagal', text: 'Stok dan safety tidak boleh negatif.', icon: 'error' });
        return false;
      }
      return true;
    },

    // ===== TAMBAH =====
    submitTambah() {
      this.formErrors = {};

      // Validasi
      if (!this.formBaru.kode) this.formErrors.kode = 'Kode wajib diisi.';
      if (!this.formBaru.judul) this.formErrors.judul = 'Judul wajib diisi.';
      if (!this.formBaru.kategori) this.formErrors.kategori = 'Kategori wajib dipilih.';
      if (!this.formBaru.upbjj) this.formErrors.upbjj = 'UPBJJ wajib dipilih.';
      if (!this.formBaru.lokasiRak) this.formErrors.lokasiRak = 'Lokasi rak wajib diisi.';
      if (this.formBaru.qty === '' || this.formBaru.qty < 0) this.formErrors.qty = 'Jumlah stok tidak valid.';
      if (this.formBaru.safety === '' || this.formBaru.safety < 0) this.formErrors.safety = 'Safety stok tidak valid.';
      if (this.formBaru.harga === '' || this.formBaru.harga < 0) this.formErrors.harga = 'Harga tidak valid.';

      // Cek kode duplikat
      if (this.daftarStok.some(d => d.kode === this.formBaru.kode)) {
        this.formErrors.kode = 'Kode sudah ada, gunakan kode lain.';
      }

      if (Object.keys(this.formErrors).length > 0) return;

      this.daftarStok.push({
        kode: this.formBaru.kode,
        judul: this.formBaru.judul,
        kategori: this.formBaru.kategori,
        upbjj: this.formBaru.upbjj,
        lokasiRak: this.formBaru.lokasiRak,
        qty: Number(this.formBaru.qty),
        safety: Number(this.formBaru.safety),
        harga: Number(this.formBaru.harga),
        catatanHTML: this.formBaru.catatanHTML || '-'
      });

      Swal.fire({ title: 'Berhasil!', text: 'Bahan ajar baru berhasil ditambahkan.', icon: 'success', timer: 2000, showConfirmButton: false });

      // Reset form
      this.formBaru = { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', qty: '', safety: '', harga: '', catatanHTML: '' };
      this.showForm = false;
    }
  },

  // ===== WATCHERS =====
  watch: {
    // Watcher 1: Reset kategori saat UPBJJ berubah
    filterUpbjj(newVal) {
      this.filterKategori = '';
      this.filterLog = newVal
        ? `Filter UPBJJ diubah ke: ${newVal} — kategori direset.`
        : 'Filter UPBJJ dikosongkan.';
      console.log('[Watcher filterUpbjj]', this.filterLog);
    },

    // Watcher 2: Pantau perubahan sortBy dan catat log
    sortBy(newVal, oldVal) {
      this.sortLog = `Sort berubah: "${oldVal || 'tidak ada'}" → "${newVal || 'tidak ada'}"`;
      console.log('[Watcher sortBy]', this.sortLog);
    },

    // Watcher 3: Pantau total item yang tampil (deep watch pada filteredData)
    filteredData(newVal) {
      console.log(`[Watcher filteredData] Jumlah data tampil: ${newVal.length}`);
    }
  }
});

stokApp.mount('#stok-app');
