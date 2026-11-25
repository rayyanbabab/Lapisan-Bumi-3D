import { Vector3 } from 'three';
import type { CelestialBody } from './schema';
import { refs } from './sources';

/** Visual heliocentric distance from Sun to Earth `(0,0,0)` in 3D scene units (compressed; true is 23,481 R⊕). */
export const SUN_SCENE_DIST = 42;

/** Moon orbital radius around Earth `(0,0,0)` in scene units (outside magnetosphere 4.2 & exosphere 1.42; true is 60.3 R⊕). */
export const MOON_ORBIT_SCENE_R = 5.4;

/** Compute orthonormal ecliptic basis centered at Sun along `sunDir` so Earth `(0,0,0)` sits in the orbital plane! */
export function getEclipticFrame(sunDir: Vector3) {
  const eZ = sunDir.clone().negate().normalize(); // Vector from Sun center S -> Earth (0,0,0)
  // Project world +Y onto plane orthogonal to eZ -> yields realistic ~21-23 deg Earth axial tilt!
  const eY = new Vector3(0, 1, 0).addScaledVector(eZ, -eZ.y).normalize();
  const eX = new Vector3().crossVectors(eY, eZ).normalize();
  const sunPos = sunDir.clone().multiplyScalar(SUN_SCENE_DIST);
  return { sunPos, eX, eY, eZ };
}

