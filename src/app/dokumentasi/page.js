
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function DokumentasiPage() {
  const [daftar, setDaftar] = useState([]);
  const [tampilForm, setTampilForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [nama, setNama] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [kategori, setKategori] = useState("Teknologi");
  const [ringkasan, setRingkasan] = useState("");
  const [foto, setFoto] = useState(null);
  const [materi, setMateri] = useState(null);

  const [loading, setLoading] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState("");

  // State pencarian dan filter
  const [kataKunci, setKataKunci] = useState("");
  const [filterKategori, setFilterKategori] = useState("Semua");
  const [filterTanggal, setFilterTanggal] = useState("");

  // Mengambil data dari database
  async function ambilDokumentasi() {
    try {
      const response = await fetch("/api/dokumentasi");
      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.pesan || "Gagal mengambil data.");
      }

      setDaftar(hasil.data);
    } catch (error) {
      setPesan(error.message);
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

  // Mengosongkan form
  function resetForm() {
    setNama("");
    setTanggal("");
    setKategori("Teknologi");
    setRingkasan("");
    setFoto(null);
    setMateri(null);
    setEditId(null);
  }

  // Membuka form tambah
  function mulaiTambah() {
    resetForm();
    setPesan("");
    setTampilForm(true);
  }

  // Membuka form edit
  function mulaiEdit(item) {
    setEditId(item.id);
    setNama(item.nama_kegiatan || "");
    setTanggal(String(item.tanggal).slice(0, 10));
    setKategori(item.kategori || "Teknologi");
    setRingkasan(item.ringkasan || "");
    setFoto(null);
    setMateri(null);

    setPesan("");
    setTampilForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Menyimpan dokumentasi baru atau perubahan
  async function simpanDokumentasi(event) {
    event.preventDefault();

    setMenyimpan(true);
    setPesan("");

    try {
      const formData = new FormData();

      if (editId !== null) {
        formData.append("id", editId);
      }

      formData.append("nama_kegiatan", nama);
      formData.append("tanggal", tanggal);
      formData.append("kategori", kategori);
      formData.append("ringkasan", ringkasan);

      if (foto) {
        formData.append("foto", foto);
      }

      if (materi) {
        formData.append("materi", materi);
      }

      const response = await fetch("/api/dokumentasi", {
        method: editId !== null ? "PUT" : "POST",
        body: formData,
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(
          hasil.pesan || "Gagal menyimpan dokumentasi."
        );
      }

      const sedangEdit = editId !== null;

      resetForm();
      event.target.reset();
      setTampilForm(false);

      setPesan(
        sedangEdit
          ? "Dokumentasi berhasil diperbarui!"
          : "Dokumentasi berhasil disimpan!"
      );

      await ambilDokumentasi();
    } catch (error) {
      setPesan(error.message);
    } finally {
      setMenyimpan(false);
    }
  }

  // Menutup form
  function tutupForm() {
    resetForm();
    setTampilForm(false);
    setPesan("");
  }

  // Menghapus dokumentasi
  async function hapusDokumentasi(id) {
    const yakin = window.confirm(
      "Apakah kamu yakin ingin menghapus dokumentasi ini?"
    );

    if (!yakin) return;

    setPesan("");

    try {
      const response = await fetch("/api/dokumentasi", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(
          hasil.pesan || "Gagal menghapus dokumentasi."
        );
      }

      setPesan("Dokumentasi berhasil dihapus!");
      await ambilDokumentasi();
    } catch (error) {
      setPesan(error.message);
    }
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

      <button
        onClick={tampilForm ? tutupForm : mulaiTambah}
        style={{
          marginTop: "25px",
          padding: "12px 20px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
        }}
      >
        {tampilForm ? "Tutup Form" : "+ Tambah Dokumentasi"}
      </button>

      {pesan && (
        <p
          role="status"
          style={{
            marginTop: "18px",
            color: pesan.includes("berhasil")
              ? "#15803d"
              : "#dc2626",
            fontWeight: "bold",
          }}
        >
          {pesan}
        </p>
      )}

      {tampilForm && (
        <form
          onSubmit={simpanDokumentasi}
          style={{
            background: "white",
            padding: "25px",
            border: "1px solid #ddd",
            borderRadius: "12px",
            marginTop: "20px",
            maxWidth: "650px",
          }}
        >
          <h2>
            {editId !== null
              ? "Edit Dokumentasi"
              : "Form Tambah Dokumentasi"}
          </h2>

          <label>Nama Kegiatan</label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama kegiatan"
            required
            style={inputStyle}
          />

          <label>Tanggal Kegiatan</label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            required
            style={inputStyle}
          />

          <label>Kategori</label>
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            style={inputStyle}
          >
            <option value="Teknologi">Teknologi</option>
            <option value="Pembelajaran">Pembelajaran</option>
            <option value="Workshop">Workshop</option>
            <option value="Lainnya">Lainnya</option>
          </select>

          <label>Ringkasan Kegiatan</label>
          <textarea
            value={ringkasan}
            onChange={(e) => setRingkasan(e.target.value)}
            placeholder="Tuliskan ringkasan kegiatan"
            required
            rows={4}
            style={inputStyle}
          />

          <label>Foto Kegiatan</label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) =>
              setFoto(e.target.files[0] || null)
            }
            style={inputStyle}
          />

          {editId !== null && (
            <p style={{ color: "#64748b", fontSize: "13px" }}>
              Kosongkan jika ingin tetap menggunakan foto lama.
            </p>
          )}

          <label>Materi Kegiatan (PDF/PPT)</label>
          <input
            type="file"
            accept=".pdf,.ppt,.pptx"
            onChange={(e) =>
              setMateri(e.target.files[0] || null)
            }
            style={inputStyle}
          />

          {editId !== null && (
            <p style={{ color: "#64748b", fontSize: "13px" }}>
              Kosongkan jika ingin tetap menggunakan materi lama.
            </p>
          )}

          <button
            type="submit"
            disabled={menyimpan}
            style={{
              marginTop: "20px",
              padding: "12px 22px",
              background: menyimpan ? "#94a3b8" : "#16a34a",
              color: "white",
              border: "none",
              borderRadius: "7px",
              cursor: menyimpan ? "not-allowed" : "pointer",
              fontWeight: "bold",
            }}
          >
            {menyimpan
              ? "Menyimpan..."
              : editId !== null
                ? "Simpan Perubahan"
                : "Simpan Dokumentasi"}
          </button>

          {editId !== null && (
            <button
              type="button"
              onClick={tutupForm}
              style={{
                marginTop: "20px",
                marginLeft: "10px",
                padding: "12px 22px",
                background: "#64748b",
                color: "white",
                border: "none",
                borderRadius: "7px",
                cursor: "pointer",
              }}
            >
              Batal
            </button>
          )}
        </form>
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
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "15px",
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontWeight: "bold",
                marginBottom: "8px",
              }}
            >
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
            <label
              style={{
                display: "block",
                fontWeight: "bold",
                marginBottom: "8px",
              }}
            >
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
            <label
              style={{
                display: "block",
                fontWeight: "bold",
                marginBottom: "8px",
              }}
            >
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

        <p style={{ color: "#64748b", fontSize: "13px" }}>
          Menampilkan {daftarTersaring.length} dari {daftar.length} dokumentasi
        </p>
      </div>

      {/* Daftar dokumentasi */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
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
                border: "1px solid #ddd",
                borderRadius: "12px",
              }}
            >
              <div
                style={{
                  height: "180px",
                  background: "#eaf2ff",
                  borderRadius: "8px",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "15px",
                }}
              >
                {item.foto_path ? (
                  <img
                    src={item.foto_path}
                    alt={item.nama_kegiatan}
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

              <p>
                <strong>Materi:</strong>{" "}
                {item.materi_path ? (
                  <a
                    href={item.materi_path}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#2563eb" }}
                  >
                    Lihat / Unduh Materi
                  </a>
                ) : (
                  "Belum ada materi"
                )}
              </p>

              <button
                onClick={() => mulaiEdit(item)}
                style={{
                  marginTop: "12px",
                  padding: "10px 18px",
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "7px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => hapusDokumentasi(item.id)}
                style={{
                  marginTop: "12px",
                  marginLeft: "10px",
                  padding: "10px 18px",
                  background: "#dc2626",
                  color: "white",
                  border: "none",
                  borderRadius: "7px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Hapus
              </button>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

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
