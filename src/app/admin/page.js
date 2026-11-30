
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarDays,
  Archive,
  Camera,
  Lightbulb,
  Target,
  LogOut,
  Users,
} from "lucide-react";

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cekLogin() {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (!response.ok || !data.success) {
          window.location.href = "/login";
          return;
        }

        setUser(data.user);
      } catch (error) {
        console.error("Gagal memeriksa login:", error);
        window.location.href = "/login";
      } finally {
        setLoading(false);
      }
    }

    cekLogin();
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      window.location.href = "/login";
    } catch (error) {
      console.error("Gagal logout:", error);
    }
  }

  const menu = [
    {
      href: "/admin/agenda",
      icon: CalendarDays,
      label: "Kelola Agenda",
      description: "Tambah, ubah, dan hapus jadwal kegiatan.",
    },
    {
      href: "/admin/arsip",
      icon: Archive,
      label: "Arsip Kegiatan",
      description: "Lihat kegiatan yang telah terlaksana.",
    },
    {
      href: "/admin/dokumentasi",
      icon: Camera,
      label: "Dokumentasi",
      description: "Kelola foto dan dokumentasi kegiatan.",
    },
    {
      href: "/admin/rekomendasi",
      icon: Lightbulb,
      label: "Rekomendasi Materi",
      description: "Kelola referensi pembelajaran.",
    },
    {
      href: "/admin/spin-peserta",
      icon: Target,
      label: "Spin Peserta",
      description: "Gunakan fitur pemilihan peserta.",
    },
  ];

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">
          Memeriksa sesi login...
        </p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b bg-white px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-blue-700">
              LL. Agenda
            </h1>
            <p className="text-xs text-slate-400">
              Panel Pengelola
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={17} />
            Keluar
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6 md:p-10">
        <section className="mb-8 rounded-2xl bg-blue-700 p-7 text-white">
          <p className="text-sm text-blue-100">
            DASHBOARD PENGELOLA
          </p>

          <h2 className="mt-3 text-2xl font-bold">
            Selamat Datang, {user.nama}!
          </h2>

          <p className="mt-2 text-sm text-blue-100">
            Kamu masuk sebagai {user.role}.
            Kelola informasi kegiatan Lontarlab melalui halaman ini.
          </p>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Users size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Nama Pengguna
                </p>
                <p className="font-semibold">{user.nama}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-700">
                <LayoutDashboard size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Hak Akses
                </p>
                <p className="font-semibold capitalize">
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h3 className="mb-4 text-lg font-bold">
            Menu Pengelolaan
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {menu.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl border bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
                    <Icon size={23} />
                  </div>

                  <h4 className="font-semibold">
                    {item.label}
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="mt-10">
          <Link
            href="/"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            ← Lihat Dashboard Publik
          </Link>
        </div>
      </main>
    </div>
  );
}
