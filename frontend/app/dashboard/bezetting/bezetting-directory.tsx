"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  X,
  AlertTriangle,
} from "lucide-react";
import { Skeleton, SkeletonTableRow } from "../_components/skeleton";
import {
  ACCESS_TOKEN_KEY,
  createBezetting,
  deleteBezetting,
  getBezetting,
  updateBezetting,
  type BezettingInput,
  type BezettingItem,
} from "@/lib/api";
import {
  BEZETTING_BAGIAN_LIST,
  BEZETTING_DEFAULT_DATA,
} from "@/lib/bezettingData";

const ROWS_PER_PAGE = 25;
const LOCAL_FALLBACK_KEY = "pusbanglin_bezetting_fallback_v1";

type FormValues = {
  bagian: string;
  kategori: string;
  nama_jabatan: string;
  kelas_jabatan: string;
  b: string;
  k: string;
  selisih: string;
  autoCalcSelisih: boolean;
  keterangan: string;
};

function createEmptyForm(defaultBagian = BEZETTING_BAGIAN_LIST[0]): FormValues {
  return {
    bagian: defaultBagian,
    kategori: "Fungsional & Pelaksana",
    nama_jabatan: "",
    kelas_jabatan: "7",
    b: "0",
    k: "1",
    selisih: "-1",
    autoCalcSelisih: true,
    keterangan: "",
  };
}

function toFormValues(item: BezettingItem): FormValues {
  return {
    bagian: item.bagian,
    kategori: item.kategori || "Umum",
    nama_jabatan: item.nama_jabatan,
    kelas_jabatan: String(item.kelas_jabatan ?? 0),
    b: String(item.b ?? 0),
    k: String(item.k ?? 0),
    selisih: String(item.selisih ?? 0),
    autoCalcSelisih: item.selisih === (item.b ?? 0) - (item.k ?? 0),
    keterangan: item.keterangan || "",
  };
}

