const fs = require('fs');
const excelData = JSON.parse(fs.readFileSync('c:/laragon/www/Employee/Employee-Management/scratch/outsourcing_excel.json', 'utf8'));

// Exact manual mapping of DB ID to Excel index/name
const mapping = [
  { dbId: 1, excelName: 'Andrianto' },
  { dbId: 2, excelName: 'Heri Heryanto' },
  { dbId: 3, excelName: 'Nandang Sanjaya' },
  { dbId: 4, excelName: 'Yudistira' },
  { dbId: 5, excelName: 'Abdul Rahman' },
  { dbId: 6, excelName: 'Agam Juanda' },
  { dbId: 7, excelName: 'Arif Harmoko' },
  { dbId: 8, excelName: 'Enrico Rizki Aditiya' },
  { dbId: 9, excelName: 'Ismah Wahyuni' },
  { dbId: 10, excelName: 'Nurul Pazri' },
  { dbId: 11, excelName: 'Renaldi' },
  { dbId: 12, excelName: 'Andri Supriadi' },
  { dbId: 13, excelName: 'Farhan Fauzian' },
  { dbId: 14, excelName: 'Ihat' },
  { dbId: 15, excelName: 'Ijan Herman' },
  { dbId: 16, excelName: 'Ilham Januari Putra' },
  { dbId: 17, excelName: 'Mariana Sopiani' },
  { dbId: 18, excelName: 'Moh.Syahrul' },
  { dbId: 19, excelName: 'Muhammad Faturrahman Riffai' },
  { dbId: 20, excelName: 'Muhamad Rifaldi Hapisa Pratama' },
  { dbId: 21, excelName: 'Suyatno' },
  { dbId: 22, excelName: 'Ridhwan Ahmad Rizqiansyah' },
  { dbId: 23, excelName: 'Aditya Pratama' }
];

let sql = `-- Migration: Menambahkan kolom NIK, Tempat/Tanggal Lahir, Jenis Kelamin, dan Alamat pada tabel outsourcing_employees
ALTER TABLE public.outsourcing_employees
ADD COLUMN IF NOT EXISTS nik text,
ADD COLUMN IF NOT EXISTS tempat_tanggal_lahir text,
ADD COLUMN IF NOT EXISTS jenis_kelamin text,
ADD COLUMN IF NOT EXISTS alamat text;

-- Update data pegawai alih daya dari file Rekap Data Pegawai Pihak Ketiga.xlsx
`;

const mappedList = [];
for (const m of mapping) {
  const item = excelData.find(e => e.nama.trim().toLowerCase() === m.excelName.trim().toLowerCase());
  if (!item) {
    console.error('NOT FOUND IN EXCEL:', m.excelName);
    continue;
  }
  mappedList.push({
    dbId: m.dbId,
    nama: item.nama,
    nik: item.nik,
    tempat_tanggal_lahir: item.tempat_tanggal_lahir,
    jenis_kelamin: item.jenis_kelamin,
    alamat: item.alamat,
    perusahaan: item.nama_perusahaan
  });

  const escapeSql = (s) => (s || '').replace(/'/g, "''");

  sql += `UPDATE public.outsourcing_employees SET ` +
    `nik = '${escapeSql(item.nik)}', ` +
    `tempat_tanggal_lahir = '${escapeSql(item.tempat_tanggal_lahir)}', ` +
    `jenis_kelamin = '${escapeSql(item.jenis_kelamin)}', ` +
    `alamat = '${escapeSql(item.alamat)}' ` +
    `WHERE id = ${m.dbId};\n`;
}

console.log('Successfully mapped all', mappedList.length, 'records.');
fs.writeFileSync('c:/laragon/www/Employee/Employee-Management/backend/migrations/20261123_add_outsourcing_employee_fields.sql', sql);
fs.writeFileSync('c:/laragon/www/Employee/Employee-Management/scratch/complete_outsourcing_update.json', JSON.stringify(mappedList, null, 2));
console.log('Generated SQL file: backend/migrations/20261123_add_outsourcing_employee_fields.sql');
