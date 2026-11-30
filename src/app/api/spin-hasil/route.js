
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import db from "../../lib/db";
import { verifikasiToken } from "../../lib/auth";

// Mengambil hasil spin (dapat dilihat publik)
export async function GET() {
  try {
    const [rows] = await db.query(
      "SELECT * FROM spin_hasil ORDER BY created_at DESC"
    );

    return NextResponse.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Gagal mengambil hasil spin:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil hasil spin." },
      { status: 500 }
    );
  }
}

// Menyimpan hasil spin (khusus admin)
export async function POST(request) {
  try {
    const token = (await cookies()).get("lontarlab_session")?.value;
    const user = await verifikasiToken(token);

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Akses hanya untuk admin." },
        { status: 401 }
      );
    }

    const { kategori, nama_pemenang } = await request.json();

    if (
      typeof kategori !== "string" ||
      typeof nama_pemenang !== "string" ||
      !kategori.trim() ||
      !nama_pemenang.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Data pemenang belum lengkap." },
        { status: 400 }
      );
    }

    const [hasil] = await db.query(
      "INSERT INTO spin_hasil (kategori, nama_pemenang) VALUES (?, ?)",
      [kategori.trim(), nama_pemenang.trim()]
    );

    return NextResponse.json({
      success: true,
      message: "Hasil spin berhasil disimpan.",
      id: hasil.insertId,
    });
  } catch (error) {
    console.error("Gagal menyimpan hasil spin:", error);

    return NextResponse.json(
      { success: false, message: "Gagal menyimpan hasil spin." },
      { status: 500 }
    );
  }
}
