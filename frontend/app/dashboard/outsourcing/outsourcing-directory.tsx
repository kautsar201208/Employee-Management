"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  Building2,
  UserCheck,
  Briefcase,
  Shield,
  Sparkles,
  Car,
  FileText,
  User,
  UserPlus,
  Eye,
  MapPin,
  Calendar,
  CreditCard,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Skeleton, SkeletonTableRow } from "../_components/skeleton";
import {
  ACCESS_TOKEN_KEY,
  createOutsourcingEmployee,
  deleteOutsourcingEmployee,
  getOutsourcingEmployees,
  updateOutsourcingEmployee,
  type OutsourcingEmployee,
  type OutsourcingEmployeeInput,
} from "@/lib/api";
import { getFallbackOutsourcingData } from "@/lib/outsourcingData";

const ROWS_PER_PAGE = 25;

const DEFAULT_SATUAN_KERJA = "PT Terra Perkasa Mandiri";

type FormValues = {
  nama_lengkap: string;
  jabatan: string;
  satuan_kerja: string;
  nik: string;
  tempat_tanggal_lahir: string;
  jenis_kelamin: string;
  alamat: string;
};

function createEmptyForm(): FormValues {
  return {
    nama_lengkap: "",
    jabatan: "",
    satuan_kerja: DEFAULT_SATUAN_KERJA,
    nik: "",
    tempat_tanggal_lahir: "",
    jenis_kelamin: "Laki-Laki",
    alamat: "",
  };
}

