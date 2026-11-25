import type { SatelliteInfo } from './schema';
import { refs } from './sources';

export const satellites: SatelliteInfo[] = [
  {
    id: 'iss',
    name: 'Stasiun Antariksa Internasional (ISS)',
    orbitType: 'LEO',
    altitudeKm: 408,
    inclinationDeg: 51.6,
    periodMinutes: 92.9,
    velocityKmS: 7.66,
    purpose: 'Laboratorium riset gravitasi mikro di dalam termosfer',
    summary:
      'Mengorbit sangat rendah pada ketinggian rata-rata ~408 km dengan kecepatan ~27.600 km/jam (15,5 kali mengelilingi Bumi setiap hari). Di ketinggian ini atmosfer masih memberi sedikit gesekan sehingga orbitnya perlu diangkat berkala.',
    sources: [refs.nasaVanAllen, refs.spec],
    verified: true,
  },
  {
    id: 'gps',
    name: 'Konstelasi Satelit GPS (MEO)',
    orbitType: 'MEO',
    altitudeKm: 20200,
    inclinationDeg: 55.0,
    periodMinutes: 718,
    velocityKmS: 3.87,
    purpose: 'Navigasi global & pengukuran deformasi lempeng tektonik',
    summary:
      'Berada di Orbit Bumi Menengah (~20.200 km), tepat di celah aman antara Sabuk Radiasi Van Allen Dalam dan Luar. Ilmuwan geosains memakai sinyal GPS geodetik milimeter-presisi untuk mengukur laju geser lempeng tektonik dan pembengkakan gunung api.',
    sources: [refs.nasaVanAllen],
    verified: true,
  },
  {
    id: 'geo-nusantara',
    name: 'Satelit Geostasioner (Himawari & Merah Putih)',
    orbitType: 'GEO',
    altitudeKm: 35786,
    inclinationDeg: 0.0,
    periodMinutes: 1436,
    velocityKmS: 3.07,
    purpose: 'Pemantauan cuaca Indonesia, sebaran abu vulkanik & telekomunikasi',
    summary:
      'Mengorbit tepat di atas bidang khatulistiwa pada ketinggian 35.786 km dengan periode persis sama dengan rotasi Bumi (23 jam 56 menit), sehingga tampak diam melayang di satu titik bujur langit Indonesia seperti satelit Merah Putih (108° BT) dan satelit cuaca Himawari (140,7° BT).',
    sources: [refs.nasaVanAllen],
    verified: true,
  },
];

export const vanAllenInfo = {
  innerRangeKm: '1.000 – 6.000 km',
  outerRangeKm: '13.000 – 60.000 km',
  description:
    'Dua sabuk partikel bermuatan tinggi (proton di sabuk dalam, elektron di sabuk luar) yang terperangkap oleh garis gaya medan magnet Bumi (magnetosfer). Sabuk ini melindungi atmosfer dan permukaan Bumi, sekaligus menjadi zona radiasi berbahaya yang harus dihindari satelit jangka panjang.',
};

export const satelliteById = new Map(satellites.map((s) => [s.id, s]));
