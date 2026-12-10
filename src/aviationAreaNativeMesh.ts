/** Native triangle topology and bounded hourly rank streaming. Reference QA only. */
const HOUR = 3600000;
export const MAX_NATIVE_CELLS = 1_000_000;
type Model = 'icon-d2' | 'icon-d2-ruc';
type Identity = { model: Model; runMs: number; gridSha256: string; cellCount: number };
type RankFrame = Omit<Identity, 'cellCount'> & { validMs: number; ranks: Int8Array };
const hashOK = (v: string) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
function validateIdentity(id: Identity) {
  if (!id || !['icon-d2', 'icon-d2-ruc'].includes(id.model) || !hashOK(id.gridSha256) || !Number.isSafeInteger(id.runMs) || id.runMs < 0 || id.runMs % (id.model === 'icon-d2' ? 3 * HOUR : HOUR) !== 0 || !Number.isFinite(new Date(id.runMs + 18 * HOUR).getTime()) || !Number.isInteger(id.cellCount) || id.cellCount < 1 || id.cellCount > MAX_NATIVE_CELLS) throw new Error('Invalid or over-budget native identity');
}
/** Caller must admit native fields and classify with the shared core first. -1 = unknown. */
export function createAviationRankAccumulator(identity: Identity, startHour: 0 | 9) {
  validateIdentity(identity);
  if (startHour !== 0 && startHour !== 9) throw new Error('Invalid window');
  const id = { ...identity }, counts = new Uint8Array(id.cellCount * 4);
  let hours = 0, finished = false;
  return {
    push(frame: RankFrame | null) {
      if (finished || hours >= 9) throw new Error('Window already full');
      if (frame !== null) {
        if (!frame || frame.model !== id.model || frame.runMs !== id.runMs || frame.gridSha256 !== id.gridSha256 || frame.validMs !== id.runMs + (startHour + hours) * HOUR || !(frame.ranks instanceof Int8Array) || frame.ranks.length !== id.cellCount) throw new Error('Foreign rank frame');
        for (const rank of frame.ranks) if (rank < -1 || rank > 3) throw new Error('Invalid rank');
        for (let cell = 0; cell < id.cellCount; cell++) { const rank = frame.ranks[cell]; if (rank >= 0) counts[cell * 4 + rank]++; }
      }
      hours++;
    },
    finish() {
      if (finished || hours !== 9) throw new Error('Expected nine explicit snapshots');
      finished = true;
      return { ...id, startHour, counts, originalBytesVerified: false as const, releaseAuthorized: false as const };
    },
  };
}
type RankSummary = ReturnType<ReturnType<typeof createAviationRankAccumulator>['finish']>;
const nextEdge = (e: number) => e % 3 === 2 ? e - 2 : e + 1;
/** Native shared vertex indices, never raster neighbours. Directed edges follow input winding. */
export function buildAviationMeshTopology(gridSha256: string, vertexCount: number, triangles: Uint32Array) {
  if (!hashOK(gridSha256) || !(triangles instanceof Uint32Array) || triangles.length % 3 !== 0 || triangles.length < 3 || triangles.length / 3 > MAX_NATIVE_CELLS || !Number.isInteger(vertexCount) || vertexCount < 3 || vertexCount > 3 * MAX_NATIVE_CELLS) throw new Error('Invalid or over-budget triangle mesh');
  const indices = triangles.slice(), keys = new Float64Array(indices.length), order = new Uint32Array(indices.length), neighbourEdge = new Int32Array(indices.length).fill(-1);
  for (let e = 0; e < indices.length; e++) {
    const a = indices[e], b = indices[nextEdge(e)];
    if (a >= vertexCount || b >= vertexCount || a === b) throw new Error('Degenerate or foreign vertex');
    keys[e] = Math.min(a,b) * vertexCount + Math.max(a,b);
    order[e] = e;
  }
  order.sort((a,b) => keys[a] - keys[b]);
  for (let i = 0; i < order.length;) {
    let j = i + 1; while (j < order.length && keys[order[j]] === keys[order[i]]) j++;
    if (j - i > 2) throw new Error('Non-manifold edge');
    if (j - i === 2) {
      const a = order[i], b = order[i+1];
      if (indices[a] !== indices[nextEdge(b)] || indices[b] !== indices[nextEdge(a)]) throw new Error('Inconsistent native winding');
      neighbourEdge[a] = b; neighbourEdge[b] = a;
    }
    i = j;
  }
  for (let e = 0; e < indices.length; e += 3) {
    const a = neighbourEdge[e], b = neighbourEdge[e+1], c = neighbourEdge[e+2];
    if (a >= 0 && b >= 0 && c >= 0 && Math.floor(a/3) === Math.floor(b/3) && Math.floor(a/3) === Math.floor(c/3)) throw new Error('Duplicate triangle');
  }
  return { gridSha256, vertexCount, cellCount: indices.length / 3, triangles: indices, neighbourEdge };
}
type Topology = ReturnType<typeof buildAviationMeshTopology>;
/** Class key: 0..15 = complete (4*prevailing+worst); 16..19 = partial (16+known worst); 20 = unavailable. */
function rankKey(counts: Uint8Array, cell: number) {
  const i = cell * 4, total = counts[i]+counts[i+1]+counts[i+2]+counts[i+3];
  if (total > 9) throw new Error('Contradictory hourly counts');
  if (total === 0) return 20;
  let worst = 3; while (worst > 0 && counts[i+worst] === 0) worst--;
  if (total < 9) return 16 + worst;
  let cumulative = 0, prevailing = 3;
  for (; prevailing > 0; prevailing--) { cumulative += counts[i+prevailing]; if (cumulative >= 4.5) break; }
  return 4 * prevailing + worst;
}
/** Connected equal-key regions, real supplied cell areas, unsimplified native boundary edges.
 * Output is NOT polygons, a GRIB attestation, a flight clearance, or release authorization.
 * The topology and accumulator are trusted in-process outputs; not wire-format validators.
 */
