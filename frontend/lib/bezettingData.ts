export interface BezettingDefaultItem {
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
}

export const BEZETTING_BAGIAN_LIST = [
  "Subbagian Tata Usaha (TU)",
  "Bidang Fasilitasi dan Advokasi",
  "Jabatan Fungsional",
  "Kepala Pusat",
] as const;

export const BEZETTING_DEFAULT_DATA: BezettingDefaultItem[] = [
  { id: 'default-1', bagian: "Subbagian Tata Usaha (TU)", kategori: "Struktural", no_urut: 1, nama_jabatan: "Kepala Sub Bagian Tata Usaha", kelas_jabatan: 9, b: 1, k: 0, selisih: 0 },
  { id: 'default-2', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 2, nama_jabatan: "Arsiparis Penyelia", kelas_jabatan: 8, b: 0, k: 1, selisih: -1 },
  { id: 'default-3', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 3, nama_jabatan: "Pranata SDM Aparatur Penyelia", kelas_jabatan: 8, b: 1, k: 2, selisih: -1 },
  { id: 'default-4', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 4, nama_jabatan: "Analis SDM Aparatur Ahli Pertama", kelas_jabatan: 8, b: 1, k: 2, selisih: -1 },
  { id: 'default-5', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 5, nama_jabatan: "Arsiparis Ahli Pertama", kelas_jabatan: 8, b: 1, k: 2, selisih: -2 },
  { id: 'default-6', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 6, nama_jabatan: "Perencana Ahli Pertama", kelas_jabatan: 8, b: 1, k: 3, selisih: -2 },
  { id: 'default-7', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 7, nama_jabatan: "Pranta Komputer Ahli Pertama", kelas_jabatan: 8, b: 0, k: 2, selisih: -2 },
  { id: 'default-8', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 8, nama_jabatan: "Pranata hubungan Masyarakat Ahli Pertama", kelas_jabatan: 8, b: 0, k: 1, selisih: -1 },
  { id: 'default-9', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 9, nama_jabatan: "Analis Pengolahan Keuangan APBN Ahli Pertama", kelas_jabatan: 8, b: 2, k: 1, selisih: -1 },
  { id: 'default-10', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 10, nama_jabatan: "Arsiparis mahir", kelas_jabatan: 7, b: 1, k: 2, selisih: -1 },
  { id: 'default-11', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 11, nama_jabatan: "Pranata SDM Aparatur Mahir", kelas_jabatan: 7, b: 0, k: 2, selisih: -2 },
  { id: 'default-12', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 12, nama_jabatan: "Penata Laksana Barang Terapil", kelas_jabatan: 7, b: 0, k: 1, selisih: -1 },
  { id: 'default-13', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 13, nama_jabatan: "Pranata keuangan APBN Terampil", kelas_jabatan: 7, b: 0, k: 1, selisih: -1 },
  { id: 'default-14', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 14, nama_jabatan: "Penelaah Teknis Kebijakan", kelas_jabatan: 7, b: 1, k: 6, selisih: -5 },
  { id: 'default-15', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 15, nama_jabatan: "Pranata SDM Aparatur Terampil", kelas_jabatan: 6, b: 1, k: 3, selisih: -2 },
  { id: 'default-16', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 16, nama_jabatan: "Arsiparis Terampil", kelas_jabatan: 6, b: 0, k: 2, selisih: -2 },
  { id: 'default-17', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 17, nama_jabatan: "Pranata hubungan Masyarakat Terampil", kelas_jabatan: 6, b: 0, k: 1, selisih: -1 },
  { id: 'default-18', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 18, nama_jabatan: "Pengolah Data dan Informasi", kelas_jabatan: 6, b: 5, k: 8, selisih: -3 },
  { id: 'default-19', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 19, nama_jabatan: "Pengolah Keprotokolan", kelas_jabatan: 6, b: 0, k: 1, selisih: -1 },
  { id: 'default-20', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 20, nama_jabatan: "Pengadministrasi Perkantoran", kelas_jabatan: 5, b: 5, k: 4, selisih: 1 },
  { id: 'default-21', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 21, nama_jabatan: "Pengadministrasi Perkantoran #20", kelas_jabatan: 5, b: 1, k: 1, selisih: 0 },
  { id: 'default-22', bagian: "Subbagian Tata Usaha (TU)", kategori: "Fungsional & Pelaksana", no_urut: 22, nama_jabatan: "Operator Layanan Operasional", kelas_jabatan: 5, b: 1, k: 1, selisih: 0 },
  { id: 'default-23', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Struktural", no_urut: 1, nama_jabatan: "Kepala Bidang Fasilitasi dan Advokasi Bahasa dan Sastra", kelas_jabatan: 12, b: 1, k: 0, selisih: 0 },
  { id: 'default-24', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Fungsional & Pelaksana", no_urut: 2, nama_jabatan: "Widyabasa Ahli Muda", kelas_jabatan: 10, b: 1, k: 2, selisih: -1 },
  { id: 'default-25', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Fungsional & Pelaksana", no_urut: 3, nama_jabatan: "Widyabasa Ahli Pertama", kelas_jabatan: 8, b: 4, k: 3, selisih: 1 },
  { id: 'default-26', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Fungsional & Pelaksana", no_urut: 4, nama_jabatan: "Penelaah Teknis Kebijakan", kelas_jabatan: 7, b: 2, k: 6, selisih: -4 },
  { id: 'default-27', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Fungsional & Pelaksana", no_urut: 5, nama_jabatan: "Operator Laboratorium", kelas_jabatan: 6, b: 0, k: 3, selisih: -3 },
  { id: 'default-28', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Fungsional & Pelaksana", no_urut: 6, nama_jabatan: "Teknisi Laboratorium", kelas_jabatan: 6, b: 2, k: 0, selisih: 2 },
  { id: 'default-29', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Fungsional & Pelaksana", no_urut: 7, nama_jabatan: "Pengolah Data dan Informasi", kelas_jabatan: 6, b: 1, k: 4, selisih: -3 },
  { id: 'default-30', bagian: "Bidang Fasilitasi dan Advokasi", kategori: "Fungsional & Pelaksana", no_urut: 8, nama_jabatan: "Pengadministrasi Perkantoran", kelas_jabatan: 5, b: 0, k: 2, selisih: -2 },
  { id: 'default-31', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 1, nama_jabatan: "Widyabasa Ahli Utama", kelas_jabatan: 14, b: 0, k: 2, selisih: -2 },
  { id: 'default-32', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 2, nama_jabatan: "Widyabasa Ahli Madya", kelas_jabatan: 12, b: 5, k: 5, selisih: 0 },
  { id: 'default-33', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 3, nama_jabatan: "Widyabasa Ahli Madya #5", kelas_jabatan: 12, b: 0, k: 2, selisih: -2 },
  { id: 'default-34', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 4, nama_jabatan: "Perencana Ahli Madya", kelas_jabatan: 12, b: 0, k: 1, selisih: -1 },
  { id: 'default-35', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 5, nama_jabatan: "Analis Pengolaan Keuangan APBN Ahli Muda", kelas_jabatan: 10, b: 2, k: 2, selisih: 0 },
  { id: 'default-36', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 6, nama_jabatan: "Widyabasa Ahli Muda", kelas_jabatan: 10, b: 10, k: 8, selisih: 2 },
  { id: 'default-37', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 7, nama_jabatan: "Perencana Ahli Muda", kelas_jabatan: 10, b: 0, k: 1, selisih: -1 },
  { id: 'default-38', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 8, nama_jabatan: "Perencana Ahli Muda********", kelas_jabatan: 10, b: 0, k: 1, selisih: -1 },
  { id: 'default-39', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 9, nama_jabatan: "Analis SDM Aparatur Ahli Muda", kelas_jabatan: 10, b: 1, k: 1, selisih: 0 },
  { id: 'default-40', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 10, nama_jabatan: "Pranata Keuangan APBN Penyelia", kelas_jabatan: 9, b: 1, k: 3, selisih: -2 },
  { id: 'default-41', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 11, nama_jabatan: "Pranata Komputer Ahli Muda", kelas_jabatan: 9, b: 0, k: 1, selisih: -1 },
  { id: 'default-42', bagian: "Jabatan Fungsional", kategori: "Jabatan Fungsional", no_urut: 12, nama_jabatan: "Widyabasa Ahli Pertama", kelas_jabatan: 8, b: 11, k: 8, selisih: 3 },
  { id: 'default-43', bagian: "Jabatan Fungsional", kategori: "Jabatan Pelaksana", no_urut: 1, nama_jabatan: "Penelaah Teknis Kebijakan", kelas_jabatan: 7, b: 13, k: 10, selisih: 5 },
  { id: 'default-44', bagian: "Jabatan Fungsional", kategori: "Jabatan Pelaksana", no_urut: 2, nama_jabatan: "Perevitalisasi Bahasa dan Sastra", kelas_jabatan: 7, b: 0, k: 5, selisih: -5 },
  { id: 'default-45', bagian: "Jabatan Fungsional", kategori: "Jabatan Pelaksana", no_urut: 3, nama_jabatan: "Penata Layanan Oprasional #20", kelas_jabatan: 7, b: 1, k: 1, selisih: 0 },
  { id: 'default-46', bagian: "Jabatan Fungsional", kategori: "Jabatan Pelaksana", no_urut: 4, nama_jabatan: "Pengolah Data dan Informasi", kelas_jabatan: 6, b: 6, k: 5, selisih: 1 },
  { id: 'default-47', bagian: "Jabatan Fungsional", kategori: "Jabatan Pelaksana", no_urut: 5, nama_jabatan: "Pengadministrasi Perkantoran", kelas_jabatan: 5, b: 5, k: 2, selisih: 3 },
  { id: 'default-48', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 1, nama_jabatan: "Widyabasa Ahli Utama", kelas_jabatan: 14, b: 0, k: 2, selisih: -2 },
  { id: 'default-49', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 2, nama_jabatan: "Widyabasa Ahli Madya", kelas_jabatan: 12, b: 5, k: 8, selisih: -3 },
  { id: 'default-50', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 3, nama_jabatan: "Widyabasa Ahli Madya******", kelas_jabatan: 12, b: 0, k: 1, selisih: -1 },
  { id: 'default-51', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 4, nama_jabatan: "Perencana Ahli Madya", kelas_jabatan: 12, b: 0, k: 1, selisih: -1 },
  { id: 'default-52', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 5, nama_jabatan: "Pengembang Teknologi Pembelajaran Ahli Madya", kelas_jabatan: 12, b: 0, k: 2, selisih: -2 },
  { id: 'default-53', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 6, nama_jabatan: "Analis Pengolahan Keuangan APBN Ahli Muda", kelas_jabatan: 10, b: 2, k: 1, selisih: 1 },
  { id: 'default-54', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 7, nama_jabatan: "Analis Pengolahan Keuangan APBN Ahli Muda*******", kelas_jabatan: 10, b: 0, k: 1, selisih: -1 },
  { id: 'default-55', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 8, nama_jabatan: "Perencana Ahli Muda", kelas_jabatan: 10, b: 0, k: 2, selisih: -2 },
  { id: 'default-56', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 9, nama_jabatan: "Pengembang Teknologi Pembelajaran Ahli Madya", kelas_jabatan: 10, b: 0, k: 2, selisih: -2 },
  { id: 'default-57', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 10, nama_jabatan: "Widyabasa Ahli Muda", kelas_jabatan: 10, b: 10, k: 6, selisih: 4 },
  { id: 'default-58', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 11, nama_jabatan: "Analis SDM Aparatur Ahli Muda", kelas_jabatan: 10, b: 1, k: 1, selisih: 0 },
  { id: 'default-59', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 12, nama_jabatan: "Pranata Keuangan APBN Penyelia", kelas_jabatan: 9, b: 1, k: 4, selisih: -3 },
  { id: 'default-60', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 13, nama_jabatan: "Pranata Komputer Ahli Muda", kelas_jabatan: 9, b: 0, k: 1, selisih: -1 },
  { id: 'default-61', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 14, nama_jabatan: "Widyabasa Ahli Pertama", kelas_jabatan: 8, b: 11, k: 8, selisih: 3 },
  { id: 'default-62', bagian: "Kepala Pusat", kategori: "Jabatan Fungsional", no_urut: 15, nama_jabatan: "Pengembangan Teknologi Pembelajaran Ahli Pertama", kelas_jabatan: 8, b: 0, k: 2, selisih: -2 },
  { id: 'default-63', bagian: "Kepala Pusat", kategori: "Jabatan Pelaksana", no_urut: 1, nama_jabatan: "Penelaah Teknis Kebijakan", kelas_jabatan: 7, b: 13, k: 7, selisih: 6 },
  { id: 'default-64', bagian: "Kepala Pusat", kategori: "Jabatan Pelaksana", no_urut: 2, nama_jabatan: "Penyuluh Bahasa", kelas_jabatan: 7, b: 0, k: 14, selisih: -7 },
  { id: 'default-65', bagian: "Kepala Pusat", kategori: "Jabatan Pelaksana", no_urut: 3, nama_jabatan: "Pengolah Data dan Informasi", kelas_jabatan: 6, b: 6, k: 4, selisih: 2 },
  { id: 'default-66', bagian: "Kepala Pusat", kategori: "Jabatan Pelaksana", no_urut: 4, nama_jabatan: "Pengadministrasi Perkantoran", kelas_jabatan: 5, b: 5, k: 2, selisih: -2 },
];
