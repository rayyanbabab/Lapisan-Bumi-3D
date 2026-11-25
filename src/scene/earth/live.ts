import { Vector3, type Object3D } from 'three';
import type { ShellTarget } from '@/lib/profile/shells';

/** Mutable per-frame scene state shared by the animator, meshes, picker and label projector. */
export type LiveShell = ShellTarget & { highlight: number; dim: number };

export const live = {
  shells: new Map<string, LiveShell>(),
  list: [] as LiveShell[],
  time: 0,
  /** Direction towards the Sun (world space, fixed). */
  sun: new Vector3(0.82, 0.36, 0.45).normalize(),
  /** Longitude offset (turns) applied to the surface texture so that Indonesia faces the default camera. */
  lonOffset: 0.49,
  /** Root group of clickable 3D volcano peaks for deterministic Picker raycasting. */
  volcanoRoot: null as Object3D | null,
  /** Root group of clickable 3D solar system bodies (Moon, Sun, Planets). */
  cosmosRoot: null as Object3D | null,
  /** Root group of clickable 3D orbital satellites (ISS, GPS, GEO). */
  satelliteRoot: null as Object3D | null,
  /** Real-time world position of every celestial body for smooth camera tracking. */
  cosmosPos: new Map<string, Vector3>(),
};

/** DOM elements registered by the page for projection (labels) and the hover tooltip. */
export const overlayEls = {
  labels: new Map<string, HTMLElement>(),
  tooltip: null as HTMLElement | null,
};

export { prefersReducedMotion } from '@/ui/hooks';
