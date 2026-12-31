"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Trash2,
  X,
  RefreshCw,
  Users,
  UserCheck,
  UserPlus,
  User,
  Briefcase,
  Award,
  FileText,
  GraduationCap,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Skeleton, SkeletonTableRow } from "../_components/skeleton";
import {
  ACCESS_TOKEN_KEY,
  createEmployee as createEmployeeRequest,
  deleteEmployee as deleteEmployeeRequest,
  getEmployeeById,
  getEmployees,
  updateEmployee as updateEmployeeRequest,
  type ApiEmployee,
  type EmployeeInput,
} from "@/lib/api";
import { formatIndonesianDate } from "@/lib/employee-date";
import { getLocalEmployeePhoto } from "@/lib/employeePhotos";

const EMPLOYEES_PER_PAGE = 25;

type EmployeeFormValues = {
  nama_lengkap: string;
  nip: string;
  email: string;
  jabatan: string;
  jenis_jabatan: string;
  tim_kerja: string;
  status: string;
  keterangan: string;
  pangkat_golongan: string;
  tmt_golongan: string;
  tmt_cpns: string;
  tmt_kgb_terakhir: string;
  kgb_selanjutnya: string;
  jenjang_pendidikan: string;
  jurusan_pendidikan: string;
  jenis_kelamin: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  nomor_ktp: string;
  nomor_ponsel: string;
};

const employeeFormFields: Array<{
  key: keyof EmployeeFormValues;
  label: string;
  type?: "email" | "date";
  required?: boolean;
}> = [
  { key: "nama_lengkap", label: "Nama lengkap", required: true },
  { key: "nip", label: "NIP", required: true },
  { key: "email", label: "Email", type: "email" },
  { key: "nomor_ponsel", label: "Nomor ponsel" },
  { key: "jabatan", label: "Jabatan" },
  { key: "jenis_jabatan", label: "Jenis jabatan" },
  { key: "tim_kerja", label: "Tim kerja" },
  { key: "status", label: "Status" },
  { key: "keterangan", label: "Keterangan" },
  { key: "pangkat_golongan", label: "Pangkat / golongan" },
  { key: "tmt_golongan", label: "TMT golongan", type: "date" },
  { key: "tmt_cpns", label: "TMT CPNS", type: "date" },
  { key: "tmt_kgb_terakhir", label: "TMT KGB terakhir", type: "date" },
  { key: "kgb_selanjutnya", label: "KGB selanjutnya", type: "date" },
  { key: "jenjang_pendidikan", label: "Jenjang pendidikan" },
  { key: "jurusan_pendidikan", label: "Jurusan pendidikan" },
  { key: "jenis_kelamin", label: "Jenis kelamin" },
  { key: "tempat_lahir", label: "Tempat lahir" },
  { key: "tanggal_lahir", label: "Tanggal lahir", type: "date" },
  { key: "nomor_ktp", label: "Nomor KTP" },
];

function createEmptyEmployeeForm(): EmployeeFormValues {
  return {
    nama_lengkap: "",
    nip: "",
    email: "",
    jabatan: "",
    jenis_jabatan: "",
    tim_kerja: "",
    status: "",
    keterangan: "Aktif",
    pangkat_golongan: "",
    tmt_golongan: "",
    tmt_cpns: "",
    tmt_kgb_terakhir: "",
    kgb_selanjutnya: "",
    jenjang_pendidikan: "",
    jurusan_pendidikan: "",
    jenis_kelamin: "",
    tempat_lahir: "",
    tanggal_lahir: "",
    nomor_ktp: "",
    nomor_ponsel: "",
  };
}

function formatTimKerja(value?: string | null): string {
  if (!value) return "—";
  const trimmed = value.trim();
  if (trimmed === "TU") return "Tata Usaha";
  if (trimmed === "KI") return "Perkamusan dan Peristilahan";
  if (trimmed === "Molin") return "Pemodernan dan Pelindungan";
  return trimmed;
}

function normalizeTimKerjaForm(value?: string | null): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (trimmed === "TU") return "Tata Usaha";
  if (trimmed === "KI") return "Perkamusan dan Peristilahan";
  if (trimmed === "Molin") return "Pemodernan dan Pelindungan";
  return trimmed;
}

function formatPhoneNumber(phone?: string | null): string {
  if (!phone) return "—";
  const trimmed = phone.trim();
  if (trimmed.startsWith("8")) {
    return "0" + trimmed;
  }
  return trimmed;
}

function normalizePhoneNumber(phone?: string | null): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  if (!trimmed) return null;
  // Strip leading 0 so stored value always starts with 8 (matches DB convention)
  if (trimmed.startsWith("08")) {
    return trimmed.slice(1);
  }
  return trimmed;
}

/**
 * Menentukan jenis jabatan secara otomatis dari nama jabatan.
 * Mengembalikan "Fungsional", "Struktural", atau "Pelaksana".
 *
 * Aturan (prioritas dari atas):
 * 1. Struktural: Kepala Pusat, Kepala Bidang, Kepala Sub/Subbagian
 * 2. Fungsional: mengandung kata level (Utama, Madya, Muda, Pertama, Penyelia,
 *    Mahir, Terampil, Pemula) ATAU nama jabatan fungsional tertentu
 * 3. Pelaksana: selain kedua di atas
 */
function inferJenisJabatan(jabatan: string): string {
  const j = jabatan.toLowerCase().trim();
  if (!j) return "";

  // ── 1. Struktural ─────────────────────────────────────────────
  if (
    j.includes("kepala pusat") ||
    j.includes("kepala bidang") ||
    j.includes("kepala sub") ||
    j.includes("kasubbag") ||
    j.includes("subbagian")
  ) {
    return "Struktural";
  }

  // ── 2. Fungsional – level kata (word-boundary sensitive) ───────
  // Kata-kata ini biasanya muncul di akhir / tengah nama jabatan fungsional ASN
  const levelWords = [
    "utama",
    "madya",
    "muda",
    "pertama",
    "penyelia",
    "mahir",
    "terampil",
    "pemula",
  ];
  for (const kw of levelWords) {
    // Cocokkan sebagai kata utuh (didahului/diikuti spasi, awal/akhir string, atau tanda baca)
    if (new RegExp(`(^|\\s)${kw}(\\s|$)`, "i").test(j)) return "Fungsional";
  }

  // ── 3. Fungsional – nama jabatan khas fungsional ────────────────
  const fungsionalPrefixes = [
    "widyabasa",
    "widyaiswara",
    "arsiparis",
    "pranata",
    "analis",
    "perencana",
    "peneliti",
    "pengembang teknologi",
    "auditor",
    "dokter",
    "apoteker",
    "perawat",
    "bidan",
    "sanitarian",
    "instruktur",
    "lektor",
    "pustakawan",
    "statistisi",
    "aktuaris",
    "diplomat",
    "jaksa",
    "hakim",
    "konselor",
    "penyuluh",
    "pengawas",
    "inspektur",
  ];
  for (const prefix of fungsionalPrefixes) {
    if (j.includes(prefix)) return "Fungsional";
  }

  // ── 4. Default: Pelaksana ───────────────────────────────────────
  return "Pelaksana";
}

