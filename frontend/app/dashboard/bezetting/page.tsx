import BezettingDirectory from "./bezetting-directory";
import PageTransition from "../_components/page-transition";

export const metadata = {
  title: "Bezetting & Kebutuhan Pegawai | Pusbanglin",
  description:
    "Monitoring bezetting (B), kebutuhan (K), serta kekurangan/kelebihan pegawai per bagian di Pusat Pengembangan dan Pelindungan Bahasa dan Sastra",
};

export default function BezettingPage() {
  return (
    <PageTransition>
      <div className="employees-content min-w-0 max-w-full space-y-5">
        <BezettingDirectory />
      </div>
    </PageTransition>
  );
}
