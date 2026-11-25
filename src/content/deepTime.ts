import type { DeepTimeEpoch } from './schema';
import { refs } from './sources';

/** Verified geological epochs tracing continental breakup from Pangea (300 Ma) to modern Indonesia (0 Ma). */
export const deepTimeEpochs: DeepTimeEpoch[] = [
  {
    ageMa: 300,
    name: 'Karbon Akhir - Awal Perm',
    era: 'Paleozoikum',
    title: 'Superbenua Pangea Terbentuk',
    co2PpmApprox: '≈ 300–400 ppm',
    summary:
      'Seluruh daratan utama Bumi bertumbukan menjadi satu superbenua tunggal Pangea, dikelilingi oleh super-samudra tunggal Panthalassa dan Teluk Tethys Paleo di sebelah timur.',
    nusantaraNote:
      'Sebagian kerak benua awal penyusun Sumatra dan Semenanjung Malaya (Blok Sibumasu & Indochina) mulai terlepas dari tepi utara Gondwana bergerak menuju Cathaysia di Samudra Paleo-Tethys.',
    plates: [
      { plateId: 'north-america', name: 'Amerika Utara (Laurasia)', lat: 8, lon: -24, rotDeg: -22, scale: 1.0, color: '#6b8e5a' },
      { plateId: 'eurasia', name: 'Eurasia', lat: 24, lon: 18, rotDeg: -14, scale: 1.15, color: '#78955c' },
      { plateId: 'south-america', name: 'Amerika Selatan', lat: -22, lon: -22, rotDeg: 28, scale: 0.92, color: '#839856' },
      { plateId: 'africa', name: 'Afrika', lat: -14, lon: 6, rotDeg: 14, scale: 1.05, color: '#9c8c58' },
      { plateId: 'india', name: 'India', lat: -45, lon: 34, rotDeg: 40, scale: 0.56, color: '#b07b4f' },
      { plateId: 'australia', name: 'Australia', lat: -56, lon: 70, rotDeg: -45, scale: 0.72, color: '#c48f5a' },
      { plateId: 'antarctica', name: 'Antartika', lat: -72, lon: 22, rotDeg: 0, scale: 0.85, color: '#cbd5e1' },
      { plateId: 'sundaland', name: 'Paparan Sunda (Purba)', lat: 4, lon: 58, rotDeg: -30, scale: 0.45, color: '#f59e0b' },
    ],
    sources: [refs.scotese, refs.spec],
    verified: true,
  },
  {
    ageMa: 250,
    name: 'Batas Perm-Trias',
    era: 'Paleozoikum / Mesozoikum',
    title: 'Puncak Pangea & Banjir Basal Siberia',
    co2PpmApprox: '≈ 2.000+ ppm',
    summary:
      'Kepunahan massal terbesar sepanjang sejarah Bumi (The Great Dying) bertepatan dengan letusan masif Siberian Traps, memanaskan iklim Pangea yang gersang di bagian pedalaman.',
    nusantaraNote:
      'Blok Sibumasu mulai bertumbukan dengan Indochina membentuk inti Paparan Sunda (Sundaland) purba serta jalur granit timah di Bangka-Belitung hingga Semenanjung Malaya.',
    plates: [
      { plateId: 'north-america', name: 'Amerika Utara', lat: 16, lon: -28, rotDeg: -18, scale: 1.0, color: '#748e58' },
      { plateId: 'eurasia', name: 'Eurasia', lat: 32, lon: 26, rotDeg: -10, scale: 1.15, color: '#7a945b' },
      { plateId: 'south-america', name: 'Amerika Selatan', lat: -19, lon: -24, rotDeg: 22, scale: 0.92, color: '#8a9155' },
      { plateId: 'africa', name: 'Afrika', lat: -10, lon: 8, rotDeg: 10, scale: 1.05, color: '#a18653' },
      { plateId: 'india', name: 'India', lat: -40, lon: 38, rotDeg: 35, scale: 0.56, color: '#b4744a' },
      { plateId: 'australia', name: 'Australia', lat: -54, lon: 82, rotDeg: -40, scale: 0.72, color: '#c48f5a' },
      { plateId: 'antarctica', name: 'Antartika', lat: -74, lon: 25, rotDeg: 0, scale: 0.85, color: '#cbd5e1' },
      { plateId: 'sundaland', name: 'Paparan Sunda (Purba)', lat: 10, lon: 74, rotDeg: -22, scale: 0.45, color: '#f59e0b' },
    ],
    sources: [refs.scotese],
    verified: true,
  },
  {
    ageMa: 150,
    name: 'Jura Akhir (Era Dinosaurus)',
    era: 'Mesozoikum',
    title: 'Pecahnya Pangea: Laurasia & Gondwana',
    co2PpmApprox: '≈ 1.200–1.500 ppm',
    summary:
      'Samudra Atlantik Tengah terbuka luas memisahkan Laurasia di utara (Amerika Utara + Eurasia) dari Gondwana di selatan. Permukaan laut sangat tinggi menutupi banyak cekungan dangkal.',
    nusantaraNote:
      'Samudra Tethys Muda membentang luas di selatan Sundaland. Kerak benua mikrokontinen asal Australia (kelak menjadi bagian Sulawesi Timur, Sumba, Buton, dan Papua Barat) mulai terpecah dari tepi Gondwana.',
    plates: [
      { plateId: 'north-america', name: 'Amerika Utara', lat: 28, lon: -48, rotDeg: -12, scale: 1.0, color: '#608c54' },
      { plateId: 'eurasia', name: 'Eurasia', lat: 39, lon: 48, rotDeg: -5, scale: 1.15, color: '#6b9459' },
      { plateId: 'south-america', name: 'Amerika Selatan', lat: -16, lon: -32, rotDeg: 14, scale: 0.92, color: '#789854' },
      { plateId: 'africa', name: 'Afrika', lat: -4, lon: 14, rotDeg: 5, scale: 1.05, color: '#9c8c58' },
      { plateId: 'india', name: 'India', lat: -36, lon: 46, rotDeg: 28, scale: 0.56, color: '#b07b4f' },
      { plateId: 'australia', name: 'Australia', lat: -52, lon: 98, rotDeg: -32, scale: 0.72, color: '#c48f5a' },
      { plateId: 'antarctica', name: 'Antartika', lat: -80, lon: 15, rotDeg: 0, scale: 0.85, color: '#e2e8f0' },
      { plateId: 'sundaland', name: 'Sundaland', lat: 12, lon: 92, rotDeg: -14, scale: 0.45, color: '#f59e0b' },
    ],
    sources: [refs.scotese],
    verified: true,
  },
  {
    ageMa: 100,
    name: 'Kapur Tengah',
    era: 'Mesozoikum',
    title: 'India Lepas Landas ke Utara & Atlantik Selatan Terbuka',
    co2PpmApprox: '≈ 1.000 ppm',
    summary:
      'Amerika Selatan berpisah dari Afrika melahirkan Samudra Atlantik Selatan. Sementara itu, Lempeng India berpisah dari Madagaskar/Antartika dan berpacu cepat ke arah timur laut.',
    nusantaraNote:
      'Zona subduksi Kapur terbentuk di sepanjang sisi selatan Sundaland melalui Jawa Tengah (kompleks melange Karangsambung & Meratus di Kalimantan), mengawali batas aktif Busur Sunda purba.',
    plates: [
      { plateId: 'north-america', name: 'Amerika Utara', lat: 36, lon: -72, rotDeg: -8, scale: 1.0, color: '#5b8a52' },
      { plateId: 'eurasia', name: 'Eurasia', lat: 44, lon: 68, rotDeg: -2, scale: 1.15, color: '#639058' },
      { plateId: 'south-america', name: 'Amerika Selatan', lat: -14, lon: -44, rotDeg: 8, scale: 0.92, color: '#6f9653' },
      { plateId: 'africa', name: 'Afrika', lat: 0, lon: 18, rotDeg: 2, scale: 1.05, color: '#948653' },
      { plateId: 'india', name: 'India', lat: -22, lon: 62, rotDeg: 16, scale: 0.56, color: '#b4744a' },
      { plateId: 'australia', name: 'Australia', lat: -48, lon: 112, rotDeg: -22, scale: 0.72, color: '#c48f5a' },
      { plateId: 'antarctica', name: 'Antartika', lat: -83, lon: 0, rotDeg: 0, scale: 0.85, color: '#e2e8f0' },
      { plateId: 'sundaland', name: 'Sundaland', lat: 8, lon: 100, rotDeg: -8, scale: 0.45, color: '#f59e0b' },
    ],
    sources: [refs.scotese],
    verified: true,
  },
  {
    ageMa: 66,
    name: 'Batas Kapur-Paleogen (K-Pg)',
    era: 'Akhir Mesozoikum',
    title: 'Tumbukan Asteroid Chicxulub & Banjir Basal Deccan',
    co2PpmApprox: '≈ 500–700 ppm',
    summary:
      'Asteroid berdiameter ~10 km menghantam Semenanjung Yucatán (Chicxulub) bersamaan dengan erupsi raksasa Deccan Traps ketika India melintasi Mantle Plume Réunion, mengakhiri era dinosaurus non-avian.',
    nusantaraNote:
      'Sundaland tetap stabil di garis khatulistiwa sebagai inti daratan Sumatra-Kalimantan-Jawa barat, sementara Lempeng India terus melaju mendekati tepi selatan Asia.',
    impactEvent: 'Tumbukan Asteroid Chicxulub (21,4° LU, 89,5° BB)',
    plates: [
      { plateId: 'north-america', name: 'Amerika Utara', lat: 41, lon: -84, rotDeg: -5, scale: 1.0, color: '#588652' },
      { plateId: 'eurasia', name: 'Eurasia', lat: 47, lon: 78, rotDeg: 0, scale: 1.15, color: '#618f57' },
      { plateId: 'south-america', name: 'Amerika Selatan', lat: -14, lon: -54, rotDeg: 5, scale: 0.92, color: '#6d9553' },
      { plateId: 'africa', name: 'Afrika', lat: 2, lon: 20, rotDeg: 0, scale: 1.05, color: '#948653' },
      { plateId: 'india', name: 'India', lat: -6, lon: 72, rotDeg: 8, scale: 0.56, color: '#b4744a' },
      { plateId: 'australia', name: 'Australia', lat: -44, lon: 120, rotDeg: -16, scale: 0.72, color: '#c48f5a' },
      { plateId: 'antarctica', name: 'Antartika', lat: -85, lon: 0, rotDeg: 0, scale: 0.85, color: '#f1f5f9' },
      { plateId: 'sundaland', name: 'Sundaland', lat: 5, lon: 103, rotDeg: -4, scale: 0.45, color: '#f59e0b' },
    ],
    sources: [refs.scotese, refs.spec],
    verified: true,
  },
  {
    ageMa: 20,
    name: 'Miosen Awal',
    era: 'Kenozoikum (Neogen)',
    title: 'Pengangkatan Himalaya & Terbentuknya Nusantara Modern',
    co2PpmApprox: '≈ 280–400 ppm',
    summary:
      'Tumbukan dahsyat India-Eurasia telah mengangkat Dataran Tinggi Tibet dan Himalaya. Sementara di tenggara Asia, Australia bergerak cepat ke utara menghantam busur kepulauan tropis.',
    nusantaraNote:
      'Kolisi Australia-Papua dengan busur Filipina-Halmahera memelintir pulau Sulawesi membentuk huruf "K", memekarkan Laut Banda, serta memicu pengangkatan pegunungan Bukit Barisan dan cekungan migas Sumatra Selatan.',
    plates: [
      { plateId: 'north-america', name: 'Amerika Utara', lat: 44, lon: -96, rotDeg: -2, scale: 1.0, color: '#53824e' },
      { plateId: 'eurasia', name: 'Eurasia', lat: 49, lon: 84, rotDeg: 0, scale: 1.15, color: '#5e8b55' },
      { plateId: 'south-america', name: 'Amerika Selatan', lat: -15, lon: -60, rotDeg: 2, scale: 0.92, color: '#6b9252' },
      { plateId: 'africa', name: 'Afrika', lat: 4, lon: 21, rotDeg: 0, scale: 1.05, color: '#948653' },
      { plateId: 'india', name: 'India', lat: 18, lon: 78, rotDeg: 2, scale: 0.56, color: '#b4744a' },
      { plateId: 'australia', name: 'Australia', lat: -32, lon: 130, rotDeg: -6, scale: 0.72, color: '#c48f5a' },
      { plateId: 'antarctica', name: 'Antartika', lat: -88, lon: 0, rotDeg: 0, scale: 0.85, color: '#f8fafc' },
      { plateId: 'sundaland', name: 'Nusantara / Sundaland', lat: 0, lon: 108, rotDeg: -2, scale: 0.48, color: '#f59e0b' },
    ],
    sources: [refs.scotese, refs.bishop],
    verified: true,
  },
  {
    ageMa: 0,
    name: 'Holosen (Masa Kini)',
    era: 'Kenozoikum (Kuarter)',
    title: 'Konfigurasi Benua & Cincin Api Nusantara Sekarang',
    co2PpmApprox: '≈ 420 ppm',
    summary:
      'Posisi lempeng Bumi masa kini. Samudra Atlantik terus melebar ~2,5 cm/tahun, Afrika Timur mulai retak membelah diri, dan Lempeng Indo-Australia menunjam ~6,7 cm/tahun di bawah Indonesia.',
    nusantaraNote:
      'Indonesia duduk tepat di pertemuan tiga lempeng besar (Eurasia, Indo-Australia, dan Pasifik/Laut Filipina), melahirkan >120 gunung api aktif, palung laut dalam, dan cekungan sedimen kaya sumber daya alam.',
    plates: [
      { plateId: 'north-america', name: 'Amerika Utara', lat: 46, lon: -100, rotDeg: 0, scale: 1.0, color: '#4d7c4a' },
      { plateId: 'eurasia', name: 'Eurasia', lat: 50, lon: 88, rotDeg: 0, scale: 1.15, color: '#588652' },
      { plateId: 'south-america', name: 'Amerika Selatan', lat: -15, lon: -62, rotDeg: 0, scale: 0.92, color: '#668d50' },
      { plateId: 'africa', name: 'Afrika', lat: 6, lon: 22, rotDeg: 0, scale: 1.05, color: '#948653' },
      { plateId: 'india', name: 'India', lat: 21, lon: 78, rotDeg: 0, scale: 0.56, color: '#b4744a' },
      { plateId: 'australia', name: 'Australia', lat: -25, lon: 134, rotDeg: 0, scale: 0.72, color: '#c48f5a' },
      { plateId: 'antarctica', name: 'Antartika', lat: -89, lon: 0, rotDeg: 0, scale: 0.85, color: '#ffffff' },
      { plateId: 'sundaland', name: 'Indonesia / Nusantara', lat: -2, lon: 112, rotDeg: 0, scale: 0.48, color: '#f59e0b' },
    ],
    sources: [refs.scotese, refs.bird, refs.spec],
    verified: true,
  },
];
