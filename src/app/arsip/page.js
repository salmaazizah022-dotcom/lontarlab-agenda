
import { kegiatanArsip } from "../../data/kegiatan";

export default function ArsipPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <a href="/" className="text-blue-600 hover:underline">
        ← Kembali ke Dashboard
      </a>

      <h1 className="mt-8 text-3xl font-bold text-slate-900">
        Arsip Kegiatan
      </h1>

      <p className="mt-2 text-slate-500">
        Dokumentasi kegiatan Lontarlab yang telah selesai.
      </p>

      <section className="mt-8 rounded-xl border bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">Oktober 2026</h2>

          <span className="text-sm text-slate-500">
            {kegiatanArsip.length} Kegiatan
          </span>
        </div>

        <div className="space-y-4">
          {kegiatanArsip.map((kegiatan, index) => (
            <div
              key={index}
              className="rounded-lg border p-5"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">
                    {kegiatan.nama}
                  </h3>

                  <p className="mt-2 text-slate-500">
                    {kegiatan.tanggal}
                  </p>

                  <p className="mt-1 text-slate-500">
                    Mentor: {kegiatan.mentor}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-600">
                    {kegiatan.kategori}
                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                    Selesai
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
