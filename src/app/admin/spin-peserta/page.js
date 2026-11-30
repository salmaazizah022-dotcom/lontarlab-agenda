
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Plus,
  Trash2,
  Shuffle,
  Trophy,
  History,
} from "lucide-react";

export default function SpinPesertaAdmin() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [kategori, setKategori] = useState("Peserta Magang");
  const [namaInput, setNamaInput] = useState("");
  const [peserta, setPeserta] = useState([]);
  const [pemenang, setPemenang] = useState(null);
  const [riwayat, setRiwayat] = useState([]);
  const [sedangSpin, setSedangSpin] = useState(false);

  useEffect(() => {
    async function muatData() {
      try {
        const loginResponse = await fetch("/api/auth/me");
        const loginData = await loginResponse.json();

        if (!loginResponse.ok || !loginData.success) {
          window.location.href = "/login";
          return;
        }

        if (loginData.user.role !== "admin") {
          window.location.href = "/";
          return;
        }

        setUser(loginData.user);

        const response = await fetch("/api/spin-hasil");
        const data = await response.json();

        if (data.success) {
          setRiwayat(data.data);
        }
      } catch (error) {
        console.error("Gagal memuat data:", error);
      } finally {
        setLoading(false);
      }
    }

    muatData();
  }, []);

  function tambahPeserta() {
    const nama = namaInput.trim();

    if (!nama) {
      alert("Masukkan nama peserta terlebih dahulu.");
      return;
    }

    if (
      peserta.some(
        (item) => item.toLowerCase() === nama.toLowerCase()
      )
    ) {
      alert("Nama peserta sudah ada.");
      return;
    }

    setPeserta((prev) => [...prev, nama]);
    setNamaInput("");
  }

  function hapusPeserta(index) {
    setPeserta((prev) =>
      prev.filter((_, i) => i !== index)
    );
  }

  async function mulaiSpin() {
    if (peserta.length === 0) {
      alert("Tambahkan peserta terlebih dahulu.");
      return;
    }

    setSedangSpin(true);
    setPemenang(null);

    const index = Math.floor(Math.random() * peserta.length);
    const namaTerpilih = peserta[index];

    try {
      const response = await fetch("/api/spin-hasil", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          kategori,
          nama_pemenang: namaTerpilih,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || "Gagal menyimpan hasil spin.");
        return;
      }

      const hasilBaru = {
        id: data.id,
        kategori,
        nama_pemenang: namaTerpilih,
        created_at: new Date().toISOString(),
      };

      setPemenang(namaTerpilih);
      setRiwayat((prev) => [hasilBaru, ...prev]);

      // Peserta yang sudah terpilih tidak diundi kembali
      setPeserta((prev) =>
        prev.filter((_, i) => i !== index)
      );
    } catch (error) {
      console.error("Gagal melakukan spin:", error);
      alert("Terjadi kesalahan saat menyimpan hasil spin.");
    } finally {
      setSedangSpin(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">Memeriksa sesi admin...</p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-800 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
        >
          <ArrowLeft size={18} />
          Kembali ke Dashboard Admin
        </Link>

        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">
            Spin Peserta
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Kelola peserta dan lakukan pemilihan secara acak.
          </p>
        </header>

        <section className="mb-6 rounded-2xl bg-blue-700 p-6 text-white">
          <p className="text-sm text-blue-100">
            PANEL PENGELOLA
          </p>
          <h2 className="mt-2 text-xl font-bold">
            Selamat datang, {user.nama}!
          </h2>
          <p className="mt-2 text-sm text-blue-100">
            Tambahkan daftar peserta, kemudian jalankan spin
            untuk menentukan peserta terpilih.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Users size={22} />
              </div>
              <div>
                <h3 className="font-bold">Daftar Peserta</h3>
                <p className="text-xs text-slate-500">
                  {peserta.length} peserta tersedia
                </p>
              </div>
            </div>

            <label className="mb-2 block text-sm font-medium">
              Kategori Peserta
            </label>

            <select
              value={kategori}
              onChange={(e) => {
                setKategori(e.target.value);
                setPemenang(null);
              }}
              className="mb-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="Peserta Magang">Peserta Magang</option>
              <option value="Karyawan">Karyawan</option>
            </select>

            <label className="mb-2 block text-sm font-medium">
              Nama Peserta
            </label>

            <div className="mb-4 flex gap-2">
              <input
                type="text"
                value={namaInput}
                onChange={(e) => setNamaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") tambahPeserta();
                }}
                placeholder="Masukkan nama peserta"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
              />

              <button
                onClick={tambahPeserta}
                className="rounded-xl bg-blue-700 px-4 text-white transition hover:bg-blue-800"
                title="Tambah peserta"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="max-h-64 space-y-2 overflow-y-auto">
              {peserta.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-400">
                  Belum ada peserta ditambahkan.
                </p>
              ) : (
                peserta.map((nama, index) => (
                  <div
                    key={`${nama}-${index}`}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                  >
                    <span className="text-sm font-medium">
                      {index + 1}. {nama}
                    </span>

                    <button
                      onClick={() => hapusPeserta(index)}
                      className="text-red-500 hover:text-red-700"
                      title="Hapus peserta"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Trophy size={22} />
              </div>
              <div>
                <h3 className="font-bold">Pemilihan Peserta</h3>
                <p className="text-xs text-slate-500">
                  Pengundian peserta secara acak
                </p>
              </div>
            </div>

            <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl bg-slate-50 p-6 text-center">
              {pemenang ? (
                <>
                  <Trophy size={38} className="mb-3 text-amber-500" />
                  <p className="text-sm text-slate-500">
                    Peserta Terpilih
                  </p>
                  <h2 className="mt-2 break-words text-2xl font-bold text-blue-700">
                    {pemenang}
                  </h2>
                  <p className="mt-2 text-xs text-slate-500">
                    {kategori}
                  </p>
                </>
              ) : (
                <>
                  <Shuffle size={38} className="mb-3 text-blue-600" />
                  <p className="text-sm text-slate-500">
                    Hasil spin akan ditampilkan di sini.
                  </p>
                </>
              )}
            </div>

            <button
              onClick={mulaiSpin}
              disabled={sedangSpin || peserta.length === 0}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Shuffle size={19} />
              {sedangSpin ? "Memproses..." : "Mulai Spin"}
            </button>

            <p className="mt-3 text-center text-xs text-slate-400">
              Peserta yang sudah terpilih tidak akan diundi kembali
              selama daftar peserta belum diisi ulang.
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <History size={22} />
            </div>
            <div>
              <h3 className="font-bold">Riwayat Hasil Spin</h3>
              <p className="text-xs text-slate-500">
                Hasil pemilihan yang tersimpan di database
              </p>
            </div>
          </div>

          {riwayat.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-400">
              Belum ada hasil spin.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="p-3">No.</th>
                    <th className="p-3">Nama Pemenang</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3">Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {riwayat.map((item, index) => (
                    <tr
                      key={item.id || index}
                      className="border-b last:border-0"
                    >
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3 font-medium">
                        {item.nama_pemenang}
                      </td>
                      <td className="p-3">{item.kategori}</td>
                      <td className="p-3 text-slate-500">
                        {new Date(item.created_at).toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
