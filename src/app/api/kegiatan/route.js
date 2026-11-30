
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import pool from "@/app/lib/db";
import { verifikasiToken } from "@/app/lib/auth";

// ======================================
// PEMERIKSAAN HAK AKSES ADMIN
// ======================================

async function cekAdmin() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("lontarlab_session")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Silakan login terlebih dahulu.",
        },
        { status: 401 }
      );
    }

    const user = await verifikasiToken(token);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Sesi login tidak valid.",
        },
        { status: 401 }
      );
    }

    if (String(user.role).toLowerCase() !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Akses ditolak. Hanya admin yang boleh mengelola agenda.",
        },
        { status: 403 }
      );
    }

    return null;
  } catch (error) {
    console.error("Gagal memeriksa hak akses:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Sesi login tidak valid atau sudah berakhir.",
      },
      { status: 401 }
    );
  }
}

// ======================================
// GET: MENGAMBIL SELURUH KEGIATAN
// PUBLIK / PESERTA BOLEH MENGAKSES
// ======================================

export async function GET() {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM kegiatan ORDER BY tanggal ASC, id DESC"
    );

    return NextResponse.json({
      success: true,
      results: rows,
    });
  } catch (error) {
    console.error("Gagal mengambil data kegiatan:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data kegiatan",
      },
      { status: 500 }
    );
  }
}

// ======================================
// POST: MENAMBAHKAN KEGIATAN
// KHUSUS ADMIN
// ======================================

export async function POST(request) {
  const aksesDitolak = await cekAdmin();

  if (aksesDitolak) return aksesDitolak;

  try {
    const body = await request.json();

    const {
      nama,
      tanggal,
      waktu,
      kategori,
      mentor,
      deskripsi,
      status,
    } = body;

    if (!nama || !tanggal) {
      return NextResponse.json(
        {
          success: false,
          message: "Nama dan tanggal kegiatan wajib diisi",
        },
        { status: 400 }
      );
    }

    const [result] = await pool.query(
      `INSERT INTO kegiatan
      (nama, tanggal, waktu, kategori, mentor, deskripsi, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        nama,
        tanggal,
        waktu || null,
        kategori || null,
        mentor || null,
        deskripsi || null,
        status || "Akan Datang",
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Kegiatan berhasil ditambahkan",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Gagal menambahkan kegiatan:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menambahkan kegiatan",
      },
      { status: 500 }
    );
  }
}

// ======================================
// PUT: MENGEDIT KEGIATAN
// KHUSUS ADMIN
// ======================================

export async function PUT(request) {
  const aksesDitolak = await cekAdmin();

  if (aksesDitolak) return aksesDitolak;

  try {
    const id = new URL(request.url).searchParams.get("id");
    const body = await request.json();

    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "ID kegiatan tidak valid",
        },
        { status: 400 }
      );
    }

    const {
      nama,
      tanggal,
      waktu,
      kategori,
      mentor,
      deskripsi,
      status,
    } = body;

    if (!nama || !tanggal) {
      return NextResponse.json(
        {
          success: false,
          message: "Nama dan tanggal kegiatan wajib diisi",
        },
        { status: 400 }
      );
    }

    const [result] = await pool.query(
      `UPDATE kegiatan SET
        nama = ?,
        tanggal = ?,
        waktu = ?,
        kategori = ?,
        mentor = ?,
        deskripsi = ?,
        status = ?
      WHERE id = ?`,
      [
        nama,
        tanggal,
        waktu || null,
        kategori || null,
        mentor || null,
        deskripsi || null,
        status || "Akan Datang",
        Number(id),
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Kegiatan tidak ditemukan",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Kegiatan berhasil diperbarui",
    });
  } catch (error) {
    console.error("Gagal mengedit kegiatan:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengedit kegiatan",
      },
      { status: 500 }
    );
  }
}

// ======================================
// DELETE: MENGHAPUS KEGIATAN
// KHUSUS ADMIN
// ======================================

export async function DELETE(request) {
  const aksesDitolak = await cekAdmin();

  if (aksesDitolak) return aksesDitolak;

  try {
    const id = new URL(request.url).searchParams.get("id");

    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "ID kegiatan tidak valid",
        },
        { status: 400 }
      );
    }

    const [result] = await pool.query(
      "DELETE FROM kegiatan WHERE id = ?",
      [Number(id)]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Kegiatan tidak ditemukan",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Kegiatan berhasil dihapus",
    });
  } catch (error) {
    console.error("Gagal menghapus kegiatan:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menghapus kegiatan",
      },
      { status: 500 }
    );
  }
}
