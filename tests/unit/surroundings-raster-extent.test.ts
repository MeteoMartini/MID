import {MercatorCoordinate} from 'maplibre-gl';
import {describe,expect,it} from 'vitest';
import {surroundingsRasterExtent} from '../../src/surroundingsRasterExtent';

const focusAt=(lat:number,lon:number)=>({west:lon-1.4,south:lat-.65,east:lon+1.4,north:lat+.65});
const cologne=focusAt(50.8,7.06);
const phone={width:356,height:220},tablet={width:780,height:283};
const y=(lat:number)=>MercatorCoordinate.fromLngLat([0,lat]).y;

describe('visible raster extent of the surroundings map',()=>{
 it.each([['phone',phone],['tablet',tablet],['narrow',{width:286,height:220}],['tall',{width:240,height:420}]])('covers the whole %s canvas around the focus area',(_,viewport)=>{
  const extent=surroundingsRasterExtent(cologne,viewport)!,{bounds}=extent;
  // Independent camera: MapLibre fits the projected focus into the padded canvas.
  const world=Math.min((viewport.width-16)/(2.8/360),(viewport.height-16)/(y(cologne.south)-y(cologne.north)));
  expect((bounds.east-bounds.west)/360*world).toBeCloseTo(viewport.width+8,3);
  expect((y(bounds.south)-y(bounds.north))*world).toBeCloseTo(viewport.height+8,3);
  expect((bounds.west+bounds.east)/2).toBeCloseTo(7.06,9);
 });
 it('widens a tablet request far beyond the old fixed 2.8 degrees',()=>{
  const {bounds}=surroundingsRasterExtent(cologne,tablet)!;
  expect(bounds.east-bounds.west).toBeGreaterThan(5.5);
 });
 it('keeps square pixels finer than the 1 km radar grid within the old pixel budget',()=>{
  for(const viewport of [phone,tablet,{width:1116,height:283}]){
   const extent=surroundingsRasterExtent(cologne,viewport)!,[left,bottom,right,top]=extent.bbox.split(',').map(Number);
   const pixelX=(right-left)/extent.width,pixelY=(top-bottom)/extent.height;
   expect(Math.abs(pixelX/pixelY-1)).toBeLessThan(.01);
   expect(pixelX*Math.cos(50.8*Math.PI/180)).toBeLessThan(1000);
   expect(extent.width*extent.height).toBeLessThanOrEqual(512*256);
  }
 });
 it('places image rows where the map draws them, not at equal degrees',()=>{
  const extent=surroundingsRasterExtent(focusAt(68,20),{width:240,height:420})!,{north,south}=extent.bounds;
  expect(extent.latitudeAt(0)).toBeCloseTo(north,9);
  expect(extent.latitudeAt(1)).toBeCloseTo(south,9);
  expect(y(extent.latitudeAt(.5))).toBeCloseTo((y(north)+y(south))/2,12);
  expect(Math.abs(extent.latitudeAt(.5)-(north+south)/2)).toBeGreaterThan(.01);
 });
 it('locates the focus area inside the wider image for source admission',()=>{
  const {bounds,focus,latitudeAt}=surroundingsRasterExtent(cologne,tablet)!;
  expect(bounds.west+focus.left*(bounds.east-bounds.west)).toBeCloseTo(cologne.west,9);
  expect(bounds.west+focus.right*(bounds.east-bounds.west)).toBeCloseTo(cologne.east,9);
  expect(latitudeAt(focus.top)).toBeCloseTo(cologne.north,9);
  expect(latitudeAt(focus.bottom)).toBeCloseTo(cologne.south,9);
 });
 it('follows the zoom cap near the equator and stays inside the projected world',()=>{
  const equator=surroundingsRasterExtent(focusAt(0,0),{width:900,height:420})!;
  expect((equator.bounds.east-equator.bounds.west)*512*128/360).toBeCloseTo(908,6);
  const edge=surroundingsRasterExtent({west:-180,south:50,east:-177.2,north:51.3},tablet)!;
  expect(edge.bounds.west).toBe(-180);
 });
 it('requests nothing before the canvas is measured or for invalid geometry',()=>{
  expect(surroundingsRasterExtent(cologne,null)).toBeUndefined();
  expect(surroundingsRasterExtent(cologne,{width:0,height:220})).toBeUndefined();
  expect(surroundingsRasterExtent({...cologne,west:NaN},phone)).toBeUndefined();
  expect(surroundingsRasterExtent({...cologne,north:cologne.south},phone)).toBeUndefined();
 });
});
