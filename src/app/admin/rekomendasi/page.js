
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  Bookmark,
  ExternalLink,
  Trash2,
  Pencil,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";

export default function RekomendasiPage() {
  const [query, setQuery] = useState("");
  const [hasil, setHasil] = useState([]);
  const [tersimpan, setTersimpan] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");

  async function ambilMateriTersimpan() {
    try {
      const response = await fetch("/api/materi-tersimpan");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil materi.");
      }

      setTersimpan(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    ambilMateriTersimpan();
  }, []);

  async function cariMateri(e) {
    e.preventDefault();

    if (!query.trim()) {
      setError("Masukkan topik materi terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError("");
    setPesan("");
    setHasil([]);

    try {
      const response = await fetch("/api/rekomendasi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Pencarian gagal.");
      }

      setHasil(data.results || []);

      if (!data.results || data.results.length === 0) {
        setPesan("Belum ada materi yang ditemukan.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function simpanMateri(materi) {
    setError("");
    setPesan("");

    try {
      const response = await fetch("/api/materi-tersimpan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          judul: materi.title,
          url: materi.url,
          deskripsi: materi.content || "",
          jenis_sumber: "Website",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menyimpan materi.");
      }

      setPesan(data.message);
      await ambilMateriTersimpan();
    } catch (err) {
      setError(err.message);
    }
  }

  async function editMateri(materi) {
    const judulBaru = window.prompt(
      "Masukkan judul materi:",
      materi.judul
    );

    if (judulBaru === null) return;

    if (!judulBaru.trim()) {
      setError("Judul materi tidak boleh kosong.");
      return;
    }

    const deskripsiBaru = window.prompt(
      "Masukkan deskripsi materi:",
      materi.deskripsi || ""
    );

    if (deskripsiBaru === null) return;

    const jenisBaru = window.prompt(
      "Masukkan jenis sumber:",
      materi.jenis_sumber || "Website"
    );

    if (jenisBaru === null) return;

    try {
      setError("");
      setPesan("");

      const response = await fetch("/api/materi-tersimpan", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: materi.id,
          judul: judulBaru.trim(),
          deskripsi: deskripsiBaru,
          jenis_sumber: jenisBaru,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengedit materi.");
      }

      setPesan(data.message);
      await ambilMateriTersimpan();
    } catch (err) {
      setError(err.message);
    }
  }

  async function hapusMateri(id) {
    const yakin = window.confirm(
      "Apakah kamu yakin ingin menghapus materi ini?"
    );

    if (!yakin) return;

    try {
      setError("");
      setPesan("");

      const response = await fetch("/api/materi-tersimpan", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus materi.");
      }

      setPesan(data.message);
      await ambilMateriTersimpan();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
        >
          <ArrowLeft size={17} />
          Kembali ke Dashboard Admin
        </Link>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <BookOpen size={25} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Rekomendasi Materi
              </h1>
              <p className="text-sm text-slate-500">
                Cari dan simpan referensi materi pembelajaran.
              </p>
            </div>
          </div>
        </div>

        {pesan && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {pesan}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-slate-800">
            Cari Materi Pembelajaran
          </h2>

          <p className="mb-5 text-sm text-slate-500">
            Masukkan topik untuk menemukan referensi materi dari internet.
          </p>

          <form onSubmit={cariMateri} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: Dasar pemrograman web..."
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Search size={18} />
              )}
              {loading ? "Mencari..." : "Cari Materi"}
            </button>
          </form>
        </section>

        {hasil.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">
              Hasil Pencarian
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              {hasil.map((materi, index) => (
                <div
                  key={materi.url || index}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="mb-2 font-semibold text-slate-800">
                    {materi.title}
                  </h3>

                  <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {materi.content || "Tidak ada deskripsi tersedia."}
                  </p>

                  <a
                    href={materi.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-4 inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
                  >
                    Buka Sumber <ExternalLink size={14} />
                  </a>

                  <div>
                    <button
                      onClick={() => simpanMateri(materi)}
                      className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                    >
                      <Bookmark size={16} />
                      Simpan Materi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {loading && (
          <div className="mb-8 flex items-center justify-center gap-2 text-sm text-slate-500">
            <LoaderCircle size={18} className="animate-spin" />
            Sedang mencari referensi materi...
          </div>
        )}

        {pesan === "Belum ada materi yang ditemukan." && (
          <p className="mb-8 text-sm text-slate-500">{pesan}</p>
        )}

        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Materi Tersimpan
              </h2>
              <p className="text-sm text-slate-500">
                Daftar referensi yang sudah disimpan.
              </p>
            </div>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {tersimpan.length} Materi
            </span>
          </div>

          {loadingData ? (
            <div className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">
              Memuat materi...
            </div>
          ) : tersimpan.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Bookmark size={32} className="mx-auto mb-3 text-slate-400" />
              <p className="font-medium text-slate-700">
                Belum ada materi tersimpan
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Cari dan simpan materi untuk menambah daftar referensi.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tersimpan.map((materi) => (
                <div
                  key={materi.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-800">
                      {materi.judul}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {materi.deskripsi || "Tidak ada deskripsi."}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="rounded-full bg-slate-100 px-3 py-1">
                        {materi.jenis_sumber || "Website"}
                      </span>

                      <a
                        href={materi.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        Buka Materi <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => editMateri(materi)}
                      title="Edit materi"
                      className="rounded-lg bg-amber-50 p-2.5 text-amber-700 hover:bg-amber-100"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => hapusMateri(materi.id)}
                      title="Hapus materi"
                      className="rounded-lg bg-red-50 p-2.5 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
