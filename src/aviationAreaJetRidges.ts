import { createNativeWindScreen, nativeWindWitness, pressureFlightLevel, windFromDegrees, UPPER_WIND_SCOPE_PA, WIND_STATUS, type NativeWindLevel } from './aviationAreaNativeWind';

import { buildAviationMeshTopology, MAX_NATIVE_CELLS } from './aviationAreaNativeMesh';

/** QA reference: sampled, local 3-D wind ridges, not operational jet axes or a CAT diagnosis. */
type Identity = Parameters<typeof createNativeWindScreen>[0];
type Mesh = ReturnType<typeof buildAviationMeshTopology>;
type Centres = { gridSha256: string; lonLat: Float64Array };
const KT = 3600 / 1852, DEG = Math.PI / 180, R = 6371008.8;
// Proposed conservative diagnostic limits. Not aviation standards or production-calibrated budgets.
export const RIDGE_POLICY = Object.freeze({ minSpeedKt:80, minLateralDropKt:5, maxPressureRatio:1.15, maxEdgeM:20000, maxStencilM:40000, maxAlongAngleDeg:60, maxWindTurnDeg:45, maxCandidates:65536 });
const hashOK = (s:unknown) => typeof s==='string' && /^[a-f0-9]{64}$/.test(s);
const compatible = (p:number,q:number) => Number.isFinite(p)&&Number.isFinite(q)&&p>0&&q>0&&Math.max(p,q)/Math.min(p,q)<=RIDGE_POLICY.maxPressureRatio;
const alongMin=Math.cos(RIDGE_POLICY.maxAlongAngleDeg*DEG), turnMin=Math.cos(RIDGE_POLICY.maxWindTurnDeg*DEG);
type Vector={distance:number;east:number;north:number};
function vector(lonLat:Float64Array,a:number,b:number):Vector {
  const lat=lonLat[a*2+1]*DEG,lat2=lonLat[b*2+1]*DEG,dl=(lonLat[b*2]-lonLat[a*2])*DEG,dp=lat2-lat;
  const h=Math.sin(dp/2)**2+Math.cos(lat)*Math.cos(lat2)*Math.sin(dl/2)**2;
  const distance=2*R*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
  const east=Math.sin(dl)*Math.cos(lat2),north=Math.cos(lat)*Math.sin(lat2)-Math.sin(lat)*Math.cos(lat2)*Math.cos(dl),norm=Math.hypot(east,north);
  if(!(distance>0)||!(norm>0))throw new Error('Degenerate centre separation');
  return {distance,east:east/norm,north:north/norm};
}
function prepareMesh(id:Pick<Identity,'gridSha256'|'cellCount'>,mesh:Mesh,centres:Centres){
  const n=id.cellCount;
  if(!mesh||!centres||mesh.gridSha256!==id.gridSha256||centres.gridSha256!==id.gridSha256||!hashOK(mesh.gridSha256)||mesh.cellCount!==n||!Number.isInteger(mesh.vertexCount)||mesh.vertexCount<3||mesh.vertexCount>3*n||!(mesh.triangles instanceof Uint32Array)||mesh.triangles.length!==3*n||!(mesh.neighbourEdge instanceof Int32Array)||mesh.neighbourEdge.length!==3*n||!(centres.lonLat instanceof Float64Array)||centres.lonLat.length!==2*n)throw new Error('Foreign native geometry');
  // Reuse the exact canonical owner, including detection of omitted shared edges.
  // This independent construction is performed once per prepared grid, not per model hour.
  const canonical=buildAviationMeshTopology(mesh.gridSha256,mesh.vertexCount,mesh.triangles);
  const xy=centres.lonLat.slice(),edges=canonical.neighbourEdge;
  for(let e=0;e<edges.length;e++)if(edges[e]!==mesh.neighbourEdge[e])throw new Error('Contradictory canonical native topology');
  let minLon=Infinity,maxLon=-Infinity;
  for(let c=0;c<n;c++){
    const lon=xy[2*c],lat=xy[2*c+1];
    if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>=90)throw new Error('Invalid regional native centre');
    minLon=Math.min(minLon,lon);maxLon=Math.max(maxLon,lon);
  }
  if(maxLon-minLon>=180)throw new Error('Unsupported regional span');
  for(let e=0;e<edges.length;e++){
    const other=edges[e];if(other<0||other<e)continue;
    if(vector(xy,Math.floor(e/3),Math.floor(other/3)).distance>RIDGE_POLICY.maxEdgeM)throw new Error('Overlong native edge');
  }
  return {xy,edges};
}
type Slice={level:number;u:Float64Array;v:Float64Array;p:Float64Array;s:Float64Array};
function copySlice(input:NativeWindLevel,reuse:Slice|null):Slice {
  const n=input.u.values.length,sl=reuse??{level:input.u.level,u:new Float64Array(n),v:new Float64Array(n),p:new Float64Array(n),s:new Float64Array(n)};
  sl.level=input.u.level;sl.u.set(input.u.values);sl.v.set(input.v.values);sl.p.set(input.p.values);
  for(let c=0;c<n;c++)sl.s[c]=Number.isFinite(sl.p[c])?Math.hypot(sl.u[c],sl.v[c])*KT:NaN;
  return sl;
}
type RidgePoint={cell:number;level:number;lon:number;lat:number;uMs:number;vMs:number;pressurePa:number;speedKt:number;flightLevel:number;windFromDegrees:number;leftCell:number;rightCell:number;leftSpeedKt:number;rightSpeedKt:number;leftPressurePa:number;rightPressurePa:number;aboveSpeedKt:number;belowSpeedKt:number;abovePressurePa:number;belowPressurePa:number};
type Decision='supported'|'no-lateral-contrast'|'unresolved-lateral';
/** Search a bounded, actual edge-connected two-hop neighbourhood. A missing/incompatible
 * lateral comparison or gap on its path cannot be treated as a weak wind. Require bilateral
 * contrast at the SAME native model level, with comparable pressure (not an isobaric analysis). */