function parseStatusAndKeterangan(rawStatus?: string | null, rawKeterangan?: string | null) {
  let status = rawStatus ? rawStatus.trim() : "";
  let keterangan = rawKeterangan ? rawKeterangan.trim() : "";

  // Normalisasi jika keterangan berisi "Cuti di Luar Tanggungan Negara"
  if (keterangan && /cuti di luar tanggungan negara/i.test(keterangan)) {
    keterangan = "CLTN";
  }

  // Jika keterangan kosong / strip, periksa apakah rawStatus memuat status keterangan dalam tanda kurung
  if (!keterangan || keterangan === "—") {
    if (rawStatus) {
      const match = rawStatus.match(
        /^(.*?)\s*[\(\-\[]\s*(Tugas Belajar|Cuti di Luar Tanggungan Negara|CLTN|Pensiun)\s*[\)\]]?$/i,
      );
      if (match) {
        status = match[1].trim();
        const matchedKet = match[2].trim();
        keterangan = /cuti di luar tanggungan negara/i.test(matchedKet) ? "CLTN" : matchedKet;
      }
    }
  }

  // Jika tidak ada keterangan, jadikan statusnya / keterangannya "Aktif"
  if (!keterangan || keterangan === "—" || keterangan.trim() === "") {
    keterangan = "Aktif";
  }

  return { status: status || "—", keterangan };
}

function getKeteranganBadgeClass(keterangan?: string | null): string {
  const lower = (keterangan || "").toLowerCase();
  if (lower.includes("tugas")) return "keterangan-tugas";
  if (lower.includes("cltn") || lower.includes("cuti")) return "keterangan-cuti";
  if (lower.includes("pensiun")) return "keterangan-pensiun";
  return "keterangan-aktif";
}

function toEmployeeForm(employee: ApiEmployee): EmployeeFormValues {
  const dateValue = (value?: string | null) => value?.slice(0, 10) || "";
  const { status, keterangan } = parseStatusAndKeterangan(
    employee.status,
    employee.keterangan,
  );

  // jenis_jabatan: gunakan yang ada di DB, jika kosong auto-detect dari jabatan
  const storedJenisJabatan = employee.jenis_jabatan || "";
  const autoJenisJabatan = !storedJenisJabatan && employee.jabatan
    ? inferJenisJabatan(employee.jabatan)
    : storedJenisJabatan;

  return {
    nama_lengkap: employee.nama_lengkap || employee.nama || "",
    nip: employee.nip || "",
    email: employee.email || "",
    jabatan: employee.jabatan || "",
    jenis_jabatan: autoJenisJabatan,
    tim_kerja: normalizeTimKerjaForm(employee.tim_kerja),
    status: status === "—" ? "" : status,
    keterangan: keterangan === "—" ? "Aktif" : (keterangan || "Aktif"),
    pangkat_golongan: employee.pangkat_golongan || "",
    tmt_golongan: dateValue(employee.tmt_golongan),
    tmt_cpns: dateValue(employee.tmt_cpns),
    tmt_kgb_terakhir: dateValue(employee.tmt_kgb_terakhir),
    kgb_selanjutnya: dateValue(employee.kgb_selanjutnya),
    jenjang_pendidikan: employee.jenjang_pendidikan || "",
    jurusan_pendidikan: employee.jurusan_pendidikan || "",
    jenis_kelamin: employee.jenis_kelamin || "",
    tempat_lahir: employee.tempat_lahir || "",
    tanggal_lahir: dateValue(employee.tanggal_lahir),
    nomor_ktp: employee.nomor_ktp || "",
    nomor_ponsel: employee.nomor_ponsel
      ? employee.nomor_ponsel.trim().startsWith("8")
        ? "0" + employee.nomor_ponsel.trim()
        : employee.nomor_ponsel.trim()
      : "",
  };
}

function toEmployeeInput(values: EmployeeFormValues): EmployeeInput {
  const optionalValue = (value: string) => value.trim() || null;
  const namaLengkap = values.nama_lengkap.trim();

  return {
    nama_lengkap: namaLengkap,
    nama: namaLengkap,
    nip: values.nip.trim(),
    email: optionalValue(values.email),
    jabatan: optionalValue(values.jabatan),
    jenis_jabatan: optionalValue(values.jenis_jabatan),
    tim_kerja: optionalValue(normalizeTimKerjaForm(values.tim_kerja)),
    status: optionalValue(values.status),
    keterangan: values.keterangan?.trim() || "Aktif",
    pangkat_golongan: optionalValue(values.pangkat_golongan),
    tmt_golongan: optionalValue(values.tmt_golongan),
    tmt_cpns: optionalValue(values.tmt_cpns),
    tmt_kgb_terakhir: optionalValue(values.tmt_kgb_terakhir),
    kgb_selanjutnya: optionalValue(values.kgb_selanjutnya),
    jenjang_pendidikan: optionalValue(values.jenjang_pendidikan),
    jurusan_pendidikan: optionalValue(values.jurusan_pendidikan),
    jenis_kelamin: optionalValue(values.jenis_kelamin),
    tempat_lahir: optionalValue(values.tempat_lahir),
    tanggal_lahir: optionalValue(values.tanggal_lahir),
    nomor_ktp: optionalValue(values.nomor_ktp),
    nomor_ponsel: normalizePhoneNumber(values.nomor_ponsel),
  };
}

type EmployeeRow = {
  key: string;
  recordId: string;
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
  keterangan: string;
  joined: string;
  initials: string;
  profileImage: string | null;
};

function toEmployeeRow(employee: ApiEmployee, index: number): EmployeeRow {
  const name =
    employee.nama_lengkap || employee.nama || "Nama belum diisi";

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const { status, keterangan } = parseStatusAndKeterangan(
    employee.status || employee.jenis_jabatan,
    employee.keterangan,
  );

  return {
    key: String(employee.id ?? employee.nip ?? employee.no ?? index),
    recordId: employee.id == null ? "" : String(employee.id),
    id: String(employee.nip ?? employee.id ?? employee.no ?? "—"),
    name,
    email: employee.email || "—",
    role: employee.jabatan || employee.jenis_jabatan || "—",
    department: formatTimKerja(employee.tim_kerja),
    status: status || "—",
    keterangan: keterangan || "Aktif",
    joined: employee.tmt_golongan || "—",
    initials: initials || "?",
    profileImage: employee.profile_image || getLocalEmployeePhoto(employee) || null,
  };
}