export function groupAviationNativeRegions(mesh: Topology, areas: Float64Array, summary: RankSummary) {
  validateIdentity(summary);
  const n = mesh.cellCount;
  if (summary.gridSha256 !== mesh.gridSha256 || summary.cellCount !== n || !(areas instanceof Float64Array) || areas.length !== n || !(summary.counts instanceof Uint8Array) || summary.counts.length !== n*4 || (summary.startHour !== 0 && summary.startHour !== 9)) throw new Error('Foreign mesh or rank summary');
  const keys = new Uint8Array(n), regionOfCell = new Int32Array(n).fill(-1), queue = new Uint32Array(n);
  const regionKeys = new Uint8Array(n), regionAreaM2 = new Float64Array(n), regionCellCount = new Uint32Array(n), rankAreaSnapshots = new Float64Array(n*4);
  let totalArea = 0;
  for (let c = 0; c < n; c++) { if (!Number.isFinite(areas[c]) || areas[c] <= 0) throw new Error('Invalid physical area'); totalArea += areas[c]; keys[c] = rankKey(summary.counts,c); }
  if (!Number.isFinite(totalArea*9)) throw new Error('Invalid total area-time');
  let regions = 0;
  for (let seed = 0; seed < n; seed++) {
    if (regionOfCell[seed] >= 0) continue;
    const r = regions++, key = keys[seed]; regionKeys[r] = key;
    let end = 1; queue[0] = seed; regionOfCell[seed] = r;
    for (let q = 0; q < end; q++) {
      const c = queue[q], a = areas[c]; regionAreaM2[r] += a; regionCellCount[r]++;
      for (let rank = 0; rank < 4; rank++) rankAreaSnapshots[r*4+rank] += a * summary.counts[c*4+rank];
      for (let e = c*3; e < c*3+3; e++) {
        const other = mesh.neighbourEdge[e]; if (other < 0) continue;
        const nc = Math.floor(other/3);
        if (regionOfCell[nc] < 0 && keys[nc] === key) { regionOfCell[nc] = r; queue[end++] = nc; }
      }
    }
  }
  const boundaryOffsets = new Uint32Array(regions+1);
  const boundary = (e: number) => mesh.neighbourEdge[e] < 0 || regionOfCell[Math.floor(e/3)] !== regionOfCell[Math.floor(mesh.neighbourEdge[e]/3)];
  for (let e = 0; e < mesh.triangles.length; e++) if (boundary(e)) boundaryOffsets[regionOfCell[Math.floor(e/3)]+1]++;
  for (let r = 0; r < regions; r++) boundaryOffsets[r+1] += boundaryOffsets[r];
  const cursor = boundaryOffsets.slice(0,regions), boundaryEdges = new Uint32Array(boundaryOffsets[regions]*2);
  for (let e = 0; e < mesh.triangles.length; e++) if (boundary(e)) { const p = 2*cursor[regionOfCell[Math.floor(e/3)]]++; boundaryEdges[p] = mesh.triangles[e]; boundaryEdges[p+1] = mesh.triangles[nextEdge(e)]; }
  return { model: summary.model, runMs: summary.runMs, gridSha256: summary.gridSha256, startHour: summary.startHour, expectedSnapshots: 9 as const, regionOfCell, regionKeys: regionKeys.slice(0,regions), regionAreaM2: regionAreaM2.slice(0,regions), regionCellCount: regionCellCount.slice(0,regions), rankAreaSnapshots: rankAreaSnapshots.slice(0,regions*4), boundaryOffsets, boundaryEdges, originalBytesVerified: false as const, geometryStatus: 'native-index-boundaries-only' as const, releaseAuthorized: false as const };
}
