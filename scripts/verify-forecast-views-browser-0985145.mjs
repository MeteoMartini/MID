// The user retired A/B/C views. Preserve all 96 real viewport/theme/wind-unit contexts.
// This harness loads the actual ForecastCockpit, both horizons and their CSS Modules.
const previous=process.env.MID_FORECAST_UNIT_MATRIX;
try{process.env.MID_FORECAST_UNIT_MATRIX='1';await import('./verify-premium-forecast-browser.mjs');}
finally{if(previous===undefined)delete process.env.MID_FORECAST_UNIT_MATRIX;else process.env.MID_FORECAST_UNIT_MATRIX=previous;}