function EmployeeListAvatar({
  imageUrl,
  employee,
  name,
  initials,
}: {
  imageUrl?: string | null;
  employee?: ApiEmployee | EmployeeRow | null;
  name: string;
  initials: string;
}) {
  const localPhoto = getLocalEmployeePhoto(employee as any);
  const initialUrl = imageUrl || (employee as any)?.profile_image || (employee as any)?.profileImage || localPhoto;
  const [currentUrl, setCurrentUrl] = useState<string | null>(initialUrl);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setCurrentUrl(initialUrl);
    setImageFailed(false);
  }, [initialUrl]);

  const handleImageError = () => {
    if (currentUrl && localPhoto && currentUrl !== localPhoto) {
      setCurrentUrl(localPhoto);
    } else {
      setImageFailed(true);
    }
  };

  if (!currentUrl || imageFailed) {
    return (
      <span aria-hidden="true" className="employees-initials">
        {initials}
      </span>
    );
  }

  return (
    <Image
      alt={`Foto profil ${name}`}
      className="employees-initials employees-profile-image"
      height={36}
      onError={handleImageError}
      src={currentUrl}
      unoptimized
      width={36}
    />
  );
}

function EmployeeProfileAvatar({
  employee,
}: {
  employee?: ApiEmployee | null;
}) {
  const localPhoto = getLocalEmployeePhoto(employee);
  const initialSrc = employee?.profile_image || localPhoto;
  const [src, setSrc] = useState<string | null>(initialSrc);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setSrc(initialSrc);
    setImageFailed(false);
  }, [initialSrc]);

  const handleImageError = () => {
    if (src && localPhoto && src !== localPhoto) {
      setSrc(localPhoto);
    } else {
      setImageFailed(true);
    }
  };

  const name = employee?.nama_lengkap || employee?.nama || "Pegawai";

  if (!src || imageFailed) {
    return (
      <span className="employee-profile-photo" aria-label="Foto profil pegawai">
        <span>{getProfileInitials(name)}</span>
      </span>
    );
  }

  return (
    <span className="employee-profile-photo" aria-label="Foto profil pegawai">
      <Image
        alt={`Foto ${name}`}
        className="employee-profile-photo-image"
        height={80}
        onError={handleImageError}
        src={src}
        unoptimized
        width={80}
      />
    </span>
  );
}

