import JPDirectory from "./jp-directory";
import PageTransition from "../_components/page-transition";

export const metadata = {
  title: "Jam Pelajaran (JP) | Pusbanglin",
  description:
    "Rekap jumlah jam pelajaran (JP) pengembangan kompetensi pegawai Pusat Pengembangan dan Pelindungan Bahasa dan Sastra tahun 2026",
};

export default function JPPage() {
  return (
    <PageTransition>
      <div className="employees-content min-w-0 max-w-full space-y-5">
        <JPDirectory />
      </div>
    </PageTransition>
  );
}
