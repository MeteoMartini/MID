import { AVIATION_AREA_WINDOWS, aviationMetricRank, ceilingAglFt, frequency, summarizeConditions, summarizeHazard, type Frame, type Grid, type Window } from './aviationAreaOutlookCore';
import { summarizeAviationMetric, type MetricKind, type MetricValue } from './aviationAreaMetricDetails';

const HOUR = 3600000;
/** Bounded reference producer, not a full-domain native mesh or a browser-side grid decoder. */
export const MAX_REFERENCE_REGION_CELLS = 4096;
const HAZARDS = ['icing', 'turbulence', 'cb', 'cat'] as const;
const coverageState = (coverage: number, complete: boolean) => complete ? 'complete' as const : coverage > 0 ? 'partial' as const : 'unavailable' as const;

function metricDetails(kind: MetricKind, grid: Grid, window: Window, frames: readonly (Frame | null)[], cells: readonly number[]) {
  const areas = cells.map(cell => grid.cellAreaM2[cell]);
  const hourly: (MetricValue[] | null)[] = frames.map(frame => frame === null ? null : cells.map(cell => {
    const condition = frame.cells[cell]?.condition;
    if (!condition) return null;
    if (kind === 'visibility-m') return condition.visM;
    return condition.ceiling?.kind === 'verified-absent' ? 'verified-absent' : ceilingAglFt(condition.ceiling);
  }));
  const result = summarizeAviationMetric(kind, window[0], areas, hourly, aviationMetricRank);
  const { minimum, ...summary } = result;
  return {
    ...summary,
    status: coverageState(result.coverage, result.complete),
    minimum: minimum === null ? null : { value: minimum.value, hour: minimum.hour, nativeCell: cells[minimum.cell], validMs: grid.runMs + minimum.hour * HOUR },
    minimumBandQualifier: result.minimumBandPeakArea === null ? null : frequency(result.minimumBandPeakArea),
  };
}

function period(grid: Grid, window: Window, frames: readonly (Frame | null)[], cells: readonly number[]) {
  const surface = summarizeConditions(grid, window, frames, cells);
  const hazards = HAZARDS.map(kind => {
    const result = summarizeHazard(grid, window, frames, cells, kind);
    // Partial knowledge can establish a positive hazard but cannot establish no hazard.
    const mapSeverity = result.maxSeverity === 0 && !result.complete ? null : result.maxSeverity;
    return { kind, ...result, status: coverageState(result.coverage, result.complete), mapSeverity };
  });
  return {
    windowHours: [window[0], window[1]] as const,
    startMs: grid.runMs + window[0] * HOUR,
    endExclusiveMs: grid.runMs + window[1] * HOUR,
    expectedSnapshots: 9 as const,
    surface: {
      status: coverageState(surface.coverage, surface.complete),
      coverage: surface.coverage,
      prevailingRank: surface.prevailingAtLeast,
      prevailingRange: surface.prevailingRange,
      // Incomplete regions need a missing/partial mask; do not paint them as unrestricted.
      mapRank: surface.complete ? surface.prevailingAtLeast : null,
      rankFractions: surface.rankFractions,
      worstRank: surface.worstRank,
      worstAreaTime: surface.worstAreaTime,
      worstPeakArea: surface.worstPeakArea,
      worstPeakQualifier: surface.worstPeakQualifier,
      visibility: metricDetails('visibility-m', grid, window, frames, cells),
      ceiling: metricDetails('ceiling-ft-agl', grid, window, frames, cells),
      weatherCoverage: surface.weatherCoverage,
      weather: surface.weather,
      cloudCoverage: surface.cloudCoverage,
    },
    hazards,
    hazardAltitudeScope: 'all-qualified-layers' as const,
    jetStatus: 'not-qualified' as const,
  };
}

/** One region, one model/run/grid, exactly 18 explicit hourly snapshots. No cross-run fill.
 * Cells are native indices and real physical area, not display pixels. The two windows retain
 * independent missing coverage. This compact record deliberately carries no raw grid or invented geometry.
 * Original admission, validated geometry, full-domain streaming, hazard diagnostics and release are separate.
 */
export function buildAviationRegionReference(grid: Grid, regionId: string, nativeCells: readonly number[], hourly: readonly (Frame | null)[]) {
  if (typeof regionId !== 'string' || !/^[A-Za-z0-9._:-]{1,96}$/.test(regionId)) throw new Error('Invalid native region id');
  if (!grid || !['icon-d2', 'icon-d2-ruc'].includes(grid.model) || !Number.isSafeInteger(grid.runMs) || grid.runMs < 0 || grid.runMs % (grid.model === 'icon-d2' ? 3 * HOUR : HOUR) !== 0 || !Number.isFinite(new Date(grid.runMs + 18 * HOUR).getTime()) || !Array.isArray(grid.cellAreaM2)) throw new Error('Invalid reference model/run');
  if (!Array.isArray(nativeCells) || nativeCells.length === 0 || nativeCells.length > MAX_REFERENCE_REGION_CELLS || Array.from(nativeCells).some(cell => !Number.isInteger(cell) || cell < 0 || cell >= grid.cellAreaM2.length) || new Set(nativeCells).size !== nativeCells.length) throw new Error('Invalid or over-budget native region');
  // Deterministic minimum witness for equal values: earliest hour, then smallest native index.
  const cells = [...nativeCells].sort((a, b) => a - b);
  if (!Array.isArray(hourly) || hourly.length !== 18 || Array.from(hourly).some(frame => frame !== null && (!frame || !Array.isArray(frame.cells)))) throw new Error('Expected 18 explicit hourly frames or null');
  for (const frame of hourly) if (frame !== null && cells.some(cell => frame.cells[cell] === undefined)) throw new Error('Missing native cell slot; use explicit null');
  const periods = AVIATION_AREA_WINDOWS.map(window => period(grid, window, hourly.slice(window[0], window[1]), cells));
  return {
    schema: 'mid.aviation-region-reference.v1' as const,
    regionId,
    model: grid.model,
    runMs: grid.runMs,
    gridSha256: grid.gridSha256,
    nativeCellCount: cells.length,
    regionAreaM2: cells.reduce((sum, cell) => sum + grid.cellAreaM2[cell], 0),
    sampling: 'hourly-snapshots' as const,
    originalBytesVerified: false as const,
    geometryStatus: 'not-qualified' as const,
    releaseAuthorized: false as const,
    flightAuthorization: false as const,
    periods,
  };
}
