export type BoreholeFact = {
  id: string;
  name: string;
  location: string;
  depthM: number;
  depthKm: number;
  year: number;
  purpose: string;
  temperatureC: number;
  insight: string;
};

export const boreholeData = {
  title: 'Seberapa Jauh Manusia Pernah Mengebor?',
  subtitle: 'Komparasi Batas Eksplorasi Fisik Manusia vs Skala Interior Bumi',
  earthRadiusKm: 6371,
  crustAvgContinentalKm: 35,
  crustAvgOceanicKm: 7,
  kolaDepthM: 12262,
  kolaDepthKm: 12.262,
  marianaDepthM: 10994,
  marianaDepthKm: 10.994,
  everestHeightM: 8848.86,
  everestHeightKm: 8.849,

  // Ratio calculation
  kolaToEarthRatioPercent: (12.262 / 6371) * 100, // ~0.192%
  kolaToCrustRatioPercent: (12.262 / 35) * 100, // ~35%

  analogies: [
    {
      title: 'Analogi Kulit Apel',
      desc: 'Jika Bumi diibaratkan sebesar buah apel (jari-jari ~6,4 cm), maka lubang terdalam yang pernah digali manusia belum menembus ketebalan kulit apel itu sendiri (hanya sekitar 0,12 mm)!',
    },
    {
      title: 'Kendala Suhu Ekstrem',
      desc: 'Di kedalaman 12.262 meter, suhu mencapai 180 °C (jauh melampaui prediksi awal 100 °C). Batuan granit kehilangan sifat getasnya dan mulai bersifat plastis seperti dempul, menutup lubang kembali setiap kali mata bor ditarik ke permukaan.',
    },
    {
      title: 'Penemuan Air di Kedalaman Mustahil',
      desc: 'Para ilmuwan terkejut menemukan air tanah di kedalaman 12 km yang terperangkap dalam retakan mikroskopis. Air ini bukan berasal dari air hujan permukaan, melainkan berasal dari pelepasan atom hidrogen dan oksigen dari kisi kristal mineral akibat tekanan dahsyat.',
    },
  ],

  howWeKnowDeeper: [
    {
      title: 'Gelombang Seismik (Tomografi Seismik)',
      desc: 'Gempa bumi memancarkan gelombang P (primer/longitudinal) dan gelombang S (sekunder/transversal). Karena gelombang S tidak dapat merambat melalui zat cair, tercipta zona bayangan (shadow zone) pada 104°–140° yang membuktikan secara tak terbantahkan bahwa inti luar Bumi berwujud cair.',
    },
    {
      title: 'Batuan Bawaan (Xenolith & Berlian)',
      desc: 'Pipa vulkanik kimberlit meletus dengan kecepatan supersonik dari kedalaman 150–200 km di mantel atas, membawa batuan mantel utuh (peridotit/eklogit) dan kristal berlian langsung ke permukaan tanpa sempat meleleh.',
    },
    {
      title: 'Eksperimen Sel Landasan Intan (Diamond Anvil Cell)',
      desc: 'Fisikawan memampatkan sampel mineral di antara ujung dua berlian murni dan memanaskannya dengan sinar laser inframerah untuk mereplikasi tekanan 360 GPa dan suhu 5.500 °C yang ada di pusat inti dalam Bumi.',
    },
    {
      title: 'Meteorit Besi-Nikel',
      desc: 'Meteorit siderit adalah pecahan inti dari protoplanet purba yang hancur pada masa awal tata surya, memberi bukti langsung komposisi paduan besi-nikel inti planet kebumian.',
    },
  ],

  comparisonList: [
    {
      id: 'everest',
      name: 'Gunung Everest',
      valKm: 8.85,
      type: 'up',
      color: '#38bdf8',
      desc: 'Titik puncak tertinggi daratan di atas permukaan laut.',
    },
    {
      id: 'mariana',
      name: 'Palung Mariana (Challenger Deep)',
      valKm: -10.99,
      type: 'down',
      color: '#06b6d4',
      desc: 'Titik dasar samudra paling dalam yang pernah diselami manusia (tekanan 1.086 bar).',
    },
    {
      id: 'kola',
      name: 'Kola Superdeep Borehole (SG-3, Rusia)',
      valKm: -12.26,
      type: 'drill',
      color: '#f59e0b',
      desc: 'Lubang galian buatan manusia terdalam di kerak Bumi (selesai 1989).',
    },
    {
      id: 'moho',
      name: 'Batas Moho (Dasar Kerak Benua)',
      valKm: -35.0,
      type: 'layer',
      color: '#e2e8f0',
      desc: 'Batas transisi antara kerak benua dengan mantel atas Bumi.',
    },
    {
      id: 'transition',
      name: 'Zona Transisi Mantel',
      valKm: -410.0,
      type: 'layer',
      color: '#fb923c',
      desc: 'Batas perubahan struktur kristal mineral olivin menjadi wadsleyite.',
    },
    {
      id: 'core-mantle',
      name: 'Diskontinuitas Gutenberg (Batas Inti-Mantel)',
      valKm: -2891.0,
      type: 'layer',
      color: '#ef4444',
      desc: 'Batas di mana mantel silikat padat bertemu dengan lautan besi cair inti luar.',
    },
    {
      id: 'center',
      name: 'Pusat Bumi (Inti Dalam)',
      valKm: -6371.0,
      type: 'layer',
      color: '#fde047',
      desc: 'Pusat gravitasi Bumi: bola kristal besi padat bersuhu ~5.400 °C.',
    },
  ],
};
