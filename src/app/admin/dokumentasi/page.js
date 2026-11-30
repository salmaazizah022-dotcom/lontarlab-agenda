
"use client";

import { useEffect, useState } from "react";

export default function DokumentasiAdminPage() {
  const [dokumentasi, setDokumentasi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tampilForm, setTampilForm] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");
  const [editingId, setEditingId] = useState(null);

  const formAwal = {
    nama_kegiatan: "",
    tanggal: "",
    kategori: "",
    ringkasan: "",
    foto: null,
    materi: null,
  };

  const [form, setForm] = useState(formAwal);

  // Mengambil data dokumentasi
  const ambilDokumentasi = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/dokumentasi");
      const data = await response.json();

      if (!response.ok || data.status !== "berhasil") {
        throw new Error("Gagal mengambil data dokumentasi.");
      }

      setDokumentasi(data.data || []);
    } catch (err) {
      console.error("Gagal mengambil dokumentasi:", err);
      setError("Tidak dapat mengambil data dokumentasi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ambilDokumentasi();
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
    const { name, value, files } = e.target;

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: files ? files[0] : value,
    }));
  };

  // Membuka form tambah
  const bukaFormTambah = () => {
    setForm(formAwal);
    setEditingId(null);
    setTampilForm(true);
    setPesan("");
  };

  // Membuka form edit
  const bukaFormEdit = (item) => {
    setForm({
      nama_kegiatan: item.nama_kegiatan || "",
      tanggal: String(item.tanggal).slice(0, 10),
      kategori: item.kategori || "",
      ringkasan: item.ringkasan || "",
      foto: null,
      materi: null,
    });

    setEditingId(item.id);
    setTampilForm(true);
    setPesan("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Menyimpan dokumentasi
  const simpanDokumentasi = async (e) => {
    e.preventDefault();

    try {
      setMenyimpan(true);
      setPesan("");

      const formData = new FormData();

      formData.append("nama_kegiatan", form.nama_kegiatan);
      formData.append("tanggal", form.tanggal);
      formData.append("kategori", form.kategori);
      formData.append("ringkasan", form.ringkasan);

      if (form.foto) {
        formData.append("foto", form.foto);
      }

      if (form.materi) {
        formData.append("materi", form.materi);
      }

      const sedangEdit = editingId !== null;

      const response = await fetch(
        sedangEdit
          ? `/api/dokumentasi?id=${editingId}`
          : "/api/dokumentasi",
        {
          method: sedangEdit ? "PUT" : "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || data.status !== "berhasil") {
        throw new Error(data.pesan || "Gagal menyimpan dokumentasi.");
      }

      setPesan(
        sedangEdit
          ? "Dokumentasi berhasil diperbarui!"
          : "Dokumentasi berhasil ditambahkan!"
      );

      setForm(formAwal);
      setEditingId(null);
      setTampilForm(false);

      await ambilDokumentasi();
    } catch (err) {
      console.error("Gagal menyimpan dokumentasi:", err);
      setPesan(err.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setMenyimpan(false);
    }
  };

  // Menghapus dokumentasi
  const hapusDokumentasi = async (id) => {
    const yakin = window.confirm(
      "Apakah kamu yakin ingin menghapus dokumentasi ini?"
    );

    if (!yakin) return;

    try {
      setPesan("");

      const response = await fetch(`/api/dokumentasi?id=${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || data.status !== "berhasil") {
        throw new Error(data.pesan || "Gagal menghapus dokumentasi.");
      }

      setPesan("Dokumentasi berhasil dihapus!");

      await ambilDokumentasi();
    } catch (err) {
      console.error("Gagal menghapus dokumentasi:", err);
      setPesan(err.message || "Terjadi kesalahan saat menghapus.");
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
            Dokumentasi Kegiatan
          </h1>

          <p className="mt-2 text-slate-500">
            Kelola foto, ringkasan, dan materi kegiatan Lontarlab.
          </p>
        </div>

        <button
          onClick={bukaFormTambah}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Tambah Dokumentasi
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
                ? "Edit Dokumentasi"
                : "Tambah Dokumentasi Baru"}
            </h2>

            <button
              onClick={tutupForm}
              type="button"
              className="text-sm text-slate-500 hover:text-red-600"
            >
              Tutup ✕
            </button>
          </div>

          <form onSubmit={simpanDokumentasi} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Nama Kegiatan *
              </label>

              <input
                type="text"
                name="nama_kegiatan"
                value={form.nama_kegiatan}
                onChange={ubahForm}
                required
                placeholder="Contoh: English Class"
                className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Tanggal Kegiatan *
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
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Ringkasan Kegiatan
              </label>

              <textarea
                name="ringkasan"
                value={form.ringkasan}
                onChange={ubahForm}
                rows="4"
                placeholder="Tuliskan ringkasan hasil atau pembahasan kegiatan..."
                className="w-full rounded-xl border p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Foto Dokumentasi
              </label>

              <input
                type="file"
                name="foto"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={ubahForm}
                className="w-full rounded-xl border bg-white p-3 text-sm"
              />

              <p className="mt-1 text-xs text-slate-500">
                Format JPG, JPEG, PNG, atau WEBP. Maksimal 10 MB.
                {editingId !== null &&
                  " Kosongkan jika ingin mempertahankan foto lama."}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Materi Kegiatan
              </label>

              <input
                type="file"
                name="materi"
                accept=".pdf,.ppt,.pptx"
                onChange={ubahForm}
                className="w-full rounded-xl border bg-white p-3 text-sm"
              />

              <p className="mt-1 text-xs text-slate-500">
                Format PDF, PPT, atau PPTX. Maksimal 10 MB.
                {editingId !== null &&
                  " Kosongkan jika ingin mempertahankan materi lama."}
              </p>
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
                    : "Simpan Dokumentasi"}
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

      {/* DAFTAR DOKUMENTASI */}
      <section className="rounded-2xl border bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            Daftar Dokumentasi
          </h2>

          <span className="text-sm text-slate-500">
            {dokumentasi.length} Dokumentasi
          </span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Memuat dokumentasi...
          </p>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={ambilDokumentasi}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
            >
              Coba Lagi
            </button>
          </div>
        ) : dokumentasi.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            Belum ada dokumentasi yang ditambahkan.
          </p>
        ) : (
          <div className="space-y-5">
            {dokumentasi.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border p-5"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-slate-800">
                      {item.nama_kegiatan}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {formatTanggal(item.tanggal)}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Kategori: {item.kategori || "-"}
                    </p>

                    {item.ringkasan && (
                      <p className="mt-3 whitespace-pre-line text-sm text-slate-600">
                        {item.ringkasan}
                      </p>
                    )}
                  </div>

                  <span className="h-fit rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                    {item.kategori || "Umum"}
                  </span>
                </div>

                {/* FOTO DOKUMENTASI */}
                {item.foto_path && (
                  <div className="mt-5">
                    <p className="mb-2 text-sm font-medium text-slate-700">
                      Foto Dokumentasi
                    </p>

                    <a
                      href={item.foto_path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <img
                        src={item.foto_path}
                        alt={`Dokumentasi ${item.nama_kegiatan}`}
                        className="max-h-64 w-full cursor-pointer rounded-xl object-cover transition hover:opacity-90"
                      />
                    </a>

                    <a
                      href={item.foto_path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline"
                    >
                      Lihat Foto ukuran penuh →
                    </a>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {item.materi_path ? (
                    <a
                      href={item.materi_path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                    >
                      📄 Lihat Materi
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Belum ada materi
                    </span>
                  )}

                  {!item.foto_path && (
                    <span className="text-xs text-slate-400">
                      Belum ada foto
                    </span>
                  )}
                </div>

                <div className="mt-5 flex gap-3 border-t pt-4">
                  <button
                    onClick={() => bukaFormEdit(item)}
                    className="rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100"
                  >
                    ✏️ Edit
                  </button>

                  <button
                    onClick={() => hapusDokumentasi(item.id)}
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
