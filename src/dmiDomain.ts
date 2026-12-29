// DMI DINI, Open-Meteo DmiDomain.swift cb8253f6. Lambert tangent at 55.5°N,
// central meridian 8°W, sphere 6371229 m. SW centre 39.671°N, 25.421997°W.
// Offsets in metres from the cone apex. Only cells with a centre on the grid.
export function inDiniGrid(lat=NaN,lon=NaN){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<37||lat>70||lon< -44||lon>41)return false;
 const rad=Math.PI/180,n=Math.sin(55.5*rad),theta=n*(lon+8)*rad;
 const radius=6371229*1.801897704650192/Math.tan(Math.PI/4+lat*rad/2)**n;
 const x=Math.round((radius*Math.sin(theta)+1527524.6244234494)/2000);
 const y=Math.round((5967505.417419675-radius*Math.cos(theta))/2000);
 return x>=0&&x<1906&&y>=0&&y<1606;
}
