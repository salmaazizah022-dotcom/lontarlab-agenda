
import Link from "next/link";
import {
  House,
  CalendarDays,
  Archive,
  Camera,
  Lightbulb,
  Target,
} from "lucide-react";

import { agenda, kegiatanArsip } from "../data/kegiatan";

export default function Home() {
  const totalKegiatan = agenda.length + kegiatanArsip.length;

  const menu = [
    { href: "/agenda", icon: CalendarDays, label: "Agenda Kegiatan" },
    { href: "/arsip", icon: Archive, label: "Arsip Kegiatan" },
    { href: "/dokumentasi", icon: Camera, label: "Dokumentasi" },
    { href: "#", icon: Lightbulb, label: "Rekomendasi Materi" },
    { href: "/spin-peserta", icon: Target, label: "Spin Peserta" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">

      {/* SIDEBAR */}
      <aside className="w-full bg-white p-6 md:min-h-screen md:w-64 md:border-r">
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-blue-700">
            LL. Agenda
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Pusat Kegiatan Lontarlab
          </p>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase text-slate-400">
          Menu Utama
        </p>

        <nav className="space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 font-semibold text-blue-700"
          >
            <House size={20} />
            Dashboard
          </Link>

          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-4 py-3 transition hover:bg-slate-100"
              >
                <Icon size={20} className="text-slate-500" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-10 rounded-xl bg-blue-50 p-4">
          <p className="font-semibold text-blue-800">
            Lontarlab Agenda
          </p>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Satu tempat untuk melihat jadwal dan dokumentasi kegiatan.
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-6 md:p-10">

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">
              Lontarlab / Dashboard
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Selamat Datang!
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Pantau seluruh kegiatan Lontarlab di sini.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm">
            <CalendarDays size={18} className="text-blue-600" />
            November 2026
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="mb-8 rounded-2xl bg-blue-700 p-7 text-white">
          <p className="text-sm text-blue-100">
            PUSAT KEGIATAN LONTARLAB
          </p>

          <h3 className="mt-3 text-2xl font-bold">
            Semua Kegiatan dalam Satu Tempat
          </h3>

          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
            Temukan jadwal, informasi kegiatan, dokumentasi,
            dan materi pembelajaran Lontarlab dengan lebih mudah.
          </p>
        </section>

        {/* STATISTICS */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              Total Kegiatan
            </p>

            <h3 className="mt-3 text-3xl font-bold">
              {totalKegiatan}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Seluruh kegiatan tercatat
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              Agenda Mendatang
            </p>

            <h3 className="mt-3 text-3xl font-bold">
              {agenda.length}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Kegiatan yang akan datang
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">
              Arsip Kegiatan
            </p>

            <h3 className="mt-3 text-3xl font-bold">
              {kegiatanArsip.length}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Kegiatan yang telah selesai
            </p>
          </div>

        </section>

        {/* AGENDA */}
        <section className="rounded-2xl border bg-white p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">
                Agenda Mendatang
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Jadwal kegiatan Lontarlab berikutnya.
              </p>
            </div>

            <Link
              href="/agenda"
              className="text-sm font-semibold text-blue-700"
            >
              Lihat Semua →
            </Link>
          </div>

          <div className="space-y-4">
            {agenda.map((item, index) => (
              <div
                key={index}
                className="flex flex-wrap items-center gap-4 rounded-xl border p-4"
              >
                <div className="rounded-xl bg-blue-50 px-4 py-3 text-center">
                  <p className="text-sm font-bold text-blue-700">
                    {item.tanggal.split(" ")[0]}
                  </p>

                  <p className="text-xs font-semibold text-blue-500">
                    {item.tanggal.split(" ")[1]}
                  </p>
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold">
                    {item.nama}
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.waktu}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.mentor}
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                  {item.kategori}
                </span>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-8 text-center text-xs text-slate-400">
          © 2026 Lontarlab Agenda
        </footer>

      </main>
    </div>
  );
}
