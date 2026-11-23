import photoManifest from "@/public/employee-photos/manifest.json";

export interface EmployeePhotoTarget {
  id?: string | number | null;
  nip?: string | null;
  nama?: string | null;
  nama_lengkap?: string | null;
  profile_image?: string | null;
  profileImage?: string | null;
}

const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/(s\.pd|s\.s|s\.e|s\.hum|m\.pd|m\.hum|s\.kom|dr\.|dra\.|drs\.)/g, "")
    .replace(/[^a-z0-9]/g, "");

/**
 * Mencari foto pegawai lokal dari /public/employee-photos/
 * berdasarkan NIP, ID, atau nama pegawai.
 */
export function getLocalEmployeePhoto(employee?: EmployeePhotoTarget | null): string | null {
  if (!employee) return null;
  const map = (photoManifest.map || {}) as Record<string, string>;

  // Helper: encode hanya spasi (agar kompatibel dengan Next.js static serving)
  const toPath = (file: string) =>
    `/employee-photos/${file.replace(/ /g, "%20")}`;

  // 1. Berdasarkan NIP
  if (employee.nip && map[employee.nip.trim()]) {
    return toPath(map[employee.nip.trim()]);
  }

  // 2. Berdasarkan ID database
  if (employee.id && map[String(employee.id).trim()]) {
    return toPath(map[String(employee.id).trim()]);
  }

  // 3. Berdasarkan nama
  const name1 = employee.nama ? clean(employee.nama) : "";
  const name2 = employee.nama_lengkap ? clean(employee.nama_lengkap) : "";

  for (const file of photoManifest.files || []) {
    const base = clean(file.replace(/\.[^/.]+$/, ""));
    if (
      (name1 && base === name1) ||
      (name2 && base === name2) ||
      (name1 && (base.includes(name1) || name1.includes(base))) ||
      (name2 && (base.includes(name2) || name2.includes(base)))
    ) {
      return toPath(file);
    }
  }

  return null;
}

/**
 * Mendapatkan URL foto pegawai terbaik (Remote URL Supabase atau fallback Lokal).
 */
export function getEmployeePhotoUrl(employee?: EmployeePhotoTarget | null): string | null {
  if (!employee) return null;
  const remote = employee.profile_image || employee.profileImage;
  if (remote && typeof remote === "string" && remote.trim().length > 0) {
    return remote.trim();
  }
  return getLocalEmployeePhoto(employee);
}
