/** Canvas-only fallback contract: this proves source/layer/feature state, not visible screen pixels. */
export type ExtremeOutlookHatchHealth={
 contourCount:number;
 polygonCount:number;
 hasLayer:boolean;
 styleVisible:boolean;
 hasPattern:boolean;
 hasSource:boolean;
 sourceLoaded:boolean;
};
export type ExtremeOutlookRenderHealth={
 contourCount:number;
 polygonCount:number;
 hasFillLayer:boolean;
 fillStyleVisible:boolean;
 hasSource:boolean;
 sourceLoaded:boolean;
 labelInView:boolean;
 renderedFeatureCount:number;
 hatch?:ExtremeOutlookHatchHealth;
};
export function requiresExtremeOutlookCanvasFallback(health:ExtremeOutlookRenderHealth):boolean{
 if(health.contourCount===0)return false;
 // Reject partial conversion as well as completely absent GeoJSON geometry.
 if(health.polygonCount<health.contourCount)return true;
 if(!health.hasFillLayer||!health.fillStyleVisible||!health.hasSource||!health.sourceLoaded)return true;
 // Local probability bands are independent of the maximum-labelled fill contour.
 // Do not infer their on-screen position from a main-area label or query at that label.
 const hatch=health.hatch;
 if(hatch&&hatch.contourCount>0&&(hatch.polygonCount<hatch.contourCount||!hatch.hasLayer||!hatch.styleVisible||!hatch.hasPattern||!hatch.hasSource||!hatch.sourceLoaded))return true;
 // A blank feature query is actionable only when a model contour label is on screen.
 // Positive query results do NOT establish visible pixels: browser screenshots remain mandatory.
 return health.labelInView&&health.renderedFeatureCount===0;
}
