
import { NextResponse } from "next/server";
import pool from "../../lib/db";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

// Menyimpan file foto dan materi
async function simpanFile(file, jenis) {
  if (!file || typeof file === "string" || file.size === 0) {
    return null;
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran file maksimal 10 MB.");
  }

  const ekstensi = path.extname(file.name).toLowerCase();

  const ekstensiDiizinkan =
    jenis === "foto"
      ? [".jpg", ".jpeg", ".png", ".webp"]
      : [".pdf", ".ppt", ".pptx"];

  if (!ekstensiDiizinkan.includes(ekstensi)) {
    throw new Error(`Format file ${jenis} tidak diizinkan.`);
  }

  const folder = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(folder, { recursive: true });

  const namaFile = `${randomUUID()}${ekstensi}`;
  const lokasi = path.join(folder, namaFile);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(lokasi, buffer);

  return `/uploads/${namaFile}`;
}

// GET: Menampilkan dokumentasi
export async function GET() {
  try {
    const [rows] = await pool.query(
      `SELECT
        id,
        nama_kegiatan,
        DATE_FORMAT(tanggal, '%Y-%m-%d') AS tanggal,
        kategori,
        ringkasan,
        foto_path,
        materi_path
      FROM dokumentasi
      ORDER BY tanggal DESC, id DESC`
    );

    return NextResponse.json({
      status: "berhasil",
      data: rows,
    });
  } catch (error) {
    console.error("GET dokumentasi:", error);

    return NextResponse.json(
      { status: "gagal", pesan: "Gagal mengambil data." },
      { status: 500 }
    );
  }
}

// POST: Menambahkan dokumentasi
export async function POST(request) {
  try {
    const formData = await request.formData();

    const nama = formData.get("nama_kegiatan");
    const tanggal = formData.get("tanggal");
    const kategori = formData.get("kategori");
    const ringkasan = formData.get("ringkasan");

    if (
      typeof nama !== "string" ||
      !nama.trim() ||
      typeof tanggal !== "string" ||
      !tanggal
    ) {
      return NextResponse.json(
        { status: "gagal", pesan: "Nama dan tanggal wajib diisi." },
        { status: 400 }
      );
    }

    const foto = await simpanFile(formData.get("foto"), "foto");
    const materi = await simpanFile(formData.get("materi"), "materi");

    const [result] = await pool.query(
      `INSERT INTO dokumentasi
      (nama_kegiatan, tanggal, kategori, ringkasan, foto_path, materi_path)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        nama.trim(),
        tanggal,
        kategori || null,
        ringkasan || null,
        foto,
        materi,
      ]
    );

    return NextResponse.json({
      status: "berhasil",
      pesan: "Dokumentasi berhasil disimpan.",
      id: result.insertId,
    });
  } catch (error) {
    console.error("POST dokumentasi:", error);

    return NextResponse.json(
      { status: "gagal", pesan: error.message || "Gagal menyimpan data." },
      { status: 500 }
    );
  }
}

// PUT: Mengedit dokumentasi
export async function PUT(request) {
  try {
    const formData = await request.formData();

    const url = new URL(request.url);
    const id = Number(
      url.searchParams.get("id") || formData.get("id")
    );

    const nama = formData.get("nama_kegiatan");
    const tanggal = formData.get("tanggal");
    const kategori = formData.get("kategori");
    const ringkasan = formData.get("ringkasan");

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { status: "gagal", pesan: "ID tidak valid." },
        { status: 400 }
      );
    }

    if (
      typeof nama !== "string" ||
      !nama.trim() ||
      typeof tanggal !== "string" ||
      !tanggal
    ) {
      return NextResponse.json(
        { status: "gagal", pesan: "Nama dan tanggal wajib diisi." },
        { status: 400 }
      );
    }

    const [rows] = await pool.query(
      "SELECT * FROM dokumentasi WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { status: "gagal", pesan: "Dokumentasi tidak ditemukan." },
        { status: 404 }
      );
    }

    const dataLama = rows[0];

    const fotoBaru = await simpanFile(formData.get("foto"), "foto");
    const materiBaru = await simpanFile(formData.get("materi"), "materi");

    await pool.query(
      `UPDATE dokumentasi
      SET nama_kegiatan = ?,
          tanggal = ?,
          kategori = ?,
          ringkasan = ?,
          foto_path = ?,
          materi_path = ?
      WHERE id = ?`,
      [
        nama.trim(),
        tanggal,
        kategori || null,
        ringkasan || null,
        fotoBaru || dataLama.foto_path,
        materiBaru || dataLama.materi_path,
        id,
      ]
    );

    return NextResponse.json({
      status: "berhasil",
      pesan: "Dokumentasi berhasil diperbarui.",
    });
  } catch (error) {
    console.error("PUT dokumentasi:", error);

    return NextResponse.json(
      { status: "gagal", pesan: error.message || "Gagal mengedit data." },
      { status: 500 }
    );
  }
}

// DELETE: Menghapus dokumentasi
export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const id = Number(url.searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { status: "gagal", pesan: "ID tidak valid." },
        { status: 400 }
      );
    }

    const [result] = await pool.query(
      "DELETE FROM dokumentasi WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { status: "gagal", pesan: "Dokumentasi tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: "berhasil",
      pesan: "Dokumentasi berhasil dihapus.",
    });
  } catch (error) {
    console.error("DELETE dokumentasi:", error);

    return NextResponse.json(
      { status: "gagal", pesan: error.message || "Gagal menghapus dokumentasi." },
      { status: 500 }
    );
  }
}
