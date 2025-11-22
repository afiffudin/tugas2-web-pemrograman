new Vue({
  el: '#app',
  data: {
    pengirimanList: dataBahanAjar.pengirimanList,
    paket: dataBahanAjar.paket,
    tracking: JSON.parse(JSON.stringify(dataBahanAjar.tracking)),
    form: { nim:'', nama:'', ekspedisi:'', paket:'', tanggalKirim:'' },
    formErrors: []
  },
  computed: {
    selectedPaket() {
      return this.paket.find(p => p.kode === this.form.paket) || null;
    },
    displayHarga() {
      return this.selectedPaket ? this.selectedPaket.harga : 0;
    },
    // kembalikan array sorted DO keys descending (terbaru di atas)
    allTrackingSorted() {
      const keys = Object.keys(this.tracking).slice();
      keys.sort().reverse(); // asumsi key berformat DOYYYY-XXXX sehingga urutan lexicografis bekerja
      const res = {};
      keys.forEach(k => { res[k] = this.tracking[k]; });
      return res;
    }
  },
  methods: {
    setToday() {
      const d = new Date();
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth()+1).padStart(2,'0');
      const dd = String(d.getDate()).padStart(2,'0');
      this.form.tanggalKirim = `${yyyy}-${mm}-${dd}`;
    },
    onPaketChange() {
      // total harga tampil otomatis via computed
    },
    nextDONumber() {
      // cari sequence terbesar untuk tahun berjalan
      const year = new Date().getFullYear();
      const prefix = `DO${year}-`;
      let maxSeq = 0;
      Object.keys(this.tracking).forEach(k => {
        if (k.startsWith(prefix)) {
          const seqStr = k.substring(prefix.length).replace(/^0+/, '') || '0';
          const seq = parseInt(seqStr, 10);
          if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
        }
      });
      const next = maxSeq + 1;
      const seqPadded = String(next).padStart(3,'0');
      return `${prefix}${seqPadded}`;
    },
    addDO() {
      this.formErrors = [];
      if (!this.form.nim) this.formErrors.push('NIM wajib diisi');
      if (!this.form.nama) this.formErrors.push('Nama wajib diisi');
      if (!this.form.ekspedisi) this.formErrors.push('Ekspedisi wajib dipilih');
      if (!this.form.paket) this.formErrors.push('Paket wajib dipilih');
      if (!this.form.tanggalKirim) this.formErrors.push('Tanggal Kirim wajib diisi');

      if (this.formErrors.length) return;

      const key = this.nextDONumber();
      const paketData = this.paket.find(p => p.kode === this.form.paket);
      const total = paketData ? paketData.harga : 0;
      this.$set(this.tracking, key, {
        nim: this.form.nim,
        nama: this.form.nama,
        status: 'Dibuat',
        ekspedisi: this.form.ekspedisi,
        tanggalKirim: this.form.tanggalKirim,
        paket: this.form.paket,
        total: total,
        perjalanan: []
      });

      // reset form
      this.form = { nim:'', nama:'', ekspedisi:'', paket:'', tanggalKirim:'' };
    }
  }
});
