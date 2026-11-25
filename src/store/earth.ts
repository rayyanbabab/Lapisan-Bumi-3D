import { create } from 'zustand';
import type { ScaleMode } from '@/lib/profile/scale';
import type { GroupingMode, ViewMode } from '@/lib/profile/shells';
import { layerById, layerList } from '@/content/layers';
import { volcanoes, volcanoById } from '@/content/volcanoes';
import { celestialBodies, celestialBodyById } from '@/content/solarSystem';
import { satelliteById } from '@/content/satellites';
import type { Earthquake } from '@/content/earthquakes';
import type { PlateInfo } from '@/content/plates';

export type OverlayKey =
  | 'atmosphere'
  | 'plates'
  | 'ringOfFire'
  | 'volcanoes'
  | 'mantlePlumes'
  | 'solarSystem'
  | 'orbitLines'
  | 'satellites'
  | 'tides'
  | 'earthquakes'
  | 'magnetosphere'
  | 'aurora'
  | 'ozone'
  | 'karman'
  | 'discontinuities'
  | 'markers';

export type CameraTarget = {
  lat: number;
  lon: number;
  dist: number;
  nonce: number;
};

export type EarthState = {
  selectedId: string | null;
  hoveredId: string | null;
  selectedVolcanoId: string | null;
  hoveredVolcanoId: string | null;
  volcanoPanelOpen: boolean;
  xrayMantle: boolean;
  selectedCosmosId: string | null;
  hoveredCosmosId: string | null;
  solarPanelOpen: boolean;
  orbitPaused: boolean;
  cosmosNonce: number;
  selectedSatelliteId: string | null;
  hoveredSatelliteId: string | null;
  /** Interactive Moon phase override in degrees (0 = New/Solar Eclipse, 180 = Full/Lunar Eclipse), or null for free orbit. */
  moonPhaseDeg: number | null;
  seismicMode: boolean;
  seismicSourceDeg: number;
  seismicStationDeg: number;
  seismicPlaying: boolean;
  cameraTarget: CameraTarget | null;
  scaleMode: ScaleMode;
  grouping: GroupingMode;
  view: ViewMode;
  cutDeg: number;
  hidden: Record<string, boolean>;
  overlays: Record<OverlayKey, boolean>;
  /** Altitude (km) of the depth-journey marker, or null when the journey is off. */
  depthKm: number | null;
  /** Incremented to request a camera reset / fly. */
  cameraNonce: number;
  autoRotate: boolean;
  tourStep: number | null;
  presentationMode: boolean;
  boreholeModalOpen: boolean;
  selectedEarthquake: Earthquake | null;
  selectedPlate: PlateInfo | null;
  earthquakesList: Earthquake[];
  earthquakesLive: boolean;

  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  selectVolcano: (id: string | null, opts?: { fly?: boolean; dist?: number }) => void;
  hoverVolcano: (id: string | null) => void;
  setVolcanoPanelOpen: (open: boolean) => void;
  setXrayMantle: (on: boolean) => void;
  stepVolcano: (dir: 1 | -1) => void;
  selectCosmos: (id: string | null, opts?: { fly?: boolean }) => void;
  hoverCosmos: (id: string | null) => void;
  setSolarPanelOpen: (open: boolean) => void;
  setOrbitPaused: (paused: boolean) => void;
  stepCosmos: (dir: 1 | -1) => void;
  selectSatellite: (id: string | null) => void;
  hoverSatellite: (id: string | null) => void;
  setMoonPhaseDeg: (deg: number | null) => void;
  setSeismicMode: (on: boolean) => void;
  setSeismicSourceDeg: (deg: number) => void;
  setSeismicStationDeg: (deg: number) => void;
  setSeismicPlaying: (playing: boolean) => void;
  setScaleMode: (m: ScaleMode) => void;
  setGrouping: (g: GroupingMode) => void;
  setView: (v: ViewMode) => void;
  setCutDeg: (d: number) => void;
  toggleHidden: (id: string) => void;
  toggleOverlay: (k: OverlayKey) => void;
  setDepthKm: (km: number | null) => void;
  resetView: () => void;
  stopAutoRotate: () => void;
  setTourStep: (i: number | null) => void;
  step: (dir: 1 | -1) => void;
  setPresentationMode: (val: boolean) => void;
  setBoreholeModalOpen: (val: boolean) => void;
  setSelectedEarthquake: (eq: Earthquake | null) => void;
  setSelectedPlate: (p: PlateInfo | null) => void;
  setEarthquakesList: (list: Earthquake[], live?: boolean) => void;
};

