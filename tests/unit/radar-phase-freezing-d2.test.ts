import {expect,it} from 'vitest';
import {forwardOperaLaea} from '../../src/OperaRasterSource';
import {buildPhaseDisplay} from '../../src/RadarModelPrecipTypeOverlay';
it('ICON-D2 mit gefrierendem Regen bei Frost erscheint nicht als Regen',()=>{
 const one=(value:number)=>[value],time='2027-01-01T12:00:00.000Z';
 const frame:any={time,weatherCode:one(66),temperature2m:one(-1),relativeHumidity2m:one(95),wetBulbTemperature2m:one(-1.3),precipitation:one(.4),rain:one(.4),showers:one(0),snowfall:one(0),snowfallHeight:one(NaN),freezingLevelHeight:one(NaN),elevation:one(200)};
 const data:any={frame,lats:[51],lons:[10],targetTime:time,phaseSourceByCell:['dwd-icon-d2'],phaseValidTimeByCell:[time],phaseRunByCell:[null],phaseIntervalMinutesByCell:[15]};
 const projection={lat0:55,lon0:10,x0:1950000,y0:-2100000,a:6378137,e2:.00669438},[x,y]=forwardOperaLaea(51,10,projection)!;
 const raster:any={values:new Float32Array(100*100).fill(25),width:100,height:100,gain:1,offset:0,nodata:-9999,undetect:-8888,quantity:'DBZH',projection,minX:x-50000,maxY:y+50000,xScale:1000,yScale:1000};
 expect(buildPhaseDisplay(data,raster).symbols.map(item=>item.phase)).toEqual(['freezing']);
});
