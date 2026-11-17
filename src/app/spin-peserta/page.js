
"use client";

import Link from "next/link";
import { useState } from "react";

export default function SpinPesertaPage() {
  const [kategori, setKategori] = useState("Peserta Magang");
  const [namaInput, setNamaInput] = useState("");
  const [peserta, setPeserta] = useState([]);
  const [pemenang, setPemenang] = useState("");
  const [riwayat, setRiwayat] = useState([]);

  function tambahPeserta() {
    const nama = namaInput.trim();

    if (!nama) {
      alert("Masukkan nama peserta terlebih dahulu!");
      return;
    }

    const sudahAda = peserta.some(
      (item) => item.toLowerCase() === nama.toLowerCase()
    );

    if (sudahAda) {
      alert("Nama peserta sudah ada dalam daftar!");
      return;
    }

    setPeserta([...peserta, nama]);
    setNamaInput("");
  }

  function hapusPeserta(index) {
    setPeserta(peserta.filter((_, i) => i !== index));
  }

  function mulaiSpin() {
    if (peserta.length === 0) {
      alert("Belum ada peserta yang bisa di-spin!");
      return;
    }

    const indexAcak = Math.floor(Math.random() * peserta.length);
    const namaTerpilih = peserta[indexAcak];

    setPemenang(namaTerpilih);
    setRiwayat([...riwayat, namaTerpilih]);

    // Peserta yang sudah terpilih dikeluarkan dari daftar
    setPeserta(peserta.filter((_, i) => i !== indexAcak));
  }

  function resetSpin() {
    setPeserta([]);
    setPemenang("");
    setRiwayat([]);
    setNamaInput("");
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-slate-500 hover:text-blue-600"
          >
            ← Kembali ke Dashboard
          </Link>

          <h1 className="mt-5 text-3xl font-bold text-slate-800">
            Spin Peserta
          </h1>

          <p className="mt-2 text-slate-500">
            Pilih peserta secara acak berdasarkan daftar kehadiran.
          </p>
        </div>

        {/* Kategori */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">
            Kategori Peserta
          </h2>

          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-700 outline-none focus:border-blue-500 md:w-72"
          >
            <option value="Karyawan">Karyawan</option>
            <option value="Peserta Magang">Peserta Magang</option>
          </select>
        </section>

        <div className="grid gap-6 md:grid-cols-2">

          {/* Input Peserta */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
              Daftar Kehadiran
            </h2>

            <p className="mb-4 mt-1 text-sm text-slate-500">
              Masukkan nama peserta yang hadir.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={namaInput}
                onChange={(e) => setNamaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") tambahPeserta();
                }}
                placeholder="Masukkan nama peserta..."
                className="min-w-0 flex-1 rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-blue-500"
              />

              <button
                onClick={tambahPeserta}
                className="rounded-xl bg-blue-600 px-5 font-medium text-white hover:bg-blue-700"
              >
                Tambah
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <h3 className="font-medium text-slate-700">
                Peserta Tersedia
              </h3>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                {peserta.length} orang
              </span>
            </div>

            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
              {peserta.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">
                  Belum ada nama peserta.
                </div>
              ) : (
                peserta.map((nama, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-slate-700">
                      {index + 1}. {nama}
                    </span>

                    <button
                      onClick={() => hapusPeserta(index)}
                      className="text-sm font-medium text-red-500 hover:text-red-700"
                    >
                      Hapus
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={resetSpin}
              className="mt-5 w-full rounded-xl border border-slate-300 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Reset Sesi
            </button>
          </section>

          {/* Area Spin */}
          <section className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="mb-4 text-5xl">🎯</div>

            <h2 className="text-xl font-bold text-slate-800">
              Pengundian Peserta
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Kategori: {kategori}
            </p>

            <div className="my-8 flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 p-5">
              {pemenang ? (
                <>
                  <p className="text-sm font-medium text-blue-600">
                    Peserta Terpilih
                  </p>

                  <h3 className="mt-3 break-words text-3xl font-bold text-slate-800">
                    {pemenang}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Selamat!
                  </p>
                </>
              ) : (
                <>
                  <p className="text-slate-400">
                    Nama peserta akan muncul di sini.
                  </p>
                </>
              )}
            </div>

            <button
              onClick={mulaiSpin}
              disabled={peserta.length === 0}
              className="w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {peserta.length === 0
                ? "Peserta Habis"
                : "🎲 Mulai Spin"}
            </button>

            <p className="mt-4 text-sm text-slate-500">
              Sisa peserta: {peserta.length} orang
            </p>
          </section>
        </div>

        {/* Riwayat */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Riwayat Hasil Spin
          </h2>

          {riwayat.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              Belum ada peserta yang terpilih.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {riwayat.map((nama, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                    {index + 1}
                  </span>

                  <span className="font-medium text-slate-700">
                    {nama}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
