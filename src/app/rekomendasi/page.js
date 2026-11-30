
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  ArrowLeft,
  Video,
  Globe,
  FileText,
  ExternalLink,
  LoaderCircle,
  Bookmark,
  Trash2,
  Heart,
} from "lucide-react";

const KEY_FAVORIT = "lontarlab_favorit_materi";

export default function RekomendasiPage() {
  const [tabAktif, setTabAktif] = useState("cari");
  const [kataKunci, setKataKunci] = useState("");
  const [hasil, setHasil] = useState([]);
  const [rekomendasiAdmin, setRekomendasiAdmin] = useState([]);
  const [favoritSaya, setFavoritSaya] = useState([]);
  const [filterMateri, setFilterMateri] = useState("Semua");

  const [loading, setLoading] = useState(false);
  const [loadingAdmin, setLoadingAdmin] = useState(true);
  const [pesan, setPesan] = useState("");
  const [pesanSimpan, setPesanSimpan] = useState("");

  async function ambilRekomendasiAdmin() {
    try {
      setLoadingAdmin(true);

      const response = await fetch("/api/materi-tersimpan");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil rekomendasi.");
      }

      setRekomendasiAdmin(data.results || []);
    } catch (error) {
      console.error("Gagal mengambil rekomendasi admin:", error);
    } finally {
      setLoadingAdmin(false);
    }
  }

  useEffect(() => {
    ambilRekomendasiAdmin();

    try {
      const dataLokal = localStorage.getItem(KEY_FAVORIT);
      const favorit = dataLokal ? JSON.parse(dataLokal) : [];

      setFavoritSaya(Array.isArray(favorit) ? favorit : []);
    } catch (error) {
      console.error("Gagal membaca favorit:", error);
      setFavoritSaya([]);
    }
  }, []);

  function simpanKeFavorit(item, jenis) {
    if (!item.url) {
      setPesanSimpan("Alamat sumber materi tidak ditemukan.");
      return;
    }

    const materiBaru = {
      url: item.url,
      judul: item.title || item.judul || "Materi tanpa judul",
      deskripsi: item.content || item.deskripsi || "",
      jenis_sumber: jenis || tentukanJenis(item),
    };

    const sudahAda = favoritSaya.some(
      (materi) => materi.url === materiBaru.url
    );

    if (sudahAda) {
      setPesanSimpan("Materi ini sudah ada di Favorit Saya.");
      return;
    }

    const daftarBaru = [...favoritSaya, materiBaru];

    setFavoritSaya(daftarBaru);
    localStorage.setItem(KEY_FAVORIT, JSON.stringify(daftarBaru));
    setPesanSimpan("Materi berhasil ditambahkan ke Favorit Saya!");
  }

  function hapusFavorit(url) {
    const yakin = window.confirm(
      "Yakin ingin menghapus materi dari Favorit Saya?"
    );

    if (!yakin) return;

    const daftarBaru = favoritSaya.filter(
      (materi) => materi.url !== url
    );

    setFavoritSaya(daftarBaru);
    localStorage.setItem(KEY_FAVORIT, JSON.stringify(daftarBaru));
    setPesanSimpan("Materi berhasil dihapus dari favorit.");
  }

  async function cariMateri(e, jenis = "umum") {
    if (e) e.preventDefault();

    if (!kataKunci.trim()) {
      setPesan("Masukkan topik yang ingin dicari dulu ya!");
      setHasil([]);
      return;
    }

    let query = kataKunci.trim();

    if (jenis === "video") {
      query += " site:youtube.com";
    } else if (jenis === "website") {
      query += " tutorial artikel pembelajaran";
    } else if (jenis === "dokumen") {
      query += " filetype:pdf modul materi pembelajaran";
    }

    setLoading(true);
    setPesan("");
    setHasil([]);
    setPesanSimpan("");

    try {
      const response = await fetch("/api/rekomendasi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Pencarian gagal.");
      }

      setHasil(data.results || []);

      if (!data.results || data.results.length === 0) {
        setPesan("Belum ada materi yang ditemukan.");
      }
    } catch (error) {
      setPesan(error.message || "Terjadi kesalahan saat mencari materi.");
    } finally {
      setLoading(false);
    }
  }

  function pilihKategori(jenis) {
    if (!kataKunci.trim()) {
      setPesan(
        "Isi topik pembelajaran terlebih dahulu, lalu pilih kategori."
      );
      return;
    }

    cariMateri(null, jenis);
  }

  function tentukanJenis(item) {
    const url = (item.url || "").toLowerCase();

    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      return "Video";
    }

    if (url.includes(".pdf")) {
      return "Dokumen";
    }

    return "Website";
  }

  function normalisasiJenis(jenis) {
    const nilai = (jenis || "").toLowerCase();

    if (nilai === "video" || nilai === "youtube") {
      return "Video";
    }

    if (nilai === "dokumen" || nilai === "pdf") {
      return "Dokumen";
    }

    return "Website";
  }

  const rekomendasiDifilter = rekomendasiAdmin.filter((item) => {
    return (
      filterMateri === "Semua" ||
      normalisasiJenis(item.jenis_sumber) === filterMateri
    );
  });

  const favoritDifilter = favoritSaya.filter((item) => {
    return (
      filterMateri === "Semua" ||
      normalisasiJenis(item.jenis_sumber) === filterMateri
    );
  });

  function FilterKategori() {
    return (
      <div className="mt-4 flex flex-wrap gap-2">
        {["Semua", "Video", "Website", "Dokumen"].map((kategori) => (
          <button
            key={kategori}
            type="button"
            onClick={() => setFilterMateri(kategori)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filterMateri === kategori
                ? "bg-blue-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            {kategori}
          </button>
        ))}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">

        {/* KEMBALI */}
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
        >
          <ArrowLeft size={18} />
          Kembali ke Dashboard
        </Link>

        {/* HEADER */}
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <BookOpen size={26} />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Rekomendasi Materi
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Temukan referensi pembelajaran dan simpan materi favoritmu.
            </p>
          </div>
        </div>

        {/* TAB NAVIGASI */}
        <div className="mb-6 grid grid-cols-1 gap-2 rounded-xl border border-gray-200 bg-white p-2 shadow-sm sm:grid-cols-3">
          <button
            type="button"
            onClick={() => {
              setTabAktif("cari");
              setPesanSimpan("");
            }}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
              tabAktif === "cari"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Search size={18} />
            Cari Materi
          </button>

          <button
            type="button"
            onClick={() => {
              setTabAktif("admin");
              setPesanSimpan("");
              ambilRekomendasiAdmin();
            }}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
              tabAktif === "admin"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <BookOpen size={18} />
            Rekomendasi Admin
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
              {rekomendasiAdmin.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTabAktif("favorit");
              setPesanSimpan("");
            }}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
              tabAktif === "favorit"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Heart size={18} />
            Favorit Saya
            <span className="rounded-full bg-pink-100 px-2 py-0.5 text-xs text-pink-700">
              {favoritSaya.length}
            </span>
          </button>
        </div>

        {/* NOTIFIKASI */}
        {pesanSimpan && (
          <p className="mb-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
            {pesanSimpan}
          </p>
        )}

        {/* TAB CARI MATERI */}
        {tabAktif === "cari" && (
          <>
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-lg font-semibold text-gray-800">
                Cari Materi Pembelajaran
              </h2>

              <p className="mb-5 text-sm text-gray-500">
                Masukkan topik yang ingin kamu pelajari.
              </p>

              <form
                onSubmit={(e) => cariMateri(e, "umum")}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-200 px-4 py-3">
                  <Search size={20} className="text-gray-400" />

                  <input
                    type="text"
                    value={kataKunci}
                    onChange={(e) => setKataKunci(e.target.value)}
                    placeholder="Contoh: Belajar UI/UX Design..."
                    className="w-full bg-transparent text-sm text-gray-800 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Mencari...
                    </>
                  ) : (
                    <>
                      <Search size={18} />
                      Cari Materi
                    </>
                  )}
                </button>
              </form>

              {pesan && (
                <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
                  {pesan}
                </p>
              )}
            </section>

            {/* KATEGORI PENCARIAN */}
            <section className="mt-8">
              <h2 className="mb-4 text-lg font-semibold text-gray-800">
                Sumber Pembelajaran
              </h2>

              <p className="mb-4 text-sm text-gray-500">
                Pilih jenis sumber yang ingin kamu cari.
              </p>

              <div className="grid gap-4 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => pilihKategori("video")}
                  disabled={loading}
                  className="rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:border-red-300 hover:shadow-md disabled:opacity-50"
                >
                  <Video size={28} className="mb-4 text-red-500" />
                  <h3 className="font-semibold text-gray-800">Video</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Cari video pembelajaran dari YouTube.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => pilihKategori("website")}
                  disabled={loading}
                  className="rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:border-blue-300 hover:shadow-md disabled:opacity-50"
                >
                  <Globe size={28} className="mb-4 text-blue-500" />
                  <h3 className="font-semibold text-gray-800">Website</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Cari artikel dan situs pembelajaran.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => pilihKategori("dokumen")}
                  disabled={loading}
                  className="rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:border-green-300 hover:shadow-md disabled:opacity-50"
                >
                  <FileText size={28} className="mb-4 text-green-600" />
                  <h3 className="font-semibold text-gray-800">Dokumen</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Cari modul dan materi pembelajaran PDF.
                  </p>
                </button>
              </div>
            </section>

            {/* HASIL PENCARIAN */}
            <section className="mt-8">
              <h2 className="mb-4 text-lg font-semibold text-gray-800">
                Hasil Pencarian
              </h2>

              {loading ? (
                <div className="rounded-2xl bg-white p-8 text-center">
                  <LoaderCircle
                    size={30}
                    className="mx-auto mb-3 animate-spin text-blue-600"
                  />
                  <p className="text-sm text-gray-500">
                    Sedang mencari referensi materi...
                  </p>
                </div>
              ) : hasil.length > 0 ? (
                <div className="space-y-4">
                  {hasil.map((item, index) => {
                    const jenis = tentukanJenis(item);
                    const sudahFavorit = favoritSaya.some(
                      (materi) => materi.url === item.url
                    );

                    return (
                      <article
                        key={item.url || index}
                        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                      >
                        <div className="mb-3 flex items-center gap-2 text-blue-600">
                          <Globe size={18} />
                          <span className="text-xs font-medium">
                            Referensi Internet · {jenis}
                          </span>
                        </div>

                        <h3 className="font-semibold text-gray-800">
                          {item.title}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {item.content}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-4">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            Buka Sumber Materi
                            <ExternalLink size={15} />
                          </a>

                          <button
                            type="button"
                            onClick={() => simpanKeFavorit(item, jenis)}
                            disabled={sudahFavorit}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Bookmark size={16} />
                            {sudahFavorit
                              ? "Sudah di Favorit"
                              : "Simpan ke Favorit"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                !pesan && (
                  <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
                    <BookOpen
                      size={32}
                      className="mx-auto mb-3 text-gray-400"
                    />
                    <p className="text-sm text-gray-500">
                      Hasil pencarian materi akan muncul di sini.
                    </p>
                  </div>
                )
              )}
            </section>
          </>
        )}

        {/* TAB REKOMENDASI ADMIN */}
        {tabAktif === "admin" && (
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-gray-800">
                Rekomendasi dari Admin
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Referensi pembelajaran yang telah dipilih dan dibagikan oleh admin.
              </p>

              <FilterKategori />
            </div>

            <div className="mb-4 text-sm text-gray-500">
              Menampilkan {rekomendasiDifilter.length} dari{" "}
              {rekomendasiAdmin.length} materi
            </div>

            {loadingAdmin ? (
              <div className="rounded-2xl bg-white p-8 text-center">
                <LoaderCircle
                  size={28}
                  className="mx-auto mb-3 animate-spin text-blue-600"
                />
                <p className="text-sm text-gray-500">
                  Mengambil rekomendasi admin...
                </p>
              </div>
            ) : rekomendasiDifilter.length > 0 ? (
              <div className="space-y-3">
                {rekomendasiDifilter.map((item) => {
                  const sudahFavorit = favoritSaya.some(
                    (materi) => materi.url === item.url
                  );

                  return (
                    <article
                      key={item.id || item.url}
                      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                    >
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                          {normalisasiJenis(item.jenis_sumber)}
                        </span>

                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                          Rekomendasi Admin
                        </span>
                      </div>

                      <h3 className="font-semibold text-gray-800">
                        {item.judul}
                      </h3>

                      {item.deskripsi && (
                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {item.deskripsi}
                        </p>
                      )}

                      <p className="mt-2 break-all text-xs text-gray-400">
                        {item.url}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                          Buka Materi
                          <ExternalLink size={15} />
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            simpanKeFavorit(
                              {
                                url: item.url,
                                title: item.judul,
                                content: item.deskripsi,
                              },
                              normalisasiJenis(item.jenis_sumber)
                            )
                          }
                          disabled={sudahFavorit}
                          className="inline-flex items-center gap-2 rounded-lg bg-pink-50 px-3 py-2 text-sm font-medium text-pink-700 hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Heart size={16} />
                          {sudahFavorit
                            ? "Sudah di Favorit"
                            : "Simpan ke Favorit"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
                <BookOpen
                  size={30}
                  className="mx-auto mb-3 text-gray-400"
                />

                <p className="text-sm text-gray-500">
                  {rekomendasiAdmin.length === 0
                    ? "Belum ada rekomendasi materi dari admin."
                    : `Belum ada materi dalam kategori ${filterMateri}.`}
                </p>
              </div>
            )}
          </section>
        )}

        {/* TAB FAVORIT SAYA */}
        {tabAktif === "favorit" && (
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-gray-800">
                Favorit Saya
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Kumpulan materi yang kamu simpan untuk dipelajari kembali.
              </p>

              <FilterKategori />
            </div>

            <div className="mb-4 text-sm text-gray-500">
              Menampilkan {favoritDifilter.length} dari {favoritSaya.length}{" "}
              materi favorit
            </div>

            {favoritDifilter.length > 0 ? (
              <div className="space-y-3">
                {favoritDifilter.map((item) => (
                  <article
                    key={item.url}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <span className="mb-2 inline-block rounded-full bg-pink-100 px-3 py-1 text-xs font-medium text-pink-700">
                        {normalisasiJenis(item.jenis_sumber)}
                      </span>

                      <h3 className="font-semibold text-gray-800">
                        {item.judul}
                      </h3>

                      {item.deskripsi && (
                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {item.deskripsi}
                        </p>
                      )}

                      <p className="mt-2 break-all text-xs text-gray-400">
                        {item.url}
                      </p>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                      >
                        Buka Materi
                        <ExternalLink size={14} />
                      </a>
                    </div>

                    <div className="flex shrink-0">
                      <button
                        type="button"
                        onClick={() => hapusFavorit(item.url)}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                        Hapus Favorit
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
                <Heart
                  size={30}
                  className="mx-auto mb-3 text-gray-400"
                />

                <p className="text-sm text-gray-500">
                  {favoritSaya.length === 0
                    ? "Kamu belum menyimpan materi favorit."
                    : `Belum ada materi dalam kategori ${filterMateri}.`}
                </p>

                {favoritSaya.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setTabAktif("cari")}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Cari Materi Sekarang
                  </button>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
