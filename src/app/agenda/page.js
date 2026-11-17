
import { agenda } from "../../data/kegiatan";

export default function AgendaPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <a href="/" className="text-sm text-blue-700">
        ← Kembali ke Dashboard
      </a>

      <div className="mb-8 mt-6">
        <h1 className="text-3xl font-bold">
          Agenda Kegiatan
        </h1>
        <p className="mt-2 text-slate-500">
          Informasi jadwal kegiatan Lontarlab.
        </p>
      </div>

      <section className="rounded-2xl border bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            Daftar Kegiatan
          </h2>

          <span className="text-sm text-slate-500">
            November 2026
          </span>
        </div>

        <div className="space-y-4">
          {agenda.map((item, index) => (
            <div
              key={index}
              className="rounded-xl border p-5"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">
                    {item.nama}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {item.tanggal} · {item.waktu}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Mentor: {item.mentor}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                    {item.kategori}
                  </span>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs text-green-700">
                    {item.status}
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
