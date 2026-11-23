const fs = require('fs');
const excelData = JSON.parse(fs.readFileSync('c:/laragon/www/Employee/Employee-Management/scratch/outsourcing_excel.json', 'utf8'));

function norm(s) {
  return (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

const dbRows = [
  { id: 1, no: 1, nama_lengkap: 'Andrianto', jabatan: 'Pengemudi', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 2, no: 2, nama_lengkap: 'Heri Heryanto', jabatan: 'Pengemudi', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 3, no: 3, nama_lengkap: 'Nandang Sanjaya', jabatan: 'Pengemudi', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 4, no: 4, nama_lengkap: 'Yudhistira', jabatan: 'Pengemudi', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 5, no: 5, nama_lengkap: 'Abdulrohman', jabatan: 'Petugas Keamanan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 6, no: 6, nama_lengkap: 'Agam Juanda', jabatan: 'Petugas Keamanan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 7, no: 7, nama_lengkap: 'Arif Harmoko', jabatan: 'Petugas Keamanan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 8, no: 8, nama_lengkap: 'Enrico', jabatan: 'Petugas Keamanan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 9, no: 9, nama_lengkap: 'Ismah', jabatan: 'Petugas Keamanan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 10, no: 10, nama_lengkap: 'Nurul Pazri', jabatan: 'Petugas Keamanan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 11, no: 11, nama_lengkap: 'Renaldi', jabatan: 'Petugas Keamanan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 12, no: 12, nama_lengkap: 'Andri Supriadi', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 13, no: 13, nama_lengkap: 'Farhan Fauzi', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 14, no: 14, nama_lengkap: 'Ihat', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 15, no: 15, nama_lengkap: 'Ijan Herman', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 16, no: 16, nama_lengkap: 'Ilham Januari Putra', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 17, no: 17, nama_lengkap: 'Mariana Sopiani', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 18, no: 18, nama_lengkap: 'Moh. Syahrul', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 19, no: 19, nama_lengkap: 'Muhammad Faturrahman Riffai', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 20, no: 20, nama_lengkap: 'Muhammad Rifaldi Hapisa Pratama', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 21, no: 21, nama_lengkap: 'Suyatno', jabatan: 'Petugas Kebersihan', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 22, no: 22, nama_lengkap: 'Ridhwan Ahmad R', jabatan: 'Tenaga Administrasi', satuan_kerja: 'PT Terra Perkasa Mandiri' },
  { id: 23, no: 23, nama_lengkap: 'Aditya Pratama', jabatan: 'Pengawas', satuan_kerja: 'PT Terra Perkasa Mandiri' }
];

const matches = [];
for (const db of dbRows) {
  const match = excelData.find(ex => {
    const dName = norm(db.nama_lengkap);
    const eName = norm(ex.nama);
    return dName === eName || dName.includes(eName) || eName.includes(dName) || (dName.slice(0, 5) === eName.slice(0, 5));
  });
  if (match) {
    matches.push({
      id: db.id,
      no: db.no,
      dbName: db.nama_lengkap,
      exName: match.nama,
      nik: match.nik,
      tempat_tanggal_lahir: match.tempat_tanggal_lahir,
      jenis_kelamin: match.jenis_kelamin,
      alamat: match.alamat
    });
    console.log(`MATCH [ID ${db.id}] '${db.nama_lengkap}' <-> [Excel] '${match.nama}' | NIK: ${match.nik}`);
  } else {
    console.log(`NO MATCH: ${db.nama_lengkap}`);
  }
}

console.log('Total matches:', matches.length);
fs.writeFileSync('c:/laragon/www/Employee/Employee-Management/scratch/matched_outsourcing.json', JSON.stringify(matches, null, 2));