function lateral(c:number,sl:Slice,xy:Float64Array,edges:Int32Array):{decision:Decision;leftCell:number;rightCell:number}{
  const speed=sl.s[c],norm=Math.hypot(sl.u[c],sl.v[c]),u=sl.u[c]/norm,v=sl.v[c]/norm;
  const cells:number[]=[],paths=new Map<number,boolean>();
  const usable=(d:number)=>Number.isFinite(sl.s[d])&&compatible(sl.p[c],sl.p[d]);
  const add=(d:number,ok:boolean)=>{if(d===c)return;if(!paths.has(d))cells.push(d);paths.set(d,!!paths.get(d)||ok);};
  for(let e=c*3;e<c*3+3;e++)if(edges[e]>=0){const d=Math.floor(edges[e]/3);add(d,true);for(let f=d*3;f<d*3+3;f++)if(edges[f]>=0)add(Math.floor(edges[f]/3),usable(d));}
  let left=-1,right=-1,leftMax=-Infinity,rightMax=-Infinity,missing=false;
  for(const d of cells){
    const b=vector(xy,c,d);if(b.distance>RIDGE_POLICY.maxStencilM)continue;
    const dot=u*b.east+v*b.north;if(Math.abs(dot)>.5)continue;
    if(!paths.get(d)||!usable(d)){missing=true;continue;}
    const side=u*b.north-v*b.east;
    // Keep the strongest opposing samples; no cherry-picking the weakest flank.
    if(side>0&&(sl.s[d]>leftMax||sl.s[d]===leftMax&&d<left)){left=d;leftMax=sl.s[d];}
    if(side<0&&(sl.s[d]>rightMax||sl.s[d]===rightMax&&d<right)){right=d;rightMax=sl.s[d];}
  }
  if(missing||left<0||right<0)return {decision:'unresolved-lateral',leftCell:left,rightCell:right};
  return {decision:speed-leftMax>=RIDGE_POLICY.minLateralDropKt&&speed-rightMax>=RIDGE_POLICY.minLateralDropKt?'supported':'no-lateral-contrast',leftCell:left,rightCell:right};
}
/** Partition an already physically screened directed candidate graph. Branches and cycles
 * are not assigned arbitrary paths. Every index occurs exactly once in the output. */
