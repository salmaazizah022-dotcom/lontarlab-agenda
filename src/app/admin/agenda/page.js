
"use client";

import { useEffect, useState } from "react";

export default function AgendaPage() {
  const [agenda, setAgenda] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tampilForm, setTampilForm] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");
  const [editingId, setEditingId] = useState(null);

  const formAwal = {
    nama: "",
    tanggal: "",
    waktu: "",
    kategori: "",
    mentor: "",
    deskripsi: "",
    status: "Akan Datang",
  };

  const [form, setForm] = useState(formAwal);

  // Mengambil data kegiatan
  const ambilAgenda = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/kegiatan");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Gagal mengambil data kegiatan");
      }

      setAgenda(data.results || []);
    } catch (err) {
      console.error("Gagal mengambil agenda:", err);
      setError("Tidak dapat mengambil data kegiatan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilAgenda();
  }, []);

  // Format tanggal
  const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    const bagian = String(tanggal).slice(0, 10).split("-");

    if (bagian.length !== 3) return tanggal;

    const [tahun, bulan, hari] = bagian;

    const namaBulan = [
      "Januari", "Februari", "Maret", "April",
      "Mei", "Juni", "Juli", "Agustus",
      "September", "Oktober", "November", "Desember",
    ];

    return `${Number(hari)} ${namaBulan[Number(bulan) - 1]} ${tahun}`;
  };

  // Mengubah isi form
  const ubahForm = (e) => {
    const { name, value } = e.target;

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }));
  };

  // Membuka form tambah
  const bukaFormTambah = () => {
    setForm(formAwal);
    setEditingId(null);
    setTampilForm(true);
    setPesan("");
  };

  // Membuka form edit dengan data yang dipilih
  const bukaFormEdit = (item) => {
    setForm({
      nama: item.nama || "",
      tanggal: String(item.tanggal).slice(0, 10),
      waktu: item.waktu || "",
      kategori: item.kategori || "",
      mentor: item.mentor || "",
      deskripsi: item.deskripsi || "",
      status: item.status || "Akan Datang",
    });

    setEditingId(item.id);
    setTampilForm(true);
    setPesan("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Menyimpan kegiatan baru atau perubahan kegiatan
  const simpanKegiatan = async (e) => {
    e.preventDefault();

    try {
      setMenyimpan(true);
      setPesan("");

      const sedangEdit = editingId !== null;

      const response = await fetch(
        sedangEdit
          ? `/api/kegiatan?id=${editingId}`
          : "/api/kegiatan",
        {
          method: sedangEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Gagal menyimpan kegiatan");
      }

      setPesan(
        sedangEdit
          ? "Kegiatan berhasil diperbarui!"
          : "Kegiatan berhasil ditambahkan!"
      );

      setForm(formAwal);
      setEditingId(null);
      setTampilForm(false);

      await ambilAgenda();
    } catch (err) {
      console.error("Gagal menyimpan kegiatan:", err);
      setPesan(err.message || "Terjadi kesalahan saat menyimpan kegiatan.");
    } finally {
      setMenyimpan(false);
    }
  };

  // Menghapus kegiatan
  const hapusKegiatan = async (id) => {
    const yakin = window.confirm(
      "Apakah kamu yakin ingin menghapus kegiatan ini?"
    );

    if (!yakin) return;

    try {
      setPesan("");

      const response = await fetch(`/api/kegiatan?id=${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Gagal menghapus kegiatan");
      }

      setPesan("Kegiatan berhasil dihapus!");

      await ambilAgenda();
    } catch (err) {
      console.error("Gagal menghapus kegiatan:", err);
      setPesan(err.message || "Terjadi kesalahan saat menghapus kegiatan.");
    }
  };

  // Menutup form
  const tutupForm = () => {
    setTampilForm(false);
    setEditingId(null);
    setForm(formAwal);
    setPesan("");
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <a href="/admin" className="text-sm text-blue-700 hover:underline">
        ← Kembali ke Dashboard Admin 
      </a>

      <div className="mb-8 mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Agenda Kegiatan
          </h1>

          <p className="mt-2 text-slate-500">
            Informasi jadwal kegiatan Lontarlab.
          </p>
        </div>

        <button
          onClick={bukaFormTambah}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Tambah Kegiatan
        </button>
      </div>

      {pesan && (
        <div className="mb-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
          {pesan}
        </div>
      )}

      {/* FORM TAMBAH DAN EDIT */}
      {tampilForm && (
        <section className="mb-8 rounded-2xl border bg-white p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">
              {editingId !== null
                ? "Edit Kegiatan"
                : "Tambah Kegiatan Baru"}
            </h2>

            <button
              onClick={tutupForm}
              type="button"
              className="text-sm text-slate-500 hover:text-red-600"
            >
              Tutup ✕
            </button>
          </div>

          <form onSubmit={simpanKegiatan} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Nama Kegiatan *
              </label>

              <input
                type="text"
                name="nama"
                value={form.nama}
                onChange={ubahForm}
                required
                placeholder="Contoh: English Class"
                className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Tanggal *
                </label>

                <input
                  type="date"
                  name="tanggal"
                  value={form.tanggal}
                  onChange={ubahForm}
                  required
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Waktu
                </label>

                <input
                  type="text"
                  name="waktu"
                  value={form.waktu}
                  onChange={ubahForm}
                  placeholder="Contoh: 09.00 - 11.00 WIB"
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Kategori
                </label>

                <select
                  name="kategori"
                  value={form.kategori}
                  onChange={ubahForm}
                  className="w-full rounded-xl border bg-white p-3 outline-none focus:border-blue-500"
                >
                  <option value="">Pilih kategori</option>
                  <option value="Pembelajaran">Pembelajaran</option>
                  <option value="Teknologi">Teknologi</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Diskusi">Diskusi</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Mentor / Penanggung Jawab
                </label>

                <input
                  type="text"
                  name="mentor"
                  value={form.mentor}
                  onChange={ubahForm}
                  placeholder="Nama mentor"
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Deskripsi Kegiatan
              </label>

              <textarea
                name="deskripsi"
                value={form.deskripsi}
                onChange={ubahForm}
                rows="3"
                placeholder="Tuliskan informasi singkat kegiatan..."
                className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Status Kegiatan
              </label>

              <select
                name="status"
                value={form.status}
                onChange={ubahForm}
                className="w-full rounded-xl border bg-white p-3 outline-none focus:border-blue-500"
              >
                <option value="Akan Datang">Akan Datang</option>
                <option value="Terlaksana">Terlaksana</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={menyimpan}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {menyimpan
                  ? "Menyimpan..."
                  : editingId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Kegiatan"}
              </button>

              <button
                type="button"
                onClick={tutupForm}
                className="rounded-xl border px-6 py-3 font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      )}

      {/* DAFTAR KEGIATAN */}
      <section className="rounded-2xl border bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            Daftar Kegiatan
          </h2>

          <span className="text-sm text-slate-500">
            {agenda.length} Kegiatan
          </span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Memuat data kegiatan...
          </p>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={ambilAgenda}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
            >
              Coba Lagi
            </button>
          </div>
        ) : agenda.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            Belum ada kegiatan yang ditambahkan.
          </p>
        ) : (
          <div className="space-y-4">
            {agenda.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border p-5"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-slate-800">
                      {item.nama}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {formatTanggal(item.tanggal)}
                      {item.waktu ? ` · ${item.waktu}` : ""}
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Mentor: {item.mentor || "-"}
                    </p>

                    {item.deskripsi && (
                      <p className="mt-3 text-sm text-slate-600">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-start gap-2">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                      {item.kategori || "Umum"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        item.status === "Terlaksana"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-green-50 text-green-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* TOMBOL EDIT DAN HAPUS */}
                <div className="mt-5 flex gap-3 border-t pt-4">
                  <button
                    onClick={() => bukaFormEdit(item)}
                    className="rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100"
                  >
                    ✏️ Edit
                  </button>

                  <button
                    onClick={() => hapusKegiatan(item.id)}
                    className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                  >
                    🗑 Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
