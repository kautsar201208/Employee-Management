export type DashboardSummary = {
  total_pegawai: number;
  total_TU: number;
  total_Molin: number;
  total_KI: number;
  total_Bidang: number;
  total_Kepala_Pusat: number;
};
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export const ACCESS_TOKEN_KEY = "pusbanglin_access_token";
export const USER_EMAIL_KEY = "pusbanglin_user_email";
export const USER_ROLE_KEY = "pusbanglin_user_role";

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
  session?: {
    access_token?: string;
  };
};

export type ApiEmployee = {
  id?: string | number | null;
  no?: string | number | null;
  nip?: string | null;
  nama_lengkap?: string | null;
  nama?: string | null;
  email?: string | null;
  jabatan?: string | null;
  jenis_jabatan?: string | null;
  tim_kerja?: string | null;
  status?: string | null;
  tmt_pns?: string | null;
  tmt_golongan?: string | null;
  tmt_cpns?: string | null;
  tmt_kgb_terakhir?: string | null;
  kgb_selanjutnya?: string | null;
  pangkat_golongan?: string | null;
  jenjang_pendidikan?: string | null;
  jurusan_pendidikan?: string | null;
  jenis_kelamin?: string | null;
  tempat_lahir?: string | null;
  tanggal_lahir?: string | null;
  profile_image?: string | null;
  nomor_ktp?: string | null;
  nomor_ponsel?: string | null;
  keterangan?: string | null;
};

export type EmployeeInput = Omit<ApiEmployee, "id" | "no" | "nama_lengkap" | "nip"> & {
  nama_lengkap: string;
  nip: string;
};

export type AttendanceSummary = {
  employee_id: string;
  attendance_year: number;
  alpha_days: number;
  late_minutes: number;
  early_leave_minutes: number;
  forgot_clock_in_count: number;
  forgot_clock_out_count: number;
  forgotten_attendance_alpha_days: number | string;
  total_alpha_equivalent_days: number | string;
  employee: Pick<
    ApiEmployee,
    | "nip"
    | "nama"
    | "nama_lengkap"
    | "jabatan"
    | "status"
    | "pangkat_golongan"
    | "tim_kerja"
    | "profile_image"
  >;
};

export type AttendanceSummaryInput = {
  employee_id: string;
  attendance_year: number;
  alpha_days: number;
  late_minutes: number;
  early_leave_minutes: number;
  forgot_clock_in_count: number;
  forgot_clock_out_count: number;
};

/** Terjemahkan pesan error dari Supabase/backend ke Bahasa Indonesia */
function translateAuthError(message: string): string {
  const msg = message.toLowerCase();

  // Kredensial salah / email tidak terdaftar
  if (msg.includes("invalid login credentials") || msg.includes("invalid credentials")) {
    return "Email atau kata sandi salah. Periksa kembali dan coba lagi.";
  }
  // Email tidak ditemukan
  if (msg.includes("user not found") || msg.includes("no user found")) {
    return "Email tidak terdaftar. Periksa kembali atau daftar akun baru.";
  }
  // Email sudah terdaftar saat register
  if (msg.includes("user already registered") || msg.includes("email already") || msg.includes("already been registered")) {
    return "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.";
  }
  // Password terlalu pendek
  if (msg.includes("password should be at least") || msg.includes("password must be")) {
    return "Kata sandi terlalu pendek. Minimal 8 karakter.";
  }
  // Email tidak valid
  if (msg.includes("invalid email") || msg.includes("unable to validate email")) {
    return "Format email tidak valid. Periksa kembali alamat email Anda.";
  }
  // Terlalu banyak percobaan
  if (msg.includes("too many requests") || msg.includes("rate limit") || msg.includes("email rate limit")) {
    return "Terlalu banyak percobaan. Tunggu beberapa saat sebelum mencoba lagi.";
  }
  // Token/sesi kadaluarsa
  if (msg.includes("token expired") || msg.includes("token has expired") || msg.includes("jwt expired")) {
    return "Sesi login telah berakhir. Silakan masuk kembali.";
  }
  // Token tidak valid
  if (msg.includes("invalid token") || msg.includes("invalid jwt") || msg.includes("malformed")) {
    return "Tautan tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.";
  }
  // Email belum diverifikasi
  if (msg.includes("email not confirmed") || msg.includes("email link is invalid or has expired")) {
    return "Email belum diverifikasi. Silakan cek inbox email Anda.";
  }
  // Koneksi / server error
  if (msg.includes("network") || msg.includes("fetch") || msg.includes("econnrefused")) {
    return "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
  }
  if (msg.includes("terjadi kesalahan pada server") || msg.includes("internal server error") || msg.includes("500")) {
    return "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.";
  }
  // Sudah ada terjemahan Indonesia — kembalikan apa adanya
  return message;
}

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const result = await response.json().catch(() => null) as ApiResponse<T> | null;

  if (!response.ok || !result?.success) {
    const raw = result?.message || `Permintaan gagal (${response.status})`;
    throw new Error(translateAuthError(raw));
  }

  return result;
}