export function partitionAviationRidgeGraph(n:number,links:readonly (readonly [number,number])[]){
  if(!Number.isInteger(n)||n<0||n>RIDGE_POLICY.maxCandidates||!Array.isArray(links)||links.length>3*n)throw new Error('Invalid ridge graph budget');
  const incoming=new Int32Array(n).fill(-1),outgoing=new Int32Array(n).fill(-1),inCount=new Uint8Array(n),outCount=new Uint8Array(n),seen=new Set<number>();
  for(const pair of links){
    if(!Array.isArray(pair)||pair.length!==2)throw new Error('Invalid ridge graph link');
    const [i,j]=pair;
    if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j<0||i>=n||j>=n||i===j||seen.has(i*n+j)||outCount[i]>=3||inCount[j]>=3)throw new Error('Invalid ridge graph link');
    seen.add(i*n+j);outCount[i]++;inCount[j]++;outgoing[i]=j;incoming[j]=i;
  }
  const next=new Int32Array(n).fill(-1),prev=new Int32Array(n).fill(-1),ambiguous=new Uint8Array(n);
  for(let i=0;i<n;i++)if(inCount[i]>1||outCount[i]>1)ambiguous[i]=1;
  for(let i=0;i<n;i++){const j=outgoing[i];if(j>=0&&!ambiguous[i]&&!ambiguous[j]&&outCount[i]===1&&inCount[j]===1&&incoming[j]===i){next[i]=j;prev[j]=i;}}
  const visited=new Uint8Array(n),chains:number[][]=[],isolated:number[]=[],branchPoints:number[]=[],cyclePoints:number[]=[];
  for(let i=0;i<n;i++){
    if(ambiguous[i]){branchPoints.push(i);visited[i]=1;continue;}
    if(prev[i]>=0)continue;
    const chain:number[]=[];for(let j=i;j>=0&&!visited[j];j=next[j]){visited[j]=1;chain.push(j);}
    if(chain.length>1)chains.push(chain);else isolated.push(i);
  }
  for(let i=0;i<n;i++)if(!visited[i])cyclePoints.push(i);
  return {chains,isolated,branchPoints,cyclePoints};
}
function trace(points:RidgePoint[],xy:Float64Array,edges:Int32Array){
  const lookup=new Map(points.map((p,i)=>[`${p.level}:${p.cell}`,i])),n=points.length,links:[number,number][]=[];
  for(let i=0;i<n;i++){
    const p=points[i],pn=Math.hypot(p.uMs,p.vMs);
    for(let e=p.cell*3;e<p.cell*3+3;e++){
      if(edges[e]<0)continue;const d=Math.floor(edges[e]/3),j=lookup.get(`${p.level}:${d}`);if(j===undefined)continue;
      const q=points[j],qn=Math.hypot(q.uMs,q.vMs);if(!compatible(p.pressurePa,q.pressurePa))continue;
      const a=vector(xy,p.cell,q.cell),b=vector(xy,q.cell,p.cell);
      if((p.uMs*a.east+p.vMs*a.north)/pn<alongMin||-(q.uMs*b.east+q.vMs*b.north)/qn<alongMin)continue;
      // Compare both local bearings against the same great-circle segment; bound turn on it.
      const angleP=Math.atan2(p.uMs*a.north-p.vMs*a.east,p.uMs*a.east+p.vMs*a.north);
      const angleQ=Math.atan2(-q.uMs*b.north+q.vMs*b.east,-q.uMs*b.east-q.vMs*b.north);
      if(Math.cos(angleP-angleQ)<turnMin)continue;
      links.push([i,j]);
    }
  }
  const result=partitionAviationRidgeGraph(n,links);
  const select=(indices:number[])=>indices.map(i=>points[i]);
  return {chains:result.chains.map(indices=>{const chain=select(indices);return {id:`ridge-L${chain[0].level}-C${chain[0].cell}`,points:chain};}),isolated:select(result.isolated),branchPoints:select(result.branchPoints),cyclePoints:select(result.cyclePoints)};
}
/** Streaming three adjacent native levels. Reuses the existing wind screen for exact identity,
 * pressure ordering and declared complete profile checks. No full 3-D object matrix. */
