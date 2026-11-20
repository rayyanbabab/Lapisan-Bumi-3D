/** Tectonic plates and Ring of Fire reference data. */
export type PlateBoundaryType = 'convergent' | 'divergent' | 'transform';

export type PlateInfo = {
  id: string;
  name: string;
  nativeName: string;
  areaMillionKm2: number;
  velocityCmPerYr: number;
  direction: string;
  description: string;
  notableFeatures: string[];
};

export const majorPlates: PlateInfo[] = [
  {
    id: 'pacific',
    name: 'Lempeng Pasifik',
    nativeName: 'Pacific Plate',
    areaMillionKm2: 103.3,
    velocityCmPerYr: 8.5,
    direction: 'Barat laut',
    description: 'Lempeng tektonik samudra terbesar di Bumi. Membentuk sebagian besar batas luar Cincin Api Pasifik (Ring of Fire) dengan zona subduksi aktif di sekelilingnya.',
    notableFeatures: ['Palung Mariana (10.994 m)', 'Punggung Pasifik Timur', 'Kepulauan Hawaii (titik panas/hotspot)'],
  },
  {
    id: 'indo-australian',
    name: 'Lempeng Indo-Australia',
    nativeName: 'Indo-Australian Plate',
    areaMillionKm2: 58.9,
    velocityCmPerYr: 6.7,
    direction: 'Utara - Timur laut',
    description: 'Lempeng gabungan yang bergerak menunjam ke bawah Lempeng Eurasia. Di Indonesia, subduksi ini membentuk Palung Sunda/Jawa, busur gunung api aktif Sumatra-Jawa-Nusa Tenggara, dan membenturkan India ke Asia membentuk Himalaya.',
    notableFeatures: ['Zona Megathrust Sumatra-Jawa', 'Pegunungan Himalaya', 'Palung Sunda'],
  },
  {
    id: 'eurasian',
    name: 'Lempeng Eurasia',
    nativeName: 'Eurasian Plate',
    areaMillionKm2: 67.8,
    velocityCmPerYr: 2.3,
    direction: 'Timur',
    description: 'Mencakup sebagian besar benua Eropa dan Asia. Berinteraksi intensif dengan Lempeng Indo-Australia dan Pasifik di wilayah Nusantara.',
    notableFeatures: ['Dataran Tinggi Tibet', 'Busur Vulkanik Indonesia Barat', 'Sesar Semangko Sumatra'],
  },
  {
    id: 'north-american',
    name: 'Lempeng Amerika Utara',
    nativeName: 'North American Plate',
    areaMillionKm2: 75.9,
    velocityCmPerYr: 2.1,
    direction: 'Barat daya',
    description: 'Mencakup benua Amerika Utara, Greenland, dan sebagian Samudra Atlantik barat serta Siberia timur laut.',
    notableFeatures: ['Sesar San Andreas (sesar geser transform)', 'Palung Aleut', 'Yellowstone Hotspot'],
  },
  {
    id: 'south-american',
    name: 'Lempeng Amerika Selatan',
    nativeName: 'South American Plate',
    areaMillionKm2: 43.6,
    velocityCmPerYr: 1.4,
    direction: 'Barat',
    description: 'Membentang dari Amerika Selatan ke arah Pematang Tengah Atlantik di timur. Di barat, lempeng ini bertumbukan dengan Lempeng Nazca membentuk pegunungan terpanjang di dunia.',
    notableFeatures: ['Pegunungan Andes', 'Palung Peru-Cili', 'Pematang Tengah Atlantik'],
  },
  {
    id: 'african',
    name: 'Lempeng Afrika',
    nativeName: 'African Plate',
    areaMillionKm2: 61.3,
    velocityCmPerYr: 2.2,
    direction: 'Timur laut',
    description: 'Mencakup benua Afrika dan dasar laut sekitarnya. Sedang mengalami peregangan aktif di Lembah Retakan Afrika Timur (East African Rift) yang kelak akan membelah benua ini.',
    notableFeatures: ['Lembah Retakan Afrika Timur (East African Rift)', 'Pematang Atlantik Tengah', 'Gunung Kilimanjaro'],
  },
  {
    id: 'antarctic',
    name: 'Lempeng Antartika',
    nativeName: 'Antarctic Plate',
    areaMillionKm2: 60.9,
    velocityCmPerYr: 1.5,
    direction: 'Putaran lambat',
    description: 'Lempeng tektonik yang menopang seluruh benua Antartika dan membentang ke luar di bawah samudra di sekelilingnya.',
    notableFeatures: ['Pegunungan Transantartika', 'Gunung Erebus (gunung api aktif paling selatan)'],
  },
  {
    id: 'nazca',
    name: 'Lempeng Nazca',
    nativeName: 'Nazca Plate',
    areaMillionKm2: 15.6,
    velocityCmPerYr: 7.5,
    direction: 'Timur',
    description: 'Lempeng samudra di Pasifik timur yang menunjam ke bawah Lempeng Amerika Selatan, pemicu gempa terdahsyat dalam sejarah modern (Gempa Valdivia 1960 Mw 9,5).',
    notableFeatures: ['Palung Peru-Cili', 'Punggungan Nazca', 'Kepulauan Galápagos'],
  },
];

export const ringOfFireData = {
  name: 'Cincin Api Pasifik (Pacific Ring of Fire)',
  lengthKm: 40000,
  activeVolcanoesCount: 452,
  earthquakeSharePercent: 90,
  volcanoSharePercent: 75,
  description:
    'Sabuk tapal kuda sepanjang 40.000 km di sekeliling Samudra Pasifik. Wilayah ini ditandai oleh rantai palung samudra dalam, busur kepulauan vulkanik, dan lempeng-lempeng samudra yang terus menunjam ke mantel Bumi.',
  keyZones: [
    { name: 'Palung Sunda / Busur Sunda', location: 'Indonesia', note: 'Subduksi Indo-Australia di bawah Sunda; kawasan seismik sangat aktif' },
    { name: 'Palung Mariana', location: 'Samudra Pasifik Barat', note: 'Titik terdalam Bumi (10.994 m); subduksi lempeng tua yang curam' },
    { name: 'Palung Jepang & Kuril', location: 'Jepang - Pasifik Barat Laut', note: 'Subduksi Lempeng Pasifik di bawah Okhotsk/Eurasia' },
    { name: 'Palung Aleut & Alaska', location: 'Pasifik Utara', note: 'Rantai kepulauan vulkanik aktif sepanjang 3.000 km' },
    { name: 'Palung Amerika Tengah & Andes', location: 'Pasifik Timur', note: 'Subduksi Lempeng Cocos dan Nazca memicu vulkanisme Andes' },
  ],
};
