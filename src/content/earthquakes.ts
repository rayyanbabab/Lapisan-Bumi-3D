export type Earthquake = {
  id: string;
  title: string;
  place: string;
  mag: number;
  time: number;
  depthKm: number;
  lat: number;
  lon: number;
  felt?: number;
  significance: number;
  type: 'shallow' | 'intermediate' | 'deep';
  geologicalNote: string;
  sourceUrl?: string;
};

/** Curated historical and benchmark earthquakes with precise hypocenter depths. */
export const benchmarkEarthquakes: Earthquake[] = [
  {
    id: 'eq-valdivia-1960',
    title: 'M 9.5 - Valdivia, Chili (1960)',
    place: 'Lepas Pantai Chili Selatan',
    mag: 9.5,
    time: -303033600000, // May 22, 1960
    depthKm: 33,
    lat: -38.29,
    lon: -73.05,
    significance: 1000,
    type: 'shallow',
    geologicalNote: 'Gempa bumi terbesar yang pernah tercatat dalam sejarah seismik modern. Megathrust subduksi Lempeng Nazca ke bawah Lempeng Amerika Selatan.',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/official19600522191114_30',
  },
  {
    id: 'eq-aceh-2004',
    title: 'M 9.1 - Samudra Hindia Barat Aceh (2004)',
    place: 'Lepas Pantai Barat Sumatra Utara, Indonesia',
    mag: 9.1,
    time: 1104022733000, // Dec 26, 2004
    depthKm: 30,
    lat: 3.316,
    lon: 95.854,
    significance: 1000,
    type: 'shallow',
    geologicalNote: 'Patahan sepanjang 1.300 km pada zona subduksi Lempeng Indo-Australia di bawah Lempeng Burma/Eurasia. Membangkitkan tsunami lintas Samudra Hindia.',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/official20041226005853450_30',
  },
  {
    id: 'eq-tohoku-2011',
    title: 'M 9.1 - Tohoku, Pantai Timur Honshu, Jepang (2011)',
    place: 'Dekat Pantai Timur Honshu, Jepang',
    mag: 9.1,
    time: 1299822984000, // Mar 11, 2011
    depthKm: 29,
    lat: 38.297,
    lon: 142.373,
    significance: 1000,
    type: 'shallow',
    geologicalNote: 'Pergeseran megathrust Palung Jepang di mana Lempeng Pasifik menunjam ke bawah lempeng busur timur laut Jepang sebesar 50+ meter.',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/official20110311054624120_30',
  },
  {
    id: 'eq-palu-2018',
    title: 'M 7.5 - Palu, Sulawesi Tengah (2018)',
    place: '78 km N dari Palu, Sulawesi Tengah, Indonesia',
    mag: 7.5,
    time: 1538128965000, // Sep 28, 2018
    depthKm: 20,
    lat: -0.178,
    lon: 119.84,
    significance: 950,
    type: 'shallow',
    geologicalNote: 'Gempa sesar geser (sinistral strike-slip) di sepanjang Sesar Palu-Koro yang memicu likuifaksi masif di Petobo dan tsunami teluk Palu.',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/us1000h3p4',
  },
  {
    id: 'eq-cianjur-2022',
    title: 'M 5.6 - Cianjur, Jawa Barat (2022)',
    place: '18 km SW dari Ciranjang-hilir, Jawa Barat, Indonesia',
    mag: 5.6,
    time: 1668992468000, // Nov 21, 2022
    depthKm: 10,
    lat: -6.853,
    lon: 107.095,
    significance: 850,
    type: 'shallow',
    geologicalNote: 'Gempa kerak dangkal akibat pergeseran sesar aktif di daratan Jawa Barat (Sesar Cugenang). Kedalaman sangat dangkal (10 km) memicu guncangan kuat di permukaan.',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/us7000ir9t',
  },
  {
    id: 'eq-bolivia-deep-1994',
    title: 'M 8.2 - Bolivia Deep Hypocenter (1994)',
    place: 'Bolivia Tengah',
    mag: 8.2,
    time: 771120000000,
    depthKm: 647,
    lat: -13.84,
    lon: -67.55,
    significance: 900,
    type: 'deep',
    geologicalNote: 'Gempa fokus dalam (deep-focus earthquake) di zona transisi mantel pada kedalaman 647 km di lempeng subduksi Nazca yang menembus mantel dalam.',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/usp0006e1g',
  },
  {
    id: 'eq-tonga-2022',
    title: 'M 7.3 - Palu Kepulauan Tonga (2022)',
    place: '211 km ESE dari Neiafu, Tonga',
    mag: 7.3,
    time: 1668165509000,
    depthKm: 24,
    lat: -19.29,
    lon: -172.13,
    significance: 880,
    type: 'shallow',
    geologicalNote: 'Terletak di dekat Palung Tonga, salah satu zona konvergen dengan pergerakan tercepat di dunia (~24 cm/tahun).',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/us7000inkc',
  },
  {
    id: 'eq-fiji-deep-2018',
    title: 'M 8.2 - Fiji Deep Subduction (2018)',
    place: '280 km NNE dari Ndoi Island, Fiji',
    mag: 8.2,
    time: 1534642196000,
    depthKm: 600,
    lat: -18.113,
    lon: -178.153,
    significance: 950,
    type: 'deep',
    geologicalNote: 'Gempa sangat dalam di zona Wadati-Benioff (600 km). Gelombang seismik menembus inti Bumi dan terdeteksi di seismometer seluruh dunia.',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/eventpage/us1000gimq',
  },
];
