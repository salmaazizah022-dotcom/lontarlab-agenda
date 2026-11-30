
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  House,
  CalendarDays,
  Archive,
  Camera,
  Lightbulb,
  Target,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
} from "lucide-react";

function buatKeyTanggal(date) {
  const tahun = date.getFullYear();
  const bulan = String(date.getMonth() + 1).padStart(2, "0");
  const hari = String(date.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}

function ambilKeyTanggal(tanggal) {
  if (!tanggal) return "";

  return String(tanggal).slice(0, 10);
}

function formatTanggal(tanggal) {
  const date = new Date(`${ambilKeyTanggal(tanggal)}T00:00:00`);

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

export default function Home() {
  const [semuaKegiatan, setSemuaKegiatan] = useState([]);
  const [loading, setLoading] = useState(true);

  const [bulanAktif, setBulanAktif] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [tanggalDipilih, setTanggalDipilih] = useState(
    () => buatKeyTanggal(new Date())
  );

  useEffect(() => {
    ambilKegiatan();
  }, []);

  async function ambilKegiatan() {
    try {
      const response = await fetch("/api/kegiatan");
      const data = await response.json();

      if (data.success) {
        setSemuaKegiatan(data.results);
      }
    } catch (error) {
      console.error("Gagal mengambil kegiatan:", error);
    } finally {
      setLoading(false);
    }
  }

  const agenda = semuaKegiatan.filter(
    (item) => item.status === "Akan Datang"
  );

  const kegiatanArsip = semuaKegiatan.filter(
    (item) => item.status === "Terlaksana"
  );

  const totalKegiatan = semuaKegiatan.length;

  const namaBulan = bulanAktif.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const jumlahHari = new Date(
    bulanAktif.getFullYear(),
    bulanAktif.getMonth() + 1,
    0
  ).getDate();

  const hariPertama = new Date(
    bulanAktif.getFullYear(),
    bulanAktif.getMonth(),
    1
  ).getDay();

  const tanggalKalender = [
    ...Array(hariPertama).fill(null),
    ...Array.from({ length: jumlahHari }, (_, index) => index + 1),
  ];

  function ubahBulan(arah) {
    const bulanBaru = new Date(
      bulanAktif.getFullYear(),
      bulanAktif.getMonth() + arah,
      1
    );

    setBulanAktif(bulanBaru);
    setTanggalDipilih(buatKeyTanggal(bulanBaru));
  }

  function pilihTanggal(hari) {
    const tanggal = new Date(
      bulanAktif.getFullYear(),
      bulanAktif.getMonth(),
      hari
    );

    setTanggalDipilih(buatKeyTanggal(tanggal));
  }

  const kegiatanTanggalDipilih = semuaKegiatan.filter(
    (item) => ambilKeyTanggal(item.tanggal) === tanggalDipilih
  );

  const menu = [
    { href: "/agenda", icon: CalendarDays, label: "Agenda Kegiatan" },
    { href: "/arsip", icon: Archive, label: "Arsip Kegiatan" },
    { href: "/dokumentasi", icon: Camera, label: "Dokumentasi" },
    { href: "/rekomendasi", icon: Lightbulb, label: "Rekomendasi Materi" },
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
                key={item.href}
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
            {new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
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
              {loading ? "..." : totalKegiatan}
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
              {loading ? "..." : agenda.length}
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
              {loading ? "..." : kegiatanArsip.length}
            </h3>
            <p className="mt-2 text-xs text-slate-400">
              Kegiatan yang telah selesai
            </p>
          </div>

        </section>

        {/* KALENDER KEGIATAN */}
        <section className="mb-8 rounded-2xl border bg-white p-6">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">
                Kalender Kegiatan
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Pilih tanggal untuk melihat kegiatan.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => ubahBulan(-1)}
                className="rounded-lg border p-2 transition hover:bg-slate-100"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft size={20} />
              </button>

              <span className="min-w-32 text-center font-semibold capitalize">
                {namaBulan}
              </span>

              <button
                onClick={() => ubahBulan(1)}
                className="rounded-lg border p-2 transition hover:bg-slate-100"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* NAMA HARI */}
          <div className="mb-3 grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400">
            {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(
              (hari) => (
                <div key={hari} className="py-2">
                  {hari}
                </div>
              )
            )}
          </div>

          {/* TANGGAL KALENDER */}
          <div className="grid grid-cols-7 gap-2">

            {tanggalKalender.map((hari, index) => {
              if (hari === null) {
                return <div key={`kosong-${index}`} />;
              }

              const keyTanggal = buatKeyTanggal(
                new Date(
                  bulanAktif.getFullYear(),
                  bulanAktif.getMonth(),
                  hari
                )
              );

              const adaKegiatan = semuaKegiatan.some(
                (item) =>
                  ambilKeyTanggal(item.tanggal) === keyTanggal
              );

              const sedangDipilih = tanggalDipilih === keyTanggal;

              const hariIni = buatKeyTanggal(new Date()) === keyTanggal;

              return (
                <button
                  key={keyTanggal}
                  onClick={() => pilihTanggal(hari)}
                  className={`relative flex min-h-12 flex-col items-center justify-center rounded-xl text-sm transition
                    ${
                      sedangDipilih
                        ? "bg-blue-700 font-bold text-white"
                        : hariIni
                        ? "border border-blue-500 bg-blue-50 font-bold text-blue-700"
                        : "hover:bg-slate-100"
                    }`}
                >
                  {hari}

                  {adaKegiatan && (
                    <span
                      className={`mt-1 h-1.5 w-1.5 rounded-full ${
                        sedangDipilih ? "bg-white" : "bg-blue-600"
                      }`}
                    />
                  )}
                </button>
              );
            })}

          </div>

          {/* KETERANGAN */}
          <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Terdapat kegiatan
          </div>

          {/* KEGIATAN PADA TANGGAL DIPILIH */}
          <div className="mt-6 border-t pt-5">

            <h4 className="font-bold capitalize">
              Kegiatan tanggal{" "}
              {new Date(`${tanggalDipilih}T00:00:00`).toLocaleDateString(
                "id-ID",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }
              )}
            </h4>

            {loading ? (
              <p className="mt-4 text-sm text-slate-500">
                Memuat kegiatan...
              </p>
            ) : kegiatanTanggalDipilih.length === 0 ? (
              <div className="mt-4 rounded-xl bg-slate-50 p-5 text-center">
                <CalendarDays
                  size={28}
                  className="mx-auto text-slate-300"
                />
                <p className="mt-2 text-sm text-slate-500">
                  Belum ada kegiatan pada tanggal ini.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {kegiatanTanggalDipilih.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h5 className="font-semibold">
                          {item.nama}
                        </h5>

                        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                          <Clock size={15} />
                          {item.waktu || "Waktu belum ditentukan"}
                        </p>

                        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                          <User size={15} />
                          {item.mentor || "Mentor belum ditentukan"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.status === "Terlaksana"
                            ? "bg-green-50 text-green-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="mt-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {item.kategori || "Umum"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </section>

        {/* AGENDA MENDATANG */}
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

          {loading ? (
            <p className="py-6 text-center text-slate-500">
              Memuat agenda...
            </p>
          ) : agenda.length === 0 ? (
            <p className="py-6 text-center text-slate-500">
              Belum ada agenda mendatang.
            </p>
          ) : (
            <div className="space-y-4">
              {agenda.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-4 rounded-xl border p-4"
                >
                  <div className="rounded-xl bg-blue-50 px-4 py-3 text-center">
                    <p className="text-sm font-bold text-blue-700">
                      {formatTanggal(item.tanggal).split(" ")[0]}
                    </p>
                    <p className="text-xs font-semibold text-blue-500">
                      {formatTanggal(item.tanggal).split(" ")[1]}
                    </p>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold">
                      {item.nama}
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.waktu || "-"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.mentor || "-"}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                    {item.kategori || "Umum"}
                  </span>
                </div>
              ))}
            </div>
          )}

        </section>

        <footer className="mt-8 text-center text-xs text-slate-400">
          © 2026 Lontarlab Agenda
        </footer>

      </main>
    </div>
  );
}