export async function loginWithBackend(
  email: string,
  password: string
): Promise<{ accessToken: string; role: string }> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
  }

  const result = await readApiResponse<{ role?: string }>(response);
  const accessToken = (result as unknown as { session?: { access_token?: string } }).session?.access_token;

  if (!accessToken) {
    throw new Error("Login berhasil, tetapi backend tidak mengirim access token.");
  }

  // Ambil role dari endpoint /api/auth/me
  let role = "user";
  try {
    const meRes = await fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const meData = await meRes.json().catch(() => null);
    if (meData?.data?.role) {
      role = meData.data.role;
    }
  } catch {
    // fallback ke "user" jika endpoint belum ada
  }

  return { accessToken, role };
}

export async function checkNipFromBackend(nip: string): Promise<{ nip: string; nama: string }> {
  const cleanNip = nip.trim();
  if (!cleanNip) {
    throw new Error("NIP wajib diisi.");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/check-nip/${encodeURIComponent(cleanNip)}`, {
      method: "GET",
      cache: "no-store",
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server untuk memeriksa NIP.");
  }

  const result = await readApiResponse<{ nip: string; nama: string }>(response);
  if (!result.data) {
    throw new Error("Data pegawai tidak ditemukan untuk NIP tersebut.");
  }

  return result.data;
}

export async function registerWithBackend(payload: {
  nip: string;
  nama: string;
  email: string;
  password: string;
}): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
  }
  await readApiResponse(response);
}

export async function getEmployees(accessToken: string, signal?: AbortSignal): Promise<ApiEmployee[]> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/employees`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error(`Backend tidak dapat dihubungi di ${API_BASE_URL}.`);
  }

  if (response.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }

  const result = await readApiResponse<ApiEmployee[]>(response);
  const emps = Array.isArray(result.data) ? result.data : [];
  return emps.sort((a, b) => {
    const nameA = a.nama_lengkap || a.nama || "";
    const nameB = b.nama_lengkap || b.nama || "";
    return nameA.localeCompare(nameB, "id-ID", { sensitivity: "base" });
  });
}

export async function getEmployeeById(accessToken: string, id: string, signal?: AbortSignal): Promise<ApiEmployee> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/employees/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error(`Backend tidak dapat dihubungi di ${API_BASE_URL}.`);
  }

  if (response.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }

  const result = await readApiResponse<ApiEmployee>(response);
  if (!result.data) {
    throw new Error("Backend tidak mengirim detail pegawai.");
  }

  return result.data;
}

async function mutateEmployee(
  accessToken: string,
  method: "POST" | "PUT" | "DELETE",
  id?: string,
  employee?: EmployeeInput,
): Promise<ApiEmployee> {
  const endpoint = id
    ? `${API_BASE_URL}/api/employees/${encodeURIComponent(id)}`
    : `${API_BASE_URL}/api/employees`;
  let response: Response;

  try {
    response = await fetch(endpoint, {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(employee ? { "Content-Type": "application/json" } : {}),
      },
      body: employee ? JSON.stringify(employee) : undefined,
    });
  } catch {
    throw new Error(`Backend tidak dapat dihubungi di ${API_BASE_URL}.`);
  }

  if (response.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }

  const result = await readApiResponse<ApiEmployee>(response);
  if (!result.data) {
    throw new Error("Backend tidak mengirim data pegawai.");
  }

  return result.data;
}

export function createEmployee(accessToken: string, employee: EmployeeInput): Promise<ApiEmployee> {
  return mutateEmployee(accessToken, "POST", undefined, employee);
}

export function updateEmployee(accessToken: string, id: string, employee: EmployeeInput): Promise<ApiEmployee> {
  return mutateEmployee(accessToken, "PUT", id, employee);
}

