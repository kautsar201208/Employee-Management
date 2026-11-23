"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Info,
  BookOpen,
  ArrowUpDown,
  Sparkles,
  Award,
  X,
} from "lucide-react";
import { Skeleton, SkeletonTableRow } from "../_components/skeleton";
import {
  ACCESS_TOKEN_KEY,
  getEmployees,
  type ApiEmployee,
} from "@/lib/api";
import { getLocalEmployeePhoto } from "@/lib/employeePhotos";

// =====================================================================
// DATA JP DARI EXCEL: Rekap_Jumlah_JP_Bangkom_Perpegawai_Pusbanglin_2026
// Update: S.D. Minggu I Oktober 2026
// Aturan:
// - PNS  : 30 JP / tahun
// - PPPK : 24 JP / tahun
// - PPPK Paruh Waktu : Tidak ikut
// - Tubel / CLTN : JP di-0-kan, status sesuai Tubel / CLTN
// - Purwaning Linanda Ratnasari: Sedang proses (kursus bahasa Prancis)
// =====================================================================

type JPRaw = {
  no: number;
  nama: string;
  jp: number | "Tubel" | "CLTN";
  keterangan?: string;
};

const JP_DATA_RAW: JPRaw[] = [
  { no: 1,  nama: "Achmad Zulfahmi",                jp: 60 },
  { no: 2,  nama: "Ade Kurniawan",                  jp: 70 },
  { no: 3,  nama: "Adi Budiwiyanto",                jp: 68 },
  { no: 4,  nama: "Aghastama Firmandha Kharisma P.", jp: 109 },
  { no: 5,  nama: "Amat Triatna",                   jp: 74 },
  { no: 6,  nama: "Andwi Sulistiyo",                jp: 95 },
  { no: 7,  nama: "Anita Astriawati Ningrum",        jp: 95 },
  { no: 8,  nama: "Anton Andriana",                  jp: 49 },
  { no: 9,  nama: "Azhari Dasman Darnis",            jp: 64 },
  { no: 10, nama: "Chusna Amalia",                   jp: 64 },
  { no: 11, nama: "Delia Saparini",                  jp: 2 },
  { no: 12, nama: "Deliar Noer Rahmasani",           jp: 20 },
  { no: 13, nama: "Devi Luthfiah",                   jp: 20 },
  { no: 14, nama: "Dewi Puspita",                    jp: 74 },
  { no: 15, nama: "Dewi Susilowati",                 jp: 53 },
  { no: 16, nama: "Dhia Nadila",                     jp: 60 },
  { no: 17, nama: "Dhiny Octavia",                   jp: 129 },
  { no: 18, nama: "Dian Palupi",                     jp: 216 },
  { no: 19, nama: "Dina Alfiyanti Fasa",             jp: 74 },
  { no: 20, nama: "Dira Hildayani",                  jp: 64 },
  { no: 21, nama: "Dora Amalia",                     jp: 64 },
  { no: 22, nama: "Dwi Agus Erinita",                jp: 95 },
  { no: 23, nama: "Dyah Puspitasari",                jp: 45 },
  { no: 24, nama: "Dzien Nuen Almisri",              jp: 64 },
  { no: 25, nama: "Eri Setyowati",                   jp: 75 },
  { no: 26, nama: "Eva Yenita Syam",                 jp: 75 },
  { no: 27, nama: "Evi Noviani",                     jp: "Tubel" },
  { no: 28, nama: "Fani Kusumawardani",              jp: 167 },
  { no: 29, nama: "Fariz Gibran",                    jp: 157 },
  { no: 30, nama: "Fenisa Zahra",                    jp: 95 },
  { no: 31, nama: "Ferdinandus Moses",               jp: "CLTN" },
  { no: 32, nama: "Halipah Nasyiah Syafir",          jp: 183 },
  { no: 33, nama: "Hartini",                         jp: 191 },
  { no: 34, nama: "Herlina Widya Wardani",           jp: 95 },
  { no: 35, nama: "Inayatusshalihah",                jp: 188 },
  { no: 36, nama: "Indah Rosalia Desyanti",          jp: 16 },
  { no: 37, nama: "Intan Dwi Pangastuti",            jp: 50 },
  { no: 38, nama: "Itmam Jalbi",                     jp: 140 },
  { no: 39, nama: "Kunkun Purwati",                  jp: 64 },
  { no: 40, nama: "Lisa Misliani",                   jp: 95 },
  { no: 41, nama: "Masnita Panjaitan",               jp: 44 },
  { no: 42, nama: "Moh. Sobirin",                    jp: 45 },
  { no: 43, nama: "Nur Ahid Prasetyawan P.",         jp: 75 },
  { no: 44, nama: "Nurfahmi",                        jp: 109 },
  {
    no: 45,
    nama: "Purwaning Linanda Ratnasari",
    jp: 44,
    keterangan: "Masih proses (belum selesai) kursus bahasa Prancis dari Biro OSDM",
  },
  { no: 46, nama: "Rachmat Hidayat",                 jp: 58 },
  { no: 47, nama: "Radityo Gurit Ardho",             jp: "Tubel" },
  { no: 48, nama: "Raina Shaki",                     jp: 141 },
  { no: 49, nama: "Raymond Allan Adipratama",        jp: 70 },
  { no: 50, nama: "Retno Handayani",                 jp: 80 },
  { no: 51, nama: "Reza Tejo Sulaksono",             jp: 45 },
  { no: 52, nama: "Rina Kusmiarsih",                 jp: 44 },
  { no: 53, nama: "Rinda Yosa",                      jp: 64 },
  { no: 54, nama: "Rissa Yulia Pungkysari",          jp: 75 },
  { no: 55, nama: "Riswanto",                        jp: 129 },
  { no: 56, nama: "Safiera Khaira",                  jp: 91 },
  { no: 57, nama: "Septimariani",                    jp: 95 },
  { no: 58, nama: "Shelvi Aprianti",                 jp: 157 },
  { no: 59, nama: "Siti Maemunah",                   jp: 127 },
  { no: 60, nama: "Siti Sulastri",                   jp: 62 },
  { no: 61, nama: "Sri Haryanti",                    jp: 242 },
  { no: 62, nama: "Tita Nurajeng Miyasari",          jp: 45 },
  { no: 63, nama: "Toni Gunawan",                    jp: 155 },
  { no: 64, nama: "Wahyu Dwi Nuryanto",              jp: 125 },
  { no: 65, nama: "Winda Luthfia",                   jp: 90 },
  { no: 66, nama: "Yan Ferianto",                    jp: 145 },
];

