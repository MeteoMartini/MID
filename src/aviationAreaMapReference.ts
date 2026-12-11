import { AVIATION_AREA_WINDOWS, conditionRank, connectedRegions, summarizeConditions, summarizeHazard, type Grid, type Frame, type Window, type HazardKind } from './aviationAreaOutlookCore';
import { buildAviationMeshTopology, createAviationRankAccumulator, groupAviationNativeRegions } from './aviationAreaNativeMesh';
import { RIDGE_POLICY, type createAviationJetRidgeReference } from './aviationAreaJetRidges';

/** Bounded in-process integration oracle only. Not a wire decoder, production renderer or original-data admission. */
export const MAX_REFERENCE_MAP_CELLS = 512;
const HOUR = 3600000;
const KINDS = ['icing','turbulence','cb','cat'] as const;
const hashOK = (v: unknown) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
type Ridge = ReturnType<ReturnType<typeof createAviationJetRidgeReference>['finish']>;
type Geometry = {gridSha256:string; vertices:Float64Array; triangles:Uint32Array; centres:Float64Array};
type SurfaceSlot = {frame:Frame;sourceManifestSha256:string} | null;
const status = (complete:boolean,coverage:number) => complete?'complete' as const:coverage>0?'partial' as const:'unavailable' as const;
function assertCoordinates(v:Float64Array,n:number) {
  if(!(v instanceof Float64Array)||v.length!==2*n)throw new Error('Invalid coordinate inventory');
  let min=Infinity,max=-Infinity;
  for(let i=0;i<n;i++){
    const lon=v[2*i],lat=v[2*i+1];
    if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>=90)throw new Error('Invalid regional coordinates');
    min=Math.min(min,lon);max=Math.max(max,lon);
  }
  if(max-min>=180)throw new Error('Unsupported regional span');
}
function geometryFor(grid:Grid,g:Geometry){
  const n=grid.cellAreaM2.length;
  if(!g||g.gridSha256!==grid.gridSha256||!(g.vertices instanceof Float64Array)||g.vertices.length<6||g.vertices.length%2||g.vertices.length>6*n||!(g.triangles instanceof Uint32Array)||g.triangles.length!==3*n)throw new Error('Foreign native geometry');
  assertCoordinates(g.vertices,g.vertices.length/2);assertCoordinates(g.centres,n);
  const mesh=buildAviationMeshTopology(g.gridSha256,g.vertices.length/2,g.triangles);
  const vertices=g.vertices.slice(),centres=g.centres.slice();
  const unique=new Set<string>();for(let i=0;i<vertices.length;i+=2){const key=`${vertices[i]}:${vertices[i+1]}`;if(unique.has(key))throw new Error('Coincident native vertices');unique.add(key);}
  // Local planar orientation/centre sanity only; not a global intersection or spherical embedding proof.
  for(let c=0;c<n;c++){
    const [a,b,d]=mesh.triangles.subarray(3*c,3*c+3),ax=vertices[2*a],ay=vertices[2*a+1],bx=vertices[2*b],by=vertices[2*b+1],dx=vertices[2*d],dy=vertices[2*d+1];
    const cross=(x:number,y:number,u:number,v:number,p:number,q:number)=>(u-x)*(q-y)-(v-y)*(p-x);
    const signed=cross(ax,ay,bx,by,dx,dy),x=centres[2*c],y=centres[2*c+1];
    if(!(signed>0)||cross(ax,ay,bx,by,x,y)<=0||cross(bx,by,dx,dy,x,y)<=0||cross(dx,dy,ax,ay,x,y)<=0)throw new Error('Invalid planar triangle or centre');
  }
  return {mesh,vertices,centres};
}
function hazardLayer(grid:Grid,w:Window,frames:readonly (Frame|null)[],neighbours:number[][],kind:HazardKind){
  const keys=grid.cellAreaM2.map((_,c)=>{const s=summarizeHazard(grid,w,frames,[c],kind);return `${status(s.complete,s.coverage)}:${s.maxSeverity===null?'unknown':s.maxSeverity}`;});
  const grouped=connectedRegions(keys,neighbours);
  const regions=grouped.groups.map((cells,id)=>{const s=summarizeHazard(grid,w,frames,cells,kind);return {id,cellCount:cells.length,...s,status:status(s.complete,s.coverage),mapSeverity:s.maxSeverity===0&&!s.complete?null:s.maxSeverity};});
  return {kind,regionOfCell:grouped.ids,regions};
}
function candidateSlot(grid:Grid,centres:Float64Array,hour:number,r:Ridge|null){
  const validMs=grid.runMs+hour*HOUR;
  if(r===null)return {hour,validMs,status:'missing' as const,lines:[],strongestSample:null,verticalGridSha256:null,pointCount:0,sources:[],diagnostic:null};
  if(!r||r.schema!=='mid.aviation-jet-ridges.reference.v1'||r.model!==grid.model||r.runMs!==grid.runMs||r.gridSha256!==grid.gridSha256||r.cellCount!==grid.cellAreaM2.length||r.validMs!==validMs||!hashOK(r.verticalGridSha256)||r.presence!=='unqualified'||r.releaseAuthorized!==false||r.originalBytesVerified!==false||r.meteorologicalDiagnosisVerified!==false||r.flightAuthorization!==false)throw new Error('Foreign or incorrectly qualified ridge result');
  const n=grid.cellAreaM2.length;
  const pointOK=(p:{cell:number;lon:number;lat:number})=>Number.isInteger(p.cell)&&p.cell>=0&&p.cell<n&&p.lon===centres[p.cell*2]&&p.lat===centres[p.cell*2+1];
  const ids=new Set<string>(),pointsSeen=new Set<string>();let pointCount=0;
  if(!Number.isInteger(r.pointCount)||r.pointCount<0||r.pointCount>RIDGE_POLICY.maxCandidates||r.nativeSpatialCoverageVerified!==false)throw new Error('Invalid ridge point inventory');
  const copyPoint=(p:Ridge['isolated'][number])=>{
    const key=`${p.level}:${p.cell}`;
    if(!pointOK(p)||!Number.isFinite(p.speedKt)||p.speedKt<RIDGE_POLICY.minSpeedKt||!Number.isFinite(p.flightLevel)||pointsSeen.has(key))throw new Error('Foreign or duplicate ridge point');
    pointsSeen.add(key);return {...p};
  };
  const lines=r.chains.map(chain=>{
    if(ids.has(chain.id)||chain.points.length<2)throw new Error('Invalid ridge chain');ids.add(chain.id);
    pointCount+=chain.points.length;if(pointCount>r.pointCount)throw new Error('Contradictory candidate inventory');
    const points=chain.points.map(copyPoint);
    return {id:chain.id,points};
  });
  const diagnostic={levels:[...r.levels],policy:{...r.policy},profileCounts:structuredClone(r.profileCounts),rejected:{...r.rejected},isolated:r.isolated.map(copyPoint),branchPoints:r.branchPoints.map(copyPoint),cyclePoints:r.cyclePoints.map(copyPoint)};
  if(pointsSeen.size!==r.pointCount)throw new Error('Contradictory candidate inventory');
  if(r.strongestSample&&!pointOK(r.strongestSample))throw new Error('Foreign maximum witness');
  // No conversion into qualified JetFrame: zero candidates is never absence.
  return {hour,validMs,status:'diagnostic-only' as const,lines,strongestSample:r.strongestSample?structuredClone(r.strongestSample):null,verticalGridSha256:r.verticalGridSha256,pointCount:r.pointCount,sources:structuredClone(r.sources),diagnostic};
}
/** Use exact producer outputs, never deserialize an untrusted JSON object as these types.
 * Common native geometry is carried once, each period has independent surface and hazard partitions.
 * Explicit null slots and per-layer coverage survive. Candidate jets never represent a negative hazard finding.
 * No global polygon validation, height-selectable hazard extraction, field/GRIB attestation or publication. */