function getProfileInitials(name: string) {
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

export default function EmployeeDirectory() {
  const shouldReduceMotion = useReducedMotion();

  const [employees, setEmployees] = useState<ApiEmployee[]>([]);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState("all");
  const [keteranganFilter, setKeteranganFilter] = useState("all");
  const [role, setRole] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [selectedProfile, setSelectedProfile] =
    useState<ApiEmployee | null>(null);

  const [profileImageError, setProfileImageError] = useState(false);

  const [isEmployeeFormOpen, setIsEmployeeFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] =
    useState<ApiEmployee | null>(null);

  const [employeeForm, setEmployeeForm] =
    useState<EmployeeFormValues>(createEmptyEmployeeForm);

  const [isSavingEmployee, setIsSavingEmployee] = useState(false);
  const [deletingEmployeeId, setDeletingEmployeeId] =
    useState<string | null>(null);

  const [mutationFeedback, setMutationFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fetchEmployees = () => {
    const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);

    if (!accessToken) {
      setError("Silakan masuk untuk melihat data karyawan.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    getEmployees(accessToken)
      .then((data) => {
        setEmployees(data);
      })
      .catch((fetchError: unknown) => {
        if (
          fetchError instanceof DOMException &&
          fetchError.name === "AbortError"
        ) {
          return;
        }

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Gagal mengambil data karyawan.",
        );
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (!isProfileOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [isProfileOpen]);

  useEffect(() => {
    if (!isEmployeeFormOpen || isSavingEmployee) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsEmployeeFormOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [isEmployeeFormOpen, isSavingEmployee]);

  const employeeRows = useMemo(
    () =>
      employees
        .map(toEmployeeRow)
        .sort((a, b) => (a.name || "").localeCompare(b.name || "", "id-ID", { sensitivity: "base" })),
    [employees],
  );

  const departments = useMemo(
    () =>
      [
        ...new Set(
          employeeRows
            .map((employee) => employee.department)
            .filter((value) => value !== "—"),
        ),
      ].sort(),
    [employeeRows],
  );

  const statuses = useMemo(
    () =>
      [
        ...new Set(
          employeeRows
            .map((employee) => employee.status)
            .filter((value) => value !== "—"),
        ),
      ].sort(),
    [employeeRows],
  );

  const keteranganOptions = useMemo(
    () =>
      [
        ...new Set(
          employeeRows
            .map((employee) => employee.keterangan)
            .filter((value) => value && value !== "—"),
        ),
      ].sort(),
    [employeeRows],
  );

  const roles = useMemo(
    () =>
      [
        ...new Set(
          employeeRows
            .map((employee) => employee.role)
            .filter((value) => value !== "—"),
        ),
      ].sort(),
    [employeeRows],
  );

  const filteredEmployees = employeeRows.filter((employee) => {
    const searchable =
      `${employee.name} ${employee.id} ${employee.email} ${employee.role} ${employee.department} ${employee.status} ${employee.keterangan}`.toLowerCase();

    return (
      searchable.includes(query.trim().toLowerCase()) &&
      (department === "all" || employee.department === department) &&
      (status === "all" || employee.status === status) &&
      (keteranganFilter === "all" || employee.keterangan === keteranganFilter) &&
      (role === "all" || employee.role === role)
    );
  });

  const totalPages = Math.ceil(
    filteredEmployees.length / EMPLOYEES_PER_PAGE,
  );

  const activePage = Math.min(
    currentPage,
    Math.max(totalPages, 1),
  );

  const firstEmployeeIndex =
    (activePage - 1) * EMPLOYEES_PER_PAGE;

  const visibleEmployees = filteredEmployees.slice(
    firstEmployeeIndex,
    firstEmployeeIndex + EMPLOYEES_PER_PAGE,
  );

  const firstVisiblePage = Math.max(
    1,
    Math.min(activePage - 2, totalPages - 4),
  );

  const lastVisiblePage = Math.min(
    totalPages,
    firstVisiblePage + 4,
  );

  const pageNumbers: number[] = [];

  for (
    let pageNumber = firstVisiblePage;
    pageNumber <= lastVisiblePage;
    pageNumber += 1
  ) {
    pageNumbers.push(pageNumber);
  }

  const filtersActive =
    query.trim() !== "" ||
    department !== "all" ||
    status !== "all" ||
    keteranganFilter !== "all" ||
    role !== "all";

  const employmentType = (employee: EmployeeRow) =>
    employee.status.toLowerCase();

  const permanentCount = employeeRows.filter((employee) =>
    /tetap|pns|pppk/.test(employmentType(employee)),
  ).length;

  const contractCount = employeeRows.filter((employee) =>
    /kontrak|pkwt/.test(employmentType(employee)),
  ).length;

  const internCount = employeeRows.filter((employee) =>
    /magang|intern/.test(employmentType(employee)),
  ).length;

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 8,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.32,
        ease: "easeOut" as const,
      },
    },
  };

  const employeeStats = [
    {
      label: "Total Karyawan",
      value: String(employeeRows.length),
      subtitle: "Pegawai aktif terpantau",
      icon: Users,
      highlight: true,
    },
    {
      label: "Pegawai Tetap",
      value: String(permanentCount),
      subtitle: "Status PNS / ASN tetap",
      icon: UserCheck,
      highlight: false,
    },
    {
      label: "Kontrak (PKWT)",
      value: String(contractCount),
      subtitle: "Perjanjian kerja waktu tertentu",
      icon: FileText,
      highlight: false,
    },
    {
      label: "Magang & Internship",
      value: String(internCount),
      subtitle: "Peserta magang & PKL aktif",
      icon: GraduationCap,
      highlight: false,
    },
  ];

  function resetFilters() {
    setQuery("");
    setDepartment("all");
    setStatus("all");
    setKeteranganFilter("all");
    setRole("all");
    setCurrentPage(1);
  }

  function openCreateForm() {
    setEditingEmployee(null);
    setEmployeeForm(createEmptyEmployeeForm());
    setMutationFeedback(null);
    setIsEmployeeFormOpen(true);
  }

  function openEditForm(row: EmployeeRow) {
    const employee = employees.find(
      (item) => String(item.id) === row.recordId,
    );

    if (!row.recordId || !employee) {
      setMutationFeedback({
        type: "error",
        message:
          "ID database karyawan tidak tersedia untuk diubah.",
      });
      return;
    }

    setEditingEmployee(employee);
    setEmployeeForm(toEmployeeForm(employee));
    setMutationFeedback(null);
    setIsEmployeeFormOpen(true);
  }

  async function saveEmployee(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const accessToken =
      sessionStorage.getItem(ACCESS_TOKEN_KEY);

    if (!accessToken) {
      setMutationFeedback({
        type: "error",
        message:
          "Sesi login tidak tersedia. Silakan masuk kembali.",
      });
      return;
    }

    setIsSavingEmployee(true);
    setMutationFeedback(null);

    try {
      const payload = toEmployeeInput(employeeForm);

      if (editingEmployee?.id != null) {
        const updatedEmployee =
          await updateEmployeeRequest(
            accessToken,
            String(editingEmployee.id),
            payload,
          );

        setEmployees((current) =>
          current.map((employee) =>
            String(employee.id) ===
            String(updatedEmployee.id)
              ? updatedEmployee
              : employee,
          ),
        );

        setMutationFeedback({
          type: "success",
          message: "Data karyawan berhasil diperbarui.",
        });
      } else {
        const createdEmployee =
          await createEmployeeRequest(
            accessToken,
            payload,
          );

        setEmployees((current) => [
          createdEmployee,
          ...current,
        ]);

        setCurrentPage(1);
        setQuery("");
        setDepartment("all");
        setStatus("all");
        setKeteranganFilter("all");

        setMutationFeedback({
          type: "success",
          message: "Data karyawan berhasil ditambahkan.",
        });
      }

      setIsEmployeeFormOpen(false);
    } catch (saveError) {
      setMutationFeedback({
        type: "error",
        message:
          saveError instanceof Error
            ? saveError.message
            : "Gagal menyimpan data karyawan.",
      });
    } finally {
      setIsSavingEmployee(false);
    }
  }

  async function removeEmployee(row: EmployeeRow) {
    if (!row.recordId) {
      setMutationFeedback({
        type: "error",
        message:
          "ID database karyawan tidak tersedia untuk dihapus.",
      });
      return;
    }

    if (
      !window.confirm(
        `Hapus data karyawan ${row.name}? Tindakan ini tidak dapat dibatalkan.`,
      )
    ) {
      return;
    }

    const accessToken =
      sessionStorage.getItem(ACCESS_TOKEN_KEY);

    if (!accessToken) {
      setMutationFeedback({
        type: "error",
        message:
          "Sesi login tidak tersedia. Silakan masuk kembali.",
      });
      return;
    }

    setDeletingEmployeeId(row.recordId);
    setMutationFeedback(null);

    try {
      await deleteEmployeeRequest(
        accessToken,
        row.recordId,
      );

      setEmployees((current) =>
        current.filter(
          (employee) =>
            String(employee.id) !== row.recordId,
        ),
      );

      setMutationFeedback({
        type: "success",
        message: "Data karyawan berhasil dihapus.",
      });
    } catch (deleteError) {
      setMutationFeedback({
        type: "error",
        message:
          deleteError instanceof Error
            ? deleteError.message
            : "Gagal menghapus data karyawan.",
      });
    } finally {
      setDeletingEmployeeId(null);
    }
  }

  async function viewEmployeeProfile(
    employee: EmployeeRow,
  ) {
    setIsProfileOpen(true);
    const initialPhoto =
      employee.profileImage ||
      getLocalEmployeePhoto({
        nip: employee.id,
        nama: employee.name,
        nama_lengkap: employee.name,
        id: employee.recordId,
      });

    // Tampilkan data profil awal segera agar foto dan nama langsung tampil
    setSelectedProfile({
      id: employee.recordId,
      nip: employee.id !== "—" ? employee.id : "",
      nama: employee.name,
      nama_lengkap: employee.name,
      email: employee.email !== "—" ? employee.email : "",
      jabatan: employee.role !== "—" ? employee.role : "",
      tim_kerja: employee.department !== "—" ? employee.department : "",
      status: employee.status !== "—" ? employee.status : "",
      keterangan: employee.keterangan,
      profile_image: initialPhoto,
    });
    setProfileImageError(false);
    setProfileError("");
    setIsProfileLoading(true);

    if (!employee.recordId) {
      setProfileError(
        "ID database pegawai tidak tersedia untuk mengambil profil.",
      );
      setIsProfileLoading(false);
      return;
    }

    const accessToken =
      sessionStorage.getItem(ACCESS_TOKEN_KEY);

    if (!accessToken) {
      setProfileError(
        "Sesi login tidak tersedia. Silakan masuk kembali.",
      );
      setIsProfileLoading(false);
      return;
    }

    try {
      const profile = await getEmployeeById(
        accessToken,
        employee.recordId,
      );

      const resolvedPhoto =
        profile.profile_image ||
        getLocalEmployeePhoto(profile) ||
        initialPhoto;

      setSelectedProfile({
        ...profile,
        profile_image: resolvedPhoto,
      });
    } catch (fetchError) {
      console.error(
        "GAGAL MENGAMBIL PROFILE:",
        fetchError,
      );

      setProfileError(
        fetchError instanceof Error
          ? fetchError.message
          : "Gagal mengambil profil pegawai.",
      );
    } finally {
      setIsProfileLoading(false);
    }
  }

  function exportEmployees() {
    const headers = [
      "ID Karyawan",
      "Nama",
      "Email",
      "Jabatan",
      "Departemen",
      "Status",
      "Keterangan",
      "Tanggal Bergabung",
    ];

    const rows = filteredEmployees.map((employee) => [
      employee.id,
      employee.name,
      employee.email,
      employee.role,
      employee.department,
      employee.status,
      employee.keterangan || "Aktif",
      employee.joined,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${value.replaceAll('"', '""')}"`,
          )
          .join(","),
      )
      .join("\r\n");

    const file = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(file);
    const downloadLink = document.createElement("a");

    downloadLink.href = url;
    downloadLink.download = "data-karyawan.csv";
    downloadLink.click();

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      1000,
    );
  }

  return (
    <div className="space-y-5">
      {/* HEADER SECTION */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Link
              href="/dashboard"
              className="hover:text-[#2563EB] transition-colors"
            >
              Dashboard
            </Link>
            <ChevronRight size={13} className="text-slate-400" />
            <span className="font-semibold text-slate-800">
              Data Karyawan
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Kelola Data Karyawan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Akses, tinjau, dan kelola seluruh direktori data kepegawaian PNS secara terpusat.
          </p>
        </div>
      </header>

      <motion.section
        animate="visible"
        aria-label="Daftar karyawan"
        className="employee-directory"
        initial="hidden"
        variants={cardVariants}
      >
      <section
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        aria-label="Ringkasan data karyawan"
      >
        {employeeStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.article
              key={stat.label}
              className={`rounded-2xl border p-4 shadow-2xs flex flex-col justify-between transition-all ${
                stat.highlight
                  ? "bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-blue-500/25"
                  : "bg-white text-slate-800 border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
              }`}
              variants={cardVariants}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { y: -2 }
              }
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    stat.highlight ? "text-blue-100" : "text-slate-500"
                  }`}
                >
                  {stat.label}
                </span>
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    stat.highlight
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
                    stat.highlight ? "text-white" : "text-[#0F172A]"
                  }`}
                >
                  {isLoading ? (
                    <Skeleton className={`h-7 w-12 ${stat.highlight ? "bg-white/30" : ""}`} />
                  ) : (
                    stat.value
                  )}
                </div>
                <p
                  className={`text-[11px] mt-0.5 ${
                    stat.highlight ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {stat.subtitle}
                </p>
              </div>
            </motion.article>
          );
        })}
      </section>

      {!isEmployeeFormOpen && mutationFeedback && (
        <p
          className={`employee-mutation-feedback is-${mutationFeedback.type}`}
          role={
            mutationFeedback.type === "error"
              ? "alert"
              : "status"
          }
        >
          {mutationFeedback.message}
        </p>
      )}

      <div className="employees-toolbar">
        <div className="employees-filter-group">
          <label className="employees-search">
            <span aria-hidden="true">⌕</span>

            <input
              aria-label="Cari karyawan"
              onChange={(event) => {
                setQuery(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama atau ID karyawan..."
              type="search"
              value={query}
            />
          </label>

          <label className="employees-select">
            <span className="visually-hidden">
              Filter departemen
            </span>

            <select
              onChange={(event) => {
                setDepartment(event.target.value);
                setCurrentPage(1);
              }}
              value={department}
            >
              <option value="all">
                Semua Departemen
              </option>

              {departments.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="employees-select">
            <span className="visually-hidden">
              Filter status
            </span>

            <select
              onChange={(event) => {
                setStatus(event.target.value);
                setCurrentPage(1);
              }}
              value={status}
            >
              <option value="all">
                Semua Status
              </option>

              {statuses.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="employees-select">
            <span className="visually-hidden">
              Filter keterangan
            </span>

            <select
              aria-label="Filter keterangan"
              onChange={(event) => {
                setKeteranganFilter(event.target.value);
                setCurrentPage(1);
              }}
              value={keteranganFilter}
            >
              <option value="all">
                Semua Keterangan
              </option>

              {keteranganOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="employees-select">
            <span className="visually-hidden">
              Filter jabatan
            </span>

            <select
              aria-label="Filter jabatan"
              onChange={(event) => {
                setRole(event.target.value);
                setCurrentPage(1);
              }}
              value={role}
            >
              <option value="all">
                Semua Jabatan
              </option>

              {roles.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          {filtersActive && (
            <button
              className="employees-reset"
              onClick={resetFilters}
              type="button"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="employees-toolbar-actions">
          <button
            className="primary-button employees-add"
            onClick={openCreateForm}
            type="button"
          >
            <Plus
              aria-hidden="true"
              size={16}
            />
            Tambah Karyawan
          </button>

          <button
            className="employees-export"
            onClick={exportEmployees}
            type="button"
          >
            Ekspor CSV
          </button>
        </div>
      </div>

      <div className="employees-table-panel">
        <div className="employees-table-wrap">
          <table className="employees-table">
            <thead>
              <tr>
                <th scope="col">Karyawan</th>
                <th scope="col">NIP</th>
                <th scope="col">Jabatan</th>
                <th scope="col">Tim Kerja</th>
                <th scope="col" style={{ width: "95px", whiteSpace: "nowrap" }}>Status</th>
                <th scope="col" style={{ minWidth: "150px", whiteSpace: "nowrap" }}>Keterangan</th>
                <th scope="col">
                  TMT Golongan
                </th>
                <th
                  className="employees-actions-heading"
                  scope="col"
                >
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleEmployees.map((employee) => (
                <tr key={employee.key}>
                  <td>
                    <div className="employees-person">
                      <EmployeeListAvatar
                        key={`${employee.key}-${employee.profileImage ?? ""}`}
                        employee={employee}
                        imageUrl={employee.profileImage}
                        initials={employee.initials}
                        name={employee.name}
                      />

                      <span>
                        <strong>
                          {employee.name}
                        </strong>

                        <small>
                          {employee.email}
                        </small>
                      </span>
                    </div>
                  </td>

                  <td className="employee-id">
                    {employee.id}
                  </td>

                  <td>{employee.role}</td>

                  <td>
                    <span className="employee-department">
                      {employee.department}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`employee-status status-${employee.status.toLowerCase()}`}
                    >
                      <i aria-hidden="true" />
                      {employee.status}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`keterangan-badge ${getKeteranganBadgeClass(
                        employee.keterangan,
                      )}`}
                    >
                      {employee.keterangan || "Aktif"}
                    </span>
                  </td>

                  <td>{employee.joined}</td>

                  <td className="employees-actions-cell">
                    <div className="employees-actions">
                      <button
                        aria-label={`Lihat profil ${employee.name}`}
                        onClick={() =>
                          void viewEmployeeProfile(
                            employee,
                          )
                        }
                        title="Lihat Profil"
                        type="button"
                      >
                        <Eye
                          aria-hidden="true"
                          size={16}
                          strokeWidth={1.8}
                        />
                      </button>

                      <button
                        aria-label={`Ubah data ${employee.name}`}
                        onClick={() =>
                          openEditForm(employee)
                        }
                        title="Ubah Data"
                        type="button"
                      >
                        <Pencil
                          aria-hidden="true"
                          size={16}
                          strokeWidth={1.8}
                        />
                      </button>

                      <button
                        aria-label={`Hapus ${employee.name}`}
                        disabled={
                          deletingEmployeeId ===
                          employee.recordId
                        }
                        onClick={() =>
                          void removeEmployee(employee)
                        }
                        title="Hapus Karyawan"
                        type="button"
                      >
                        <Trash2
                          aria-hidden="true"
                          size={16}
                          strokeWidth={1.8}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!isLoading &&
                !error &&
                visibleEmployees.length === 0 && (
                  <tr>
                    <td
                      className="employees-empty"
                      colSpan={8}
                    >
                      Karyawan tidak ditemukan.
                      Coba ubah kata kunci atau
                      filter Anda.
                    </td>
                  </tr>
                )}

              {isLoading && (
                Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={8} hasAvatar avatarCol={0} />
                ))
              )}

              {error && (
                <tr>
                  <td
                    className="employees-empty"
                    colSpan={8}
                  >
                    <span role="alert">
                      {error}
                    </span>

                    {error.includes(
                      "Silakan masuk",
                    ) && (
                      <Link
                        className="employees-login-link"
                        href="/auth/login"
                      >
                        Masuk
                      </Link>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="employees-table-footer">
          <nav
            aria-label="Halaman data karyawan"
            className="employees-pagination"
          >
            <button
              aria-label="Halaman sebelumnya"
              disabled={activePage === 1}
              onClick={() =>
                setCurrentPage(activePage - 1)
              }
              type="button"
            >
              <ChevronLeft
                aria-hidden="true"
                size={15}
              />
            </button>

            {firstVisiblePage > 1 && (
              <>
                <button
                  onClick={() =>
                    setCurrentPage(1)
                  }
                  type="button"
                >
                  1
                </button>

                {firstVisiblePage > 2 && (
                  <span aria-hidden="true">
                    …
                  </span>
                )}
              </>
            )}

            {pageNumbers.map((pageNumber) => (
              <button
                aria-current={
                  pageNumber === activePage
                    ? "page"
                    : undefined
                }
                key={pageNumber}
                onClick={() =>
                  setCurrentPage(pageNumber)
                }
                type="button"
              >
                {pageNumber}
              </button>
            ))}

            {lastVisiblePage < totalPages && (
              <>
                {lastVisiblePage <
                  totalPages - 1 && (
                  <span aria-hidden="true">
                    …
                  </span>
                )}

                <button
                  onClick={() =>
                    setCurrentPage(totalPages)
                  }
                  type="button"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              aria-label="Halaman berikutnya"
              disabled={
                activePage === totalPages ||
                totalPages === 0
              }
              onClick={() =>
                setCurrentPage(activePage + 1)
              }
              type="button"
            >
              <ChevronRight
                aria-hidden="true"
                size={15}
              />
            </button>
          </nav>
        </footer>
      </div>

      {/* =========================
          PROFILE MODAL
      ========================= */}
      {isProfileOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F172A]/45 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setIsProfileOpen(false);
            }
          }}
        >
          <section
            aria-labelledby="employee-profile-title"
            aria-modal="true"
            className="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white border border-[#D5DDF0] shadow-2xl"
            role="dialog"
          >
            {/* Header Tetap */}
            <header className="shrink-0 bg-gradient-to-r from-[#1E429F] to-[#3366CC] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="shrink-0 rounded-full ring-2 ring-white/40 overflow-hidden bg-white/15">
                  <EmployeeProfileAvatar employee={selectedProfile} />
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-white/75 leading-tight">
                    Data Pegawai
                  </p>

                  <h2
                    id="employee-profile-title"
                    className="text-base sm:text-lg font-bold leading-tight truncate mt-0.5"
                  >
                    {selectedProfile?.nama_lengkap ||
                      selectedProfile?.nama ||
                      "Profil Karyawan"}
                  </h2>

                  {selectedProfile?.jabatan && (
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-xs font-medium text-white/90 leading-snug">
                        {selectedProfile.jabatan}
                      </span>
                      {selectedProfile.jenis_jabatan && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white border border-white/25 whitespace-nowrap">
                          {selectedProfile.jenis_jabatan}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <button
                aria-label="Tutup profil"
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                onClick={() =>
                  setIsProfileOpen(false)
                }
                type="button"
              >
                <X size={18} />
              </button>
            </header>

            {/* Isi Scrollable */}
            <div className="flex-1 overflow-y-auto bg-[#F5F7FB] p-4 sm:p-5 space-y-4">
              {profileError && (
                <p
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                  role="alert"
                >
                  {profileError}
                </p>
              )}

              {selectedProfile && (() => {
                const statusInfo = parseStatusAndKeterangan(
                  selectedProfile.status,
                  selectedProfile.keterangan,
                );
                const ketText = statusInfo.keterangan || "Aktif";
                const infoBox = (
                  label: string,
                  value: React.ReactNode,
                  spanClass = "",
                  tabular = false,
                ) => (
                  <div
                    className={`rounded-[10px] bg-[#F5F7FD] border border-[#E6EBF7] px-3 py-2 min-w-0 ${spanClass}`}
                  >
                    <dt className="text-[11px] font-semibold tracking-[0.25px] text-[#686F7D]">
                      {label}
                    </dt>
                    <dd
                      className={`text-[14px] leading-5 font-medium text-[#191B22] break-words mt-0.5 ${
                        tabular ? "tabular-nums" : ""
                      }`}
                    >
                      {value}
                    </dd>
                  </div>
                );

                return (
                  <>
                    {/* 1. Identitas & Kontak */}
                    <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                        <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                          <User size={15} aria-hidden="true" />
                        </span>
                        <h3 className="text-sm font-semibold text-[#191B22]">
                          Identitas &amp; Kontak
                        </h3>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {infoBox("NIP", selectedProfile.nip || "—", "", true)}
                        {infoBox("Nomor Ponsel", formatPhoneNumber(selectedProfile.nomor_ponsel), "", true)}
                        {infoBox(
                          "Email",
                          selectedProfile.email ? (
                            <a
                              href={`mailto:${selectedProfile.email}`}
                              className="text-[#3366CC] hover:underline break-all"
                            >
                              {selectedProfile.email}
                            </a>
                          ) : (
                            "—"
                          ),
                          "sm:col-span-2",
                        )}
                      </dl>
                    </div>

                    {/* 2. Kepegawaian */}
                    <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                        <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                          <Briefcase size={15} aria-hidden="true" />
                        </span>
                        <h3 className="text-sm font-semibold text-[#191B22]">
                          Kepegawaian
                        </h3>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {infoBox("Jabatan", selectedProfile.jabatan || "—")}
                        {infoBox("Jenis Jabatan", selectedProfile.jenis_jabatan || "—")}
                        {infoBox("Tim Kerja", formatTimKerja(selectedProfile.tim_kerja), "sm:col-span-2")}
                        {infoBox("Status", statusInfo.status || "—")}
                        {infoBox(
                          "Keterangan",
                          <span className={`keterangan-badge ${getKeteranganBadgeClass(ketText)}`}>
                            {ketText}
                          </span>,
                        )}
                      </dl>
                    </div>

                    {/* 3. Pangkat & Gaji Berkala */}
                    <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                        <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                          <Award size={15} aria-hidden="true" />
                        </span>
                        <h3 className="text-sm font-semibold text-[#191B22]">
                          Pangkat &amp; Gaji Berkala
                        </h3>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {infoBox("Pangkat / Golongan", selectedProfile.pangkat_golongan || "—", "sm:col-span-2")}
                        {infoBox("TMT Golongan", formatIndonesianDate(selectedProfile.tmt_golongan))}
                        {infoBox("TMT CPNS", formatIndonesianDate(selectedProfile.tmt_cpns))}
                        {infoBox("TMT KGB Terakhir", formatIndonesianDate(selectedProfile.tmt_kgb_terakhir))}
                        {infoBox("KGB Selanjutnya", formatIndonesianDate(selectedProfile.kgb_selanjutnya))}
                      </dl>
                    </div>

                    {/* 4. Pendidikan & Lainnya */}
                    <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                        <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                          <GraduationCap size={15} aria-hidden="true" />
                        </span>
                        <h3 className="text-sm font-semibold text-[#191B22]">
                          Pendidikan &amp; Lainnya
                        </h3>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {infoBox("Pendidikan", selectedProfile.jenjang_pendidikan || "—")}
                        {infoBox("Jurusan", selectedProfile.jurusan_pendidikan || "—")}
                        {infoBox("Jenis Kelamin", selectedProfile.jenis_kelamin || "—")}
                        {infoBox(
                          "Tempat, Tanggal Lahir",
                          [
                            selectedProfile.tempat_lahir,
                            selectedProfile.tanggal_lahir,
                          ]
                            .filter(Boolean)
                            .join(", ") || "—",
                        )}
                      </dl>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Footer Tetap */}
            <div className="shrink-0 bg-white border-t border-[#E2E6F0] px-5 sm:px-6 py-3.5 flex items-center justify-end">
              <button
                className="h-10 px-5 rounded-lg border border-[#D5DDF0] bg-white text-sm font-semibold text-[#5A5E6B] hover:bg-[#F5F7FB] transition-colors cursor-pointer"
                onClick={() => setIsProfileOpen(false)}
                type="button"
              >
                Tutup
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =========================
          ADD / EDIT FORM
      ========================= */}
      {isEmployeeFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F172A]/45 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (
              event.target ===
                event.currentTarget &&
              !isSavingEmployee
            ) {
              setIsEmployeeFormOpen(false);
            }
          }}
        >
          <section
            aria-labelledby="employee-form-title"
            aria-modal="true"
            className="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white border border-[#D5DDF0] shadow-2xl"
            role="dialog"
          >
            {/* Header Tetap */}
            <header className="shrink-0 bg-gradient-to-r from-[#1E429F] to-[#3366CC] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  {editingEmployee ? (
                    <Pencil size={19} aria-hidden="true" />
                  ) : (
                    <UserPlus size={20} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2
                    id="employee-form-title"
                    className="text-base sm:text-lg font-bold leading-tight truncate"
                  >
                    {editingEmployee
                      ? "Ubah Data Karyawan"
                      : "Tambah Karyawan"}
                  </h2>
                  <p className="text-xs text-white/80 leading-tight mt-0.5 truncate">
                    {editingEmployee
                      ? "Perbarui informasi data pegawai"
                      : "Lengkapi data pegawai baru"}
                  </p>
                </div>
              </div>

              <button
                aria-label="Tutup formulir"
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
                disabled={isSavingEmployee}
                onClick={() =>
                  setIsEmployeeFormOpen(false)
                }
                type="button"
              >
                <X size={18} />
              </button>
            </header>

            <form
              className="flex flex-col flex-1 min-h-0"
              onSubmit={(event) =>
                void saveEmployee(event)
              }
            >
              {/* Isi Scrollable */}
              <div className="flex-1 overflow-y-auto bg-[#F5F7FB] p-4 sm:p-5 space-y-4">
                {mutationFeedback?.type === "error" && (
                  <p
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                    role="alert"
                  >
                    {mutationFeedback.message}
                  </p>
                )}

                {(() => {
                  const inputCls =
                    "w-full h-10 rounded-lg border border-[#D5DDF0] bg-white px-3 text-sm text-[#191B22] placeholder:text-slate-400 focus:outline-none focus:border-[#3366CC] focus:ring-2 focus:ring-[#3366CC]/20 transition-colors";
                  const labelCls =
                    "block text-[13px] font-medium text-[#191B22] mb-1.5";
                  const placeholders: Partial<Record<keyof EmployeeFormValues, string>> = {
                    nama_lengkap: "Contoh: Budi Santoso, S.Kom",
                    nip: "Contoh: 199001012020121001",
                    email: "Contoh: nama@kemdikbud.go.id",
                    nomor_ponsel: "Contoh: 081234567890",
                    jabatan: "Contoh: Pranata Komputer Ahli Muda",
                    pangkat_golongan: "Contoh: Penata Muda Tk. I / III.b",
                    jenjang_pendidikan: "Contoh: S-1",
                    jurusan_pendidikan: "Contoh: Teknik Informatika",
                    jenis_kelamin: "Contoh: Laki-laki / Perempuan",
                    tempat_lahir: "Contoh: Jakarta",
                    nomor_ktp: "Contoh: 3174051408930004",
                  };

                  const renderField = (fieldKey: keyof EmployeeFormValues, spanFull = false) => {
                    const field = employeeFormFields.find((f) => f.key === fieldKey);
                    if (!field) return null;

                    if (field.key === "jenis_jabatan") {
                      return (
                        <div key="jenis_jabatan" className={spanFull ? "sm:col-span-2" : ""}>
                          <label htmlFor="employee-jenis_jabatan" className={labelCls}>
                            Jenis jabatan
                          </label>
                          <select
                            autoComplete="off"
                            id="employee-jenis_jabatan"
                            className={inputCls}
                            onChange={(event) =>
                              setEmployeeForm((current) => ({
                                ...current,
                                jenis_jabatan: event.target.value,
                              }))
                            }
                            value={employeeForm.jenis_jabatan}
                          >
                            <option value="">— Pilih / Biarkan otomatis —</option>
                            <option value="Fungsional">Fungsional</option>
                            <option value="Struktural">Struktural</option>
                            <option value="Pelaksana">Pelaksana</option>
                          </select>
                        </div>
                      );
                    }

                    if (field.key === "status") {
                      return (
                        <div key="status">
                          <label htmlFor="employee-status" className={labelCls}>
                            Status
                          </label>
                          <select
                            autoComplete="off"
                            id="employee-status"
                            className={inputCls}
                            onChange={(event) =>
                              setEmployeeForm((current) => ({
                                ...current,
                                status: event.target.value,
                              }))
                            }
                            value={employeeForm.status}
                          >
                            <option value="">Pilih Status</option>
                            <option value="PNS">PNS</option>
                            <option value="PPPK">PPPK</option>
                            <option value="PPPK Paruh Waktu">PPPK Paruh Waktu</option>
                            <option value="ASN">ASN</option>
                          </select>
                        </div>
                      );
                    }

                    if (field.key === "keterangan") {
                      return (
                        <div key="keterangan">
                          <label htmlFor="employee-keterangan" className={labelCls}>
                            Keterangan
                          </label>
                          <select
                            autoComplete="off"
                            id="employee-keterangan"
                            className={inputCls}
                            onChange={(event) =>
                              setEmployeeForm((current) => ({
                                ...current,
                                keterangan: event.target.value,
                              }))
                            }
                            value={
                              employeeForm.keterangan === "Cuti di Luar Tanggungan Negara"
                                ? "CLTN"
                                : employeeForm.keterangan || "Aktif"
                            }
                          >
                            <option value="Aktif">Aktif</option>
                            <option value="Tugas Belajar">Tugas Belajar</option>
                            <option value="CLTN">CLTN</option>
                            <option value="Pensiun">Pensiun</option>
                          </select>
                        </div>
                      );
                    }

                    if (field.key === "tim_kerja") {
                      return (
                        <div key="tim_kerja" className={spanFull ? "sm:col-span-2" : ""}>
                          <label htmlFor="employee-tim_kerja" className={labelCls}>
                            {field.label}
                            {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                          </label>
                          <select
                            autoComplete="off"
                            id="employee-tim_kerja"
                            className={inputCls}
                            onChange={(event) =>
                              setEmployeeForm((current) => ({
                                ...current,
                                tim_kerja: event.target.value,
                              }))
                            }
                            required={field.required}
                            value={employeeForm.tim_kerja}
                          >
                            <option value="">Pilih Tim Kerja</option>
                            <option value="Tata Usaha">Tata Usaha</option>
                            <option value="Perkamusan dan Peristilahan">Perkamusan dan Peristilahan</option>
                            <option value="Pemodernan dan Pelindungan">Pemodernan dan Pelindungan</option>
                            <option value="Bidang">Bidang</option>
                            <option value="Kepala Pusat">Kepala Pusat</option>
                          </select>
                        </div>
                      );
                    }

                    if (field.key === "jabatan") {
                      return (
                        <div key="jabatan" className={spanFull ? "sm:col-span-2" : ""}>
                          <label htmlFor="employee-jabatan" className={labelCls}>
                            {field.label}
                            {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                          </label>
                          <input
                            autoComplete="off"
                            id="employee-jabatan"
                            className={inputCls}
                            placeholder={placeholders.jabatan}
                            onChange={(event) => {
                              const newJabatan = event.target.value;
                              const autoJenis = inferJenisJabatan(newJabatan);
                              setEmployeeForm((current) => ({
                                ...current,
                                jabatan: newJabatan,
                                jenis_jabatan: autoJenis !== "" ? autoJenis : current.jenis_jabatan,
                              }));
                            }}
                            required={field.required}
                            type="text"
                            value={employeeForm.jabatan}
                          />
                        </div>
                      );
                    }

                    return (
                      <div key={field.key} className={spanFull ? "sm:col-span-2" : ""}>
                        <label htmlFor={`employee-${field.key}`} className={labelCls}>
                          {field.label}
                          {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                        </label>
                        <input
                          autoComplete="off"
                          id={`employee-${field.key}`}
                          className={inputCls}
                          placeholder={placeholders[field.key]}
                          onChange={(event) =>
                            setEmployeeForm((current) => ({
                              ...current,
                              [field.key]: event.target.value,
                            }))
                          }
                          required={field.required}
                          type={field.type || "text"}
                          value={employeeForm[field.key]}
                        />
                      </div>
                    );
                  };

                  return (
                    <>
                      {/* 1. Identitas & Kontak */}
                      <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                        <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                          <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                            <User size={15} aria-hidden="true" />
                          </span>
                          <h3 className="text-sm font-semibold text-[#191B22]">
                            Identitas &amp; Kontak
                          </h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {renderField("nama_lengkap")}
                          {renderField("nip")}
                          {renderField("email")}
                          {renderField("nomor_ponsel")}
                        </div>
                      </div>

                      {/* 2. Kepegawaian */}
                      <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                        <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                          <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                            <Briefcase size={15} aria-hidden="true" />
                          </span>
                          <h3 className="text-sm font-semibold text-[#191B22]">
                            Kepegawaian
                          </h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {renderField("jabatan")}
                          {renderField("jenis_jabatan")}
                          {renderField("tim_kerja", true)}
                          {renderField("status")}
                          {renderField("keterangan")}
                        </div>
                      </div>

                      {/* 3. Pangkat & Gaji Berkala */}
                      <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                        <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                          <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                            <Award size={15} aria-hidden="true" />
                          </span>
                          <h3 className="text-sm font-semibold text-[#191B22]">
                            Pangkat &amp; Gaji Berkala
                          </h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {renderField("pangkat_golongan", true)}
                          {renderField("tmt_golongan")}
                          {renderField("tmt_cpns")}
                          {renderField("tmt_kgb_terakhir")}
                          {renderField("kgb_selanjutnya")}
                        </div>        
                      </div>

                      {/* 4. Pendidikan & Lainnya */}
                      <div className="rounded-xl bg-white border border-[#D5DDF0] shadow-sm p-4 space-y-3">
                        <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#E6EBF7]">
                          <span className="w-7 h-7 rounded-lg bg-[#EEF2FC] text-[#3366CC] flex items-center justify-center shrink-0">
                            <GraduationCap size={15} aria-hidden="true" />
                          </span>
                          <h3 className="text-sm font-semibold text-[#191B22]">
                            Pendidikan &amp; Lainnya
                          </h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {renderField("jenjang_pendidikan")}
                          {renderField("jurusan_pendidikan")}
                          {renderField("jenis_kelamin")}
                          {renderField("tempat_lahir")}
                          {renderField("tanggal_lahir")}
                          {renderField("nomor_ktp")}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Footer Tetap */}
              <div className="shrink-0 bg-white border-t border-[#E2E6F0] px-5 sm:px-6 py-3.5 flex items-center justify-end gap-2.5">
                <button
                  className="h-10 px-4 rounded-lg border border-[#D5DDF0] bg-white text-sm font-semibold text-[#5A5E6B] hover:bg-[#F5F7FB] transition-colors disabled:opacity-50 cursor-pointer"
                  disabled={isSavingEmployee}
                  onClick={() =>
                    setIsEmployeeFormOpen(false)
                  }
                  type="button"
                >
                  Batal
                </button>

                <button
                  className="h-10 px-5 rounded-lg bg-[#3366CC] hover:bg-[#2259BF] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
                  disabled={isSavingEmployee}
                  type="submit"
                >
                  {isSavingEmployee
                    ? "Menyimpan..."
                    : editingEmployee
                      ? "Simpan Perubahan"
                      : "Simpan Karyawan"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </motion.section>
    </div>
  );
}