
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Image, FileText, Download, ExternalLink } from "lucide-react";

function formatTanggal(tanggal) {
  if (!tanggal) return "-";

  const nilaiTanggal = String(tanggal).slice(0, 10);
  const [tahun, bulan, hari] = nilaiTanggal.split("-");

  if (!tahun || !bulan || !hari) return nilaiTanggal;

  return new Date(
    Number(tahun),
    Number(bulan) - 1,
    Number(hari)
  ).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function tanggalSama(a, b) {
  if (!a || !b) return false;
  return String(a).slice(0, 10) === String(b).slice(0, 10);
}

export default function DetailArsipPage() {
  const params = useParams();
  const id = params.id;

  const [kegiatan, setKegiatan] = useState(null);
  const [dokumentasi, setDokumentasi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function ambilData() {
      try {
        setLoading(true);
        setError("");

        const [resKegiatan, resDokumentasi] = await Promise.all([
          fetch("/api/kegiatan"),
          fetch("/api/dokumentasi"),
        ]);

        if (!resKegiatan.ok || !resDokumentasi.ok) {
          throw new Error("Gagal mengambil data kegiatan.");
        }

        const dataKegiatan = await resKegiatan.json();
        const dataDokumentasi = await resDokumentasi.json();

        const daftarKegiatan =
          dataKegiatan.results || dataKegiatan.data || [];

        const daftarDokumentasi = dataDokumentasi.data || [];

        const dataTerpilih = daftarKegiatan.find(
          (item) =>
            String(item.id) === String(id) &&
            item.status === "Terlaksana"
        );

        if (!dataTerpilih) {
          setError("Kegiatan tidak ditemukan.");
          return;
        }

        setKegiatan(dataTerpilih);

        // Mencocokkan dokumentasi berdasarkan nama dan tanggal kegiatan
        const namaKegiatan = String(dataTerpilih.nama || "")
          .trim()
          .toLowerCase();

        const dokumentasiCocok = daftarDokumentasi.filter((item) => {
          const namaDokumentasi = String(item.nama_kegiatan || "")
            .trim()
            .toLowerCase();

          return (
            namaDokumentasi === namaKegiatan &&
            tanggalSama(item.tanggal, dataTerpilih.tanggal)
          );
        });

        setDokumentasi(dokumentasiCocok);
      } catch (err) {
        console.error("Gagal mengambil detail arsip:", err);
        setError("Terjadi kesalahan saat mengambil detail kegiatan.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      ambilData();
    }
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <p className="text-slate-600">Memuat detail kegiatan...</p>
      </main>
    );
  }

  if (error || !kegiatan) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <p className="text-red-600">
          {error || "Kegiatan tidak ditemukan."}
        </p>

        <Link
          href="/arsip"
          className="mt-4 inline-block text-blue-600 hover:underline"
        >
          ← Kembali ke Arsip
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/arsip"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Kembali ke Arsip
        </Link>

        {/* INFORMASI KEGIATAN */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6">
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
              {kegiatan.status}
            </span>

            <h1 className="mt-4 text-3xl font-bold text-slate-900">
              {kegiatan.nama}
            </h1>

            <p className="mt-2 text-slate-500">
              Detail kegiatan Lontarlab Agenda
            </p>
          </div>

          <div className="grid gap-4 rounded-xl bg-slate-50 p-5 md:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Tanggal</p>
              <p className="mt-1 font-semibold text-slate-800">
                {formatTanggal(kegiatan.tanggal)}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Waktu</p>
              <p className="mt-1 font-semibold text-slate-800">
                {kegiatan.waktu || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Kategori</p>
              <p className="mt-1 font-semibold text-slate-800">
                {kegiatan.kategori || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Mentor</p>
              <p className="mt-1 font-semibold text-slate-800">
                {kegiatan.mentor || "-"}
              </p>
            </div>
          </div>

          <section className="mt-8">
            <h2 className="text-xl font-bold text-slate-900">
              Deskripsi Kegiatan
            </h2>

            <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
              {kegiatan.deskripsi || "Belum ada deskripsi kegiatan."}
            </p>
          </section>
        </div>

        {/* DOKUMENTASI KEGIATAN */}
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-slate-900">
            Dokumentasi Kegiatan
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Foto, ringkasan, dan materi dari kegiatan ini.
          </p>

          {dokumentasi.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-medium text-slate-700">
                Belum Ada Dokumentasi
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Dokumentasi kegiatan ini belum ditambahkan oleh admin.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-6">
              {dokumentasi.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-xl font-bold text-slate-900">
                    {item.nama_kegiatan}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {formatTanggal(item.tanggal)}
                    {item.kategori ? ` • ${item.kategori}` : ""}
                  </p>

                  {/* RINGKASAN */}
                  {item.ringkasan && (
                    <div className="mt-5">
                      <h4 className="font-semibold text-slate-800">
                        Ringkasan Kegiatan
                      </h4>

                      <p className="mt-2 whitespace-pre-line leading-7 text-slate-600">
                        {item.ringkasan}
                      </p>
                    </div>
                  )}

                  {/* FOTO */}
                  <div className="mt-6">
                    <h4 className="mb-3 font-semibold text-slate-800">
                      Foto Dokumentasi
                    </h4>

                    {item.foto_path ? (
                      <>
                        <a
                          href={item.foto_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Klik untuk melihat foto ukuran penuh"
                          className="block overflow-hidden rounded-xl border border-slate-200"
                        >
                          <img
                            src={item.foto_path}
                            alt={`Dokumentasi ${item.nama_kegiatan}`}
                            className="max-h-[450px] w-full object-contain bg-slate-100"
                          />
                        </a>

                        <a
                          href={item.foto_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          <Image size={17} />
                          Lihat Foto
                          <ExternalLink size={15} />
                        </a>
                      </>
                    ) : (
                      <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                        Belum ada foto kegiatan.
                      </p>
                    )}
                  </div>

                  {/* MATERI */}
                  <div className="mt-6">
                    <h4 className="font-semibold text-slate-800">
                      Materi Kegiatan
                    </h4>

                    {item.materi_path ? (
                      <div className="mt-3 rounded-xl bg-blue-50 p-4">
                        <p className="text-sm text-slate-600">
                          Materi dapat dibuka atau diunduh melalui tombol berikut.
                        </p>

                        <a
                          href={item.materi_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          <FileText size={17} />
                          Lihat / Unduh Materi
                          <Download size={16} />
                        </a>
                      </div>
                    ) : (
                      <p className="mt-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                        Belum ada materi kegiatan.
                      </p>
                    )}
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