/** Map a layer id to its counterpart when the grouping mode changes. */
function remapSelection(id: string | null, grouping: GroupingMode): string | null {
  if (!id) return id;
  const layer = layerById.get(id);
  if (!layer || layer.realm !== 'interior' || layer.grouping === 'both' || layer.grouping === grouping) return id;
  const map: Record<string, string> = {
    'continental-crust': 'lithosphere',
    'oceanic-crust': 'lithosphere',
    'upper-mantle': 'asthenosphere',
    'lower-mantle': 'mesosphere-mantle',
    lithosphere: 'continental-crust',
    asthenosphere: 'upper-mantle',
    'mesosphere-mantle': 'lower-mantle',
  };
  return map[id] ?? null;
}

export const useEarth = create<EarthState>((set, get) => ({
  selectedId: null,
  hoveredId: null,
  selectedVolcanoId: null,
  hoveredVolcanoId: null,
  volcanoPanelOpen: false,
  xrayMantle: false,
  selectedCosmosId: null,
  hoveredCosmosId: null,
  solarPanelOpen: false,
  orbitPaused: false,
  cosmosNonce: 0,
  selectedSatelliteId: null,
  hoveredSatelliteId: null,
  moonPhaseDeg: null,
  seismicMode: false,
  seismicSourceDeg: 0,
  seismicStationDeg: 75,
  seismicPlaying: true,
  cameraTarget: null,
  scaleMode: 'exaggerated',
  grouping: 'compositional',
  view: 'closed',
  cutDeg: 90,
  hidden: {},
  overlays: {
    atmosphere: true,
    plates: false,
    ringOfFire: false,
    volcanoes: true,
    mantlePlumes: true,
    solarSystem: true,
    orbitLines: false,
    satellites: false,
    tides: false,
    earthquakes: false,
    magnetosphere: false,
    aurora: false,
    ozone: false,
    karman: false,
    discontinuities: true,
    markers: false,
  },
  depthKm: null,
  cameraNonce: 0,
  autoRotate: true,
  tourStep: null,
  presentationMode: false,
  boreholeModalOpen: false,
  selectedEarthquake: null,
  selectedPlate: null,
  earthquakesList: [],
  earthquakesLive: false,

  select: (id) => {
    const s = get();
    if (id === s.selectedId && !s.selectedVolcanoId && !s.selectedCosmosId) return;
    const patch: Partial<EarthState> = {
      selectedId: id,
      autoRotate: false,
      ...(id ? { selectedVolcanoId: null, volcanoPanelOpen: false, selectedCosmosId: null, solarPanelOpen: false, cameraTarget: null } : {}),
    };
    if (id) {
      const layer = layerById.get(id);
      if (layer && s.view === 'closed' && layer.id !== 'continental-crust' && layer.realm !== 'functional')
        patch.view = 'wedge';
      if (layer && s.hidden[id]) patch.hidden = { ...s.hidden, [id]: false };
      if (layer?.id === 'magnetosphere') patch.overlays = { ...s.overlays, magnetosphere: true, aurora: true };
      if (layer?.id === 'ozone-layer') patch.overlays = { ...s.overlays, ozone: true };
      if (layer?.realm === 'atmosphere') patch.overlays = { ...s.overlays, atmosphere: true };
    }
    set(patch);
  },
  hover: (id) => get().hoveredId !== id && set({ hoveredId: id }),

  selectVolcano: (id, opts) => {
    const s = get();
    const v = id ? volcanoById.get(id) : null;
    if (!id || !v) {
      set({ selectedVolcanoId: null });
      return;
    }
    const shouldFly = opts?.fly !== false;
    const dist = opts?.dist ?? (s.xrayMantle || v.hasMantlePlume ? 2.45 : 2.15);
    const prevNonce = s.cameraTarget?.nonce ?? 0;

    const u = (v.lon + 180) / 360 - 0.49;
    const ph = u * Math.PI * 2;
    const th = ((90 - v.lat) * Math.PI) / 180;
    const x = -Math.cos(ph) * Math.sin(th);
    const z = Math.sin(ph) * Math.sin(th);
    const az = Math.abs(Math.atan2(x, z));
    const cutHalf = s.view === 'closed' ? 0 : s.view === 'wedge' ? (s.cutDeg * Math.PI) / 360 : Math.PI / 2;
    const isCarvedOut = s.view === 'explode' || (cutHalf > 0 && az < cutHalf + 0.04);

    set({
      selectedVolcanoId: id,
      volcanoPanelOpen: true,
      selectedId: null,
      selectedCosmosId: null,
      solarPanelOpen: false,
      selectedEarthquake: null,
      autoRotate: false,
      overlays: { ...s.overlays, volcanoes: true },
      ...(isCarvedOut && !s.xrayMantle ? { view: 'closed' } : {}),
      ...(shouldFly
        ? {
            cameraTarget: {
              lat: v.lat,
              lon: v.lon,
              dist,
              nonce: prevNonce + 1,
            },
          }
        : {}),
    });
  },
  hoverVolcano: (hoveredVolcanoId) => get().hoveredVolcanoId !== hoveredVolcanoId && set({ hoveredVolcanoId }),
  setVolcanoPanelOpen: (volcanoPanelOpen) =>
    set((s) => ({
      volcanoPanelOpen,
      ...(volcanoPanelOpen
        ? { selectedId: null, selectedCosmosId: null, solarPanelOpen: false, overlays: { ...s.overlays, volcanoes: true } }
        : { selectedVolcanoId: null }),
    })),
  setXrayMantle: (xrayMantle) =>
    set((s) => {
      const v = s.selectedVolcanoId ? volcanoById.get(s.selectedVolcanoId) : null;
      const prevNonce = s.cameraTarget?.nonce ?? 0;
      return {
        xrayMantle,
        overlays: xrayMantle ? { ...s.overlays, mantlePlumes: true } : s.overlays,
        ...(v
          ? {
              cameraTarget: {
                lat: Math.max(-75, Math.min(75, v.lat * 0.72)),
                lon: xrayMantle ? (v.lon > 140 ? v.lon - 38 : v.lon + 38) : v.lon,
                dist: xrayMantle ? 2.85 : 2.15,
                nonce: prevNonce + 1,
              },
            }
          : {}),
      };
    }),
  stepVolcano: (dir) => {
    const s = get();
    const idx = volcanoes.findIndex((v) => v.id === s.selectedVolcanoId);
    const nextIdx = idx < 0 ? 0 : (idx + dir + volcanoes.length) % volcanoes.length;
    s.selectVolcano(volcanoes[nextIdx].id);
  },

  selectCosmos: (id, opts) => {
    const s = get();
    if (!id) {
      set({ selectedCosmosId: null });
      return;
    }
    const shouldFly = opts?.fly !== false;
    if (id === 'earth') {
      set({
        selectedCosmosId: 'earth',
        solarPanelOpen: true,
        selectedId: null,
        selectedVolcanoId: null,
        volcanoPanelOpen: false,
        selectedSatelliteId: null,
        seismicMode: false,
        cameraTarget: null,
        autoRotate: true,
        view: 'closed',
        ...(shouldFly ? { cosmosNonce: s.cosmosNonce + 1 } : {}),
      });
      return;
    }
    if (id !== 'panorama' && id !== 'earth-moon' && !celestialBodyById.has(id)) return;
    set({
      selectedCosmosId: id,
      solarPanelOpen: true,
      selectedId: null,
      selectedVolcanoId: null,
      volcanoPanelOpen: false,
      selectedSatelliteId: null,
      seismicMode: false,
      cameraTarget: null,
      autoRotate: false,
      overlays: { ...s.overlays, solarSystem: true, orbitLines: true },
      ...(shouldFly ? { cosmosNonce: s.cosmosNonce + 1 } : {}),
    });
  },
  hoverCosmos: (hoveredCosmosId) => get().hoveredCosmosId !== hoveredCosmosId && set({ hoveredCosmosId }),
  setSolarPanelOpen: (solarPanelOpen) =>
    set((s) => {
      if (!solarPanelOpen) {
        return {
          solarPanelOpen: false,
          selectedCosmosId: null,
          overlays: { ...s.overlays, orbitLines: false },
          cameraNonce: s.cameraNonce + 1,
          cameraTarget: null,
        };
      }
      return {
        solarPanelOpen: true,
        selectedId: null,
        selectedVolcanoId: null,
        volcanoPanelOpen: false,
        selectedSatelliteId: null,
        seismicMode: false,
        cameraTarget: null,
        autoRotate: false,
        selectedCosmosId: 'panorama',
        cosmosNonce: s.cosmosNonce + 1,
        overlays: { ...s.overlays, solarSystem: true, orbitLines: true },
      };
    }),
  setOrbitPaused: (orbitPaused) => set({ orbitPaused }),
  stepCosmos: (dir) => {
    const s = get();
    const idx = celestialBodies.findIndex((c) => c.id === s.selectedCosmosId);
    const nextIdx = idx < 0 ? 0 : (idx + dir + celestialBodies.length) % celestialBodies.length;
    s.selectCosmos(celestialBodies[nextIdx].id);
  },

  selectSatellite: (id) =>
    set((s) => {
      if (!id) return { selectedSatelliteId: null };
      if (!satelliteById.has(id)) return {};
      return {
        selectedSatelliteId: id,
        selectedId: null,
        selectedVolcanoId: null,
        volcanoPanelOpen: false,
        selectedCosmosId: null,
        solarPanelOpen: false,
        seismicMode: false,
        autoRotate: false,
        overlays: { ...s.overlays, satellites: true },
      };
    }),
  hoverSatellite: (hoveredSatelliteId) => get().hoveredSatelliteId !== hoveredSatelliteId && set({ hoveredSatelliteId }),
  setMoonPhaseDeg: (moonPhaseDeg) =>
    set((s) => ({
      moonPhaseDeg,
      overlays: moonPhaseDeg !== null ? { ...s.overlays, solarSystem: true, tides: true } : s.overlays,
    })),
  setSeismicMode: (seismicMode) =>
    set((s) => ({
      seismicMode,
      ...(seismicMode
        ? {
            view: 'half',
            autoRotate: false,
            selectedId: null,
            selectedVolcanoId: null,
            volcanoPanelOpen: false,
            selectedCosmosId: null,
            solarPanelOpen: false,
            selectedSatelliteId: null,
            cameraNonce: s.cameraNonce + 1,
            cameraTarget: null,
          }
        : {}),
    })),
  setSeismicSourceDeg: (seismicSourceDeg) => set({ seismicSourceDeg }),
  setSeismicStationDeg: (seismicStationDeg) => set({ seismicStationDeg }),
  setSeismicPlaying: (seismicPlaying) => set({ seismicPlaying }),

  setScaleMode: (scaleMode) => set({ scaleMode }),
  setGrouping: (grouping) => set((s) => ({ grouping, selectedId: remapSelection(s.selectedId, grouping) })),
  setView: (view) => set({ view, autoRotate: false }),
  setCutDeg: (cutDeg) => set({ cutDeg, view: cutDeg <= 0 ? 'closed' : 'wedge', autoRotate: false }),
  toggleHidden: (id) => set((s) => ({ hidden: { ...s.hidden, [id]: !s.hidden[id] } })),
  toggleOverlay: (k) => set((s) => ({ overlays: { ...s.overlays, [k]: !s.overlays[k] } })),
  setDepthKm: (depthKm) => set({ depthKm, autoRotate: false }),
  resetView: () =>
    set((s) => ({
      cameraNonce: s.cameraNonce + 1,
      cameraTarget: null,
      view: 'closed',
      cutDeg: 90,
      selectedId: null,
      selectedVolcanoId: null,
      hoveredVolcanoId: null,
      volcanoPanelOpen: false,
      xrayMantle: false,
      selectedCosmosId: null,
      hoveredCosmosId: null,
      solarPanelOpen: false,
      selectedSatelliteId: null,
      hoveredSatelliteId: null,
      moonPhaseDeg: null,
      seismicMode: false,
      seismicSourceDeg: 0,
      seismicStationDeg: 75,
      seismicPlaying: true,
      depthKm: null,
      hidden: {},
      autoRotate: true,
      tourStep: null,
      presentationMode: false,
      boreholeModalOpen: false,
      selectedEarthquake: null,
      selectedPlate: null,
      overlays: { ...s.overlays, orbitLines: false, tides: false },
    })),
  stopAutoRotate: () => get().autoRotate && set({ autoRotate: false }),
  setTourStep: (tourStep) => set({ tourStep }),
  step: (dir) => {
    const s = get();
    const list = layerList(s.grouping);
    const i = list.findIndex((l) => l.id === s.selectedId);
    const next = list[i < 0 ? 0 : Math.min(list.length - 1, Math.max(0, i + dir))];
    if (next) s.select(next.id);
  },
  setPresentationMode: (presentationMode) => set({ presentationMode }),
  setBoreholeModalOpen: (boreholeModalOpen) => set({ boreholeModalOpen }),
  setSelectedEarthquake: (selectedEarthquake) => set({ selectedEarthquake }),
  setSelectedPlate: (selectedPlate) => set({ selectedPlate }),
  setEarthquakesList: (earthquakesList, earthquakesLive = false) => set({ earthquakesList, earthquakesLive }),
}));
