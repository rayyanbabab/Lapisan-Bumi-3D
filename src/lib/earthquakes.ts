import { benchmarkEarthquakes, type Earthquake } from '@/content/earthquakes';

type USGSEvent = {
  id: string;
  properties: {
    title: string;
    place: string;
    mag: number;
    time: number;
    felt: number | null;
    sig: number;
    url: string;
  };
  geometry: {
    coordinates: [number, number, number]; // [lon, lat, depthKm]
  };
};

type USGSFeed = {
  features: USGSEvent[];
};

export async function fetchRecentEarthquakes(): Promise<{ earthquakes: Earthquake[]; isLive: boolean }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    // Fetch M2.5+ earthquakes in the last 24 hours from USGS
    const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson', {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) throw new Error('Network response not ok');
    const data: USGSFeed = await res.json();

    const liveEvents: Earthquake[] = data.features.slice(0, 50).map((f) => {
      const depth = Math.max(0, f.geometry.coordinates[2] || 10);
      const type: 'shallow' | 'intermediate' | 'deep' = depth < 70 ? 'shallow' : depth <= 300 ? 'intermediate' : 'deep';
      return {
        id: f.id,
        title: f.properties.title,
        place: f.properties.place || 'Lokasi tidak bernama',
        mag: Number(f.properties.mag.toFixed(1)),
        time: f.properties.time,
        depthKm: Math.round(depth),
        lon: f.geometry.coordinates[0],
        lat: f.geometry.coordinates[1],
        felt: f.properties.felt ?? undefined,
        significance: f.properties.sig,
        type,
        geologicalNote:
          depth < 70
            ? 'Gempa kerak dangkal (<70 km). Umumnya dipicu oleh pelepasan regangan di kerak benua atau samudra.'
            : depth <= 300
              ? 'Gempa kedalaman menengah (70-300 km). Terjadi di lempeng subduksi yang menunjam ke astenosfer mantel atas.'
              : 'Gempa fokus dalam (>300 km). Terjadi di zona transisi mantel, diasosiasikan dengan transformasi fase mineral (olivin ke wadsleyite/ringwoodite).',
        sourceUrl: f.properties.url,
      };
    });

    // Merge benchmark earthquakes to ensure famous key points are available
    return {
      earthquakes: [...liveEvents, ...benchmarkEarthquakes],
      isLive: true,
    };
  } catch {
    // Graceful offline fallback
    return {
      earthquakes: benchmarkEarthquakes,
      isLive: false,
    };
  }
}
