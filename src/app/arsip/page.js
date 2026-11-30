
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  CalendarDays,
  Clock,
  UserRound,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

export default function ArsipPage() {
  const [kegiatanArsip, setKegiatanArsip] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function ambilArsip() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/kegiatan");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Gagal mengambil arsip kegiatan.");
      }

      const arsip = (data.results || []).filter(
        (kegiatan) => kegiatan.status === "Terlaksana"
      );

      setKegiatanArsip(arsip);
    } catch (err) {
      console.error("Gagal mengambil arsip kegiatan:", err);
      setError("Tidak dapat mengambil data arsip kegiatan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ambilArsip();
  }, []);

  function formatTanggal(tanggal) {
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
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-10">

        {/* TOMBOL KEMBALI */}
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft size={18} />
          Kembali ke Dashboard
        </Link>

        {/* JUDUL */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-blue-600">
            <Archive size={20} />
            <span className="text-sm font-semibold">
              ARSIP KEGIATAN
            </span>
          </div>

          <h2 className="text-3xl font-bold text-slate-800">
            Riwayat Kegiatan
          </h2>

          <p className="mt-2 text-slate-500">
            Dokumentasi dan informasi kegiatan Lontarlab yang telah selesai.
          </p>
        </div>

        {/* JUMLAH ARSIP */}
        <div className="mb-6 flex items-center justify-between rounded-2xl border bg-white p-5">
          <div>
            <p className="text-sm text-slate-500">
              Total kegiatan terlaksana
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-800">
              {kegiatanArsip.length} Kegiatan
            </p>
          </div>

          <button
            onClick={ambilArsip}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Perbarui
          </button>
        </div>

        {/* DAFTAR ARSIP */}
        <section className="rounded-2xl border bg-white p-6">
          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-blue-600"
              />
              <p className="mt-4 text-sm text-slate-500">
                Memuat arsip kegiatan...
              </p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={ambilArsip}
                className="mt-4 rounded-xl bg-blue-600 px-5 py-2 text-sm text-white hover:bg-blue-700"
              >
                Coba Lagi
              </button>
            </div>
          ) : kegiatanArsip.length === 0 ? (
            <div className="rounded-xl border border-dashed py-12 text-center">
              <Archive size={40} className="mx-auto text-slate-300" />
              <h3 className="mt-4 font-semibold text-slate-700">
                Belum Ada Kegiatan yang Diarsipkan
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Kegiatan akan muncul di sini setelah admin mengubah
                statusnya menjadi Terlaksana.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {kegiatanArsip.map((kegiatan) => (
                <Link
                  key={kegiatan.id}
                  href={`/arsip/${kegiatan.id}`}
                  className="block rounded-2xl border p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      {kegiatan.kategori || "Umum"}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      Terlaksana
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-800">
                    {kegiatan.nama}
                  </h3>

                  {kegiatan.deskripsi && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                      {kegiatan.deskripsi}
                    </p>
                  )}

                  <div className="mt-5 space-y-3 border-t pt-5">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <CalendarDays size={17} className="text-blue-600" />
                      {formatTanggal(kegiatan.tanggal)}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Clock size={17} className="text-blue-600" />
                      {kegiatan.waktu || "Waktu belum ditentukan"}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <UserRound size={17} className="text-blue-600" />
                      {kegiatan.mentor || "Mentor belum ditentukan"}
                    </div>
                  </div>

                  <p className="mt-5 border-t pt-4 text-sm font-semibold text-blue-600">
                    Lihat Detail Kegiatan →
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
