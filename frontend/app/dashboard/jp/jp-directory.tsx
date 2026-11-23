"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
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
  Info,
  BookOpen,
  X,
  Eye,
  Pencil,
  Trash2,
  Plus,
  RotateCcw,
  Check,
} from "lucide-react";
import { SkeletonTableRow } from "../_components/skeleton";
import {
  ACCESS_TOKEN_KEY,
  getEmployees,
  type ApiEmployee,
} from "@/lib/api";
import { getLocalEmployeePhoto } from "@/lib/employeePhotos";

// =====================================================================
// DATA JP DEFAULT DARI EXCEL
// Update: S.D. Minggu I Oktober 2026
// Aturan:
// - PNS  : 30 JP / tahun
// - PPPK : 24 JP / tahun
// - PPPK Paruh Waktu : Tidak ikut
// - Tubel / CLTN : JP di-0-kan, status sesuai Tubel / CLTN
// =====================================================================

export type JPRaw = {
  no: number;
  nama: string;
  jp: number | "Tubel" | "CLTN";
  keterangan?: string;
};

const JP_DATA_RAW_DEFAULT: JPRaw[] = [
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

const LOCAL_STORAGE_KEY = "pusbanglin_jp_records_v1";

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

export type JPRow = {
  no: number;
  nama: string;
  nip?: string;
  jabatan: string;
  statusKepegawaian: string;
  displayJp: number;
  rawJp: number | "Tubel" | "CLTN";
  jpTarget: number | null;
  jpStatus: "melampaui" | "belum" | "tubel" | "cltn" | "tidak_ikut";
  sedangProses: boolean;
  keteranganProses?: string;
  photoUrl: string | null;
};

type FormDataJP = {
  no?: number;
  nama: string;
  type: "reguler" | "tubel" | "cltn";
  jpValue: number | string;
  isProses: boolean;
  keterangan: string;
};

const ROWS_PER_PAGE = 25;

export default function JPDirectory() {
  const [employees, setEmployees] = useState<ApiEmployee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Data JP State (Disinkronkan dengan localStorage)
  const [jpRecords, setJpRecords] = useState<JPRaw[]>(JP_DATA_RAW_DEFAULT);
  const [isLoadedStorage, setIsLoadedStorage] = useState(false);

  // Search & Filter & Pagination
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "melampaui" | "belum" | "khusus">("all");
  const [sortOption, setSortOption] = useState<"name_asc" | "jp_desc" | "jp_asc">("name_asc");
  const [page, setPage] = useState(1);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit">("add");
  const [formData, setFormData] = useState<FormDataJP>({
    nama: "",
    type: "reguler",
    jpValue: 30,
    isProses: false,
    keterangan: "",
  });

  const [detailRow, setDetailRow] = useState<JPRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JPRow | null>(null);

  // 1. Baca dari localStorage saat mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setJpRecords(parsed);
        }
      }
    } catch (e) {
      console.error("Gagal membaca localStorage JP:", e);
    } finally {
      setIsLoadedStorage(true);
    }
  }, []);

  // Simpan data JP ke state & localStorage
  function updateAndPersistJp(records: JPRaw[]) {
    setJpRecords(records);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      console.error("Gagal menyimpan ke localStorage:", e);
    }
  }

  // 2. Load data pegawai untuk mencocokkan NIP, foto, jabatan, dan status kepegawaian
  useEffect(() => {
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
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

  // Auto clear feedback message setelah 4 detik
  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // Gabungkan data JP dengan data database pegawai
  const rows: JPRow[] = useMemo(() => {
    return jpRecords.map((raw) => {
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
        nip: emp?.nip || undefined,
        jabatan,
        statusKepegawaian,
        displayJp,
        rawJp: raw.jp,
        jpTarget,
        jpStatus,
        sedangProses: !!raw.keterangan,
        keteranganProses: raw.keterangan,
        photoUrl: photoUrl || null,
      };
    });
  }, [jpRecords, employees]);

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
          r.statusKepegawaian.toLowerCase().includes(q) ||
          (r.nip && r.nip.toLowerCase().includes(q))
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
      setIsLoading(false);
      return;
    }
    getEmployees(token)
      .then((data) => setEmployees(data))
      .catch(() => setError("Gagal memperbarui data pegawai."))
      .finally(() => setIsLoading(false));
  }

  // --- CRUD ACTIONS ---

  // 1. Buka Modal Tambah
  function openAddModal() {
    setFormMode("add");
    setFormData({
      nama: "",
      type: "reguler",
      jpValue: 30,
      isProses: false,
      keterangan: "",
    });
    setIsFormOpen(true);
  }

  // 2. Buka Modal Edit
  function openEditModal(row: JPRow) {
    setFormMode("edit");
    let type: "reguler" | "tubel" | "cltn" = "reguler";
    let jpValue: number | string = row.displayJp;

    if (row.rawJp === "Tubel") {
      type = "tubel";
      jpValue = 0;
    } else if (row.rawJp === "CLTN") {
      type = "cltn";
      jpValue = 0;
    }

    setFormData({
      no: row.no,
      nama: row.nama,
      type,
      jpValue,
      isProses: row.sedangProses,
      keterangan: row.keteranganProses || "",
    });
    setIsFormOpen(true);
  }

  // 3. Simpan Form (Tambah atau Ubah)
  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formData.nama.trim()) {
      setFeedback({ type: "error", message: "Nama pegawai wajib diisi!" });
      return;
    }

    let finalJp: number | "Tubel" | "CLTN" = 0;
    if (formData.type === "tubel") {
      finalJp = "Tubel";
    } else if (formData.type === "cltn") {
      finalJp = "CLTN";
    } else {
      finalJp = Math.max(0, Number(formData.jpValue) || 0);
    }

    const finalKeterangan = formData.isProses && formData.keterangan.trim()
      ? formData.keterangan.trim()
      : undefined;

    if (formMode === "add") {
      // Tentukan nomor urut baru
      const maxNo = jpRecords.reduce((max, r) => Math.max(max, r.no), 0);
      const newRecord: JPRaw = {
        no: maxNo + 1,
        nama: formData.nama.trim(),
        jp: finalJp,
        keterangan: finalKeterangan,
      };

      const nextRecords = [...jpRecords, newRecord];
      updateAndPersistJp(nextRecords);
      setFeedback({ type: "success", message: `Data JP untuk "${newRecord.nama}" berhasil ditambahkan!` });
    } else {
      // Mode Edit
      const nextRecords = jpRecords.map((r) => {
        if (r.no === formData.no) {
          return {
            ...r,
            nama: formData.nama.trim(),
            jp: finalJp,
            keterangan: finalKeterangan,
          };
        }
        return r;
      });
      updateAndPersistJp(nextRecords);
      setFeedback({ type: "success", message: `Data JP untuk "${formData.nama}" berhasil diperbarui!` });
    }

    setIsFormOpen(false);
  }

  // 4. Hapus Record
  function confirmDelete() {
    if (!deleteTarget) return;
    const targetName = deleteTarget.nama;
    const nextRecords = jpRecords.filter((r) => r.no !== deleteTarget.no);
    updateAndPersistJp(nextRecords);
    setDeleteTarget(null);
    setFeedback({ type: "success", message: `Data JP untuk "${targetName}" berhasil dihapus!` });
  }

  // 5. Reset ke data default Excel
  function handleResetDefault() {
    if (window.confirm("Apakah Anda yakin ingin mengembalikan data JP ke data awal (66 pegawai dari file Excel)? Semua data kustom akan direset.")) {
      updateAndPersistJp(JP_DATA_RAW_DEFAULT);
      setFeedback({ type: "success", message: "Data JP berhasil direset ke data default Excel!" });
    }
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

        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus size={15} />
            Tambah Data JP
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200/90 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs cursor-pointer"
            title="Muat ulang data pegawai"
          >
            <RefreshCw size={14} className={`text-slate-600 ${isLoading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>
        </div>
      </header>

      {/* ── NOTIFIKASI FEEDBACK ── */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs sm:text-sm font-medium transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle size={16} className="text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X size={14} />
          </button>
        </div>
      )}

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
          <div className="md:col-span-5 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama pegawai, NIP, atau jabatan..."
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
          <div className="md:col-span-2">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all text-slate-700 truncate cursor-pointer"
            >
              <option value="name_asc">Nama (A - Z)</option>
              <option value="jp_desc">JP Tertinggi</option>
              <option value="jp_asc">JP Terendah</option>
            </select>
          </div>

          {/* RESET DATA DEFAULT BUTTON */}
          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer w-full justify-center"
              title="Reset data JP kembali ke data bawaan Excel"
            >
              <RotateCcw size={13} />
              Reset Awal
            </button>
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
                <th className="py-3 px-4 text-center w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && !isLoadedStorage ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={7} />
                ))
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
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
                                  <Clock size={11} className="text-amber-600" />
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

                      {/* AKSI (CRUD) */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {/* LIHAT DETAIL */}
                          <button
                            type="button"
                            onClick={() => setDetailRow(row)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Lihat Detail JP Pegawai"
                          >
                            <Eye size={15} />
                          </button>

                          {/* UBAH DATA */}
                          <button
                            type="button"
                            onClick={() => openEditModal(row)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                            title="Ubah Data JP"
                          >
                            <Pencil size={15} />
                          </button>

                          {/* HAPUS DATA */}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Hapus Data JP"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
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

      {/* =====================================================================
          MODAL 1: FORM TAMBAH / UBAH DATA JP
      ===================================================================== */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFormOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2563EB] flex items-center justify-center">
                  <GraduationCap size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                    {formMode === "add" ? "Tambah Data Jam Belajar (JP)" : "Ubah Data Jam Belajar (JP)"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {formMode === "add" ? "Tambahkan capaian JP pegawai baru" : `Mengubah data untuk ${formData.nama}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              {/* Nama Pegawai */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Pegawai <span className="text-rose-500">*</span>
                </label>
                {formMode === "add" ? (
                  <div>
                    <input
                      type="text"
                      list="employee-names-list"
                      placeholder="Ketik atau pilih nama pegawai..."
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      required
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
                    />
                    <datalist id="employee-names-list">
                      {employees.map((emp) => {
                        const n = emp.nama_lengkap || emp.nama || "";
                        return <option key={emp.id} value={n} />;
                      })}
                    </datalist>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Pilih dari database pegawai atau ketik nama baru
                    </p>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all font-medium text-slate-800"
                  />
                )}
              </div>

              {/* Tipe Status JP */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Status / Jenis Jam Pelajaran <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "reguler" })}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${
                      formData.type === "reguler"
                        ? "bg-[#2563EB] text-white border-[#2563EB] shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Reguler (Isi JP)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "tubel", jpValue: 0 })}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${
                      formData.type === "tubel"
                        ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Tugas Belajar
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: "cltn", jpValue: 0 })}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${
                      formData.type === "cltn"
                        ? "bg-slate-700 text-white border-slate-700 shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    CLTN
                  </button>
                </div>
              </div>

              {/* Input Jam Pelajaran (JP) jika reguler */}
              {formData.type === "reguler" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Jumlah Jam Pelajaran (JP) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={formData.jpValue}
                      onChange={(e) => setFormData({ ...formData, jpValue: e.target.value })}
                      placeholder="Contoh: 30"
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all font-bold text-slate-800"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      JP
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Standar kelulusan: PNS &ge; 30 JP/thn, PPPK &ge; 24 JP/thn
                  </p>
                </div>
              )}

              {/* Checkbox Sedang Proses */}
              <div className="pt-2 border-t border-slate-100">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isProses}
                    onChange={(e) => setFormData({ ...formData, isProses: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-700">
                      Tandai sedang proses / kursus belum selesai
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Akan menampilkan badge &ldquo;Sedang Proses&rdquo; pada tabel
                    </p>
                  </div>
                </label>
              </div>

              {/* Keterangan Proses (jika dicentang) */}
              {formData.isProses && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Keterangan Proses
                  </label>
                  <textarea
                    rows={2}
                    value={formData.keterangan}
                    onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                    placeholder="Contoh: Masih proses (belum selesai) kursus bahasa Prancis dari Biro OSDM"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
                  />
                </div>
              )}

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {formMode === "add" ? "Simpan Data JP" : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: DETAIL PROFIL & JP PEGAWAI (READ)
      ===================================================================== */}
      {detailRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailRow(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header Profil */}
            <div className="p-5 border-b border-slate-100 bg-linear-to-b from-blue-50/50 to-white">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 bg-blue-100 text-[#2563EB] font-bold flex items-center justify-center text-lg border-2 border-white shadow-sm">
                    {detailRow.photoUrl ? (
                      <Image
                        src={detailRow.photoUrl}
                        alt={detailRow.nama}
                        width={56}
                        height={56}
                        className="w-full h-full object-cover object-top"
                        unoptimized
                      />
                    ) : (
                      getInitials(detailRow.nama)
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-base leading-tight">
                      {detailRow.nama}
                    </h3>
                    {detailRow.nip && (
                      <p className="text-xs text-slate-400 mt-0.5 font-mono">
                        NIP: {detailRow.nip}
                      </p>
                    )}
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {detailRow.statusKepegawaian}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailRow(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Konten Detail */}
            <div className="p-5 space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Jabatan</span>
                <span className="font-semibold text-slate-800 text-right">{detailRow.jabatan}</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Jam Pelajaran Terdata</span>
                <span className="font-extrabold text-slate-900 text-base">
                  {detailRow.jpStatus === "tubel" ? "0 JP (Tubel)" : detailRow.jpStatus === "cltn" ? "0 JP (CLTN)" : `${detailRow.displayJp} JP`}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Target Minimal Tahunan</span>
                <span className="font-semibold text-slate-700">
                  {detailRow.jpTarget ? `${detailRow.jpTarget} JP / tahun` : "Tidak Diwajibkan"}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Status Capaian</span>
                <div>
                  {detailRow.jpStatus === "melampaui" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      Sudah Melampaui
                    </span>
                  )}
                  {detailRow.jpStatus === "belum" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <XCircle size={13} className="text-rose-600" />
                      Belum Melampaui
                    </span>
                  )}
                  {detailRow.jpStatus === "tubel" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <AlertTriangle size={13} className="text-amber-600" />
                      Tugas Belajar
                    </span>
                  )}
                  {detailRow.jpStatus === "cltn" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      CLTN
                    </span>
                  )}
                  {detailRow.jpStatus === "tidak_ikut" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-500 border border-slate-200">
                      Tidak Ikut
                    </span>
                  )}
                </div>
              </div>

              {detailRow.sedangProses && detailRow.keteranganProses && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <div className="font-bold flex items-center gap-1.5 mb-1 text-amber-900">
                    <Clock size={13} />
                    Status Dalam Proses
                  </div>
                  <p className="leading-relaxed">{detailRow.keteranganProses}</p>
                </div>
              )}
            </div>

            {/* Footer Modal Detail */}
            <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const target = detailRow;
                  setDetailRow(null);
                  openEditModal(target);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-amber-700 bg-amber-100/70 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
              >
                <Pencil size={13} />
                Ubah Data
              </button>
              <button
                type="button"
                onClick={() => setDetailRow(null)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: KONFIRMASI HAPUS (DELETE)
      ===================================================================== */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full p-5 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Hapus Data Jam Belajar?</h3>
                <p className="text-xs text-slate-500">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
              Apakah Anda yakin ingin menghapus catatan JP untuk pegawai{" "}
              <strong className="text-slate-800 font-bold">&ldquo;{deleteTarget.nama}&rdquo;</strong>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
