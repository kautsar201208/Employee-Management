-- Migration: Menambahkan kolom NIK, Tempat/Tanggal Lahir, Jenis Kelamin, dan Alamat pada tabel outsourcing_employees
ALTER TABLE public.outsourcing_employees
ADD COLUMN IF NOT EXISTS nik text,
ADD COLUMN IF NOT EXISTS tempat_tanggal_lahir text,
ADD COLUMN IF NOT EXISTS jenis_kelamin text,
ADD COLUMN IF NOT EXISTS alamat text;

-- Update data pegawai alih daya dari file Rekap Data Pegawai Pihak Ketiga.xlsx
UPDATE public.outsourcing_employees SET nik = '3175011701920002', tempat_tanggal_lahir = 'Jakarta, 17 Januari 1992', jenis_kelamin = 'Laki-Laki', alamat = 'Jl. Kayu Manis IV Baru No.50 RT.08 RW.03, Kayu Manis, Matraman, Jakarta Timur' WHERE id = 1;
UPDATE public.outsourcing_employees SET nik = '327602011740018', tempat_tanggal_lahir = 'Ciamis, 03 November 1974', jenis_kelamin = 'Laki-Laki', alamat = 'Jl. Tipar Raya No.58 RT.01 RW.09, Mekarsari, Cimanggis, Depok' WHERE id = 2;
UPDATE public.outsourcing_employees SET nik = '3201101709910001', tempat_tanggal_lahir = 'Bogor, 17 September 1991', jenis_kelamin = 'Laki-Laki', alamat = 'Bojong Indah RT.06 RW.02, Bojong Indah, Parung, Bogor' WHERE id = 3;
UPDATE public.outsourcing_employees SET nik = '3201252112650001', tempat_tanggal_lahir = 'Bogor, 21 Desember 1965', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Paragajen RT.01 RW.06, Cibeureum, Cisarua, Bogor' WHERE id = 4;
UPDATE public.outsourcing_employees SET nik = '3201030401870004', tempat_tanggal_lahir = 'Bogor, 04 Juni 2024', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Tajur Tapos Rt.16 Rw.06 Hambalang, Citeureup, Bogor' WHERE id = 5;
UPDATE public.outsourcing_employees SET nik = '3205210409010003', tempat_tanggal_lahir = 'Garut, 14 Agustus 2002', jenis_kelamin = 'Laki-Laki', alamat = 'Sukamaju RT.07 RW.07, Sukalilah, Sukaresmi, Garut' WHERE id = 6;
UPDATE public.outsourcing_employees SET nik = '3276021008750011', tempat_tanggal_lahir = 'Jakarta, 10 Agustus 1975', jenis_kelamin = 'Laki-Laki', alamat = 'Jl. Televisi Blok C7 No.20 RT.05 RW.13, Mekarsari, Cimanggis, Depok' WHERE id = 7;
UPDATE public.outsourcing_employees SET nik = '3201031806950002', tempat_tanggal_lahir = 'Bogor, 18 Juni 1995', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Lengo RT.01 RW.01, Sukahati, Citeureup, Bogor' WHERE id = 8;
UPDATE public.outsourcing_employees SET nik = '3173074411830001', tempat_tanggal_lahir = 'Jakarta, 04 November 1983', jenis_kelamin = 'Perempuan', alamat = 'H. Marzuki Gg.H Zakaria/C 54 RT.03 RW.06, Jakarta Barat' WHERE id = 9;
UPDATE public.outsourcing_employees SET nik = '3207202901920002', tempat_tanggal_lahir = 'Ciamis, 29 Januari 1992', jenis_kelamin = 'Laki-Laki', alamat = 'Dusun Patinggen I RT.08 RW.02, Karangpawitan, Padaherang, Pangandaran' WHERE id = 10;
UPDATE public.outsourcing_employees SET nik = '3201030911960005', tempat_tanggal_lahir = 'Bogor, 23 Juli 1996', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Hambalang RT.08 RW.03, Hambalang, Citeureup, Bogor' WHERE id = 11;
UPDATE public.outsourcing_employees SET nik = '3201030504940010', tempat_tanggal_lahir = 'Bogor, 19 November 1994', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Tangkil RT.02 RW.01, Tangkil, Citeureup, Bogor' WHERE id = 12;
UPDATE public.outsourcing_employees SET nik = '3202330111030007', tempat_tanggal_lahir = 'Bogor, 01 November 2003', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Leuwinutug RT.05 RW.01, Leuwinutug, Citeureup, Bogor' WHERE id = 13;
UPDATE public.outsourcing_employees SET nik = '3201030202810007', tempat_tanggal_lahir = 'Bogor, 02 Februari 1981', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Tangkil RT.04 RW.02, Tangkil, Citeureup, Bogor' WHERE id = 14;
UPDATE public.outsourcing_employees SET nik = '3201031107950002', tempat_tanggal_lahir = 'Bogor, 02 April 1995', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Cikahalang RT.13 RW.05, Hambalang, Citeureup, Bogor' WHERE id = 15;
UPDATE public.outsourcing_employees SET nik = '3271012901940001', tempat_tanggal_lahir = 'Bogor, 29 Januari 1994', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Mekar Wangi RT.002 RW.013, Rangga Mekar, Bogor Selatan' WHERE id = 16;
UPDATE public.outsourcing_employees SET nik = '3201036803970001', tempat_tanggal_lahir = 'Bogor, 28 Maret 1997', jenis_kelamin = 'Perempuan', alamat = 'Kp. Tangkil RT.01 RW.01, Tangkil, Citeureup, Bogor' WHERE id = 17;
UPDATE public.outsourcing_employees SET nik = '3175063112790049', tempat_tanggal_lahir = 'Bogor, 31 Desember 1979', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Nagrog RT.01 RW.08, Ciampea Udik, Ciampea, Bogor' WHERE id = 18;
UPDATE public.outsourcing_employees SET nik = '1807032409040002', tempat_tanggal_lahir = 'Lampung, 24 September 2004', jenis_kelamin = 'Laki-Laki', alamat = 'Dusun V RT.03 RW.05, Pematang Tahalo, Jabung, Lampung Timur, Bogor Selatan' WHERE id = 19;
UPDATE public.outsourcing_employees SET nik = '3201032304020003', tempat_tanggal_lahir = 'Bogor, 23 April 2002', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Tangkil RT.01 RW.01, Tangkil, Citeureup, Bogor' WHERE id = 20;
UPDATE public.outsourcing_employees SET nik = '3301060101960003', tempat_tanggal_lahir = 'Cilacap, 01 Januari 1996', jenis_kelamin = 'Laki-Laki', alamat = 'Kp. Tangkil RT.01 RW.01, Tangkil, Citeureup, Bogor' WHERE id = 21;
UPDATE public.outsourcing_employees SET nik = '3174081012990002', tempat_tanggal_lahir = 'Jakarta, 10 Desember 1999', jenis_kelamin = 'Laki-Laki', alamat = 'Kompl. Pertani III/47 RT.06 RW.03, Duren Tiga, Pancoran, Jakarta Selatan' WHERE id = 22;
UPDATE public.outsourcing_employees SET nik = '3201132505950004', tempat_tanggal_lahir = 'Jakarta, 25 Mei 1995', jenis_kelamin = 'Laki-Laki', alamat = 'Perum Taman Raya Citayam G.4/24 RT.007 RW.013, Kel. Rawa Panjang, Kec. Bojonggede, Kab. Bogor' WHERE id = 23;
