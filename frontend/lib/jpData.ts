import type { ApiEmployee } from "./api";

export type JPRaw = {
  no: number;
  nama: string;
  jp: number | "Tubel" | "CLTN";
  keterangan?: string;
};

export const JP_DATA_RAW_DEFAULT: JPRaw[] = [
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

export const JP_LOCAL_STORAGE_KEY = "pusbanglin_jp_records_v1";

function normalizeName(s: string) {
  return s
    .toLowerCase()
    .replace(/[.,\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchEmployeeName(a: string, b: string): boolean {
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;
  const wordsA = na.split(" ");
  const wordsB = nb.split(" ");
  const shorter = wordsA.length <= wordsB.length ? wordsA : wordsB;
  const longer = wordsA.length <= wordsB.length ? wordsB : wordsA;
  if (shorter.length >= 2) {
    const matchCount = shorter.filter((w) => longer.includes(w)).length;
    return matchCount >= Math.min(2, shorter.length);
  }
  return false;
}

export function getStatusKepegawaianLabel(status: string | null | undefined): string {
  if (!status) return "—";
  const s = status.toLowerCase();
  if (s.includes("paruh")) return "PPPK Paruh Waktu";
  if (s.includes("pppk") || s === "p3k") return "PPPK";
  if (s.includes("pns") || s === "cpns") return "PNS";
  return status;
}

export type EmployeeJPInfo = {
  jp: number;
  jpTarget: number | null;
  jpStatus: "melampaui" | "belum" | "tubel" | "cltn" | "tidak_ikut";
  statusLabel: string;
  sedangProses: boolean;
  keteranganProses?: string;
};

export function getEmployeeJPRecord(
  employee: ApiEmployee,
  records: JPRaw[] = JP_DATA_RAW_DEFAULT
): EmployeeJPInfo | null {
  const empName = employee.nama_lengkap || employee.nama || "";
  if (!empName) return null;

  const raw = records.find((r) => matchEmployeeName(r.nama, empName));
  if (!raw) return null;

  const statusKepegawaian = getStatusKepegawaianLabel(employee.status);

  if (raw.jp === "Tubel") {
    return {
      jp: 0,
      jpTarget: 0,
      jpStatus: "tubel",
      statusLabel: "Tugas Belajar",
      sedangProses: !!raw.keterangan,
      keteranganProses: raw.keterangan,
    };
  }

  if (raw.jp === "CLTN") {
    return {
      jp: 0,
      jpTarget: 0,
      jpStatus: "cltn",
      statusLabel: "CLTN",
      sedangProses: !!raw.keterangan,
      keteranganProses: raw.keterangan,
    };
  }

  if (statusKepegawaian === "PPPK Paruh Waktu") {
    return {
      jp: typeof raw.jp === "number" ? raw.jp : 0,
      jpTarget: null,
      jpStatus: "tidak_ikut",
      statusLabel: "Tidak Diwajibkan",
      sedangProses: !!raw.keterangan,
      keteranganProses: raw.keterangan,
    };
  }

  const displayJp = typeof raw.jp === "number" ? raw.jp : 0;
  const jpTarget = statusKepegawaian === "PPPK" ? 24 : 30;
  const melampaui = displayJp >= jpTarget;

  return {
    jp: displayJp,
    jpTarget,
    jpStatus: melampaui ? "melampaui" : "belum",
    statusLabel: melampaui ? "Sudah Melampaui" : "Belum Melampaui",
    sedangProses: !!raw.keterangan,
    keteranganProses: raw.keterangan,
  };
}