export function buildAviationAreaMapReference(grid:Grid,g:Geometry,surfaceHourly:readonly SurfaceSlot[],ridgeHourly:readonly (Ridge|null)[]){
  if(!grid||!Array.isArray(grid.cellAreaM2)||grid.cellAreaM2.length<1||grid.cellAreaM2.length>MAX_REFERENCE_MAP_CELLS||Array.from(grid.cellAreaM2).some(a=>!Number.isFinite(a)||a<=0))throw new Error('Invalid or over-budget map reference grid');
  const identity={model:grid.model,runMs:grid.runMs,gridSha256:grid.gridSha256,cellCount:grid.cellAreaM2.length};
  // The canonical accumulator validates model, run and hash, including completely missing inputs.
  const {mesh,vertices,centres}=geometryFor(grid,g);
  if(!Array.isArray(surfaceHourly)||surfaceHourly.length!==18||!Array.isArray(ridgeHourly)||ridgeHourly.length!==18)throw new Error('Expected 18 explicit map slots');
  const frames: (Frame|null)[]=Array.from(surfaceHourly,(slot,h):Frame|null=>{
    if(slot===null)return null;
    if(!slot||!hashOK(slot.sourceManifestSha256)||!slot.frame||slot.frame.model!==grid.model||slot.frame.runMs!==grid.runMs||slot.frame.gridSha256!==grid.gridSha256||slot.frame.validMs!==grid.runMs+h*HOUR||!Array.isArray(slot.frame.cells)||slot.frame.cells.length!==identity.cellCount||Array.from(slot.frame.cells).some(c=>c===undefined))throw new Error('Foreign or missing surface frame slot');
    return slot.frame;
  });
  const jets=Array.from(ridgeHourly,(r,h)=>candidateSlot(grid,centres,h,r));
  if(new Set(jets.flatMap(j=>j.verticalGridSha256===null?[]:[j.verticalGridSha256])).size>1)throw new Error('Mixed vertical grid in one outlook');
  const neighbours=Array.from({length:identity.cellCount},(_,c)=>Array.from(mesh.neighbourEdge.subarray(3*c,3*c+3)).filter(e=>e>=0).map(e=>Math.floor(e/3)));
  const periods=AVIATION_AREA_WINDOWS.map(w=>{
    const acc=createAviationRankAccumulator(identity,w[0]),f=frames.slice(w[0],w[1]);
    for(const frame of f)acc.push(frame===null?null:{...identity,validMs:frame.validMs,ranks:Int8Array.from(frame.cells,c=>conditionRank(c?.condition??null)??-1)});
    const partition=groupAviationNativeRegions(mesh,Float64Array.from(grid.cellAreaM2),acc.finish());
    const membership=Array.from({length:partition.regionKeys.length},()=>[] as number[]);
    partition.regionOfCell.forEach((r,c)=>membership[r].push(c));
    const regions=membership.map((cells,id)=>{const s=summarizeConditions(grid,w,f,cells);return {id,cellCount:cells.length,areaM2:partition.regionAreaM2[id],...s,status:status(s.complete,s.coverage),mapRank:s.complete?s.prevailingAtLeast:null};});
    return {windowHours:[w[0],w[1]] as const,startMs:grid.runMs+w[0]*HOUR,endExclusiveMs:grid.runMs+w[1]*HOUR,expectedSnapshots:9 as const,
      surface:{regionOfCell:partition.regionOfCell,regions,boundaryOffsets:partition.boundaryOffsets,boundaryEdges:partition.boundaryEdges},
      hazards:KINDS.map(kind=>hazardLayer(grid,w,f,neighbours,kind)),jets:jets.slice(w[0],w[1]),
      sampleSources:surfaceHourly.slice(w[0],w[1]).map((slot,i)=>({validMs:grid.runMs+(w[0]+i)*HOUR,sourceManifestSha256:slot?.sourceManifestSha256??null}))};
  });
  return {schema:'mid.aviation-area-map.reference.v1' as const,...identity,geometry:{vertices,triangles:mesh.triangles,centres,cellAreaM2:Float64Array.from(grid.cellAreaM2),status:'native-triangles-reference' as const},periods,
    originalBytesVerified:false as const,geometryQualified:false as const,meteorologicalDiagnosisVerified:false as const,flightAuthorization:false as const,releaseAuthorized:false as const};
}

type MapReference=ReturnType<typeof buildAviationAreaMapReference>;
/** Synchronized renderer selection on trusted in-process reference, with an exact hourly jet slot.
 * No nearest hour, cross-window replacement, or production renderer mount. */
export function selectAviationAreaMapReference(map:MapReference,startHour:0|9,validMs:number){
  if((startHour!==0&&startHour!==9)||!Number.isSafeInteger(validMs))throw new Error('Invalid map selection');
  const period=map.periods[startHour===0?0:1],jet=period.jets.find(j=>j.validMs===validMs);
  if(!jet)throw new Error('Jet validity outside selected window or non-hourly selection');
  return {model:map.model,runMs:map.runMs,gridSha256:map.gridSha256,geometry:map.geometry,windowHours:period.windowHours,
    surface:period.surface,hazards:period.hazards,jet,sampleSources:period.sampleSources,releaseAuthorized:false as const,flightAuthorization:false as const};
}