export default function BezettingDirectory() {
  const [items, setItems] = useState<BezettingItem[]>([]);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & Pagination
  const [selectedBagian, setSelectedBagian] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "kurang" | "cukup" | "lebih">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BezettingItem | null>(null);
  const [form, setForm] = useState<FormValues>(createEmptyForm());
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BezettingItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = () => {
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    setIsLoading(true);
    setError("");

    if (!token) {
      // Fallback ke data Excel jika belum ada token
      loadFallbackData();
      setIsLoading(false);
      return;
    }

    getBezetting(token)
      .then((data) => {
        if (data && data.length > 0) {
          setItems(data);
          setIsUsingFallback(false);
        } else {
          // Tabel ada tapi kosong -> tampilkan default
          loadFallbackData();
        }
      })
      .catch(() => {
        // Tabel belum dibuat di Supabase -> gunakan fallback data Excel
        loadFallbackData();
      })
      .finally(() => setIsLoading(false));
  };

  function loadFallbackData() {
    setIsUsingFallback(true);
    try {
      const stored = localStorage.getItem(LOCAL_FALLBACK_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setItems(BEZETTING_DEFAULT_DATA);
  }

  function persistFallback(nextItems: BezettingItem[]) {
    setItems(nextItems);
    try {
      localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(nextItems));
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback(null), 4500);
    return () => window.clearTimeout(id);
  }, [feedback]);

  // Hitung ringkasan per bagian
  const bagianSummaries = useMemo(() => {
    const bagianNames = Array.from(
      new Set([
        ...BEZETTING_BAGIAN_LIST,
        ...items.map((i) => i.bagian).filter(Boolean),
      ])
    );

    return bagianNames.map((bagian) => {
      const group = items.filter((i) => i.bagian === bagian);
      const totalB = group.reduce((acc, r) => acc + (Number(r.b) || 0), 0);
      const totalK = group.reduce((acc, r) => acc + (Number(r.k) || 0), 0);
      const totalKurang = group.reduce(
        (acc, r) => (r.selisih < 0 ? acc + Math.abs(r.selisih) : acc),
        0
      );
      const totalLebih = group.reduce(
        (acc, r) => (r.selisih > 0 ? acc + r.selisih : acc),
        0
      );
      const netSelisih = group.reduce((acc, r) => acc + (Number(r.selisih) || 0), 0);
      return {
        bagian,
        count: group.length,
        totalB,
        totalK,
        totalKurang,
        totalLebih,
        netSelisih,
      };
    });
  }, [items]);

  // Ringkasan keseluruhan (atau sesuai bagian yang dipilih)
  const overallMetrics = useMemo(() => {
    const scope =
      selectedBagian === "all"
        ? items
        : items.filter((i) => i.bagian === selectedBagian);

    const totalJabatan = scope.length;
    const totalB = scope.reduce((acc, r) => acc + (Number(r.b) || 0), 0);
    const totalK = scope.reduce((acc, r) => acc + (Number(r.k) || 0), 0);
    const totalKurang = scope.reduce(
      (acc, r) => (r.selisih < 0 ? acc + Math.abs(r.selisih) : acc),
      0
    );
    const totalLebih = scope.reduce(
      (acc, r) => (r.selisih > 0 ? acc + r.selisih : acc),
      0
    );

    return { totalJabatan, totalB, totalK, totalKurang, totalLebih };
  }, [items, selectedBagian]);

  // Filter rows
  const filtered = useMemo(() => {
    let result = [...items];

    if (selectedBagian !== "all") {
      result = result.filter((r) => r.bagian === selectedBagian);
    }

    if (statusFilter === "kurang") {
      result = result.filter((r) => r.selisih < 0);
    } else if (statusFilter === "cukup") {
      result = result.filter((r) => r.selisih === 0);
    } else if (statusFilter === "lebih") {
      result = result.filter((r) => r.selisih > 0);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (r) =>
          r.nama_jabatan.toLowerCase().includes(q) ||
          r.bagian.toLowerCase().includes(q) ||
          (r.kategori || "").toLowerCase().includes(q)
      );
    }

    return result;
  }, [items, selectedBagian, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const activePage = Math.min(page, totalPages);
  const pageStart = (activePage - 1) * ROWS_PER_PAGE;
  const visible = filtered.slice(pageStart, pageStart + ROWS_PER_PAGE);

  // CRUD Handlers
  function openCreate() {
    setEditingItem(null);
    setForm(
      createEmptyForm(
        selectedBagian !== "all"
          ? (selectedBagian as (typeof BEZETTING_BAGIAN_LIST)[number])
          : BEZETTING_BAGIAN_LIST[0]
      )
    );
    setIsFormOpen(true);
  }

  function openEdit(item: BezettingItem) {
    setEditingItem(item);
    setForm(toFormValues(item));
    setIsFormOpen(true);
  }

  function handleBKChange(field: "b" | "k", value: string) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (prev.autoCalcSelisih) {
        const numB = Number(field === "b" ? value : prev.b) || 0;
        const numK = Number(field === "k" ? value : prev.k) || 0;
        next.selisih = String(numB - numK);
      }
      return next;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.nama_jabatan.trim()) {
      setFeedback({ type: "error", message: "Nama jabatan wajib diisi." });
      return;
    }

    const input: BezettingInput = {
      bagian: form.bagian.trim(),
      kategori: form.kategori.trim() || "Umum",
      nama_jabatan: form.nama_jabatan.trim(),
      kelas_jabatan: Number(form.kelas_jabatan) || 0,
      b: Number(form.b) || 0,
      k: Number(form.k) || 0,
      selisih: Number(form.selisih) || 0,
      keterangan: form.keterangan.trim() || null,
    };

    setIsSaving(true);
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);

    if (isUsingFallback || !token) {
      if (editingItem) {
        const next = items.map((it) =>
          it.id === editingItem.id ? { ...it, ...input } : it
        );
        persistFallback(next);
        setFeedback({ type: "success", message: `Data "${input.nama_jabatan}" berhasil diperbarui.` });
      } else {
        const newItem: BezettingItem = {
          id: `local-${Date.now()}`,
          no_urut: items.filter((i) => i.bagian === input.bagian).length + 1,
          ...input,
          kategori: input.kategori || "Umum",
          selisih: input.selisih ?? input.b - input.k,
        };
        persistFallback([...items, newItem]);
        setFeedback({ type: "success", message: `Data "${input.nama_jabatan}" berhasil ditambahkan.` });
      }
      setIsSaving(false);
      setIsFormOpen(false);
      return;
    }

    try {
      if (editingItem) {
        const updated = await updateBezetting(token, editingItem.id, input);
        setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
        setFeedback({ type: "success", message: `Data "${updated.nama_jabatan}" berhasil diperbarui di Supabase.` });
      } else {
        const created = await createBezetting(token, input);
        setItems((prev) => [...prev, created]);
        setFeedback({ type: "success", message: `Data "${created.nama_jabatan}" berhasil disimpan ke Supabase.` });
      }
      setIsFormOpen(false);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal menyimpan data bezetting.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const token = sessionStorage.getItem(ACCESS_TOKEN_KEY);

    if (isUsingFallback || !token || deleteTarget.id.startsWith("default-") || deleteTarget.id.startsWith("local-")) {
      persistFallback(items.filter((i) => i.id !== deleteTarget.id));
      setFeedback({ type: "success", message: `Data "${deleteTarget.nama_jabatan}" berhasil dihapus.` });
      setDeleteTarget(null);
      setIsDeleting(false);
      return;
    }

    try {
      await deleteBezetting(token, deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setFeedback({ type: "success", message: `Data "${deleteTarget.nama_jabatan}" berhasil dihapus dari Supabase.` });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal menghapus data.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6 min-w-0 max-w-full w-full">
      {/* ── HEADER ── */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Link href="/dashboard" className="hover:text-[#2563EB] transition-colors">
              Beranda
            </Link>
            <ChevronRight size={13} className="text-slate-400" />
            <span>Data Kepegawaian</span>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="font-semibold text-slate-800">Bezetting Pegawai</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2.5">
            <Building2 className="text-[#2563EB]" size={28} />
            <span>Bezetting &amp; Kebutuhan Pegawai</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Pemetaan keadaan sekarang (B), kebutuhan (K), serta kekurangan/kelebihan (+/-) per bagian Pusbanglin 2026.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus size={15} />
            Tambah Jabatan
          </button>

          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200/90 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs cursor-pointer"
          >
            <RefreshCw size={14} className={`text-slate-600 ${isLoading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>
        </div>
      </header>

      {/* ── FEEDBACK TOAST ── */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs sm:text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
          role="status"
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle size={16} className="text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── INFO LEGEND & SUPABASE STATUS ── */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs sm:text-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5 font-medium">
          <Info size={18} className="text-[#2563EB] shrink-0" />
          <span>
            <strong>Keterangan:</strong> <strong>B</strong> = Bezetting (Keadaan Sekarang) &bull;{" "}
            <strong>K</strong> = Kebutuhan (Butuh) &bull;{" "}
            <strong>+/-</strong> = Selisih (Negatif = Kurang, Positif = Lebih, 0 = Cukup/Sesuai).
          </span>
        </div>
        {isUsingFallback && (
          <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-3 py-1 rounded-lg border border-amber-200 shrink-0">
            Mode Data Excel (Jalankan SQL migrasi di Supabase untuk sinkronisasi DB)
          </span>
        )}
      </div>

      {/* ── RINGKASAN OVERALL (KEADAAN, BUTUH, KURANG, LEBIH) ── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Keadaan Sekarang (B)
            </span>
            <span className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Users size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-[#0F172A]">
              {isLoading ? <Skeleton className="h-7 w-12" /> : overallMetrics.totalB}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Dari {overallMetrics.totalJabatan} formasi jabatan
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Total Kebutuhan (K)
            </span>
            <span className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Building2 size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-indigo-700">
              {isLoading ? <Skeleton className="h-7 w-12" /> : overallMetrics.totalK}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Target kebutuhan pegawai
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setStatusFilter(statusFilter === "kurang" ? "all" : "kurang");
            setPage(1);
          }}
          className={`text-left rounded-2xl border p-4 shadow-2xs transition-all cursor-pointer ${
            statusFilter === "kurang"
              ? "bg-rose-600 text-white border-rose-600 shadow-md ring-2 ring-rose-500/25"
              : "bg-white border-slate-200/80 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                statusFilter === "kurang" ? "text-rose-100" : "text-rose-600"
              }`}
            >
              Total Kekurangan (-)
            </span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                statusFilter === "kurang" ? "bg-white/20 text-white" : "bg-rose-50 text-rose-600"
              }`}
            >
              <TrendingDown size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-extrabold ${statusFilter === "kurang" ? "text-white" : "text-rose-700"}`}>
              {isLoading ? <Skeleton className="h-7 w-12" /> : `-${overallMetrics.totalKurang}`}
            </div>
            <p className={`text-[11px] mt-0.5 ${statusFilter === "kurang" ? "text-rose-100" : "text-slate-400"}`}>
              Klik untuk filter jabatan kurang
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter(statusFilter === "lebih" ? "all" : "lebih");
            setPage(1);
          }}
          className={`text-left rounded-2xl border p-4 shadow-2xs transition-all cursor-pointer ${
            statusFilter === "lebih"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/25"
              : "bg-white border-slate-200/80 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                statusFilter === "lebih" ? "text-emerald-100" : "text-emerald-600"
              }`}
            >
              Total Kelebihan (+)
            </span>
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                statusFilter === "lebih" ? "bg-white/20 text-white" : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <TrendingUp size={16} />
            </span>
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-extrabold ${statusFilter === "lebih" ? "text-white" : "text-emerald-700"}`}>
              {isLoading ? <Skeleton className="h-7 w-12" /> : `+${overallMetrics.totalLebih}`}
            </div>
            <p className={`text-[11px] mt-0.5 ${statusFilter === "lebih" ? "text-emerald-100" : "text-slate-400"}`}>
              Klik untuk filter jabatan lebih
            </p>
          </div>
        </button>
      </section>

      {/* ── REKAP PER BAGIAN (PILIH BAGIAN) ── */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Ringkasan Kebutuhan &amp; Kekurangan per Bagian
          </h2>
          {selectedBagian !== "all" && (
            <button
              type="button"
              onClick={() => {
                setSelectedBagian("all");
                setPage(1);
              }}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Tampilkan Semua Bagian
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {bagianSummaries.map((bSum) => {
            const isActive = selectedBagian === bSum.bagian;
            return (
              <button
                key={bSum.bagian}
                type="button"
                onClick={() => {
                  setSelectedBagian(isActive ? "all" : bSum.bagian);
                  setPage(1);
                }}
                className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
                    : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 shadow-2xs"
                }`}
              >
                <div className="font-bold text-xs sm:text-sm truncate" title={bSum.bagian}>
                  {bSum.bagian}
                </div>
                <div className={`text-[11px] mt-0.5 ${isActive ? "text-blue-100" : "text-slate-400"}`}>
                  {bSum.count} jabatan terdata
                </div>

                <div className="mt-3 pt-2.5 border-t border-current/10 grid grid-cols-3 gap-1 text-center">
                  <div>
                    <div className={`text-[10px] uppercase ${isActive ? "text-blue-100" : "text-slate-400"}`}>
                      Keadaan (B)
                    </div>
                    <div className="font-extrabold text-sm">{bSum.totalB}</div>
                  </div>
                  <div>
                    <div className={`text-[10px] uppercase ${isActive ? "text-blue-100" : "text-slate-400"}`}>
                      Butuh (K)
                    </div>
                    <div className="font-extrabold text-sm">{bSum.totalK}</div>
                  </div>
                  <div>
                    <div className={`text-[10px] uppercase ${isActive ? "text-blue-100" : "text-slate-400"}`}>
                      Kurang
                    </div>
                    <div
                      className={`font-extrabold text-sm ${
                        isActive
                          ? "text-white"
                          : bSum.totalKurang > 0
                          ? "text-rose-600"
                          : "text-emerald-600"
                      }`}
                    >
                      -{bSum.totalKurang}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── TOOLBAR FILTER ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama jabatan, bagian, atau kategori..."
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

          <div className="md:col-span-4">
            <select
              value={selectedBagian}
              onChange={(e) => {
                setSelectedBagian(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all text-slate-700 cursor-pointer"
            >
              <option value="all">Semua Bagian</option>
              {bagianSummaries.map((b) => (
                <option key={b.bagian} value={b.bagian}>
                  {b.bagian}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all text-slate-700 cursor-pointer"
            >
              <option value="all">Semua Status (+/-)</option>
              <option value="kurang">Kurang (&lt; 0)</option>
              <option value="cukup">Cukup / Sesuai (0)</option>
              <option value="lebih">Lebih (&gt; 0)</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── TABEL BEZETTING ── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden min-w-0 max-w-full w-full">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50/90 border-b border-slate-200/80 text-xs text-slate-500 flex-wrap gap-2">
          <div className="font-semibold text-slate-700 flex items-center gap-2">
            <span>Daftar Formasi Jabatan &amp; Bezetting</span>
            <span className="text-2xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
              {filtered.length} Jabatan
            </span>
          </div>
          {error && <span className="text-rose-600 font-medium">{error}</span>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50/60 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-3.5 text-center w-12">No</th>
                <th className="py-3 px-4">Nama Jabatan</th>
                <th className="py-3 px-4">Bagian / Unit</th>
                <th className="py-3 px-3 text-center w-16">KLS</th>
                <th className="py-3 px-3 text-center w-20" title="Bezetting (Keadaan Sekarang)">B</th>
                <th className="py-3 px-3 text-center w-20" title="Kebutuhan (Butuh)">K</th>
                <th className="py-3 px-3 text-center w-20">+ / -</th>
                <th className="py-3 px-4 text-center w-32">Status</th>
                <th className="py-3 px-4 text-center w-24">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={9} hasAvatar={false} />
                ))
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Tidak ada data formasi jabatan yang cocok.
                  </td>
                </tr>
              ) : (
                visible.map((row, idx) => {
                  const selisih = Number(row.selisih) || 0;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3.5 text-center font-medium text-slate-400 text-xs">
                        {pageStart + idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 text-xs sm:text-sm">
                          {row.nama_jabatan}
                        </div>
                        {row.keterangan && (
                          <div className="text-[11px] text-slate-400 mt-0.5">{row.keterangan}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs font-medium text-slate-700">{row.bagian}</div>
                        <div className="text-[10.5px] text-slate-400">{row.kategori}</div>
                      </td>
                      <td className="py-3 px-3 text-center font-semibold text-slate-600">
                        {row.kelas_jabatan}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-800">
                        {row.b}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-indigo-700">
                        {row.k}
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold">
                        <span
                          className={
                            selisih < 0
                              ? "text-rose-600"
                              : selisih > 0
                              ? "text-emerald-600"
                              : "text-slate-600"
                          }
                        >
                          {selisih > 0 ? `+${selisih}` : selisih}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {selisih < 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Kurang {Math.abs(selisih)}
                          </span>
                        ) : selisih > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Lebih {selisih}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            Sesuai (0)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                            title="Ubah data"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Hapus data"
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
              Menampilkan {visible.length} dari {filtered.length} formasi
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={activePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-2.5 py-1 text-slate-700 font-semibold">
                {activePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={activePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── MODAL TAMBAH / EDIT ── */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) setIsFormOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/80">
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                {editingItem ? "Ubah Data Bezetting" : "Tambah Formasi Bezetting"}
              </h3>
              <button
                type="button"
                onClick={() => !isSaving && setIsFormOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bagian / Unit Kerja *
                  </label>
                  <select
                    value={form.bagian}
                    onChange={(e) => setForm({ ...form, bagian: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  >
                    {BEZETTING_BAGIAN_LIST.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori Jabatan
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  >
                    <option value="Struktural">Struktural</option>
                    <option value="Jabatan Fungsional">Jabatan Fungsional</option>
                    <option value="Jabatan Pelaksana">Jabatan Pelaksana</option>
                    <option value="Fungsional & Pelaksana">Fungsional &amp; Pelaksana</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Jabatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nama_jabatan}
                    onChange={(e) => setForm({ ...form, nama_jabatan: e.target.value })}
                    placeholder="Contoh: Arsiparis Penyelia"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kelas (KLS)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.kelas_jabatan}
                    onChange={(e) => setForm({ ...form, kelas_jabatan: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keadaan (B)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.b}
                    onChange={(e) => handleBKChange("b", e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kebutuhan (K)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.k}
                    onChange={(e) => handleBKChange("k", e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Selisih (+/-)
                  </label>
                  <input
                    type="number"
                    value={form.selisih}
                    disabled={form.autoCalcSelisih}
                    onChange={(e) => setForm({ ...form, selisih: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold disabled:opacity-70"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.autoCalcSelisih}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setForm((prev) => ({
                      ...prev,
                      autoCalcSelisih: checked,
                      selisih: checked
                        ? String((Number(prev.b) || 0) - (Number(prev.k) || 0))
                        : prev.selisih,
                    }));
                  }}
                />
                <span>Hitung +/- otomatis (B - K)</span>
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan (Opsional)
                </label>
                <input
                  type="text"
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  placeholder="Catatan tambahan..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer"
                >
                  {isSaving ? "Menyimpan..." : editingItem ? "Simpan Perubahan" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL KONFIRMASI HAPUS ── */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setDeleteTarget(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Hapus Formasi Jabatan?</h3>
                <p className="text-xs text-slate-500">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              Hapus <strong>{deleteTarget.nama_jabatan}</strong> dari bagian{" "}
              <strong>{deleteTarget.bagian}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
