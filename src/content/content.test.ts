import { describe, expect, it } from 'vitest';
import { discontinuities, interiorShells, layerById, layers } from './layers';
import { glossary } from './glossary';
import { quizzes } from './quizzes';
import { tour } from './tour';
import { scaleMarkers } from './markers';
import { volcanoes, volcanoById } from './volcanoes';
import { celestialBodies, celestialBodyById } from './solarSystem';
import { satellites, satelliteById } from './satellites';
import { deepTimeEpochs } from './deepTime';
import { mineralSpecimens, scratchTools, specimenById } from './minerals';
import {
  earthLayerSchema,
  formationSchema,
  glossaryEntrySchema,
  lithologySchema,
  quizQuestionSchema,
  sourceSchema,
  stratColumnSchema,
  volcanoSchema,
  celestialBodySchema,
  satelliteSchema,
  deepTimeEpochSchema,
  mineralSpecimenSchema,
} from './schema';
import { builtinColumns } from './columns';
import { formationById, formations } from './formations';
import { lithologies, lithologyById } from './lithologies';
import { environmentNames, fossils, structures } from './vocab';
import { checkOrder } from '@/lib/columnIO';
import { patternDefs } from '@/ui/lithologyPatterns';

describe('earth layers', () => {
  it('validate against the schema with ≥3 insights and ≥1 source each', () => {
    for (const l of layers) {
      const r = earthLayerSchema.safeParse(l);
      expect(r.success, `${l.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
      expect(l.insights.length).toBeGreaterThanOrEqual(3);
      expect(l.sources.length).toBeGreaterThanOrEqual(1);
    }
    expect(new Set(layers.map((l) => l.id)).size).toBe(layers.length);
  });

  it('has no depth gaps or overlaps within each grouping mode', () => {
    for (const mode of ['compositional', 'mechanical'] as const) {
      const shells = interiorShells(mode);
      expect(shells[0].topKm).toBe(0);
      for (let i = 1; i < shells.length; i++) expect(shells[i].topKm, `${mode}: ${shells[i].id}`).toBe(shells[i - 1].bottomKm);
      expect(shells[shells.length - 1].bottomKm).toBe(-6371);
    }
  });

  it('stacks the five atmospheric layers without gaps', () => {
    const atm = layers.filter((l) => l.realm === 'atmosphere').sort((a, b) => a.bottomKm - b.bottomKm);
    expect(atm.map((l) => l.id)).toEqual(['troposphere', 'stratosphere', 'mesosphere', 'thermosphere', 'exosphere']);
    expect(atm[0].bottomKm).toBe(0);
    for (let i = 1; i < atm.length; i++) expect(atm[i].bottomKm).toBe(atm[i - 1].topKm);
  });

  it('includes every layer required by the spec and valid variants', () => {
    for (const id of ['ionosphere', 'ozone-layer', 'magnetosphere', 'ocean', 'cryosphere', 'biosphere', 'continental-crust', 'oceanic-crust', 'upper-mantle', 'transition-zone', 'lower-mantle', 'outer-core', 'inner-core', 'lithosphere', 'asthenosphere', 'mesosphere-mantle'])
      expect(layerById.has(id), id).toBe(true);
    for (const l of layers) if (l.variantOf) expect(layerById.has(l.variantOf)).toBe(true);
    expect(discontinuities.map((d) => d.depthKm)).toEqual([35, 410, 660, 2891, 5150]);
  });
});

describe('learning content', () => {
  it('has a glossary of at least 80 valid, unique terms covering the required minimum', () => {
    expect(glossary.length).toBeGreaterThanOrEqual(80);
    expect(new Set(glossary.map((g) => g.id)).size).toBe(glossary.length);
    for (const g of glossary) expect(glossaryEntrySchema.safeParse(g).success, g.id).toBe(true);
    const terms = glossary.map((g) => g.term.toLowerCase());
    for (const t of ['akomodasi', 'agradasi', 'astenosfer', 'bioturbasi', 'diagenesis', 'diskontinuitas', 'eustasi', 'fasies', 'formasi', 'geodinamo', 'hukum walther', 'ketidakselarasan', 'litosfer', 'litologi', 'moho', 'pemilahan', 'progradasi', 'regresi', 'retrogradasi', 'silang-siur', 'subsidence', 'superposisi', 'transgresi', 'turbidit', 'urutan bouma'])
      expect(terms, t).toContain(t);
  });

  it('has five valid questions per quiz', () => {
    for (const [k, quiz] of Object.entries(quizzes)) {
      expect(quiz.questions, k).toHaveLength(5);
      for (const q of quiz.questions) {
        expect(quizQuestionSchema.safeParse(q).success).toBe(true);
        expect(q.answer).toBeLessThan(q.options.length);
      }
    }
  });

  it('has a tour of 8–10 steps pointing at existing layers, from exosphere to inner core', () => {
    expect(tour.length).toBeGreaterThanOrEqual(8);
    expect(tour.length).toBeLessThanOrEqual(10);
    for (const s of tour) expect(layerById.has(s.layerId), s.layerId).toBe(true);
    expect(tour[0].layerId).toBe('exosphere');
    expect(tour[tour.length - 1].layerId).toBe('inner-core');
    for (let i = 1; i < tour.length; i++) expect(tour[i].depthKm).toBeLessThan(tour[i - 1].depthKm);
  });

  it('has sourced scale markers', () => {
    for (const m of scaleMarkers) for (const s of m.sources) expect(sourceSchema.safeParse(s).success).toBe(true);
  });

  it('has curated global 3D volcanoes with valid schema, sources and core hotspots', () => {
    expect(volcanoes.length).toBeGreaterThanOrEqual(20);
    expect(new Set(volcanoes.map((v) => v.id)).size).toBe(volcanoes.length);
    for (const v of volcanoes) {
      const r = volcanoSchema.safeParse(v);
      expect(r.success, `${v.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
    }
    for (const reqId of ['merapi', 'krakatau', 'toba', 'tambora', 'fuji', 'yellowstone', 'kilauea', 'vesuvius']) {
      expect(volcanoById.has(reqId), reqId).toBe(true);
    }
    expect(volcanoes.some((v) => v.hasMantlePlume && v.magmaDepthKm === 2891)).toBe(true);
  });

  it('has all 10 Solar System bodies with valid schema and references', () => {
    expect(celestialBodies).toHaveLength(10);
    expect(new Set(celestialBodies.map((c) => c.id)).size).toBe(10);
    for (const c of celestialBodies) {
      const r = celestialBodySchema.safeParse(c);
      expect(r.success, `${c.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
    }
    for (const id of ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      expect(celestialBodyById.has(id), id).toBe(true);
    }
  });

  it('has valid orbital satellites (LEO, MEO, GEO), 7 deep-time epochs, and full Mohs 1-10 minerals', () => {
    expect(satellites.length).toBe(3);
    for (const sat of satellites) {
      const r = satelliteSchema.safeParse(sat);
      expect(r.success, `${sat.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
    }
    expect(satelliteById.has('iss')).toBe(true);
    expect(satelliteById.has('gps')).toBe(true);
    expect(satelliteById.has('geo-nusantara')).toBe(true);

    expect(deepTimeEpochs).toHaveLength(7);
    for (let i = 0; i < deepTimeEpochs.length; i++) {
      const ep = deepTimeEpochs[i];
      const r = deepTimeEpochSchema.safeParse(ep);
      expect(r.success, `${ep.ageMa}Ma: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
      expect(ep.plates.length).toBeGreaterThanOrEqual(8);
      if (i > 0) expect(ep.ageMa).toBeLessThan(deepTimeEpochs[i - 1].ageMa);
    }
    expect(deepTimeEpochs[deepTimeEpochs.length - 1].ageMa).toBe(0);

    expect(scratchTools.length).toBe(5);
    expect(mineralSpecimens.length).toBeGreaterThanOrEqual(10);
    for (const m of mineralSpecimens) {
      const r = mineralSpecimenSchema.safeParse(m);
      expect(r.success, `${m.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
    }
    const mohsCovered = new Set(mineralSpecimens.filter((m) => m.category === 'mineral').map((m) => m.mohsHardness));
    for (let mohs = 1; mohs <= 10; mohs++) {
      expect(mohsCovered.has(mohs), `Mohs ${mohs} present`).toBe(true);
    }
    expect(specimenById.has('quartz')).toBe(true);
  });
});

describe('stratigraphy content', () => {
  it('has the fourteen required lithologies, each with a drawn pattern', () => {
    expect(lithologies).toHaveLength(14);
    for (const l of lithologies) {
      expect(lithologySchema.safeParse(l).success).toBe(true);
      expect(patternDefs[l.patternId], l.id).toBeDefined();
    }
  });

  it('has valid formations with consistent references and stratigraphic order', () => {
    for (const f of formations) {
      const r = formationSchema.safeParse(f);
      expect(r.success, `${f.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
      for (const l of f.lithologies) expect(lithologyById.has(l), `${f.id} → ${l}`).toBe(true);
      for (const e of f.environmentIds) expect(environmentNames[e], `${f.id} → ${e}`).toBeDefined();
      if (f.overlies) expect(formationById.get(f.overlies)?.underlies).toBe(f.id);
      if (f.underlies) expect(formationById.get(f.underlies)?.overlies).toBe(f.id);
    }
    expect(formations.map((f) => f.id)).toEqual(['basement', 'lahat', 'talang-akar', 'baturaja', 'gumai', 'air-benakat', 'muara-enim', 'kasai']);
  });

  it('has valid built-in columns whose ids all resolve', () => {
    const s = new Set(structures.map((x) => x.id));
    const fo = new Set(fossils.map((x) => x.id));
    for (const c of builtinColumns) {
      const r = stratColumnSchema.safeParse(c);
      expect(r.success, `${c.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`).toBe(true);
      expect(checkOrder(c.beds)).toEqual([]);
      for (const b of c.beds) {
        expect(lithologyById.has(b.lithologyId), `${b.id} lithology`).toBe(true);
        if (b.formationId) expect(formationById.has(b.formationId), `${b.id} formation`).toBe(true);
        if (b.environmentId) expect(environmentNames[b.environmentId], `${b.id} environment`).toBeDefined();
        for (const x of b.structures) expect(s.has(x), `${b.id} structure ${x}`).toBe(true);
        for (const x of b.fossils) expect(fo.has(x), `${b.id} fossil ${x}`).toBe(true);
      }
    }
  });

  it('teaching column is ≈150 m with 15–20 beds and the required elements', () => {
    const t = builtinColumns.find((c) => c.id === 'teaching')!;
    expect(t.beds.length).toBeGreaterThanOrEqual(15);
    expect(t.beds.length).toBeLessThanOrEqual(20);
    expect(t.beds[t.beds.length - 1].baseM).toBe(150);
    expect(t.beds.some((b) => b.baseContact === 'unconformity')).toBe(true);
    expect(t.beds.some((b) => b.baseContact === 'erosional')).toBe(true);
    expect(t.beds.some((b) => b.structures.includes('bouma'))).toBe(true);
    expect(t.beds.some((b) => b.lithologyId === 'coal')).toBe(true);
    expect(t.beds.some((b) => b.lithologyId === 'limestone')).toBe(true);
  });

  it('South Sumatra column lists formations youngest to oldest', () => {
    const c = builtinColumns.find((x) => x.id === 'south-sumatra')!;
    const order = [...new Set(c.beds.map((b) => b.formationId))];
    expect(order).toEqual(['kasai', 'muara-enim', 'air-benakat', 'gumai', 'baturaja', 'talang-akar', 'lahat', 'basement']);
  });
});