function normalizeName(s: string) {
  return s
    .toLowerCase()
    .replace(/[.,\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchName(a: string, b: string): boolean {
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;
  const wordsA = na.split(" ");
  const wordsB = nb.split(" ");
  const shorter = wordsA.length <= wordsB.length ? wordsA : wordsB;
  const longer  = wordsA.length <= wordsB.length ? wordsB : wordsA;
  if (shorter.length >= 2) {
    const matchCount = shorter.filter((w) => longer.includes(w)).length;
    return matchCount >= Math.min(2, shorter.length);
  }
  return false;
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function getStatusLabel(status: string | null | undefined): string {
  if (!status) return "—";
  const s = status.toLowerCase();
  if (s.includes("paruh")) return "PPPK Paruh Waktu";
  if (s.includes("pppk") || s === "p3k") return "PPPK";
  if (s.includes("pns") || s === "cpns") return "PNS";
  return status;
}

type JPRow = {
  no: number;
  nama: string;
  jabatan: string;
  statusKepegawaian: string;
  displayJp: number;
  jpTarget: number | null;
  jpStatus: "melampaui" | "belum" | "tubel" | "cltn" | "tidak_ikut";
  sedangProses: boolean;
  keteranganProses?: string;
  photoUrl: string | null;
};

const ROWS_PER_PAGE = 25;

export default function JPDirectory() {
  const [employees, setEmployees] = useState<ApiEmployee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "melampaui" | "belum" | "khusus">("all");
  const [sortOption, setSortOption] = useState<"name_asc" | "jp_desc" | "jp_asc">("name_asc");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setError("Sesi login tidak tersedia. Silakan masuk kembali.");
      setIsLoading(false);
      return;
    }
    getEmployees(token)
      .then((data) => {
        setEmployees(data);
      })
      .catch(() => {
        // Fallback jika API backend belum bisa diakses
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Gabungkan data JP dengan data database pegawai
  const rows: JPRow[] = useMemo(() => {
    return JP_DATA_RAW.map((raw) => {
      const emp = employees.find((e) =>
        matchName(raw.nama, e.nama_lengkap || e.nama || "")
      );

      const jabatan = emp?.jabatan || emp?.jenis_jabatan || "—";
      const rawStatus = emp?.status || "";
      const statusKepegawaian = getStatusLabel(rawStatus);

      let displayJp = 0;
      let jpTarget: number | null = null;
      let jpStatus: JPRow["jpStatus"] = "belum";

      // Aturan Tubel & CLTN: JP di-0-kan, status sesuai tubel/cltn
      if (raw.jp === "Tubel") {
        displayJp = 0;
        jpStatus = "tubel";
        jpTarget = 0;
      } else if (raw.jp === "CLTN") {
        displayJp = 0;
        jpStatus = "cltn";
        jpTarget = 0;
      } else if (statusKepegawaian === "PPPK Paruh Waktu") {
        displayJp = typeof raw.jp === "number" ? raw.jp : 0;
        jpStatus = "tidak_ikut";
        jpTarget = null;
      } else {
        displayJp = typeof raw.jp === "number" ? raw.jp : 0;
        // PNS: 30 JP / tahun, PPPK: 24 JP / tahun
        if (statusKepegawaian === "PPPK") {
          jpTarget = 24;
        } else {
          // Default ke PNS 30 JP jika PNS atau belum terdefinisi
          jpTarget = 30;
        }
        jpStatus = displayJp >= jpTarget ? "melampaui" : "belum";
      }

      const photoUrl = emp
        ? emp.profile_image || getLocalEmployeePhoto(emp)
        : getLocalEmployeePhoto({ nama: raw.nama, nama_lengkap: raw.nama });

      return {
        no: raw.no,
        nama: raw.nama,
        jabatan,
        statusKepegawaian,
        displayJp,
        jpTarget,
        jpStatus,
        sedangProses: !!raw.keterangan,
        keteranganProses: raw.keterangan,
        photoUrl: photoUrl || null,
      };
    });
  }, [employees]);

  // Urutkan & Filter
  const filteredAndSorted = useMemo(() => {
    let result = [...rows];

    // Filter status
    if (filterStatus !== "all") {
      if (filterStatus === "melampaui") {
        result = result.filter((r) => r.jpStatus === "melampaui");
      } else if (filterStatus === "belum") {
        result = result.filter((r) => r.jpStatus === "belum");
      } else if (filterStatus === "khusus") {
        result = result.filter(
          (r) => r.jpStatus === "tubel" || r.jpStatus === "cltn" || r.jpStatus === "tidak_ikut"
        );
      }
    }

    // Filter teks pencarian
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (r) =>
          r.nama.toLowerCase().includes(q) ||
          r.jabatan.toLowerCase().includes(q) ||
          r.statusKepegawaian.toLowerCase().includes(q)
      );
    }

    // Urutan
    result.sort((a, b) => {
      if (sortOption === "jp_desc") {
        return b.displayJp - a.displayJp;
      }
      if (sortOption === "jp_asc") {
        return a.displayJp - b.displayJp;
      }
      // Default: Nama A-Z alfabetis
      return a.nama.localeCompare(b.nama, "id", { sensitivity: "base" });
    });

    return result;
  }, [rows, filterStatus, search, sortOption]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filteredAndSorted.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  // Statistik Ringkasan
  const metrics = useMemo(() => {
    const total = rows.length;
    const melampaui = rows.filter((r) => r.jpStatus === "melampaui").length;
    const belum = rows.filter((r) => r.jpStatus === "belum").length;
    const khusus = rows.filter(
      (r) => r.jpStatus === "tubel" || r.jpStatus === "cltn" || r.jpStatus === "tidak_ikut"
    ).length;
    const proses = rows.filter((r) => r.sedangProses).length;
    return { total, melampaui, belum, khusus, proses };
  }, [rows]);

  function handleRefresh() {
    setIsLoading(true);
    setError("");
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setError("Sesi login tidak tersedia.");
      setIsLoading(false);
      return;
    }
    getEmployees(token)
      .then((data) => setEmployees(data))
      .catch(() => setError("Gagal memperbarui data pegawai."))
      .finally(() => setIsLoading(false));
  }

  return (
    <div className="space-y-6 min-w-0 max-w-full w-full">
      {/* ── HEADER HALAMAN ── */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Link href="/dashboard" className="hover:text-[#2563EB] transition-colors">
              Beranda
            </Link>
            <ChevronRight size={13} className="text-slate-400" />
            <span>Karier &amp; Kesejahteraan</span>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="font-semibold text-slate-800">Jam Belajar (JP)</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2.5">
            <GraduationCap className="text-[#2563EB]" size={28} />
            <span>Jam Belajar (JP) Pegawai</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Rekap jumlah jam pelajaran pengembangan kompetensi pegawai Pusbanglin s.d. Minggu I Oktober 2026.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200/90 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs cursor-pointer"
          >
            <RefreshCw size={14} className={`text-slate-600 ${isLoading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>
        </div>
      </header>

      {/* ── INFO BOX TARGET JP ── */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs sm:text-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5 font-medium">
          <Info size={18} className="text-[#2563EB] shrink-0" />
          <span>
            <strong>Standar Minimal JP:</strong> PNS = <strong>30 JP/tahun</strong> | PPPK = <strong>24 JP/tahun</strong> | PPPK Paruh Waktu = <em>Tidak Diwajibkan</em>.
          </span>
        </div>
        <div className="text-xs text-blue-700 bg-white/80 px-3 py-1 rounded-lg border border-blue-200 shrink-0">
          Pegawai Tubel &amp; CLTN otomatis berstatus <strong>0 JP</strong>
        </div>
      </div>

      {/* ── METRIC STAT CARDS ── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* TOTAL PEGAWAI */}
        <button
          type="button"
          onClick={() => {
            setFilterStatus("all");
            setPage(1);
          }}
          className={`text-left rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all cursor-pointer ${
            filterStatus === "all"
              ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                filterStatus === "all" ? "text-blue-100" : "text-slate-500"
              }`}
            >
              Total Pegawai
            </span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                filterStatus === "all" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              <BookOpen size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-extrabold tracking-tight ${filterStatus === "all" ? "text-white" : "text-[#0F172A]"}`}>
              {metrics.total}
            </div>
            <p className={`text-[11px] mt-0.5 ${filterStatus === "all" ? "text-blue-100" : "text-slate-400"}`}>
              Terdata di bangkom
            </p>
          </div>
        </button>

        {/* SUDAH MELAMPAUI */}
        <button
          type="button"
          onClick={() => {
            setFilterStatus(filterStatus === "melampaui" ? "all" : "melampaui");
            setPage(1);
          }}
          className={`text-left rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all cursor-pointer ${
            filterStatus === "melampaui"
              ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                filterStatus === "melampaui" ? "text-blue-100" : "text-emerald-600"
              }`}
            >
              Sudah Melampaui
            </span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                filterStatus === "melampaui" ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"
              }`}
            >
              <CheckCircle2 size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-extrabold tracking-tight ${filterStatus === "melampaui" ? "text-white" : "text-emerald-700"}`}>
              {metrics.melampaui}
            </div>
            <p className={`text-[11px] mt-0.5 ${filterStatus === "melampaui" ? "text-blue-100" : "text-slate-400"}`}>
              Memenuhi target tahunan
            </p>
          </div>
        </button>

        {/* BELUM MELAMPAUI */}
        <button
          type="button"
          onClick={() => {
            setFilterStatus(filterStatus === "belum" ? "all" : "belum");
            setPage(1);
          }}
          className={`text-left rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all cursor-pointer ${
            filterStatus === "belum"
              ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                filterStatus === "belum" ? "text-blue-100" : "text-rose-600"
              }`}
            >
              Belum Melampaui
            </span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                filterStatus === "belum" ? "bg-white/20 text-white" : "bg-rose-100 text-rose-700"
              }`}
            >
              <XCircle size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-extrabold tracking-tight ${filterStatus === "belum" ? "text-white" : "text-rose-700"}`}>
              {metrics.belum}
            </div>
            <p className={`text-[11px] mt-0.5 ${filterStatus === "belum" ? "text-blue-100" : "text-slate-400"}`}>
              Di bawah batas minimum
            </p>
          </div>
        </button>

        {/* TUBEL / CLTN / KHUSUS */}
        <button
          type="button"
          onClick={() => {
            setFilterStatus(filterStatus === "khusus" ? "all" : "khusus");
            setPage(1);
          }}
          className={`text-left rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all cursor-pointer ${
            filterStatus === "khusus"
              ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                filterStatus === "khusus" ? "text-blue-100" : "text-amber-600"
              }`}
            >
              Tubel / CLTN
            </span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                filterStatus === "khusus" ? "bg-white/20 text-white" : "bg-amber-100 text-amber-700"
              }`}
            >
              <AlertTriangle size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-extrabold tracking-tight ${filterStatus === "khusus" ? "text-white" : "text-amber-700"}`}>
              {metrics.khusus}
            </div>
            <p className={`text-[11px] mt-0.5 ${filterStatus === "khusus" ? "text-blue-100" : "text-slate-400"}`}>
              Ketentuan khusus
            </p>
          </div>
        </button>
      </section>

      {/* ── TOOLBAR PENCARIAN & FILTER ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* SEARCH BOX */}
          <div className="md:col-span-6 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama pegawai atau jabatan..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* STATUS FILTER */}
          <div className="md:col-span-3">
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value as any);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all text-slate-700 truncate cursor-pointer"
            >
              <option value="all">Semua Status JP</option>
              <option value="melampaui">Sudah Melampaui</option>
              <option value="belum">Belum Melampaui</option>
              <option value="khusus">Tubel / CLTN / Tidak Ikut</option>
            </select>
          </div>

          {/* URUTKAN */}
          <div className="md:col-span-3">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all text-slate-700 truncate cursor-pointer"
            >
              <option value="name_asc">Urut Nama (A - Z)</option>
              <option value="jp_desc">JP Tertinggi</option>
              <option value="jp_asc">JP Terendah</option>
            </select>
          </div>
        </div>

        {/* ACTIVE FILTER BADGES */}
        {(search || filterStatus !== "all") && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
              <span className="font-semibold text-slate-700">Filter Aktif:</span>
              {search && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                  Cari: &ldquo;{search}&rdquo;
                  <button type="button" onClick={() => setSearch("")} className="cursor-pointer">
                    <X size={12} />
                  </button>
                </span>
              )}
              {filterStatus !== "all" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                  Status: {filterStatus}
                  <button type="button" onClick={() => setFilterStatus("all")} className="cursor-pointer">
                    <X size={12} />
                  </button>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilterStatus("all");
              }}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* ── TABEL DATA JP ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden min-w-0 max-w-full w-full">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50/90 border-b border-slate-200/80 text-xs text-slate-500 flex-wrap gap-2">
          <div className="font-semibold text-slate-700 flex items-center gap-2">
            <span>Daftar Jam Belajar Pegawai</span>
            <span className="text-2xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
              {filteredAndSorted.length} Pegawai
            </span>
          </div>
          <span className="text-2xs text-slate-400">
            Standar: PNS 30 JP/thn &bull; PPPK 24 JP/thn
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50/60 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-3.5 text-center w-12">No</th>
                <th className="py-3 px-4">Nama Pegawai</th>
                <th className="py-3 px-4">Jabatan</th>
                <th className="py-3 px-3.5 text-center">Status Kepeg.</th>
                <th className="py-3 px-4 text-center">Jam Pelajaran (JP)</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={6} />
                ))
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Tidak ada pegawai yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                pageRows.map((row, idx) => {
                  const globalIdx = (currentPage - 1) * ROWS_PER_PAGE + idx + 1;
                  return (
                    <tr
                      key={row.no}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        row.sedangProses ? "bg-amber-50/30" : ""
                      }`}
                    >
                      {/* NO */}
                      <td className="py-3 px-3.5 text-center font-medium text-slate-400 text-xs">
                        {globalIdx}
                      </td>

                      {/* NAMA + FOTO + TANDA PROSES */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {/* Avatar */}
                          <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-blue-100 text-[#2563EB] font-bold flex items-center justify-center text-xs border border-white shadow-xs">
                            {row.photoUrl ? (
                              <Image
                                src={row.photoUrl}
                                alt={row.nama}
                                width={32}
                                height={32}
                                className="w-full h-full object-cover object-top"
                                unoptimized
                              />
                            ) : (
                              getInitials(row.nama)
                            )}
                          </div>

                          {/* Detail Nama */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                                {row.nama}
                              </span>
                              {row.sedangProses && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-800 border border-amber-300 shadow-2xs">
                                  <Clock size={11} className="animate-spin text-amber-600" />
                                  Sedang Proses
                                </span>
                              )}
                            </div>
                            {row.sedangProses && row.keteranganProses && (
                              <p className="text-[11px] text-amber-700/90 font-medium mt-0.5 leading-snug">
                                &bull; {row.keteranganProses}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* JABATAN */}
                      <td className="py-3 px-4 text-slate-600 text-xs font-medium">
                        {row.jabatan}
                      </td>

                      {/* STATUS KEPEGAWAIAN */}
                      <td className="py-3 px-3.5 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            row.statusKepegawaian === "PNS"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : row.statusKepegawaian === "PPPK"
                              ? "bg-purple-50 text-purple-700 border border-purple-200"
                              : row.statusKepegawaian === "PPPK Paruh Waktu"
                              ? "bg-slate-100 text-slate-600 border border-slate-200"
                              : "bg-slate-50 text-slate-500 border border-slate-200"
                          }`}
                        >
                          {row.statusKepegawaian}
                        </span>
                      </td>

                      {/* JAM PELAJARAN (JP) */}
                      <td className="py-3 px-4 text-center">
                        {row.jpStatus === "tubel" || row.jpStatus === "cltn" ? (
                          <div className="inline-flex flex-col items-center">
                            <span className="font-extrabold text-slate-700 text-sm">0 JP</span>
                            <span className="text-[10px] text-slate-400 uppercase font-semibold">
                              ({row.jpStatus === "tubel" ? "Tubel" : "CLTN"})
                            </span>
                          </div>
                        ) : (
                          <div className="inline-flex flex-col items-center">
                            <span
                              className={`text-sm sm:text-base font-extrabold ${
                                row.jpStatus === "melampaui"
                                  ? "text-emerald-700"
                                  : row.jpStatus === "tidak_ikut"
                                  ? "text-slate-600"
                                  : "text-rose-700"
                              }`}
                            >
                              {row.displayJp} JP
                            </span>
                            {row.jpTarget !== null && (
                              <span className="text-[10.5px] text-slate-400">
                                Target: {row.jpTarget} JP
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* STATUS */}
                      <td className="py-3 px-4 text-center">
                        {row.jpStatus === "melampaui" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 size={13} className="text-emerald-600" />
                            Sudah Melampaui
                          </span>
                        )}
                        {row.jpStatus === "belum" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <XCircle size={13} className="text-rose-600" />
                            Belum Melampaui
                          </span>
                        )}
                        {row.jpStatus === "tubel" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertTriangle size={13} className="text-amber-600" />
                            Tugas Belajar
                          </span>
                        )}
                        {row.jpStatus === "cltn" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            <AlertTriangle size={13} className="text-slate-500" />
                            CLTN
                          </span>
                        )}
                        {row.jpStatus === "tidak_ikut" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-500 border border-slate-200">
                            Tidak Ikut
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── PAGINATION ── */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 border-t border-slate-200/80 text-xs">
            <span className="text-slate-500 font-medium">
              Menampilkan {pageRows.length} dari {filteredAndSorted.length} pegawai
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Halaman Sebelumnya"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="px-2.5 py-1 text-slate-700 font-semibold">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Halaman Berikutnya"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