/** Scientific Solar System dataset (NASA JPL Planetary Fact Sheet & NASA Solar System). */
export const celestialBodies: CelestialBody[] = [
  {
    id: 'sun',
    name: 'Matahari',
    nameEn: 'Sun',
    category: 'star',
    diameterKm: 1392700,
    distanceSunAu: 0,
    orbitalPeriodDays: 0,
    rotationPeriodHours: 609.1,
    tempC: '≈ 5.500 °C (fotosfer); 15.000.000 °C (inti)',
    moonsCount: 0,
    axialTiltDeg: 7.25,
    color: '#fbbf24',
    sceneRadius: 3.1,
    orbitRadiusScene: 0,
    initialPhaseRad: 0,
    orbitSpeed: 0,
    summary:
      'Bintang katai kuning di pusat Tata Surya yang menyimpan 99,86% total massa sistem. Radiasi dan angin Mataharinya menyinari Bumi, menggerakkan iklim, serta membentuk magnetosfer.',
    interiorStructure:
      'Terdiri dari inti fusi nuklir (mengubah hidrogen menjadi helium pada 15 juta °C), zona radiasi, zona konveksi yang bergejolak membentuk granulasi, serta fotosfer dan korona.',
    insights: [
      'Cahaya Matahari menempuh jarak 149,6 juta km (1 AU) menuju Bumi dalam waktu sekitar 8 menit 20 detik.',
      'Medan magnet Matahari yang berbalik setiap ~11 tahun memicu badai Matahari yang menghantam magnetosfer Bumi dan menghasilkan aurora di kutub.',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'mercury',
    name: 'Merkurius',
    nameEn: 'Mercury',
    category: 'terrestrial',
    diameterKm: 4879,
    distanceSunAu: 0.387,
    orbitalPeriodDays: 88,
    rotationPeriodHours: 1407.6,
    tempC: '−180 s.d. +430 °C',
    moonsCount: 0,
    axialTiltDeg: 0.03,
    color: '#94a3b8',
    sceneRadius: 0.16,
    orbitRadiusScene: 10.5,
    initialPhaseRad: -0.45,
    orbitSpeed: 0.022,
    summary:
      'Planet terkecil dan terdalam di Tata Surya. Tanpa atmosfer penahan panas, permukaannya penuh kawah meteorit tua mirip Bulan dengan kontras suhu siang-malam paling ekstrem.',
    interiorStructure:
      'Memiliki inti besi logam sangat besar yang mengisi hampir ~85% jari-jari planet (dibandingkan inti Bumi ~55%), diselimuti mantel dan kerak silikat tipis.',
    insights: [
      'Inti besinya yang sebagian masih cair membangkitkan medan magnet lemah (~1% kekuatan medan magnet Bumi).',
      'Satu hari matahari di Merkurius berlangsung 176 hari Bumi, lebih lama daripada satu tahun orbitnya (88 hari).',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'venus',
    name: 'Venus',
    nameEn: 'Venus',
    category: 'terrestrial',
    diameterKm: 12104,
    distanceSunAu: 0.723,
    orbitalPeriodDays: 224.7,
    rotationPeriodHours: -5832.5,
    tempC: '≈ +464 °C (rata-rata permukaan)',
    moonsCount: 0,
    axialTiltDeg: 177.4,
    color: '#eab308',
    sceneRadius: 0.34,
    orbitRadiusScene: 18.5,
    initialPhaseRad: 0.38,
    orbitSpeed: 0.014,
    summary:
      'Kembaran ukuran Bumi (~95% diameter Bumi), namun terbungkus atmosfer CO₂ pekat dengan tekanan 92 bar dan efek rumah kaca ekstrem menjadikannya planet terpanas di Tata Surya.',
    interiorStructure:
      'Diduga memiliki inti besi-nikel dan mantel batuan mirip Bumi, namun tanpa bukti lempeng tektonik modern seperti Bumi; keraknya tampak mengalami pelapisan ulang vulkanik global berkala.',
    insights: [
      'Berotasi berlawanan arah (retrograde) dengan sangat lambat sehingga Matahari di Venus terbit dari barat dan terbenam di timur.',
      'Di langit malam maupun senja Bumi, awan asam sulfat Venus memantulkan cahaya sangat terang sebagai "Bintang Kejora".',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'earth',
    name: 'Bumi',
    nameEn: 'Earth',
    category: 'terrestrial',
    diameterKm: 12756,
    distanceSunAu: 1.0,
    orbitalPeriodDays: 365.25,
    rotationPeriodHours: 23.9,
    tempC: '≈ +15 °C (rata-rata global)',
    moonsCount: 1,
    axialTiltDeg: 23.44,
    color: '#3b82f6',
    sceneRadius: 1.0,
    orbitRadiusScene: SUN_SCENE_DIST,
    initialPhaseRad: 0,
    orbitSpeed: 0,
    summary:
      'Planet kebumian terbesar dan satu-satunya dunia yang diketahui memiliki lautan air cair stabil, lempeng tektonik aktif, perisai magnetosfer kuat, serta biosfer kehidupan.',
    interiorStructure:
      'Terdiferensiasi rapi menjadi kerak granit/basalt, mantel peridotit konvektif hingga 2.891 km, inti luar besi-nikel cair pembangkit geodinamo, dan inti dalam besi kristalin padat.',
    insights: [
      'Kemiringan sumbu 23,44° terhadap bidang ekliptika menciptakan pergantian musim di belahan Bumi utara dan selatan.',
      'Aktivitas subduksi lempeng tektonik membantu mendaur ulang karbon (siklus karbonat-silikat), menstabilkan suhu Bumi selama miliaran tahun.',
    ],
    sources: [refs.nasaJpl, refs.spec],
    verified: true,
  },
  {
    id: 'moon',
    name: 'Bulan',
    nameEn: 'Moon',
    category: 'moon',
    diameterKm: 3475,
    distanceSunAu: 1.0,
    distanceEarthKm: 384400,
    orbitalPeriodDays: 27.32,
    rotationPeriodHours: 655.7,
    tempC: '−173 s.d. +127 °C',
    moonsCount: 0,
    axialTiltDeg: 6.68,
    color: '#cbd5e1',
    sceneRadius: 0.273,
    orbitRadiusScene: MOON_ORBIT_SCENE_R,
    initialPhaseRad: 0.72,
    orbitSpeed: 0.045,
    summary:
      'Satelit alami Bumi dengan rasio ukuran sangat besar (27% diameter Bumi). Mengendalikan pasang surut samudra global dan ikut menstabilkan kemiringan sumbu rotasi Bumi.',
    interiorStructure:
      'Memiliki kerak anortosit setebal ~34-43 km (lebih tebal di sisi jauh), mantel olivin-piroksen padat kaku, dan inti besi kecil sekitar ~330 km berjejaring leleh parsial.',
    insights: [
      'Dataran gelap di permukaan Bulan yang disebut "Maria" sebenarnya adalah lautan lava basal purba yang memenuhi cekungan kawah tumbukan raksasa.',
      'Terbentuk ~4,5 miliar tahun lalu akibat tumbukan raksasa (Giant Impact) antara proto-Bumi dan benda langit seukuran Mars bernama Theia.',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'mars',
    name: 'Mars',
    nameEn: 'Mars',
    category: 'terrestrial',
    diameterKm: 6792,
    distanceSunAu: 1.524,
    orbitalPeriodDays: 687.0,
    rotationPeriodHours: 24.6,
    tempC: '≈ −65 °C (rata-rata)',
    moonsCount: 2,
    axialTiltDeg: 25.19,
    color: '#ef4444',
    sceneRadius: 0.25,
    orbitRadiusScene: 54.0,
    initialPhaseRad: 0.42,
    orbitSpeed: 0.0085,
    summary:
      'Planet merah kebumian dengan atmosfer CO₂ tipis (~0,6% tekanan Bumi), tudung es kutub musiman, serta gunung api perisai raksasa Olympus Mons setinggi ~21,9 km.',
    interiorStructure:
      'Data seismik wahana NASA InSight mengungkap inti cair kaya besi-belerang lebih besar dari perkiraan (~1.830 km) dan litosfer sangat tebal tanpa lempeng tektonik aktif.',
    insights: [
      'Karena keraknya tidak terpecah menjadi lempeng bergerak, titik panas mantel terus menumpuk lava di satu lokasi membentuk Olympus Mons yang tingginya 2,5 kali Everest.',
      'Dahulu memiliki sungai dan danau air cair ~3,7 miliar tahun lalu sebelum kehilangan medan magnet global sehingga atmosfernya terkikis angin Matahari.',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    nameEn: 'Jupiter',
    category: 'gas-giant',
    diameterKm: 142984,
    distanceSunAu: 5.204,
    orbitalPeriodDays: 4331,
    rotationPeriodHours: 9.9,
    tempC: '≈ −110 °C (puncak awan 1 bar)',
    moonsCount: 95,
    axialTiltDeg: 3.13,
    color: '#d97706',
    sceneRadius: 1.65,
    orbitRadiusScene: 86.0,
    initialPhaseRad: -0.42,
    orbitSpeed: 0.0038,
    summary:
      'Planet terbesar di Tata Surya (lebih masif dari gabungan seluruh planet lain dikali dua). Raksasa gas hidrogen-helium dengan pita awan konveksi berkecepatan supersonik dan Bintik Merah Besar.',
    interiorStructure:
      'Di bawah lapisan awan amonia terdapat atmosfer hidrogen molekuler, beralih akibat tekanan dahsyat menjadi samudra hidrogen metalik cair penghasil magnetosfer raksasa dan inti batuan-es encer.',
    insights: [
      'Berotasi paling cepat di antara semua planet (hanya 9 jam 55 menit), memipihkan bentuknya di kutub dan memicu pita angin timur-barat.',
      'Bintik Merah Besar (Great Red Spot) adalah badai antisiklon seukuran lebih besar dari seluruh Bumi yang telah berputar selama berabad-abad.',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'saturn',
    name: 'Saturnus',
    nameEn: 'Saturn',
    category: 'gas-giant',
    diameterKm: 120536,
    distanceSunAu: 9.573,
    orbitalPeriodDays: 10747,
    rotationPeriodHours: 10.7,
    tempC: '≈ −140 °C (puncak awan 1 bar)',
    moonsCount: 146,
    axialTiltDeg: 26.73,
    color: '#fde047',
    sceneRadius: 1.38,
    orbitRadiusScene: 112.0,
    initialPhaseRad: 0.16,
    orbitSpeed: 0.0024,
    hasRing: true,
    summary:
      'Raksasa gas keemasan yang terkenal oleh sistem cincin es air raksasanya selebar ~282.000 km tetapi ketebalannya umumnya hanya puluhan meter.',
    interiorStructure:
      'Strukturnya mirip Jupiter dengan selubung hidrogen-helium, lapisan hidrogen metalik cair, dan inti batuan-es padat. Saturnus adalah satu-satunya planet yang massa jenis rata-ratanya lebih rendah dari air (0,687 g/cm³).',
    insights: [
      'Celah gelap terang-benderang di cincinnya disebut Divisi Cassini, terbentuk oleh resonansi gravitasi bulannya, Mimas.',
      'Bulan terbesarnya, Titan, memiliki danau metana cair dan atmosfer nitrogen pekat, sementara Enceladus menyemburkan geyser air dari samudra bawah esnya.',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'uranus',
    name: 'Uranus',
    nameEn: 'Uranus',
    category: 'ice-giant',
    diameterKm: 51118,
    distanceSunAu: 19.165,
    orbitalPeriodDays: 30589,
    rotationPeriodHours: -17.2,
    tempC: '≈ −195 °C (puncak awan)',
    moonsCount: 28,
    axialTiltDeg: 97.77,
    color: '#67e8f9',
    sceneRadius: 0.72,
    orbitRadiusScene: 134.0,
    initialPhaseRad: -0.14,
    orbitSpeed: 0.0014,
    hasRing: true,
    summary:
      'Raksasa es berwarna biru-sian pucat akibat gas metana yang menyerap cahaya merah Matahari. Sumbu rotasinya miring hampir rebahan 97,8° sehingga tampak berguling mengelilingi Matahari.',
    interiorStructure:
      'Sekitar 80% massanya berupa mantel fluida padat super-panas "es" air, amonia, dan metana yang menyelimuti inti batuan silikat-nikel kecil.',
    insights: [
      'Kemiringan sumbu ekstrem ~98° membuat tiap kutubnya mengalami siang terus-menerus selama 42 tahun lalu malam gulita selama 42 tahun.',
      'Memiliki 13 cincin gelap tipis yang tersusun hampir vertikal sejajar dengan ekuatornya yang miring.',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
  {
    id: 'neptune',
    name: 'Neptunus',
    nameEn: 'Neptune',
    category: 'ice-giant',
    diameterKm: 49528,
    distanceSunAu: 29.99,
    orbitalPeriodDays: 59800,
    rotationPeriodHours: 16.1,
    tempC: '≈ −200 °C (puncak awan)',
    moonsCount: 16,
    axialTiltDeg: 28.32,
    color: '#2563eb',
    sceneRadius: 0.7,
    orbitRadiusScene: 154.0,
    initialPhaseRad: 0.09,
    orbitSpeed: 0.0009,
    summary:
      'Planet terjauh kedelapan di Tata Surya pada jarak ~30 kali jarak Bumi-Matahari. Raksasa es biru kobalt dengan angin jet tercepat di Tata Surya hingga >2.000 km/jam.',
    interiorStructure:
      'Terdiri dari mantel fluida es air-amonia-metana bertekanan ultra-tinggi (yang berpotensi memisahkan karbon menjadi hujan intan mikroskopis) di atas inti berbatu.',
    insights: [
      'Planet pertama yang ditemukan melalui perhitungan matematis gangguan gravitasi orbit Uranus sebelum pernah terlihat lewat teleskop (1846).',
      'Bulan terbesarnya, Triton, mengorbit berlawanan arah dan merupakan benda Sabuk Kuiper purba yang tertangkap gravitasinya.',
    ],
    sources: [refs.nasaJpl, refs.nasaSolarSystem],
    verified: true,
  },
];

export const celestialBodyById = new Map(celestialBodies.map((b) => [b.id, b]));
