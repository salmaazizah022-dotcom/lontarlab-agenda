
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Target, Trophy, ArrowLeft } from "lucide-react";

export default function SpinPesertaPage() {
  const [hasil, setHasil] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    ambilHasilSpin();
  }, []);

  async function ambilHasilSpin() {
    try {
      const response = await fetch("/api/spin-hasil");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Gagal mengambil hasil spin.");
      }

      setHasil(data.data || []);
    } catch (error) {
      console.error("Gagal mengambil hasil spin:", error);
      setError("Hasil spin belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft size={16} />
            Kembali ke Dashboard
          </Link>

          <h1 className="mt-5 text-3xl font-bold text-slate-800">
            Hasil Spin Peserta
          </h1>

          <p className="mt-2 text-slate-500">
            Informasi peserta yang terpilih melalui pengundian oleh admin.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <Target className="text-blue-700" size={25} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Pengundian Peserta
              </h2>
              <p className="text-sm text-slate-500">
                Hasil pengacakan peserta Lontarlab
              </p>
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-slate-400">
              Memuat hasil pengundian...
            </p>
          ) : error ? (
            <p className="py-12 text-center text-red-500">
              {error}
            </p>
          ) : hasil.length === 0 ? (
            <div className="mt-8 rounded-xl bg-slate-50 p-10 text-center">
              <Trophy size={42} className="mx-auto text-slate-300" />

              <h3 className="mt-4 font-semibold text-slate-700">
                Belum Ada Hasil Pengundian
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Hasil peserta terpilih akan ditampilkan setelah admin
                menjalankan spin.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {hasil.map((item, index) => (
                <div
                  key={item.id || index}
                  className="flex items-center gap-4 rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                    {index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800">
                      {item.nama_pemenang}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {item.kategori || "Peserta"}
                    </p>

                    {item.created_at && (
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(item.created_at).toLocaleString("id-ID")}
                      </p>
                    )}
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Terpilih
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-slate-400">
          © 2026 Lontarlab Agenda
        </p>
      </div>
    </main>
  );
}
