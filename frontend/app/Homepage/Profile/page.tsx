"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ACCESS_TOKEN_KEY,
  USER_EMAIL_KEY,
  USER_ROLE_KEY,
  getMyAccount,
  getMyAttendanceSummaries,
  type ApiEmployee,
  type AttendanceSummary,
} from "@/lib/api";
import { formatIndonesianDate } from "@/lib/employee-date";
import { getLocalEmployeePhoto } from "@/lib/employeePhotos";
import {
  getEmployeeJPRecord,
  JP_DATA_RAW_DEFAULT,
  JP_LOCAL_STORAGE_KEY,
  type JPRaw,
} from "@/lib/jpData";
import { processEmployeePension } from "@/lib/pension";
import { processEmployeeKGB } from "@/lib/kgb";
import { processEmployeeKP } from "@/lib/kp";
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  FolderOpen,
  GraduationCap,
  LogOut,
  Pencil,
  Settings,
  TrendingUp,
  User,
  X,
  XCircle,
} from "lucide-react";

function formatTanggalLahir(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

function hitungMasaKerja(tmtDate?: string | null): string {
  if (!tmtDate) return "-";
  try {
    const tmt = new Date(tmtDate);
    if (Number.isNaN(tmt.getTime())) return "-";
    const now = new Date();
    let years = now.getFullYear() - tmt.getFullYear();
    let months = now.getMonth() - tmt.getMonth();
    if (months < 0) {
      years--;
      months += 12;
    }
    if (years < 0) return "-";
    return `${years} Tahun ${months} Bulan`;
  } catch {
    return "-";
  }
}

function getInitials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatTimKerja(value?: string | null): string {
  if (!value) return "-";
  const trimmed = value.trim();
  if (trimmed === "TU") return "Tata Usaha";
  if (trimmed === "KI") return "Perkamusan dan Peristilahan";
  if (trimmed === "Molin") return "Pemodernan dan Pelindungan";
  return trimmed;
}

function DetailField({
  label,
  value,
  href,
  tabular,
  badge,
  className = "",
}: {
  label: string;
  value?: string | null;
  href?: string;
  tabular?: boolean;
  badge?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[14px] bg-[#F5F7FD] border border-[#E6EBF7] px-4 py-3 ${className}`}
    >
      <dt className="text-[12px] font-semibold tracking-[0.25px] text-[#686F7D] mb-1">
        {label}
      </dt>
      {badge && value ? (
        <dd className="mt-0.5">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EEF2FC] text-[#1E429F] text-[12px] font-semibold">
            {value}
          </span>
        </dd>
      ) : href && value ? (
        <dd className="text-[16px] leading-6 font-medium">
          <a
            href={href}
            className="text-[#3366CC] hover:text-[#2259BF] underline-offset-2 hover:underline break-all"
          >
            {value}
          </a>
        </dd>
      ) : (
        <dd
          className={`text-[16px] leading-6 font-medium text-[#191B22] break-words ${
            tabular ? "tabular-nums" : ""
          }`}
        >
          {value || "-"}
        </dd>
      )}
    </div>
  );
}

function ProfileCard({
  eyebrow,
  title,
  icon: Icon,
  children,
}: {
  eyebrow: string;
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <article className="bg-white rounded-[24px] overflow-hidden border border-[#D5DDF0] shadow-[0_1px_2px_rgba(0,44,112,0.08),0_16px_36px_-16px_rgba(0,44,112,0.28)] h-full">
      <header className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-[#D5DDF0] bg-gradient-to-br from-[#E4ECFC] to-[#F8FAFF]">
        <div>
          <span className="block text-[12px] font-semibold uppercase tracking-[0.8px] text-[#686F7D] mb-1">
            {eyebrow}
          </span>
          <h2 className="text-[20px] font-semibold tracking-[-0.15px] text-[#191B22]">
            {title}
          </h2>
        </div>
        <div className="w-11 h-11 rounded-[16px] bg-gradient-to-br from-[#4A7FE0] to-[#1E429F] text-white shadow-[0_6px_14px_-4px_rgba(30,66,159,0.45)] flex items-center justify-center shrink-0">
          <Icon size={22} aria-hidden="true" />
        </div>
      </header>
      <div className="p-6 sm:p-8">{children}</div>
    </article>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // State data pegawai
  const [employee, setEmployee] = useState<ApiEmployee | null>(null);
  const [attendanceSummaries, setAttendanceSummaries] = useState<AttendanceSummary[]>([]);
  const [jpRecords, setJpRecords] = useState<JPRaw[]>(JP_DATA_RAW_DEFAULT);
  const [loggedUser, setLoggedUser] = useState<{
    id?: string;
    email?: string;
    nip?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  function handleLogout() {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(USER_EMAIL_KEY);
    sessionStorage.removeItem(USER_ROLE_KEY);
    document.cookie =
      "pusbanglin_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    router.replace("/auth/login");
  }

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, []);

  // Fetch data akun, kehadiran, dan JP
  useEffect(() => {
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      router.replace("/auth/login");
      return;
    }

    async function loadProfile() {
      if (!token) return;
      setIsLoading(true);
      setLoadError(null);
      try {
        try {
          const storedJp = localStorage.getItem(JP_LOCAL_STORAGE_KEY);
          if (storedJp) {
            const parsedJp = JSON.parse(storedJp);
            if (Array.isArray(parsedJp) && parsedJp.length > 0) {
              setJpRecords(parsedJp);
            }
          }
        } catch {
          // ignore
        }

        const [account, myAttendance] = await Promise.all([
          getMyAccount(token),
          getMyAttendanceSummaries(token).catch(() => [] as AttendanceSummary[]),
        ]);

        if (account.user) {
          setLoggedUser(account.user);
        }
        if (account.employee) {
          setEmployee(account.employee);
          setAttendanceSummaries(myAttendance);
        } else {
          setLoadError(
            "Akun ini belum terhubung dengan data pegawai. Hubungi administrator."
          );
        }
      } catch (err) {
        console.error("Gagal memuat profil:", err);
        setLoadError(
          err instanceof Error ? err.message : "Gagal memuat data profil."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  // Derived data
  const displayName = employee?.nama_lengkap || employee?.nama || "-";
  const localPhoto = getLocalEmployeePhoto(employee);
  const displayPhoto =
    !imageError && employee?.profile_image ? employee.profile_image : localPhoto;
  const masaKerja = hitungMasaKerja(employee?.tmt_cpns);
  const phoneDisplay = employee?.nomor_ponsel
    ? employee.nomor_ponsel.trim().startsWith("8")
      ? "0" + employee.nomor_ponsel.trim()
      : employee.nomor_ponsel
    : null;

  const jpInfo = useMemo(
    () => (employee ? getEmployeeJPRecord(employee, jpRecords) : null),
    [employee, jpRecords]
  );
  const pensionInfo = useMemo(
    () => (employee ? processEmployeePension(employee) : null),
    [employee]
  );
  const kgbInfo = useMemo(
    () => (employee ? processEmployeeKGB(employee) : null),
    [employee]
  );
  const kpInfo = useMemo(
    () => (employee ? processEmployeeKP(employee) : null),
    [employee]
  );

  const latestAttendance = useMemo(() => {
    if (attendanceSummaries.length === 0) return null;
    return [...attendanceSummaries].sort(
      (a, b) => Number(b.attendance_year) - Number(a.attendance_year)
    )[0];
  }, [attendanceSummaries]);

  const kehadiranStatLabel = latestAttendance
    ? `${Math.trunc(Number(latestAttendance.total_alpha_equivalent_days) || 0)} Hari Alpha`
    : "-";

  return (
    <div className="min-h-screen flex flex-col bg-[#EDF1F9] text-[#191B22] antialiased">
      {/* ── TOP BAR PUTIH (TANPA SIDEBAR) ── */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2E6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 h-20 flex items-center justify-between gap-6">
          {/* Logo & Nama Sistem */}
          <Link
            href="/Homepage/Profile"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3366CC] rounded-[12px]"
          >
            <div className="w-10 h-10 rounded-[12px] bg-[#3366CC] flex items-center justify-center text-white shadow-sm shrink-0 overflow-hidden p-1">
              <Image
                src="/pusbanglin-logo.png"
                alt="Logo Pusbanglin"
                width={32}
                height={32}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[16px] font-semibold text-[#191B22] leading-tight">
                Portal Karyawan
              </span>
              <span className="text-[13px] text-[#686F7D] leading-tight">
                Sistem Manajemen Pegawai
              </span>
            </div>
          </Link>

          {/* Kanan: Notifikasi & Pil Profil */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Tombol Lonceng Notifikasi */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifikasi"
                aria-expanded={notifOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setProfileOpen(false);
                  setNotifOpen((prev) => !prev);
                }}
                className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#F0F2F8] text-[#5A5E6B] hover:bg-[#EEF2FC] hover:text-[#3366CC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3366CC] transition-colors duration-150 cursor-pointer"
              >
                <Bell size={20} />
                <span
                  role="status"
                  aria-label="Notifikasi baru"
                  className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#3366CC] ring-2 ring-white"
                />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-[16px] shadow-[0_12px_32px_-4px_rgba(25,27,34,0.12)] border border-[#E2E6F0] p-4 z-40">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2E6F0]">
                    <span className="text-[16px] font-semibold text-[#191B22]">
                      Notifikasi
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FC] text-[#1E429F] text-[12px] font-semibold">
                      Info
                    </span>
                  </div>
                  <div className="divide-y divide-[#E2E6F0]">
                    <div className="py-3 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                        <GraduationCap size={16} />
                      </div>
                      <div>
                        <p className="text-[12px] font-semibold text-[#191B22]">
                          Jam Belajar (JP)
                        </p>
                        <p className="text-[13px] text-[#5A5E6B]">
                          {jpInfo
                            ? `Total tercatat ${jpInfo.jp} JP (${jpInfo.statusLabel}).`
                            : "Data JP belum tercatat."}
                        </p>
                      </div>
                    </div>
                    <div className="pt-3 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                        <CalendarDays size={16} />
                      </div>
                      <div>
                        <p className="text-[12px] font-semibold text-[#191B22]">
                          Gaji Berkala (KGB)
                        </p>
                        <p className="text-[13px] text-[#5A5E6B]">
                          {kgbInfo
                            ? `Jadwal berikutnya: ${kgbInfo.kgbSelanjutnyaFormatted}.`
                            : "Data KGB belum tersedia."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pil Profil dengan Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                aria-expanded={profileOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setNotifOpen(false);
                  setProfileOpen((prev) => !prev);
                }}
                className="flex items-center gap-3 pl-2 pr-3 sm:pr-4 py-1.5 rounded-full bg-[#F5F7FB] hover:bg-[#EEF2FC]/60 border border-[#E2E6F0] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3366CC] cursor-pointer"
              >
                <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[#E2E6F0] bg-[#3366CC] flex items-center justify-center shrink-0">
                  {displayPhoto ? (
                    <Image
                      src={displayPhoto}
                      alt={displayName}
                      fill
                      sizes="36px"
                      className="object-cover object-top"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <span className="text-white text-[12px] font-bold">
                      {getInitials(displayName)}
                    </span>
                  )}
                </div>
                <div className="hidden sm:block text-left max-w-[160px]">
                  <p className="text-[14px] font-semibold text-[#191B22] leading-tight truncate">
                    {isLoading ? "Memuat..." : displayName}
                  </p>
                  <p className="text-[13px] text-[#686F7D] leading-tight truncate">
                    {employee?.jabatan || "Karyawan"}
                  </p>
                </div>
                <ChevronDown
                  size={18}
                  className="text-[#5A5E6B] shrink-0"
                  aria-hidden="true"
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 bg-white rounded-[16px] shadow-[0_12px_32px_-4px_rgba(25,27,34,0.12)] border border-[#E2E6F0] py-2 z-40"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      setEditModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[#191B22] hover:bg-[#EEF2FC] hover:text-[#3366CC] transition-colors duration-150 cursor-pointer"
                  >
                    <Settings size={18} />
                    <span className="text-[14px] font-semibold">
                      Pengaturan Akun
                    </span>
                  </button>
                  <Link
                    href="/Homepage/berkas"
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-[#191B22] hover:bg-[#EEF2FC] hover:text-[#3366CC] transition-colors duration-150"
                  >
                    <FolderOpen size={18} />
                    <span className="text-[14px] font-semibold">
                      Kelola Berkas
                    </span>
                  </Link>
                  <div className="my-1 border-t border-[#E2E6F0]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[#BA1A1A] hover:bg-[#F5F7FB] transition-colors duration-150 cursor-pointer"
                  >
                    <LogOut size={18} />
                    <span className="text-[14px] font-semibold">Keluar</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── KONTEN UTAMA (SATU HALAMAN LENGKAP) ── */}
      <main
        id="top"
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col gap-6"
      >
        {/* LOADING */}
        {isLoading && (
          <div className="flex flex-col gap-6 animate-pulse">
            <div className="h-[270px] rounded-[24px] bg-[#3366CC]/20" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-72 rounded-[24px] bg-white shadow-[0_4px_24px_-4px_rgba(25,27,34,0.06)]" />
              <div className="h-72 rounded-[24px] bg-white shadow-[0_4px_24px_-4px_rgba(25,27,34,0.06)]" />
            </div>
          </div>
        )}

        {/* ERROR */}
        {!isLoading && loadError && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[24px] shadow-[0_4px_24px_-4px_rgba(25,27,34,0.06)] p-8 flex flex-col items-center gap-4 text-center max-w-lg mx-auto w-full mt-8"
          >
            <div className="w-14 h-14 rounded-[16px] bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-[#BA1A1A]" />
            </div>
            <div>
              <h2 className="text-[20px] font-semibold text-[#191B22] mb-1">
                Profil Tidak Ditemukan
              </h2>
              <p className="text-[14px] text-[#5A5E6B] max-w-sm mb-3">
                {loadError}
              </p>
              {loggedUser && (
                <div className="text-left bg-[#F5F7FB] border border-[#E2E6F0] rounded-[12px] p-3 text-[12px] text-[#5A5E6B]">
                  <p className="mb-1">
                    <strong>Email Login:</strong> {loggedUser.email || "-"}
                  </p>
                  <p className="font-mono text-[11px] break-all">
                    <strong>UID Akun:</strong> {loggedUser.id || "-"}
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 border border-[#E2E6F0] text-[#191B22] text-[14px] font-semibold rounded-[12px] hover:bg-[#F5F7FB] transition-colors cursor-pointer"
              >
                Coba Muat Ulang
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-5 py-2 bg-[#3366CC] text-white text-[14px] font-semibold rounded-[12px] hover:bg-[#2259BF] transition-colors cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </motion.div>
        )}

        {/* DATA LOADED */}
        {!isLoading && !loadError && employee && (
          <>
            {/* ── KARTU HEADER PROFIL ── */}
            <section
              aria-label="Ringkasan Profil Karyawan"
              className="relative overflow-hidden rounded-[24px] bg-[#3366CC] text-white shadow-[0_10px_30px_-8px_rgba(51,102,204,0.35)]"
              style={{ padding: "32px" }}
            >
              {/* Pola Lengkung Halus */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 360"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <path
                  d="M520,360 C720,220 920,280 1240,100 L1240,360 Z"
                  fill="#002C70"
                  fillOpacity="0.22"
                />
                <path
                  d="M680,0 C860,120 1040,40 1240,160 L1240,0 Z"
                  fill="#FFFFFF"
                  fillOpacity="0.06"
                />
                <circle
                  cx="1140"
                  cy="80"
                  r="130"
                  fill="#FFFFFF"
                  fillOpacity="0.05"
                />
              </svg>

              <div className="relative z-10 flex flex-col gap-6 sm:gap-8">
                {/* Baris Atas: Foto, Identitas, Status, Tombol Edit */}
                <div className="flex flex-wrap items-center justify-between gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6 min-w-0">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-md bg-white/15 flex items-center justify-center shrink-0">
                      {displayPhoto && !imageError ? (
                        <Image
                          src={displayPhoto}
                          alt={displayName}
                          fill
                          sizes="112px"
                          className="object-cover object-top"
                          priority
                          onError={() => setImageError(true)}
                        />
                      ) : (
                        <span className="text-white text-3xl font-bold">
                          {getInitials(displayName)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-[22px] sm:text-[24px] leading-8 font-bold tracking-[-0.25px] text-white">
                          {displayName}
                        </h1>
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-[12px] font-semibold whitespace-nowrap"
                        >
                          <span
                            className="w-2 h-2 rounded-full bg-[#15803D]"
                            aria-hidden="true"
                          />
                          <span>{employee.status || "Aktif"}</span>
                        </span>
                      </div>

                      <p className="text-[16px] leading-6 font-medium text-white tabular-nums">
                        NIP. {employee.nip || "-"}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-white">
                        <span className="inline-flex items-center gap-1.5 text-[14px] leading-5">
                          <Briefcase size={16} aria-hidden="true" />
                          <span>
                            {employee.jabatan || employee.jenis_jabatan || "-"}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[14px] leading-5">
                          <Building2 size={16} aria-hidden="true" />
                          <span>
                            {formatTimKerja(employee.tim_kerja)} — Pusbanglin
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[12px] bg-white text-[#3366CC] text-[14px] font-semibold hover:bg-[#EEF2FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-colors duration-150 shadow-sm shrink-0 cursor-pointer"
                    style={{ color: "#3366CC", backgroundColor: "#FFFFFF" }}
                  >
                    <Pencil size={16} aria-hidden="true" />
                    <span>Edit Profil</span>
                  </button>
                </div>

                {/* Empat Mini Statistik dalam Panel Transparan */}
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-[16px] border border-white/20"
                  style={{
                    padding: "20px",
                    backgroundColor: "rgba(25, 27, 34, 0.20)",
                  }}
                >
                  <div className="flex items-center gap-3 lg:pr-3 lg:border-r lg:border-white/20">
                    <div className="w-10 h-10 rounded-[12px] bg-white/15 flex items-center justify-center text-white shrink-0">
                      <CalendarClock size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold tracking-[0.25px] text-white/90">
                        Masa Kerja
                      </p>
                      <p className="text-[16px] leading-6 font-semibold text-white tabular-nums truncate">
                        {masaKerja}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 lg:pr-3 lg:border-r lg:border-white/20">
                    <div className="w-10 h-10 rounded-[12px] bg-white/15 flex items-center justify-center text-white shrink-0">
                      <Award size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold tracking-[0.25px] text-white/90">
                        Pangkat / Golongan
                      </p>
                      <p className="text-[16px] leading-6 font-semibold text-white truncate">
                        {employee.pangkat_golongan || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 lg:pr-3 lg:border-r lg:border-white/20">
                    <div className="w-10 h-10 rounded-[12px] bg-white/15 flex items-center justify-center text-white shrink-0">
                      <CheckCircle2 size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold tracking-[0.25px] text-white/90">
                        Kehadiran {latestAttendance ? `(${latestAttendance.attendance_year})` : "Tahun Ini"}
                      </p>
                      <p className="text-[16px] leading-6 font-semibold text-white tabular-nums truncate">
                        {kehadiranStatLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[12px] bg-white/15 flex items-center justify-center text-white shrink-0">
                      <GraduationCap size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold tracking-[0.25px] text-white/90">
                        Jam Belajar Tahun Ini
                      </p>
                      <p className="text-[16px] leading-6 font-semibold text-white tabular-nums truncate">
                        {jpInfo ? `${jpInfo.jp} Jam` : "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ── BARIS 1: DATA PRIBADI & DATA KEPEGAWAIAN ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <ProfileCard
                eyebrow="INFORMASI PERSONAL"
                title="Data Pribadi"
                icon={User}
              >
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <DetailField label="Nama Lengkap" value={displayName} />
                  <DetailField label="NIK" value={employee.nomor_ktp} tabular />
                  <DetailField
                    label="Tempat / Tanggal Lahir"
                    value={[
                      employee.tempat_lahir,
                      formatTanggalLahir(employee.tanggal_lahir),
                    ]
                      .filter((v) => v && v !== "-")
                      .join(", ")}
                  />
                  <DetailField
                    label="Jenis Kelamin"
                    value={employee.jenis_kelamin}
                  />
                  <DetailField
                    label="Pendidikan Terakhir"
                    value={
                      employee.jenjang_pendidikan
                        ? `${employee.jenjang_pendidikan}${
                            employee.jurusan_pendidikan
                              ? ` – ${employee.jurusan_pendidikan}`
                              : ""
                          }`
                        : null
                    }
                  />
                  <DetailField
                    label="No. Telepon"
                    value={phoneDisplay}
                    tabular
                  />
                  <DetailField
                    label="Email"
                    value={employee.email || loggedUser?.email}
                    href={
                      employee.email || loggedUser?.email
                        ? `mailto:${employee.email || loggedUser?.email}`
                        : undefined
                    }
                    className="sm:col-span-2"
                  />
                </dl>
              </ProfileCard>

              <ProfileCard
                eyebrow="KEPEGAWAIAN"
                title="Data Karyawan"
                icon={Briefcase}
              >
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <DetailField label="NIP" value={employee.nip} tabular />
                  <DetailField label="Jabatan" value={employee.jabatan} />
                  <DetailField
                    label="Jenis Jabatan"
                    value={employee.jenis_jabatan}
                  />
                  <DetailField
                    label="Status Kepegawaian"
                    value={employee.status}
                  />
                  <DetailField
                    label="Pangkat / Golongan"
                    value={employee.pangkat_golongan}
                  />
                  <DetailField
                    label="TMT Golongan"
                    value={employee.tmt_golongan}
                  />
                  <DetailField
                    label="TMT CPNS"
                    value={formatIndonesianDate(employee.tmt_cpns)}
                  />
                  <DetailField
                    label="Tim Kerja / Unit"
                    value={formatTimKerja(employee.tim_kerja)}
                    badge
                  />
                </dl>
              </ProfileCard>
            </div>

            {/* ── BARIS 2: GAJI BERKALA (KGB) & KENAIKAN PANGKAT (KP) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <ProfileCard
                eyebrow="KOMPENSASI"
                title="Gaji Berkala"
                icon={CalendarDays}
              >
                {kgbInfo ? (
                  <div className="space-y-6">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <DetailField
                        label="Kenaikan Terakhir"
                        value={kgbInfo.tmtKgbTerakhirFormatted}
                      />
                      <DetailField
                        label="Jadwal Berikutnya"
                        value={kgbInfo.kgbSelanjutnyaFormatted}
                      />
                      <DetailField
                        label="Masa Kerja Golongan"
                        value={`${kgbInfo.mkgCurrentYears} Tahun`}
                        tabular
                      />
                      <DetailField
                        label="Status Usulan"
                        value={kgbInfo.statusLabel}
                        badge
                      />
                    </dl>

                    <div className="pt-2">
                      <div className="flex items-center justify-between text-[13px] mb-2">
                        <span className="font-medium text-[#5A5E6B]">
                          Progres Masa Kerja (Maks. 32 Tahun)
                        </span>
                        <span className="font-semibold text-[#3366CC] tabular-nums">
                          {Math.round(kgbInfo.progressPercentage)}%
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-[#F0F2F8] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#1E429F] to-[#5B8DEF]"
                          style={{
                            width: `${Math.min(100, Math.max(0, kgbInfo.progressPercentage))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[14px] text-[#5A5E6B]">
                    Data Gaji Berkala belum dapat dihitung.
                  </p>
                )}
              </ProfileCard>

              <ProfileCard
                eyebrow="JENJANG KARIER"
                title="Kenaikan Pangkat"
                icon={TrendingUp}
              >
                {kpInfo ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <DetailField
                      label="Pangkat Saat Ini"
                      value={employee.pangkat_golongan}
                    />
                    <DetailField
                      label="TMT Pangkat"
                      value={kpInfo.tmtGolonganTerakhirFormatted}
                    />
                    <DetailField
                      label="Status"
                      value={kpInfo.statusBadge.label}
                      badge
                    />
                    {kpInfo.pelaksanaData && (
                      <>
                        <DetailField
                          label="Target Berikutnya"
                          value={kpInfo.pelaksanaData.kpSelanjutnyaFormatted}
                        />
                        <DetailField
                          label="Sisa Waktu"
                          value={kpInfo.pelaksanaData.sisaWaktu?.text || "-"}
                        />
                        <DetailField
                          label="Periode BKN Terdekat"
                          value={kpInfo.pelaksanaData.periodeBknTerdekat}
                        />
                      </>
                    )}
                    {kpInfo.pointData && (
                      <>
                        <DetailField
                          label="Jenjang Jabatan"
                          value={kpInfo.pointData.jenjangJabatan}
                        />
                        <DetailField
                          label="Point Saat Ini / Target"
                          value={`${kpInfo.pointData.currentPoint} / ${kpInfo.pointData.targetPoint} pt`}
                          tabular
                        />
                        <DetailField
                          label="Kekurangan Point"
                          value={`${kpInfo.pointData.sisaPoint} pt`}
                          tabular
                        />
                      </>
                    )}
                  </dl>
                ) : (
                  <p className="text-[14px] text-[#5A5E6B]">
                    Data Kenaikan Pangkat belum dapat dihitung.
                  </p>
                )}
              </ProfileCard>
            </div>

            {/* ── BARIS 3: JAM BELAJAR (JP) & PENSIUN ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <ProfileCard
                eyebrow="PENGEMBANGAN KOMPETENSI"
                title="Jam Belajar"
                icon={GraduationCap}
              >
                {jpInfo ? (
                  <div className="space-y-5">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <DetailField
                        label="Total Jam Tahun Ini"
                        value={`${jpInfo.jp} Jam`}
                        tabular
                      />
                      <DetailField
                        label="Target Tahunan"
                        value={
                          jpInfo.jpTarget === null
                            ? "Tidak Diwajibkan"
                            : jpInfo.jpTarget === 0
                            ? jpInfo.statusLabel
                            : `${jpInfo.jpTarget} Jam`
                        }
                        tabular
                      />
                      <div className="sm:col-span-2 rounded-[14px] bg-[#F5F7FD] border border-[#E6EBF7] px-4 py-3">
                        <dt className="text-[12px] font-semibold tracking-[0.25px] text-[#686F7D] mb-1">
                          Status Capaian
                        </dt>
                        <dd className="mt-0.5">
                          {jpInfo.jpStatus === "melampaui" && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-[12px] font-semibold whitespace-nowrap">
                              <CheckCircle2 size={14} />
                              Sudah Melampaui
                            </span>
                          )}
                          {jpInfo.jpStatus === "belum" && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-[12px] font-semibold whitespace-nowrap">
                              <XCircle size={14} />
                              Belum Melampaui
                            </span>
                          )}
                          {(jpInfo.jpStatus === "tubel" ||
                            jpInfo.jpStatus === "cltn") && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-[12px] font-semibold whitespace-nowrap">
                              <AlertTriangle size={14} />
                              {jpInfo.statusLabel}
                            </span>
                          )}
                          {jpInfo.jpStatus === "tidak_ikut" && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F0F2F8] text-[#5A5E6B] text-[12px] font-semibold whitespace-nowrap">
                              {jpInfo.statusLabel}
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>

                    {jpInfo.sedangProses && (
                      <div className="p-4 rounded-[16px] bg-amber-50 border border-amber-200 text-amber-800 text-[13px]">
                        <div className="font-semibold flex items-center gap-1.5 mb-0.5 text-amber-900">
                          <Clock size={14} />
                          Sedang Proses
                        </div>
                        <p>
                          {jpInfo.keteranganProses ||
                            "Pelatihan/kursus masih berlangsung."}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[14px] text-[#5A5E6B]">
                    Data Jam Belajar (JP) belum tercatat untuk pegawai ini.
                  </p>
                )}
              </ProfileCard>

              <ProfileCard
                eyebrow="ESTIMASI PURNA TUGAS"
                title="Pensiun"
                icon={CalendarClock}
              >
                {pensionInfo ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <DetailField
                      label="Batas Usia Pensiun"
                      value={`${pensionInfo.bup} Tahun (${pensionInfo.kategori})`}
                      tabular
                    />
                    <DetailField
                      label="Perkiraan Tanggal Pensiun"
                      value={pensionInfo.tmtPensiunFormatted}
                    />
                    <DetailField
                      label="Usia Saat Ini"
                      value={pensionInfo.currentAge?.text || "-"}
                      tabular
                    />
                    <DetailField
                      label="Sisa Masa Bakti"
                      value={pensionInfo.remainingTime?.text || "-"}
                      tabular
                    />
                    <DetailField
                      label="Status"
                      value={pensionInfo.statusLabel}
                      badge
                      className="sm:col-span-2"
                    />
                  </dl>
                ) : (
                  <p className="text-[14px] text-[#5A5E6B]">
                    Data pensiun belum dapat dihitung.
                  </p>
                )}
              </ProfileCard>
            </div>

            {/* ── BARIS 4: REKAP KEHADIRAN ── */}
            <ProfileCard
              eyebrow="PRESENSI PRIBADI"
              title="Rekap Kehadiran"
              icon={ClipboardCheck}
            >
              {attendanceSummaries.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px] border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-[#E4ECFC] border-y border-[#D5DDF0] text-[12px] font-semibold text-[#1E429F] uppercase tracking-wider">
                        <th className="py-3 px-4">Tahun</th>
                        <th className="py-3 px-4 text-center">Alpha</th>
                        <th className="py-3 px-4 text-center">Terlambat</th>
                        <th className="py-3 px-4 text-center">Pulang Awal</th>
                        <th className="py-3 px-4 text-center">Lupa Datang</th>
                        <th className="py-3 px-4 text-center">Lupa Pulang</th>
                        <th className="py-3 px-4 text-center">Ek. Lupa Absen</th>
                        <th className="py-3 px-4 text-center">Total Alpha Ek.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E6F0]">
                      {attendanceSummaries.map((att) => {
                        const eqForgot = Math.trunc(
                          Number(att.forgotten_attendance_alpha_days) || 0
                        );
                        const totalEq = Math.trunc(
                          Number(att.total_alpha_equivalent_days) || 0
                        );
                        return (
                          <tr
                            key={`${att.employee_id}-${att.attendance_year}`}
                            className="even:bg-[#F8FAFF] hover:bg-[#EEF2FC] transition-colors"
                          >
                            <td className="py-3.5 px-4 font-semibold text-[#191B22] tabular-nums">
                              {att.attendance_year}
                            </td>
                            <td className="py-3.5 px-4 text-center tabular-nums">
                              {att.alpha_days} hari
                            </td>
                            <td className="py-3.5 px-4 text-center tabular-nums">
                              {att.late_minutes} mnt
                            </td>
                            <td className="py-3.5 px-4 text-center tabular-nums">
                              {att.early_leave_minutes} mnt
                            </td>
                            <td className="py-3.5 px-4 text-center tabular-nums">
                              {att.forgot_clock_in_count}x
                            </td>
                            <td className="py-3.5 px-4 text-center tabular-nums">
                              {att.forgot_clock_out_count}x
                            </td>
                            <td className="py-3.5 px-4 text-center font-medium tabular-nums">
                              {eqForgot} hari
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className={`inline-block whitespace-nowrap px-3 py-0.5 rounded-full text-[12px] font-semibold ${
                                  totalEq === 0
                                    ? "bg-[#DCFCE7] text-[#14532D]"
                                    : totalEq >= 5
                                    ? "bg-rose-50 text-rose-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {totalEq} hari
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-[14px] text-[#5A5E6B] py-4">
                  Belum ada catatan rekap kehadiran untuk pegawai ini.
                </p>
              )}
            </ProfileCard>
          </>
        )}
      </main>

      {/* ── MODAL EDIT PROFIL ── */}
      <AnimatePresence>
        {editModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#191B22]/40 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditModalOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="bg-white rounded-[24px] shadow-[0_12px_32px_-4px_rgba(25,27,34,0.16)] border border-[#E2E6F0] max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[18px] font-semibold text-[#191B22]">
                    Perbarui Data Profil
                  </h3>
                  <p className="text-[13px] text-[#5A5E6B] mt-0.5">
                    Perubahan data kepegawaian dikelola oleh administrator.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="p-1.5 rounded-[12px] text-[#686F7D] hover:text-[#191B22] hover:bg-[#F0F2F8] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-[13px] text-[#5A5E6B] leading-relaxed bg-[#F5F7FB] border border-[#E2E6F0] rounded-[16px] p-4">
                Jika terdapat data pribadi, jabatan, golongan, atau NIP yang perlu diperbarui, silakan hubungi bagian Kepegawaian (Admin) Pusbanglin. Untuk mengelola berkas seperti KTP, KK, atau Ijazah, buka halaman <strong>Kelola Berkas</strong>.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <Link
                  href="/Homepage/berkas"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-[12px] text-[13px] font-semibold text-[#1E429F] bg-[#EEF2FC] hover:bg-[#D9E2FF] transition-colors"
                >
                  Kelola Berkas
                </Link>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-[12px] text-[13px] font-semibold text-white bg-[#3366CC] hover:bg-[#2259BF] transition-colors cursor-pointer"
                >
                  Mengerti
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
