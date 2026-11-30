
import { NextResponse } from "next/server";
import db from "../../lib/db";
import { verifikasiToken } from "@/app/lib/auth";

// Memeriksa apakah pengguna sudah login sebagai admin
async function cekAdmin(request) {
  const token = request.cookies.get("lontarlab_session")?.value;

  if (!token) {
    return false;
  }

  const user = await verifikasiToken(token);

  if (!user || user.role !== "admin") {
    return false;
  }

  return true;
}

// Mengambil seluruh rekomendasi (bisa dilihat pengguna)
export async function GET() {
  try {
    const [rows] = await db.query(
      "SELECT * FROM materi_tersimpan ORDER BY created_at DESC"
    );

    return NextResponse.json({ results: rows });
  } catch (error) {
    console.error("Gagal mengambil materi:", error);

    return NextResponse.json(
      { message: "Gagal mengambil materi tersimpan." },
      { status: 500 }
    );
  }
}

// Menambahkan rekomendasi (khusus admin)
export async function POST(request) {
  try {
    const admin = await cekAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 403 }
      );
    }

    const { judul, url, deskripsi, jenis_sumber } =
      await request.json();

    if (!judul?.trim() || !url?.trim()) {
      return NextResponse.json(
        { message: "Judul dan URL materi wajib diisi." },
        { status: 400 }
      );
    }

    const [existing] = await db.query(
      "SELECT id FROM materi_tersimpan WHERE url = ?",
      [url.trim()]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { message: "Materi ini sudah pernah disimpan." },
        { status: 409 }
      );
    }

    await db.query(
      `INSERT INTO materi_tersimpan
      (judul, url, deskripsi, jenis_sumber)
      VALUES (?, ?, ?, ?)`,
      [
        judul.trim(),
        url.trim(),
        deskripsi || "",
        jenis_sumber || "Website",
      ]
    );

    return NextResponse.json({
      message: "Materi berhasil disimpan!",
    });
  } catch (error) {
    console.error("Gagal menyimpan materi:", error);

    return NextResponse.json(
      { message: "Gagal menyimpan materi." },
      { status: 500 }
    );
  }
}

// Mengedit rekomendasi (khusus admin)
export async function PUT(request) {
  try {
    const admin = await cekAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 403 }
      );
    }

    const { id, judul, deskripsi, jenis_sumber } =
      await request.json();

    if (!id || !judul?.trim()) {
      return NextResponse.json(
        { message: "ID dan judul materi wajib diisi." },
        { status: 400 }
      );
    }

    await db.query(
      `UPDATE materi_tersimpan
       SET judul = ?, deskripsi = ?, jenis_sumber = ?
       WHERE id = ?`,
      [
        judul.trim(),
        deskripsi || "",
        jenis_sumber || "Website",
        id,
      ]
    );

    return NextResponse.json({
      message: "Materi berhasil diperbarui!",
    });
  } catch (error) {
    console.error("Gagal mengedit materi:", error);

    return NextResponse.json(
      { message: "Gagal memperbarui materi." },
      { status: 500 }
    );
  }
}

// Menghapus rekomendasi (khusus admin)
export async function DELETE(request) {
  try {
    const admin = await cekAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 403 }
      );
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "ID materi tidak ditemukan." },
        { status: 400 }
      );
    }

    await db.query(
      "DELETE FROM materi_tersimpan WHERE id = ?",
      [id]
    );

    return NextResponse.json({
      message: "Materi berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus materi:", error);

    return NextResponse.json(
      { message: "Gagal menghapus materi." },
      { status: 500 }
    );
  }
}