function toFormValues(employee: OutsourcingEmployee): FormValues {
  const fb = getFallbackOutsourcingData(employee);
  return {
    nama_lengkap: employee.nama_lengkap,
    jabatan: employee.jabatan,
    satuan_kerja: employee.satuan_kerja || fb?.perusahaan || DEFAULT_SATUAN_KERJA,
    nik: employee.nik || fb?.nik || "",
    tempat_tanggal_lahir: employee.tempat_tanggal_lahir || fb?.tempat_tanggal_lahir || "",
    jenis_kelamin: employee.jenis_kelamin || fb?.jenis_kelamin || "Laki-Laki",
    alamat: employee.alamat || fb?.alamat || "",
  };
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

function getJabatanIcon(jabatan: string) {
  const lower = jabatan.toLowerCase();
  if (lower.includes("keamanan") || lower.includes("satpam") || lower.includes("security")) {
    return Shield;
  }
  if (lower.includes("kebersihan") || lower.includes("pramu") || lower.includes("clean") || lower.includes("gardener")) {
    return Sparkles;
  }
  if (lower.includes("pengemudi") || lower.includes("sopir") || lower.includes("driver")) {
    return Car;
  }
  if (lower.includes("administrasi") || lower.includes("admin") || lower.includes("sekretaris")) {
    return FileText;
  }
  if (lower.includes("pengawas") || lower.includes("supervisor")) {
    return UserCheck;
  }
  return Briefcase;
}

export default function OutsourcingDirectory() {
  const shouldReduceMotion = useReducedMotion();

  const [employees, setEmployees] = useState<OutsourcingEmployee[]>([]);
  const [query, setQuery] = useState("");
  const [jabatanFilter, setJabatanFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<OutsourcingEmployee | null>(null);
  const [form, setForm] = useState<FormValues>(createEmptyForm());
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [detailEmployee, setDetailEmployee] = useState<OutsourcingEmployee | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // ── Fetch data ──────────────────────────────────────────────
  const loadData = () => {
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setError("Silakan masuk untuk melihat data karyawan alih daya.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    const minDelay = new Promise((resolve) => setTimeout(resolve, 600));
    const req = getOutsourcingEmployees(token)
      .then((data) => {
        // Gabungkan data dari DB dengan fallback data Excel jika kolom di DB masih kosong
        const enriched = (data || []).map((emp) => {
          const fb = getFallbackOutsourcingData(emp);
          return {
            ...emp,
            nik: emp.nik || fb?.nik || null,
            tempat_tanggal_lahir: emp.tempat_tanggal_lahir || fb?.tempat_tanggal_lahir || null,
            jenis_kelamin: emp.jenis_kelamin || fb?.jenis_kelamin || null,
            alamat: emp.alamat || fb?.alamat || null,
            satuan_kerja: emp.satuan_kerja || fb?.perusahaan || DEFAULT_SATUAN_KERJA,
          };
        });

        const sorted = enriched.sort((a, b) =>
          (a.nama_lengkap || "").localeCompare(b.nama_lengkap || "", "id-ID", { sensitivity: "base" })
        );
        setEmployees(sorted);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Gagal mengambil data pegawai alih daya."
        );
      });

    Promise.allSettled([req, minDelay]).then(() => {
      setIsLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  // ── Keyboard close ──────────────────────────────────────────
  useEffect(() => {
    if ((!isFormOpen && !detailEmployee) || isSaving) return;
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsFormOpen(false);
        setDetailEmployee(null);
      }
    }
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [isFormOpen, detailEmployee, isSaving]);

  // ── Dismiss feedback after 5 s ──────────────────────────────
  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(id);
  }, [feedback]);

  // ── Derived state ────────────────────────────────────────────
  const jabatanOptions = useMemo(
    () =>
      [...new Set(employees.map((e) => e.jabatan).filter(Boolean))].sort(),
    [employees]
  );

  const statsByJabatan = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const emp of employees) {
      const j = emp.jabatan?.trim();
      if (j) {
        counts[j] = (counts[j] || 0) + 1;
      }
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [employees]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees
      .filter((e) => {
        const haystack = `${e.nama_lengkap} ${e.nik || ""} ${e.jabatan} ${e.satuan_kerja} ${e.tempat_tanggal_lahir || ""} ${e.alamat || ""}`.toLowerCase();
        const matchQuery = !q || haystack.includes(q);
        const matchJabatan = jabatanFilter === "all" || e.jabatan === jabatanFilter;
        return matchQuery && matchJabatan;
      })
      .sort((a, b) =>
        (a.nama_lengkap || "").localeCompare(b.nama_lengkap || "", "id-ID", { sensitivity: "base" })
      );
  }, [employees, query, jabatanFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const activePage = Math.min(currentPage, totalPages);
  const pageStart = (activePage - 1) * ROWS_PER_PAGE;
  const visible = filtered.slice(pageStart, pageStart + ROWS_PER_PAGE);

  const firstVisiblePage = Math.max(1, Math.min(activePage - 2, totalPages - 4));
  const lastVisiblePage = Math.min(totalPages, firstVisiblePage + 4);
  const pageNumbers: number[] = [];
  for (let p = firstVisiblePage; p <= lastVisiblePage; p++) pageNumbers.push(p);

  // ── Helpers ───────────────────────────────────────────────────
  function openCreate() {
    setEditingEmployee(null);
    setForm(createEmptyForm());
    setFeedback(null);
    setIsFormOpen(true);
  }

  function openEdit(employee: OutsourcingEmployee) {
    setEditingEmployee(employee);
    setForm(toFormValues(employee));
    setFeedback(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    if (isSaving) return;
    setIsFormOpen(false);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setFeedback({ type: "error", message: "Sesi login tidak tersedia. Silakan masuk kembali." });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const input: OutsourcingEmployeeInput = {
      nama_lengkap: form.nama_lengkap.trim(),
      jabatan: form.jabatan.trim(),
      satuan_kerja: form.satuan_kerja.trim() || DEFAULT_SATUAN_KERJA,
      nik: form.nik.trim() || null,
      tempat_tanggal_lahir: form.tempat_tanggal_lahir.trim() || null,
      jenis_kelamin: form.jenis_kelamin || null,
      alamat: form.alamat.trim() || null,
    };

    try {
      if (editingEmployee) {
        const updated = await updateOutsourcingEmployee(token, editingEmployee.id, input);
        const mergedUpdated: OutsourcingEmployee = {
          ...editingEmployee,
          ...updated,
          nik: input.nik,
          tempat_tanggal_lahir: input.tempat_tanggal_lahir,
          jenis_kelamin: input.jenis_kelamin,
          alamat: input.alamat,
          satuan_kerja: input.satuan_kerja || DEFAULT_SATUAN_KERJA,
        };
        setEmployees((prev) =>
          prev.map((emp) => (emp.id === editingEmployee.id ? mergedUpdated : emp))
        );
        setFeedback({ type: "success", message: `Data ${mergedUpdated.nama_lengkap} berhasil diperbarui.` });
      } else {
        const created = await createOutsourcingEmployee(token, input);
        const mergedCreated: OutsourcingEmployee = {
          ...created,
          nik: input.nik,
          tempat_tanggal_lahir: input.tempat_tanggal_lahir,
          jenis_kelamin: input.jenis_kelamin,
          alamat: input.alamat,
          satuan_kerja: input.satuan_kerja || DEFAULT_SATUAN_KERJA,
        };
        setEmployees((prev) =>
          [...prev, mergedCreated].sort((a, b) =>
            (a.nama_lengkap || "").localeCompare(b.nama_lengkap || "", "id-ID", { sensitivity: "base" })
          )
        );
        setFeedback({ type: "success", message: `${mergedCreated.nama_lengkap} berhasil ditambahkan.` });
      }
      setIsFormOpen(false);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan data.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(employee: OutsourcingEmployee) {
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) return;
    if (!confirm(`Hapus data ${employee.nama_lengkap}? Tindakan ini tidak dapat dibatalkan.`)) return;

    setDeletingId(employee.id);
    try {
      await deleteOutsourcingEmployee(token, employee.id);
      setEmployees((prev) => prev.filter((e) => e.id !== employee.id));
      setFeedback({ type: "success", message: `Data ${employee.nama_lengkap} berhasil dihapus.` });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal menghapus data.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  // ── Animation variants ─────────────────────────────────────────
  const cardVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  const rowVariants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: shouldReduceMotion ? 0 : i * 0.02 },
    }),
  };

  return (
    <div className="space-y-6 min-w-0 max-w-full w-full">
      {/* ── Page Header (Identik dan seragam dengan halaman lainnya) ── */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Link
              href="/dashboard"
              className="hover:text-[#2563EB] transition-colors"
            >
              Beranda
            </Link>
            <ChevronRight size={13} className="text-slate-400" />
            <span>Data Kepegawaian</span>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="font-semibold text-slate-800">
              Data Alih Daya
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Data Pegawai Alih Daya
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Kelola data tenaga alih daya (pihak ketiga) Pusat Pengembangan dan Pelindungan Bahasa dan Sastra.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="btn-tambah-alih-daya"
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2563EB] text-white rounded-xl text-xs sm:text-sm font-semibold hover:bg-[#1D4ED8] transition-all shadow-sm cursor-pointer"
            onClick={openCreate}
          >
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            <span>Tambah Pegawai</span>
          </button>
        </div>
      </header>

      {/* ── Mutation Feedback Toast ── */}
      {feedback && !isFormOpen && (
        <div
          className={`mutation-feedback ${feedback.type}`}
          role="status"
          aria-live="polite"
        >
          {feedback.message}
        </div>
      )}

      {/* ── Metric Summary Cards ── */}
      <motion.div
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        {/* TOTAL PEGAWAI ALIH DAYA */}
        <button
          type="button"
          onClick={() => {
            setJabatanFilter("all");
            setCurrentPage(1);
          }}
          className={`text-left rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all cursor-pointer ${
            jabatanFilter === "all"
              ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
              : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                jabatanFilter === "all" ? "text-blue-100" : "text-slate-500"
              }`}
            >
              Total Alih Daya
            </span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                jabatanFilter === "all"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <User size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div
              className={`text-2xl font-extrabold tracking-tight ${
                jabatanFilter === "all" ? "text-white" : "text-[#0F172A]"
              }`}
            >
              {isLoading ? (
                <Skeleton className={`h-7 w-12 ${jabatanFilter === "all" ? "bg-white/30" : ""}`} />
              ) : (
                employees.length
              )}
            </div>
            <p
              className={`text-[11px] mt-0.5 ${
                jabatanFilter === "all" ? "text-blue-100" : "text-slate-400"
              }`}
            >
              Tenaga alih daya terpantau
            </p>
          </div>
        </button>

        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200/80 p-4 bg-white shadow-2xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
              <div className="mt-2 space-y-1">
                <Skeleton className="h-7 w-12" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          ))
        ) : (
          statsByJabatan.slice(0, 3).map(([jabatanName, count]) => {
            const Icon = getJabatanIcon(jabatanName);
            const isActive = jabatanFilter === jabatanName;
            return (
              <button
                type="button"
                key={jabatanName}
                className={`text-left rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
                    : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
                }`}
                onClick={() => {
                  setJabatanFilter((prev) => (prev === jabatanName ? "all" : jabatanName));
                  setCurrentPage(1);
                }}
                title={`Filter berdasarkan jabatan ${jabatanName}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      isActive ? "text-blue-100" : "text-slate-500"
                    }`}
                  >
                    {jabatanName}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                </div>
                <div className="mt-2">
                  <div
                    className={`text-2xl font-extrabold tracking-tight ${
                      isActive ? "text-white" : "text-[#0F172A]"
                    }`}
                  >
                    {count}
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      isActive ? "text-blue-100" : "text-slate-400"
                    }`}
                  >
                    Tenaga terdata
                  </p>
                </div>
              </button>
            );
          })
        )}
      </motion.div>

      {/* Table Card with Integrated Filters */}
      <motion.div
        className="employee-table-card"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="filters-bar">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              id="search-alih-daya"
              type="search"
              className="search-input"
              placeholder="Cari nama, NIK, jabatan, vendor, alamat…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            id="filter-jabatan-alih-daya"
            className="filter-select"
            value={jabatanFilter}
            onChange={(e) => {
              setJabatanFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Semua Jabatan</option>
            {jabatanOptions.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>

          {(query || jabatanFilter !== "all") && (
            <button
              className="btn-reset-filters"
              onClick={() => {
                setQuery("");
                setJabatanFilter("all");
                setCurrentPage(1);
              }}
            >
              <X size={14} />
              Reset
            </button>
          )}
        </div>

        <div className="table-wrapper" role="region" aria-label="Tabel pegawai alih daya">
          <table className="employee-table" aria-label="Daftar pegawai alih daya">
            <thead>
              <tr>
                <th scope="col" style={{ width: "50px", textAlign: "center" }}>No</th>
                <th scope="col">Nama &amp; NIK</th>
                <th scope="col">Jabatan</th>
                <th scope="col" style={{ width: "110px", textAlign: "center" }}>Jenis Kelamin</th>
                <th scope="col">Tempat, Tanggal Lahir</th>
                <th scope="col">Perusahaan / Vendor</th>
                <th scope="col" style={{ textAlign: "center", width: "110px" }}>
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={7} hasAvatar avatarCol={1} />
                ))
              )}

              {!isLoading && error && (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="table-empty">
                      <Building2 size={40} className="table-empty-icon" aria-hidden="true" />
                      <p className="table-empty-title">Gagal memuat data</p>
                      <p className="table-empty-desc">{error}</p>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && !error && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="table-empty">
                      <UserCheck size={40} className="table-empty-icon" aria-hidden="true" />
                      <p className="table-empty-title">Tidak ada data ditemukan</p>
                      <p className="table-empty-desc">
                        {query || jabatanFilter !== "all"
                          ? "Coba ubah filter pencarian."
                          : "Belum ada pegawai alih daya yang tercatat."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && !error && visible.map((employee, idx) => (
                <motion.tr
                  key={employee.id}
                  custom={idx}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  className="employee-row"
                >
                  <td className="employee-id" style={{ textAlign: "center" }}>
                    {pageStart + idx + 1}
                  </td>
                  <td>
                    <div className="employee-name-cell">
                      <div className="employee-avatar" aria-hidden="true">
                        {getInitials(employee.nama_lengkap)}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="employee-name">{employee.nama_lengkap}</span>
                        {employee.nik ? (
                          <span className="text-[11px] text-slate-400 font-mono tracking-tight">
                            NIK: {employee.nik}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">NIK belum diisi</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-role">{employee.jabatan}</span>
                  </td>
                  <td style={{ textAlign: "center" }}>
                    {employee.jenis_kelamin ? (
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          employee.jenis_kelamin.toLowerCase().includes("perempuan")
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-blue-50 text-blue-700 border border-blue-200"
                        }`}
                      >
                        {employee.jenis_kelamin}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="text-xs text-slate-600">
                    {employee.tempat_tanggal_lahir || "—"}
                  </td>
                  <td>
                    <span className="text-xs font-medium text-slate-700">
                      {employee.satuan_kerja || DEFAULT_SATUAN_KERJA}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-center gap-1">
                      {/* Lihat Detail (Read) */}
                      <button
                        className="btn-action"
                        style={{ color: "#2563EB" }}
                        aria-label={`Lihat detail ${employee.nama_lengkap}`}
                        onClick={() => setDetailEmployee(employee)}
                        title="Lihat detail lengkap"
                      >
                        <Eye size={15} strokeWidth={2} />
                      </button>

                      {/* Edit */}
                      <button
                        id={`btn-edit-${employee.id}`}
                        className="btn-action btn-edit"
                        aria-label={`Edit ${employee.nama_lengkap}`}
                        onClick={() => openEdit(employee)}
                        title="Ubah data"
                      >
                        <Pencil size={15} strokeWidth={2} />
                      </button>

                      {/* Delete */}
                      <button
                        id={`btn-delete-${employee.id}`}
                        className="btn-action btn-delete"
                        aria-label={`Hapus ${employee.nama_lengkap}`}
                        disabled={deletingId === employee.id}
                        onClick={() => handleDelete(employee)}
                        title="Hapus data"
                      >
                        {deletingId === employee.id ? (
                          <span className="btn-spinner" aria-hidden="true" />
                        ) : (
                          <Trash2 size={15} strokeWidth={2} />
                        )}
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!isLoading && !error && totalPages > 1 && (
          <div className="pagination" role="navigation" aria-label="Navigasi halaman">
            <button
              className="page-btn"
              disabled={activePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft size={16} />
            </button>
            {pageNumbers.map((num) => (
              <button
                key={num}
                className={`page-btn${num === activePage ? " active" : ""}`}
                onClick={() => setCurrentPage(num)}
                aria-current={num === activePage ? "page" : undefined}
              >
                {num}
              </button>
            ))}
            <button
              className="page-btn"
              disabled={activePage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Halaman berikutnya"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </motion.div>

      {/* ── Modal Form (Tambah / Edit) ───────────────────────────────── */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F172A]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Form pegawai alih daya"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSaving) closeForm();
          }}
        >
          <motion.div
            className="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white border border-[#D5DDF0] shadow-2xl"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {/* Header Tetap */}
            <div className="shrink-0 bg-gradient-to-r from-[#1E429F] to-[#3366CC] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  {editingEmployee ? (
                    <Pencil size={19} aria-hidden="true" />
                  ) : (
                    <UserPlus size={20} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold leading-tight truncate">
                    {editingEmployee ? "Edit Pegawai Alih Daya" : "Tambah Pegawai Alih Daya"}
                  </h2>
                  <p className="text-xs text-white/80 leading-tight mt-0.5 truncate">
                    {editingEmployee
                      ? "Perbarui informasi tenaga alih daya"
                      : "Lengkapi data pegawai alih daya baru"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
                aria-label="Tutup modal"
                onClick={closeForm}
                disabled={isSaving}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0" noValidate>
              {/* Isi Scrollable */}
              <div className="flex-1 overflow-y-auto bg-[#F5F7FB] p-4 sm:p-5 space-y-4">
                {feedback && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                      feedback.type === "error"
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    }`}
                    role="status"
                  >
                    {feedback.message}
                  </div>
                )}

                {/* Kartu 1: Identitas & Domisili */}
                <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                    <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                      <User size={15} aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-semibold text-[#191B22]">
                      Identitas &amp; Domisili
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="field-nama-alih-daya" className="block text-[13px] font-medium text-[#191B22] mb-1.5">
                        Nama Lengkap <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="field-nama-alih-daya"
                        name="nama_lengkap"
                        type="text"
                        className="w-full h-10 rounded-lg border border-[#D5DDF0] bg-white px-3 text-sm text-[#191B22] placeholder:text-slate-400 focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors"
                        value={form.nama_lengkap}
                        onChange={handleChange}
                        required
                        autoComplete="off"
                        placeholder="Masukkan nama lengkap"
                      />
                    </div>

                    <div>
                      <label htmlFor="field-nik-alih-daya" className="block text-[13px] font-medium text-[#191B22] mb-1.5">
                        NIK (Nomor Induk Kependudukan)
                      </label>
                      <input
                        id="field-nik-alih-daya"
                        name="nik"
                        type="text"
                        maxLength={16}
                        className="w-full h-10 rounded-lg border border-[#D5DDF0] bg-white px-3 text-sm text-[#191B22] placeholder:text-slate-400 focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors"
                        value={form.nik}
                        onChange={handleChange}
                        autoComplete="off"
                        placeholder="Contoh: 3201030401870004"
                      />
                    </div>

                    <div>
                      <label htmlFor="field-ttl-alih-daya" className="block text-[13px] font-medium text-[#191B22] mb-1.5">
                        Tempat, Tanggal Lahir
                      </label>
                      <input
                        id="field-ttl-alih-daya"
                        name="tempat_tanggal_lahir"
                        type="text"
                        className="w-full h-10 rounded-lg border border-[#D5DDF0] bg-white px-3 text-sm text-[#191B22] placeholder:text-slate-400 focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors"
                        value={form.tempat_tanggal_lahir}
                        onChange={handleChange}
                        autoComplete="off"
                        placeholder="Contoh: Bogor, 04 Juni 1995"
                      />
                    </div>

                    <div>
                      <label htmlFor="field-jk-alih-daya" className="block text-[13px] font-medium text-[#191B22] mb-1.5">
                        Jenis Kelamin
                      </label>
                      <select
                        id="field-jk-alih-daya"
                        name="jenis_kelamin"
                        className="w-full h-10 rounded-lg border border-[#D5DDF0] bg-white px-3 text-sm text-[#191B22] focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors"
                        value={form.jenis_kelamin}
                        onChange={handleChange}
                      >
                        <option value="Laki-Laki">Laki-Laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="field-alamat-alih-daya" className="block text-[13px] font-medium text-[#191B22] mb-1.5">
                        Alamat Domisili
                      </label>
                      <textarea
                        id="field-alamat-alih-daya"
                        name="alamat"
                        rows={2}
                        className="w-full min-h-[76px] rounded-lg border border-[#D5DDF0] bg-white px-3 py-2 text-sm text-[#191B22] placeholder:text-slate-400 focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors"
                        value={form.alamat}
                        onChange={handleChange}
                        placeholder="Alamat lengkap tempat tinggal"
                      />
                    </div>
                  </div>
                </div>

                {/* Kartu 2: Penempatan & Jabatan */}
                <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                    <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                      <Briefcase size={15} aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-semibold text-[#191B22]">
                      Penempatan &amp; Jabatan
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="field-jabatan-alih-daya" className="block text-[13px] font-medium text-[#191B22] mb-1.5">
                        Jabatan <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="field-jabatan-alih-daya"
                        name="jabatan"
                        type="text"
                        className="w-full h-10 rounded-lg border border-[#D5DDF0] bg-white px-3 text-sm text-[#191B22] placeholder:text-slate-400 focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors"
                        value={form.jabatan}
                        onChange={handleChange}
                        required
                        autoComplete="off"
                        placeholder="cth. Petugas Keamanan, Pengemudi, dll"
                      />
                    </div>

                    <div>
                      <label htmlFor="field-satuan-kerja" className="block text-[13px] font-medium text-[#191B22] mb-1.5">
                        Nama Perusahaan / Vendor
                      </label>
                      <input
                        id="field-satuan-kerja"
                        name="satuan_kerja"
                        type="text"
                        className="w-full h-10 rounded-lg border border-[#D5DDF0] bg-white px-3 text-sm text-[#191B22] placeholder:text-slate-400 focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors"
                        value={form.satuan_kerja}
                        onChange={handleChange}
                        autoComplete="off"
                        placeholder="cth. PT Terra Perkasa Mandiri"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Tetap */}
              <div className="shrink-0 bg-white border-t border-[#E2E6F0] px-5 sm:px-6 py-3.5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  className="h-10 px-4 rounded-lg border border-[#D5DDF0] bg-white text-sm font-semibold text-[#5A5E6B] hover:bg-[#F5F7FB] transition-colors disabled:opacity-50 cursor-pointer"
                  onClick={closeForm}
                  disabled={isSaving}
                >
                  Batal
                </button>
                <button
                  id="btn-simpan-alih-daya"
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#3366CC] hover:bg-[#2259BF] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
                  disabled={isSaving || !form.nama_lengkap.trim() || !form.jabatan.trim()}
                >
                  {isSaving ? (
                    <>
                      <span className="btn-spinner" aria-hidden="true" />
                      Menyimpan…
                    </>
                  ) : editingEmployee ? (
                    "Simpan Perubahan"
                  ) : (
                    "Simpan"
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ── Modal Detail Pegawai Alih Daya (Read) ─────────────────────── */}
      {detailEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F172A]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Detail pegawai alih daya"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailEmployee(null);
          }}
        >
          <motion.div
            className="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white border border-[#D5DDF0] shadow-2xl"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {/* Header Tetap */}
            <div className="shrink-0 bg-gradient-to-r from-[#1E429F] to-[#3366CC] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-full bg-white/15 ring-2 ring-white/40 text-white font-bold flex items-center justify-center text-base shrink-0">
                  {getInitials(detailEmployee.nama_lengkap)}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-white/75 leading-tight">
                    Pegawai Alih Daya
                  </p>
                  <h2 className="text-base sm:text-lg font-bold leading-tight truncate mt-0.5">
                    {detailEmployee.nama_lengkap}
                  </h2>
                  {detailEmployee.jabatan && (
                    <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white border border-white/25 whitespace-nowrap">
                      {detailEmployee.jabatan}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Tutup modal"
                onClick={() => setDetailEmployee(null)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Isi Scrollable */}
            <div className="flex-1 overflow-y-auto bg-[#F5F7FB] p-4 sm:p-5 space-y-4">
              {/* Kartu 1: Identitas & Domisili */}
              <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                  <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                    <User size={15} aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-semibold text-[#191B22]">
                    Identitas &amp; Domisili
                  </h3>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-[10px] bg-[#F5F7FD] border border-[#E6EBF7] px-3 py-2 min-w-0">
                    <dt className="text-[11px] font-semibold tracking-[0.25px] text-[#686F7D]">
                      NIK
                    </dt>
                    <dd className="text-[14px] leading-5 font-semibold text-[#191B22] tabular-nums mt-0.5 break-words">
                      {detailEmployee.nik || "-"}
                    </dd>
                  </div>
                  <div className="rounded-[10px] bg-[#F5F7FD] border border-[#E6EBF7] px-3 py-2 min-w-0">
                    <dt className="text-[11px] font-semibold tracking-[0.25px] text-[#686F7D]">
                      Jenis Kelamin
                    </dt>
                    <dd className="text-[14px] leading-5 font-semibold text-[#191B22] mt-0.5 break-words">
                      {detailEmployee.jenis_kelamin || "-"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2 rounded-[10px] bg-[#F5F7FD] border border-[#E6EBF7] px-3 py-2 min-w-0">
                    <dt className="text-[11px] font-semibold tracking-[0.25px] text-[#686F7D]">
                      Tempat, Tanggal Lahir
                    </dt>
                    <dd className="text-[14px] leading-5 font-semibold text-[#191B22] mt-0.5 break-words">
                      {detailEmployee.tempat_tanggal_lahir || "-"}
                    </dd>
                  </div>
                  <div className="sm:col-span-2 rounded-[10px] bg-[#F5F7FD] border border-[#E6EBF7] px-3 py-2 min-w-0">
                    <dt className="text-[11px] font-semibold tracking-[0.25px] text-[#686F7D]">
                      Alamat Domisili
                    </dt>
                    <dd className="text-[14px] leading-5 font-semibold text-[#191B22] mt-0.5 break-words">
                      {detailEmployee.alamat || "-"}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Kartu 2: Penempatan & Jabatan */}
              <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                  <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                    <Briefcase size={15} aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-semibold text-[#191B22]">
                    Penempatan &amp; Jabatan
                  </h3>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-[10px] bg-[#F5F7FD] border border-[#E6EBF7] px-3 py-2 min-w-0">
                    <dt className="text-[11px] font-semibold tracking-[0.25px] text-[#686F7D]">
                      Jabatan
                    </dt>
                    <dd className="text-[14px] leading-5 font-semibold text-[#191B22] mt-0.5 break-words">
                      {detailEmployee.jabatan || "-"}
                    </dd>
                  </div>
                  <div className="rounded-[10px] bg-[#F5F7FD] border border-[#E6EBF7] px-3 py-2 min-w-0">
                    <dt className="text-[11px] font-semibold tracking-[0.25px] text-[#686F7D]">
                      Perusahaan / Vendor
                    </dt>
                    <dd className="text-[14px] leading-5 font-semibold text-[#191B22] mt-0.5 break-words">
                      {detailEmployee.satuan_kerja || DEFAULT_SATUAN_KERJA}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Footer Tetap */}
            <div className="shrink-0 bg-white border-t border-[#E2E6F0] px-5 sm:px-6 py-3.5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                className="h-10 px-4 rounded-lg border border-[#D5DDF0] bg-white text-sm font-semibold text-[#5A5E6B] hover:bg-[#F5F7FB] transition-colors cursor-pointer"
                onClick={() => setDetailEmployee(null)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="h-10 px-5 rounded-lg bg-[#3366CC] hover:bg-[#2259BF] text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                onClick={() => {
                  const target = detailEmployee;
                  setDetailEmployee(null);
                  openEdit(target);
                }}
              >
                <Pencil size={14} aria-hidden="true" />
                Edit
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