function createScreen(identity:Identity,expectedLevels:readonly number[],geometry:ReturnType<typeof prepareMesh>){
  const screen=createNativeWindScreen(identity,expectedLevels),id={...identity},levels=[...expectedLevels],{xy,edges}=geometry;
  let above:Slice|null=null,middle:Slice|null=null,k=0,done=false,failed=false;
  const rolling:(Slice|null)[]=[null,null,null];
  const pending:RidgePoint[]=[],rejected={noLateralContrast:0,unresolvedLateral:0,incompleteProfile:0};
  return {
    push(input:NativeWindLevel|null){
      if(done||failed||k>=levels.length)throw new Error('Ridge inventory closed');
      // No state mutation by screen on rejected metadata. A later compute failure poisons this session.
      screen.push(input);
      try{
        // Only level k-3 can be overwritten: it is never either vertical neighbour.
        const slot=k%3,below=input===null?null:copySlice(input,rolling[slot]);if(below)rolling[slot]=below;
        if(above&&middle&&below){for(let c=0;c<id.cellCount;c++){
          const q=middle.p[c],speed=middle.s[c];
          if(!(q>=UPPER_WIND_SCOPE_PA[0]&&q<=UPPER_WIND_SCOPE_PA[1]&&speed>=RIDGE_POLICY.minSpeedKt&&speed>above.s[c]&&speed>below.s[c]))continue;
          const lateralResult=lateral(c,middle,xy,edges);
          if(lateralResult.decision!=='supported'){rejected[lateralResult.decision==='no-lateral-contrast'?'noLateralContrast':'unresolvedLateral']++;continue;}
          if(pending.length>=RIDGE_POLICY.maxCandidates)throw new Error('Ridge candidate budget exceeded');
          const flightLevel=pressureFlightLevel(q),direction=windFromDegrees(middle.u[c],middle.v[c]);if(flightLevel===null||direction===null)throw new Error('Invalid ridge witness');
          pending.push({cell:c,level:middle.level,lon:xy[2*c],lat:xy[2*c+1],uMs:middle.u[c],vMs:middle.v[c],pressurePa:q,speedKt:speed,flightLevel,windFromDegrees:direction,leftCell:lateralResult.leftCell,rightCell:lateralResult.rightCell,
            leftSpeedKt:middle.s[lateralResult.leftCell],rightSpeedKt:middle.s[lateralResult.rightCell],leftPressurePa:middle.p[lateralResult.leftCell],rightPressurePa:middle.p[lateralResult.rightCell],
            aboveSpeedKt:above.s[c],belowSpeedKt:below.s[c],abovePressurePa:above.p[c],belowPressurePa:below.p[c]});
        }}
        above=middle;middle=below;k++;
      }catch(e){failed=true;throw e;}
    },
    finish(){
      if(done||failed||k!==levels.length)throw new Error('Expected complete explicit ridge inventory');
      done=true;const profile=screen.finish();above=null;middle=null;rolling.fill(null);
      const points=pending.filter(p=>{if(profile.status[p.cell]===WIND_STATUS.unknown){rejected.incompleteProfile++;return false;}return true;});
      const result=trace(points,xy,edges);
      // Preserve the strongest sampled tuple even if the spatial diagnostic rejects it or the profile is incomplete.
      let maxCell=-1,maxSpeed=-Infinity;
      for(let c=0;c<id.cellCount;c++){if(!profile.nativeLevel[c])continue;const speed=Math.hypot(profile.uMs[c],profile.vMs[c])*KT;if(speed>maxSpeed){maxSpeed=speed;maxCell=c;}}
      const strongestSample=maxCell<0?null:{...nativeWindWitness(profile,maxCell)!,lon:xy[maxCell*2],lat:xy[maxCell*2+1]};
      return {schema:'mid.aviation-jet-ridges.reference.v1' as const,...id,levels,sources:profile.sources,profileCounts:profile.counts,policy:RIDGE_POLICY,rejected,strongestSample,pointCount:points.length,...result,
        // Even a completely empty candidate set never proves jet absence. No JetFrame is emitted.
        presence:'unqualified' as const,originalBytesVerified:false as const,nativeSpatialCoverageVerified:false as const,meteorologicalDiagnosisVerified:false as const,releaseAuthorized:false as const,flightAuthorization:false as const};
    }
  };
}

/** Prepare fixed topology/centres once for multiple exact hourly screens. No exposed mutable arrays.
 * mesh is checked against the exact shared native topology builder; this is NOT an original-byte
 * or full geometric validator (cell-centre provenance and valid spherical embedding are upstream). */
export function prepareAviationJetRidgeGeometry(mesh:Mesh,centres:Centres){
  if(!mesh||!Number.isInteger(mesh.cellCount)||mesh.cellCount<1||mesh.cellCount>MAX_NATIVE_CELLS)throw new Error('Invalid mesh budget');
  const gridSha256=mesh.gridSha256,cellCount=mesh.cellCount;
  const geometry=prepareMesh({gridSha256,cellCount},mesh,centres);
  return Object.freeze({createScreen(identity:Identity,expectedLevels:readonly number[]){
    if(!identity||identity.gridSha256!==gridSha256||identity.cellCount!==cellCount)throw new Error('Foreign prepared geometry');
    return createScreen(identity,expectedLevels,geometry);
  }});
}
export function createAviationJetRidgeReference(identity:Identity,expectedLevels:readonly number[],mesh:Mesh,centres:Centres){
  return prepareAviationJetRidgeGeometry(mesh,centres).createScreen(identity,expectedLevels);
}
