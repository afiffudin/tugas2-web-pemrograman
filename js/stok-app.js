new vue({
    el: '#app',
    data: {
        upbjjList: dataBahanAjar.upbjjList,
        KategoriList: dataBahanAjar.KategoriList,
        stok: JSON.parse(JSON.stringify(dataBahanAjar.stok)), 
        filters: {
            upbjj: '',
            kategori: '',
            showBelowSafety: false,
            showZero: false
    },
    // sort state
    sort: {
      key: '',
      dir: 'asc'
    },
    // hasil filter yang disimpan, agar tidak recompute setiap render
    filteredStok: [],
    // editing state
    editing: {},
    editBuffer: {},
    // form add new
    newItem: { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' },
    formErrors: []
  },
  created() {
    // initial compute filteredStok sekali
    this.applyFiltersAndSort();
  },
  computed: {
    // dependent kategori options: misal shortlist kategori yang ada untuk upbjj terpilih
    kategoriOptions() {
      if (!this.filters.upbjj) return this.kategoriList;
      // ambil kategori unik dari stok di upbjj yang terpilih
      const set = new Set();
      this.stok.forEach(s => { if (s.upbjj === this.filters.upbjj) set.add(s.kategori); });
      return Array.from(set);
    },
    // Tampilan yang akan dirender: ambil dari filteredStok (hasil cached)
    displayedStok() {
      return this.filteredStok;
    }
  },
  watch: {
    // ketika filter atau sort berubah, jalankan update sekali (bukan setiap render)
    'filters': {
      handler() { this.applyFiltersAndSort(); },
      deep: true
    },
    'sort': {
      handler() { this.applyFiltersAndSort(); },
      deep: true
    },
    // jika stok berubah (misal edit atau tambah), recompute juga
    stok: {
      handler() { this.applyFiltersAndSort(); },
      deep: true
    }
  },
  methods: {
    // fungsi utama untuk memproses filter + sort dan menyimpan hasil ke filteredStok
    applyFiltersAndSort() {
      let arr = this.stok.slice(); // salinan
      // filter by upbjj
      if (this.filters.upbjj) {
        arr = arr.filter(i => i.upbjj === this.filters.upbjj);
      }
      // filter by kategori (dependent)
      if (this.filters.kategori) {
        arr = arr.filter(i => i.kategori === this.filters.kategori);
      }
      // filter special: showBelowSafety or showZero
      if (this.filters.showBelowSafety) {
        arr = arr.filter(i => i.qty < i.safety && i.qty > 0);
      }
      if (this.filters.showZero) {
        arr = arr.filter(i => i.qty === 0);
      }
      // sorting
      if (this.sort.key) {
        const key = this.sort.key;
        const dir = this.sort.dir === 'asc' ? 1 : -1;
        arr.sort((a, b) => {
          let va = a[key], vb = b[key];
          if (typeof va === 'string') va = va.toLowerCase();
          if (typeof vb === 'string') vb = vb.toLowerCase();
          if (va < vb) return -1 * dir;
          if (va > vb) return 1 * dir;
          return 0;
        });
      }
      // simpan ke filteredStok (cached)
      this.filteredStok = arr;
    },
    resetFilters() {
      this.filters.upbjj = '';
      this.filters.kategori = '';
      this.filters.showBelowSafety = false;
      this.filters.showZero = false;
      this.sort.key = '';
      this.sort.dir = 'asc';
    },
    // EDIT
    startEdit(index) {
      // gunakan index pada displayedStok => tapi kita ingin index global stok => map via kode
      const kode = this.filteredStok[index].kode;
      const globalIndex = this.stok.findIndex(s => s.kode === kode);
      if (globalIndex === -1) return;
      this.$set(this.editing, globalIndex, true);
      // create buffer copy
      this.$set(this.editBuffer, globalIndex, JSON.parse(JSON.stringify(this.stok[globalIndex])));
    },
    saveEdit(displayIdx) {
      const kode = this.filteredStok[displayIdx].kode;
      const globalIndex = this.stok.findIndex(s => s.kode === kode);
      if (globalIndex === -1) return;
      // validation contoh: qty & safety non-negative
      const buf = this.editBuffer[globalIndex];
      if (buf.qty < 0 || buf.safety < 0) { alert('Qty/safety tidak boleh negatif'); return; }
      // commit
      Vue.set(this.stok, globalIndex, JSON.parse(JSON.stringify(buf)));
      // clear editing
      this.$delete(this.editing, globalIndex);
      this.$delete(this.editBuffer, globalIndex);
      // apply filters (watcher stok akan memicu, tapi kita panggil agar immediate)
      this.applyFiltersAndSort();
    },
    cancelEdit(displayIdx) {
      const kode = this.filteredStok[displayIdx].kode;
      const globalIndex = this.stok.findIndex(s => s.kode === kode);
      if (globalIndex === -1) return;
      this.$delete(this.editing, globalIndex);
      this.$delete(this.editBuffer, globalIndex);
    },
    // ADD NEW
    addNew() {
      this.formErrors = [];
      // validasi sederhana
      if (!this.newItem.kode) this.formErrors.push('Kode wajib diisi');
      if (!this.newItem.judul) this.formErrors.push('Judul wajib diisi');
      if (!this.newItem.kategori) this.formErrors.push('Kategori wajib diisi');
      if (!this.newItem.upbjj) this.formErrors.push('UPBJJ wajib diisi');
      if (this.newItem.qty < 0) this.formErrors.push('Qty tidak valid');
      if (this.newItem.safety < 0) this.formErrors.push('Safety tidak valid');

      // cek duplikasi kode
      if (this.stok.some(s => s.kode === this.newItem.kode)) this.formErrors.push('Kode sudah ada');

      if (this.formErrors.length) return;

      // push ke stok
      const toAdd = JSON.parse(JSON.stringify(this.newItem));
      this.stok.push(toAdd);

      // reset form
      this.newItem = { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' };
      // update filtered
      this.applyFiltersAndSort();
    }
  }
});