export async function deleteEmployee(accessToken: string, id: string): Promise<void> {
  await mutateEmployee(accessToken, "DELETE", id);
}

export async function getDashboardSummary(accessToken: string, signal?: AbortSignal): Promise<DashboardSummary> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/dashboard`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error(`Backend tidak dapat dihubungi di ${API_BASE_URL}.`);
  }

  if (response.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }

  const result = await readApiResponse<DashboardSummary>(response);
  if (!result.data) {
    throw new Error("Backend tidak mengirim ringkasan dashboard.");
  }

  return result.data;
}

export async function getMyAttendanceSummaries(
  accessToken: string,
  signal?: AbortSignal,
): Promise<AttendanceSummary[]> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/attendance/me`, {
      headers: { Authorization: "Bearer " + accessToken },
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error(`Backend tidak dapat dihubungi di ${API_BASE_URL}.`);
  }

  const result = await readApiResponse<AttendanceSummary[]>(response);
  return result.data ?? [];
}

export async function getAttendanceSummaries(
  accessToken: string,
  signal?: AbortSignal,
): Promise<AttendanceSummary[]> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/attendance`, {
      headers: { Authorization: "Bearer " + accessToken },
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error(`Backend tidak dapat dihubungi di ${API_BASE_URL}.`);
  }

  if (response.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }

  const result = await readApiResponse<AttendanceSummary[]>(response);
  if (!Array.isArray(result.data)) {
    throw new Error("Backend tidak mengirim data rekap kehadiran.");
  }
  return result.data;
}

async function mutateAttendanceSummary(
  accessToken: string,
  method: "POST" | "PUT" | "DELETE",
  summary?: AttendanceSummaryInput,
  employeeId?: string,
  year?: number,
): Promise<void> {
  const path = employeeId && year !== undefined
    ? `/api/attendance/${encodeURIComponent(employeeId)}/${year}`
    : "/api/attendance";
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(summary ? { "Content-Type": "application/json" } : {}),
      },
      body: summary ? JSON.stringify(summary) : undefined,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error(`Backend tidak dapat dihubungi di ${API_BASE_URL}.`);
  }

  if (response.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }
  await readApiResponse<unknown>(response);
}

export function createAttendanceSummary(
  accessToken: string,
  summary: AttendanceSummaryInput,
): Promise<void> {
  return mutateAttendanceSummary(accessToken, "POST", summary);
}

export function updateAttendanceSummary(
  accessToken: string,
  summary: AttendanceSummaryInput,
): Promise<void> {
  return mutateAttendanceSummary(
    accessToken,
    "PUT",
    summary,
    summary.employee_id,
    summary.attendance_year,
  );
}

export function deleteAttendanceSummary(
  accessToken: string,
  employeeId: string,
  year: number,
): Promise<void> {
  return mutateAttendanceSummary(
    accessToken,
    "DELETE",
    undefined,
    employeeId,
    year,
  );
}

export type DocumentItem = {
  id: string;
  employee_id: string;
  nama_file: string;
  file_path: string;
  file_type: string;
  file_size: number;
  created_at: string;
  updated_at?: string;
  kategori: string;
  signed_url?: string | null;
  employee?: ApiEmployee | null;
  pegawai?: ApiEmployee | null;
};

export type AccountInfo = {
  role: string;
  user?: {
    id?: string;
    email?: string;
    nip?: string;
  };
  employee: ApiEmployee | null;
};

export async function getMyAccount(accessToken: string): Promise<AccountInfo> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
  } catch {
    throw new Error(`Tidak dapat terhubung ke server backend di ${API_BASE_URL}.`);
  }

  if (res.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan login kembali.");
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || `Gagal mengambil data akun (Status ${res.status}).`);
  }

  return json?.data || { role: "user", employee: null };
}

export async function getUserDocuments(accessToken: string): Promise<DocumentItem[]> {
  const res = await fetch(`${API_BASE_URL}/api/documents`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (res.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login telah berakhir. Silakan masuk kembali.");
  }
  const json = await res.json().catch(() => null);
  if (!json?.success) {
    throw new Error(json?.message || "Gagal mengambil data berkas.");
  }
  return Array.isArray(json.data) ? json.data : [];
}

export async function uploadUserDocument(
  accessToken: string,
  formData: FormData,
  onProgress?: (pct: number) => void
): Promise<DocumentItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/api/documents/upload`);
    xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const pct = Math.round((e.loaded / e.total) * 100);
          onProgress(pct);
        }
      };
    }

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.success) {
          resolve(json.data);
        } else {
          reject(new Error(json.message || `Gagal mengunggah berkas (${xhr.status})`));
        }
      } catch {
        reject(new Error("Format respon server tidak valid."));
      }
    };

    xhr.onerror = () => reject(new Error("Gagal terhubung ke server backend."));
    xhr.send(formData);
  });
}

