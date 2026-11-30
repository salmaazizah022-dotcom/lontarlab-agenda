
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function DokumentasiPage() {
  const [daftar, setDaftar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pesan, setPesan] = useState("");

  // State pencarian dan filter
  const [kataKunci, setKataKunci] = useState("");
  const [filterKategori, setFilterKategori] = useState("Semua");
  const [filterTanggal, setFilterTanggal] = useState("");

  // Mengambil data dokumentasi dari database
  async function ambilDokumentasi() {
    try {
      setLoading(true);

      const response = await fetch("/api/dokumentasi");
      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.pesan || "Gagal mengambil data.");
      }

      setDaftar(hasil.data || []);
      setPesan("");
    } catch (error) {
      setPesan(error.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ambilDokumentasi();
  }, []);

  // Mengubah format tanggal
  function formatTanggal(value) {
    if (!value) return "-";

    const tanggalSaja = String(value).slice(0, 10);
    const [tahun, bulan, hari] = tanggalSaja.split("-");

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

  // Filter pencarian, kategori, dan tanggal
  const daftarTersaring = daftar.filter((item) => {
    const pencarian = kataKunci.toLowerCase().trim();

    const cocokPencarian =
      String(item.nama_kegiatan || "")
        .toLowerCase()
        .includes(pencarian) ||
      String(item.kategori || "")
        .toLowerCase()
        .includes(pencarian) ||
      String(item.ringkasan || "")
        .toLowerCase()
        .includes(pencarian) ||
      formatTanggal(item.tanggal)
        .toLowerCase()
        .includes(pencarian);

    const cocokKategori =
      filterKategori === "Semua" ||
      item.kategori === filterKategori;

    const cocokTanggal =
      filterTanggal === "" ||
      String(item.tanggal).slice(0, 10) === filterTanggal;

    return cocokPencarian && cocokKategori && cocokTanggal;
  });

  // Reset semua filter
  function resetFilter() {
    setKataKunci("");
    setFilterKategori("Semua");
    setFilterTanggal("");
  }

  return (
    <main
      style={{
        padding: "40px",
        background: "#f8fafc",
        minHeight: "100vh",
        color: "#172033",
      }}
    >
      <Link
        href="/"
        style={{
          color: "#2563eb",
          textDecoration: "none",
        }}
      >
        ← Kembali ke Dashboard
      </Link>

      <h1 style={{ marginTop: "35px" }}>
        Dokumentasi Kegiatan
      </h1>

      <p style={{ color: "#64748b" }}>
        Kumpulan dokumentasi kegiatan Lontarlab.
      </p>

      {/* Pesan jika terjadi kesalahan */}
      {pesan && (
        <p
          role="alert"
          style={{
            marginTop: "18px",
            color: "#dc2626",
            fontWeight: "bold",
          }}
        >
          {pesan}
        </p>
      )}

      {/* Bagian pencarian dan filter */}
      <div
        style={{
          marginTop: "30px",
          marginBottom: "20px",
          background: "white",
          padding: "22px",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
        }}
      >
        <h2 style={{ fontSize: "18px", marginTop: 0 }}>
          Cari dan Filter Dokumentasi
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "15px",
          }}
        >
          <div>
            <label style={labelStyle}>
              Cari Dokumentasi
            </label>

            <input
              type="search"
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
              placeholder="Cari nama, kategori, atau ringkasan..."
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>
              Filter Kategori
            </label>

            <select
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              style={inputStyle}
            >
              <option value="Semua">Semua Kategori</option>
              <option value="Teknologi">Teknologi</option>
              <option value="Pembelajaran">Pembelajaran</option>
              <option value="Workshop">Workshop</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>
              Filter Tanggal
            </label>

            <input
              type="date"
              value={filterTanggal}
              onChange={(e) => setFilterTanggal(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={resetFilter}
          style={{
            marginTop: "10px",
            padding: "10px 18px",
            background: "#64748b",
            color: "white",
            border: "none",
            borderRadius: "7px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Reset Filter
        </button>

        {!loading && (
          <p style={{ color: "#64748b", fontSize: "13px" }}>
            Menampilkan {daftarTersaring.length} dari {daftar.length} dokumentasi
          </p>
        )}
      </div>

      {/* Daftar dokumentasi */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
          marginTop: "20px",
        }}
      >
        {loading ? (
          <p>Memuat dokumentasi...</p>
        ) : daftar.length === 0 ? (
          <p style={{ color: "#64748b" }}>
            Belum ada dokumentasi kegiatan.
          </p>
        ) : daftarTersaring.length === 0 ? (
          <p style={{ color: "#64748b" }}>
            Dokumentasi tidak ditemukan. Coba ubah filter atau kata kunci.
          </p>
        ) : (
          daftarTersaring.map((item) => (
            <div
              key={item.id}
              style={{
                background: "white",
                padding: "24px",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              }}
            >
              {/* Foto kegiatan */}
              <div
                style={{
                  height: "180px",
                  background: "#eaf2ff",
                  borderRadius: "8px",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "12px",
                }}
              >
                {item.foto_path ? (
                  <img
                    src={item.foto_path}
                    alt={item.nama_kegiatan || "Foto kegiatan"}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <span style={{ color: "#2563eb" }}>
                    Belum ada foto
                  </span>
                )}
              </div>

              {/* Tombol lihat foto */}
              {item.foto_path && (
                <a
                  href={item.foto_path}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-block",
                    padding: "9px 15px",
                    background: "#2563eb",
                    color: "white",
                    borderRadius: "7px",
                    textDecoration: "none",
                    fontWeight: "bold",
                    marginBottom: "12px",
                  }}
                >
                  Lihat Foto
                </a>
              )}

              <h2 style={{ fontSize: "20px" }}>
                {item.nama_kegiatan}
              </h2>

              <p style={{ color: "#64748b" }}>
                {formatTanggal(item.tanggal)}
              </p>

              <p>{item.ringkasan}</p>

              <p>
                <strong>Kategori:</strong>{" "}
                {item.kategori || "-"}
              </p>

              {/* Materi kegiatan */}
              <p>
                <strong>Materi:</strong>{" "}
                {item.materi_path ? (
                  <a
                    href={item.materi_path}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      color: "#2563eb",
                      fontWeight: "bold",
                      textDecoration: "none",
                    }}
                  >
                    Lihat / Unduh Materi
                  </a>
                ) : (
                  "Belum ada materi"
                )}
              </p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

const labelStyle = {
  display: "block",
  fontWeight: "bold",
  marginBottom: "8px",
};

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "11px",
  marginTop: "8px",
  marginBottom: "18px",
  border: "1px solid #cbd5e1",
  borderRadius: "7px",
  boxSizing: "border-box",
  fontSize: "14px",
};
