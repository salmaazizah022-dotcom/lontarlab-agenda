
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  UserRound,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

export default function AgendaPage() {
  const [agenda, setAgenda] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil data agenda dari database
  const ambilAgenda = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/kegiatan");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Gagal mengambil data kegiatan.");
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
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    return `${Number(hari)} ${namaBulan[Number(bulan) - 1]} ${tahun}`;
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-10">

        {/* TOMBOL KEMBALI */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-600 active:text-blue-600 visited:text-blue-600"
          >
            <ArrowLeft size={18} />
            Kembali ke Dashboard
          </Link>
        </div>

        {/* JUDUL HALAMAN */}
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-blue-600">
            <CalendarDays size={20} />
            <span className="text-sm font-semibold">
              AGENDA KEGIATAN
            </span>
          </div>

          <h2 className="text-3xl font-bold text-slate-800">
            Jadwal Kegiatan
          </h2>

          <p className="mt-2 max-w-2xl text-slate-500">
            Temukan informasi jadwal kegiatan, pembelajaran, dan
            aktivitas terbaru di Lontarlab.
          </p>
        </section>

        {/* INFORMASI JUMLAH KEGIATAN */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-5">
          <div>
            <p className="text-sm text-slate-500">
              Total kegiatan
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-800">
              {agenda.length} Kegiatan
            </p>
          </div>

          <button
            onClick={ambilAgenda}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Perbarui
          </button>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="rounded-2xl border bg-white py-16 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-blue-600"
            />

            <p className="mt-4 text-sm text-slate-500">
              Memuat informasi kegiatan...
            </p>
          </div>
        ) : error ? (
          /* ERROR */
          <div className="rounded-2xl border bg-white py-12 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={ambilAgenda}
              className="mt-4 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Coba Lagi
            </button>
          </div>
        ) : agenda.length === 0 ? (
          /* BELUM ADA KEGIATAN */
          <div className="rounded-2xl border bg-white py-16 text-center">
            <CalendarDays
              size={42}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-700">
              Belum Ada Kegiatan
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Informasi kegiatan akan muncul di halaman ini
              setelah ditambahkan oleh admin.
            </p>
          </div>
        ) : (
          /* DAFTAR KEGIATAN */
          <div className="grid gap-5 md:grid-cols-2">
            {agenda.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    {item.kategori || "Umum"}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      item.status === "Terlaksana"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {item.status || "Akan Datang"}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-800">
                  {item.nama}
                </h3>

                {item.deskripsi && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {item.deskripsi}
                  </p>
                )}

                <div className="mt-6 space-y-3 border-t pt-5">
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <CalendarDays
                      size={17}
                      className="shrink-0 text-blue-600"
                    />
                    {formatTanggal(item.tanggal)}
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Clock
                      size={17}
                      className="shrink-0 text-blue-600"
                    />
                    {item.waktu || "Waktu belum ditentukan"}
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <UserRound
                      size={17}
                      className="shrink-0 text-blue-600"
                    />
                    {item.mentor || "Mentor belum ditentukan"}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-10 border-t py-6 text-center">
          <p className="text-xs text-slate-400">
            Lontarlab Agenda · Informasi kegiatan Lontarlab
          </p>
        </div>
      </div>
    </main>
  );
}