export async function deleteUserDocument(accessToken: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/documents/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal menghapus berkas.");
  }
}

// =====================================================
// OUTSOURCING EMPLOYEES (PEGAWAI ALIH DAYA)
// =====================================================

export type OutsourcingEmployee = {
  id: string;
  no: number;
  nama_lengkap: string;
  jabatan: string;
  satuan_kerja: string;
  nik?: string | null;
  tempat_tanggal_lahir?: string | null;
  jenis_kelamin?: string | null;
  alamat?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type OutsourcingEmployeeInput = {
  no?: number;
  nama_lengkap: string;
  jabatan: string;
  satuan_kerja?: string;
  nik?: string | null;
  tempat_tanggal_lahir?: string | null;
  jenis_kelamin?: string | null;
  alamat?: string | null;
};

export async function getOutsourcingEmployees(accessToken: string): Promise<OutsourcingEmployee[]> {
  const res = await fetch(`${API_BASE_URL}/api/outsourcing-employees`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (res.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }
  const json = await res.json().catch(() => null);
  if (!json?.success) {
    throw new Error(json?.message || "Gagal mengambil data pegawai alih daya.");
  }
  const list: OutsourcingEmployee[] = Array.isArray(json.data) ? json.data : [];
  return list.sort((a: OutsourcingEmployee, b: OutsourcingEmployee) =>
    (a.nama_lengkap || "").localeCompare(b.nama_lengkap || "", "id-ID", { sensitivity: "base" })
  );
}

export async function createOutsourcingEmployee(
  accessToken: string,
  input: OutsourcingEmployeeInput
): Promise<OutsourcingEmployee> {
  const res = await fetch(`${API_BASE_URL}/api/outsourcing-employees`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal menambahkan pegawai alih daya.");
  }
  return json.data;
}

export async function updateOutsourcingEmployee(
  accessToken: string,
  id: string,
  input: Partial<OutsourcingEmployeeInput>
): Promise<OutsourcingEmployee> {
  const res = await fetch(`${API_BASE_URL}/api/outsourcing-employees/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal memperbarui pegawai alih daya.");
  }
  return json.data;
}

export async function deleteOutsourcingEmployee(accessToken: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/outsourcing-employees/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal menghapus pegawai alih daya.");
  }
}

// =====================================================
// BEZETTING & KEBUTUHAN PEGAWAI
// =====================================================

export type BezettingItem = {
  id: string;
  bagian: string;
  kategori: string;
  no_urut: number;
  nama_jabatan: string;
  kelas_jabatan: number;
  b: number;
  k: number;
  selisih: number;
  keterangan?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type BezettingInput = {
  bagian: string;
  kategori?: string;
  no_urut?: number;
  nama_jabatan: string;
  kelas_jabatan: number;
  b: number;
  k: number;
  selisih?: number;
  keterangan?: string | null;
};

export async function getBezetting(accessToken: string): Promise<BezettingItem[]> {
  const res = await fetch(`${API_BASE_URL}/api/bezetting`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (res.status === 401) {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal mengambil data bezetting.");
  }
  return Array.isArray(json.data) ? json.data : [];
}

export async function createBezetting(
  accessToken: string,
  input: BezettingInput
): Promise<BezettingItem> {
  const res = await fetch(`${API_BASE_URL}/api/bezetting`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal menambahkan data bezetting.");
  }
  return json.data;
}

export async function updateBezetting(
  accessToken: string,
  id: string,
  input: Partial<BezettingInput>
): Promise<BezettingItem> {
  const res = await fetch(`${API_BASE_URL}/api/bezetting/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal memperbarui data bezetting.");
  }
  return json.data;
}

export async function deleteBezetting(accessToken: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/bezetting/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Gagal menghapus data bezetting.");
  }
}