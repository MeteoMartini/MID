import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {projectionFromDefinition} from '../../src/radarProjection';
import {ZONE,precipitationZones,zoneAt,type HymecRaster} from '../../src/precipitationTypeZones';
import {hymecFileName} from '../../src/dwdHymecSource';
import {zoneMask} from '../../src/DwdPrecipitationTypeOverlay';

const projection=projectionFromDefinition('+proj=stere +lat_ts=60 +lat_0=90 +lon_0=10 +x_0=543196.83521776402 +y_0=3622588.8619310022 +units=m +a=6378137 +b=6356752.3142451802 +no_defs')!;
const W=400,H=300;
const raster=(code:(x:number,y:number)=>number):HymecRaster=>({values:Uint8Array.from({length:W*H},(_,i)=>code(i%W,Math.floor(i/W))),width:W,height:H,projection,minX:-500,maxY:500,time:0});
const at=(zones:ReturnType<typeof precipitationZones>,x:number,y:number)=>zones.cells[Math.floor(y/2)*zones.width+Math.floor(x/2)];
const DRY=254,OUT=255;

describe('Niederschlagsart aus DWD HymecNG',()=>{
 it('trennt Regen, Übergang und Schnee',()=>{
  const zones=precipitationZones(raster(x=>x<150?3:x<250?6:7));
  expect([at(zones,60,150),at(zones,200,150),at(zones,340,150)]).toEqual([ZONE.rain,ZONE.transition,ZONE.snow]);
 });
 it('zeichnet einzelne Schneepunkte im Regen nicht als eigene Zone',()=>{
  const zones=precipitationZones(raster((x,y)=>x===200&&y===150?7:3));
  expect(at(zones,200,150)).toBe(ZONE.rain);
 });
 it('trägt die gemessene Art höchstens 20 km weiter und nennt den Rest nicht bestimmt',()=>{
  const zones=precipitationZones(raster(x=>x<100?7:DRY),60);
  expect(at(zones,112,150)).toBe(ZONE.snow);
  expect(at(zones,135,150)).toBe(ZONE.unknown);
 });
 it('lässt Regen ohne Schnee in der Umgebung bis 50 km weiter gelten',()=>{
  const zones=precipitationZones(raster(x=>x<100?3:DRY),60);
  expect(at(zones,135,150)).toBe(ZONE.rain);
  expect(at(zones,200,150)).toBe(ZONE.unknown);
 });
 it('macht aus fehlenden Daten keinen Regen',()=>{
  const zones=precipitationZones(raster(()=>OUT));
  expect(new Set(zones.cells)).toEqual(new Set([ZONE.unknown]));
 });
 it('zeigt Graupel und Hagel nur als Messung, nicht in der Vorhersage',()=>{
  const source=raster((x,y)=>Math.abs(x-200)<4&&Math.abs(y-150)<4?10:3);
  expect(at(precipitationZones(source,0),200,150)).toBe(ZONE.ice);
  expect(at(precipitationZones(source,30),200,150)).toBe(ZONE.rain);
 });
 it('gibt gefrierendem Regen Vorrang',()=>expect(at(precipitationZones(raster(x=>x%2?5:3)),200,150)).toBe(ZONE.freezing));
 it('liest die Lage aus der Projektion und meldet außerhalb nichts',()=>{
  const zones=precipitationZones(raster(()=>7));
  expect(zoneAt(zones,55.0,3.0)).toBe(ZONE.snow);
  expect(zoneAt(zones,40,20)).toBe(ZONE.none);
 });
 it('setzt Muster nur auf Radarechos, nicht auf die Abdeckungsgrenze oder graue Flächen',()=>{
  const zones=precipitationZones(raster(()=>7)),echo=new Uint8ClampedArray([252,0,255,159, 126,126,126,77, 26,204,154,255]);
  expect([...zoneMask(echo,3,1,{south:54.9,north:55.1,west:2.8,east:3.2,width:3,height:1},zones)]).toEqual([0,0,ZONE.snow]);
 });
 it('bildet den DWD-Dateinamen in UTC',()=>expect(hymecFileName(Date.UTC(2027,0,1,12,50))).toBe('composite_HymecNG_20270101_1250_000-hd5'));
 it('nennt in der Anzeige die Grenze beim gefrierenden Regen',()=>expect(readFileSync('src/DwdPrecipitationTypeOverlay.tsx','utf8')).toContain('Gefrierender Regen wird meist nicht erkannt: amtliche Glatteiswarnungen beachten.'));
});
