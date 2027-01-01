/* Generated from canonical MID travelPlanner/travelForecastFusion. Do not edit. */
const MID_EVENT_WEATHER_SOURCE_DIGEST="29e105fde42b1cde7020c648c5e05e73651ce361ad5c5fcdd9e8b16c48018d49";
function createMidEventWeatherRuntime(upstreamTransport){
const midEventWeatherTransport={fetch:(...args)=>upstreamTransport.fetch(...args),evidence:{}};
var MIDEventWeatherProduct = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/eventWeatherProduct.ts
  var eventWeatherProduct_exports = {};
  __export(eventWeatherProduct_exports, {
    eventProductWeek: () => eventProductWeek,
    eventWeatherProduct: () => eventWeatherProduct,
    parsePartnerRequest: () => parsePartnerRequest,
    partnerCapabilities: () => partnerCapabilities
  });

  // src/climateDayFrequencies.ts
  var CLIMATE_WIND_LIMITS = [5, 10, 20];
  var CLIMATE_GUST_LIMITS = [10, 20, 30];
  var MONTH_DAYS = [930, 848, 930, 900, 930, 900, 930, 930, 900, 930, 900, 930];
  var CLOUD = 5;
  var SECTORS = 8;
  var BINS = 4;
  var zeros = (length) => Array.from({ length }, () => 0);
  function cloudCoverClassIndex(percent) {
    const oktas = Math.round(Math.max(0, Math.min(100, percent)) * 8 / 100);
    return oktas === 0 ? 0 : oktas <= 3 ? 1 : oktas <= 6 ? 2 : oktas === 7 ? 3 : 4;
  }
  function emptyClimateDayFrequencies() {
    return Object.fromEntries(MONTH_DAYS.map((_, index) => [index + 1, { cloud: zeros(CLOUD), wind: zeros(SECTORS * BINS), gust: zeros(SECTORS * BINS) }]));
  }
  function addDirection(target, direction, speed, limits) {
    if (!Number.isFinite(direction) || direction < 0 || direction > 360 || !Number.isFinite(speed) || speed <= 0) return;
    const bin = limits.findIndex((limit) => speed < limit);
    target[Math.round(direction / 45) % SECTORS * BINS + (bin < 0 ? BINS - 1 : bin)]++;
  }
  function countClimateDay(target, month, day) {
    const row = target[month];
    if (!row) return;
    if (Number.isFinite(day.cloud)) row.cloud[cloudCoverClassIndex(day.cloud)]++;
    addDirection(row.wind, day.direction, day.wind, CLIMATE_WIND_LIMITS);
    addDirection(row.gust, day.direction, day.gust, CLIMATE_GUST_LIMITS);
  }
  function climateDayFrequenciesValid(value) {
    if (!value || typeof value !== "object") return false;
    return MONTH_DAYS.every((days, index) => {
      const row = value[index + 1];
      return Boolean(row) && [[row.cloud, CLOUD], [row.wind, SECTORS * BINS], [row.gust, SECTORS * BINS]].every(([counts, length]) => Array.isArray(counts) && counts.length === length && counts.every((count) => Number.isInteger(count) && count >= 0) && counts.reduce((sum, count) => sum + count, 0) <= days);
    });
  }

  // src/cachePolicy.ts
  function finiteTime(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
  }
  function validTimeWindow(maxAgeMs, now) {
    return Number.isFinite(now) && Number.isFinite(maxAgeMs) && maxAgeMs >= 0;
  }
  function isFreshTime(time, maxAgeMs, now) {
    return typeof time === "number" && Number.isFinite(time) && time <= now && now - time <= maxAgeMs;
  }
  function writeBoundedMapEntry(cache, key, value, maxEntries) {
    cache.delete(key);
    cache.set(key, value);
    const limit = Math.max(1, Math.floor(maxEntries));
    while (cache.size > limit) {
      const oldest = cache.keys().next().value;
      if (oldest === void 0) break;
      cache.delete(oldest);
    }
  }
  function touchMapEntry(cache, key) {
    const value = cache.get(key);
    if (value === void 0) return void 0;
    cache.delete(key);
    cache.set(key, value);
    return value;
  }
  function storageEntryTime(raw) {
    try {
      const parsed = JSON.parse(raw);
      return Math.max(finiteTime(parsed.at), finiteTime(parsed.createdAt), finiteTime(parsed.time));
    } catch {
      return 0;
    }
  }
  function pruneStorageEntries(storage, prefixes, maxEntries, maxAgeMs, now = Date.now()) {
    if (!validTimeWindow(maxAgeMs, now)) return void 0;
    const entries = [];
    for (let index = storage.length - 1; index >= 0; index--) {
      const key = storage.key(index);
      if (!key || !prefixes.some((prefix) => key.startsWith(prefix))) continue;
      const raw = storage.getItem(key);
      if (!raw) {
        storage.removeItem(key);
        continue;
      }
      const time = storageEntryTime(raw);
      if (!time || !isFreshTime(time, maxAgeMs, now)) {
        storage.removeItem(key);
        continue;
      }
      entries.push({ key, time });
    }
    entries.sort((a, b) => b.time - a.time);
    for (const entry of entries.slice(Math.max(1, Math.floor(maxEntries)))) storage.removeItem(entry.key);
    return Math.min(entries.length, Math.max(1, Math.floor(maxEntries)));
  }
  function writeBoundedStorage(storage, key, value, prefixes, maxEntries, maxAgeMs, now = Date.now()) {
    pruneStorageEntries(storage, prefixes, Math.max(1, maxEntries - 1), maxAgeMs, now);
    const serialized = JSON.stringify(value);
    try {
      storage.setItem(key, serialized);
      return true;
    } catch {
    }
    pruneStorageEntries(storage, prefixes, Math.max(1, Math.floor(maxEntries / 2)), maxAgeMs, now);
    try {
      storage.setItem(key, serialized);
      return true;
    } catch {
      return false;
    }
  }

  // src/eventWeatherProductBoundary.ts
  function assertEventEc46Payload(payload, url) {
    const q = new URL(url).searchParams, times = payload?.weekly?.time, values = payload?.weekly?.temperature_2m_anomaly;
    if (!["GMT", "UTC"].includes(payload?.timezone) || payload.utc_offset_seconds !== 0 || payload.weekly_units?.time !== "iso8601" || !["\xB0C", "K"].includes(payload.weekly_units?.temperature_2m_anomaly) || !Number.isFinite(payload.latitude) || !Number.isFinite(payload.longitude) || Math.abs(payload.latitude - Number(q.get("latitude"))) > 0.6 || Math.abs(payload.longitude - Number(q.get("longitude"))) > 0.6 || !Array.isArray(times) || !times.length || times.length > 12 || !Array.isArray(values) || times.length !== values.length) throw Error("EC46 product source contract");
    for (let i = 0; i < times.length; i++) {
      const t = times[i], epoch = Date.parse(t + "T00:00:00Z");
      if (typeof t !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(t) || !Number.isFinite(epoch) || new Date(epoch).toISOString().slice(0, 10) !== t || new Date(epoch).getUTCDay() !== 1 || i && epoch - Date.parse(times[i - 1] + "T00:00:00Z") !== 7 * 864e5) throw Error("EC46 product week axis");
    }
    return payload;
  }

  // mid-event-transport:openMeteoGuard
  var guardedOpenMeteoFetch = async (url, init) => {
    try {
      const res = await midEventWeatherTransport.fetch(url, init);
      if (new URL(url).hostname === "seasonal-api.open-meteo.com") {
        if (!res.ok) throw Error("EC46 unavailable");
        midEventWeatherTransport.evidence.weekly = assertEventEc46Payload(await res.clone().json(), url);
      }
      return res;
    } catch (error) {
      if (new URL(url).hostname === "seasonal-api.open-meteo.com") midEventWeatherTransport.evidence.failed = true;
      throw error;
    }
  };

  // src/travelPeriodIntegrity.ts
  function travelStrictBlend(base, target, share) {
    if (!Number.isFinite(base)) return NaN;
    return Number.isFinite(target) ? base + (target - base) * share : base;
  }

  // src/travelPlanner.ts
  var BASE_CACHE_PREFIX = "mid:travel-climate:1991-2020:v10:";
  var SNOW_CACHE_PREFIX = "mid:travel-snow-depth:1991-2020:v4:";
  var WATER_CACHE_PREFIX = "mid:travel-water-climate:noaa-oisst-1991-2020:v5:";
  var CACHE_MAX_AGE = 3 * 365 * 864e5;
  var CLIMATE_GRID_DEGREES = 0.1;
  var CLIMATE_ELEVATION_STEP = 250;
  var DAILY_VARIABLES_BASE = ["weather_code", "temperature_2m_max", "temperature_2m_min", "precipitation_sum", "sunshine_duration", "daylight_duration", "wind_speed_10m_max", "wind_speed_10m_mean", "wind_direction_10m_dominant", "cloud_cover_mean", "snowfall_sum"];
  var DAILY_GUST_VARIABLE = "wind_gusts_10m_max";
  var DAILY_VARIABLES = [...DAILY_VARIABLES_BASE, DAILY_GUST_VARIABLE].join(",");
  var DAILY_VARIABLES_WITHOUT_GUST = DAILY_VARIABLES_BASE.join(",");
  var memoryCache = /* @__PURE__ */ new Map();
  var inFlightRequests = /* @__PURE__ */ new Map();
  var TRAVEL_MEMORY_CACHE_LIMIT = 32;
  var TRAVEL_STORAGE_CACHE_LIMIT = 24;
  var TRAVEL_CACHE_PREFIXES = [BASE_CACHE_PREFIX, "mid:travel-climate:1991-2020:v9:", "mid:travel-climate:1991-2020:v8:", "mid:travel-climate:1991-2020:v7:", SNOW_CACHE_PREFIX, "mid:travel-snow-depth:1991-2020:v3:", WATER_CACHE_PREFIX];
  var storagePruned = false;
  function rounded(value, step) {
    return Math.round(value / step) * step;
  }
  function normalizedClimateLocation(location) {
    return { latitude: rounded(location.latitude, CLIMATE_GRID_DEGREES), longitude: rounded(location.longitude, CLIMATE_GRID_DEGREES), elevation: Number.isFinite(location.elevation) ? rounded(Number(location.elevation), CLIMATE_ELEVATION_STEP) : void 0 };
  }
  function cacheKey(prefix, latitude, longitude, elevation) {
    return `${prefix}${latitude.toFixed(1)}:${longitude.toFixed(1)}:${Math.round(Number(elevation ?? 0))}`;
  }
  function prepareStorage() {
    if (storagePruned || typeof localStorage === "undefined") return;
    storagePruned = true;
    try {
      pruneStorageEntries(localStorage, TRAVEL_CACHE_PREFIXES, TRAVEL_STORAGE_CACHE_LIMIT, CACHE_MAX_AGE);
    } catch {
    }
  }
  function readCache(key) {
    prepareStorage();
    const memory = touchMapEntry(memoryCache, key);
    if (memory && Number.isFinite(memory.createdAt) && Date.now() - Number(memory.createdAt) <= CACHE_MAX_AGE) return memory;
    if (memory) memoryCache.delete(key);
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Number.isFinite(parsed.createdAt) || Date.now() - Number(parsed.createdAt) > CACHE_MAX_AGE) {
        localStorage.removeItem(key);
        return null;
      }
      writeBoundedMapEntry(memoryCache, key, parsed, TRAVEL_MEMORY_CACHE_LIMIT);
      return parsed;
    } catch {
      return null;
    }
  }
  function writeCache(key, value) {
    writeBoundedMapEntry(memoryCache, key, value, TRAVEL_MEMORY_CACHE_LIMIT);
    try {
      writeBoundedStorage(localStorage, key, value, TRAVEL_CACHE_PREFIXES, TRAVEL_STORAGE_CACHE_LIMIT, CACHE_MAX_AGE);
    } catch {
    }
  }
  async function sharedRequest(key, load) {
    const active = touchMapEntry(inFlightRequests, key);
    if (active) return active;
    const request = load().finally(() => inFlightRequests.delete(key));
    writeBoundedMapEntry(inFlightRequests, key, request, TRAVEL_MEMORY_CACHE_LIMIT);
    return request;
  }
  async function waitForShared(promise, signal) {
    if (!signal) return promise;
    if (signal.aborted) throw abortError();
    return new Promise((resolve, reject) => {
      const abort = () => reject(abortError());
      signal.addEventListener("abort", abort, { once: true });
      promise.then((value) => {
        signal.removeEventListener("abort", abort);
        resolve(value);
      }, (error) => {
        signal.removeEventListener("abort", abort);
        reject(error);
      });
    });
  }
  function numberAt(values, index) {
    const raw = values[index];
    if (raw === null || raw === void 0 || raw === "") return Number.NaN;
    return typeof raw === "number" && Number.isFinite(raw) ? raw : Number.NaN;
  }
  function mean(values) {
    const finite3 = values.filter(Number.isFinite);
    return finite3.length ? finite3.reduce((sum, value) => sum + value, 0) / finite3.length : Number.NaN;
  }
  function pairedDailyWindDirection(direction, meanWind, units) {
    return units?.time === "iso8601" && units.wind_speed_10m_mean === "kn" && units.wind_direction_10m_dominant === "\xB0" && Number.isFinite(meanWind) && meanWind > 0 && Number.isFinite(direction) && direction >= 0 && direction <= 360 ? direction : NaN;
  }
  function circularMean(values) {
    const finite3 = values.filter((value) => Number.isFinite(value) && value >= 0 && value <= 360);
    if (!finite3.length) return Number.NaN;
    const vector = finite3.reduce((sum, value) => ({ x: sum.x + Math.sin(value * Math.PI / 180), y: sum.y + Math.cos(value * Math.PI / 180) }), { x: 0, y: 0 });
    if (Math.hypot(vector.x, vector.y) / finite3.length <= 32 * Number.EPSILON) return Number.NaN;
    return (Math.atan2(vector.x, vector.y) * 180 / Math.PI + 360) % 360;
  }
  function quantile(values, q) {
    const finite3 = values.filter(Number.isFinite).sort((a, b) => a - b);
    if (!finite3.length) return Number.NaN;
    const position = (finite3.length - 1) * q, lower = Math.floor(position), upper = Math.ceil(position);
    return lower === upper ? finite3[lower] : finite3[lower] + (finite3[upper] - finite3[lower]) * (position - lower);
  }
  function mode(codes) {
    let best = 3, count = -1;
    for (const [code, next] of codes) if (next > count) {
      best = code;
      count = next;
    }
    return best;
  }
  function dateKey(value) {
    return String(value).slice(5, 10);
  }
  function emptyBucket() {
    return { max: [], min: [], mean: [], precipitation: [], wet: 0, snow: 0, sunshine: [], daylight: [], wind: [], windMean: [], gust: [], windDirection: [], snowfall: [], cloud: [], codes: /* @__PURE__ */ new Map() };
  }
  function addFinite(array, value) {
    if (Number.isFinite(value)) array.push(value);
  }
  function abortError() {
    return new DOMException("Abgebrochen", "AbortError");
  }
  async function fetchJson(url) {
    const controller = new AbortController(), timer = globalThis.setTimeout(() => controller.abort(new DOMException("Historische Wetterdaten haben das Zeitlimit \xFCberschritten.", "TimeoutError")), 3e4);
    try {
      const response = await guardedOpenMeteoFetch(url, { signal: controller.signal, cache: "force-cache", headers: { Accept: "application/json" } }, { priority: "normal" }), payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.error) throw new Error(String(payload.reason || `Open-Meteo HTTP ${response.status}`));
      return payload;
    } finally {
      globalThis.clearTimeout(timer);
    }
  }
  var REQUIRED_DAILY_FIELDS = ["weather_code", "temperature_2m_max", "temperature_2m_min", "precipitation_sum", "sunshine_duration", "daylight_duration", "wind_speed_10m_max", "snowfall_sum"];
  var REQUIRED_DAILY_UNITS = { weather_code: "wmo code", temperature_2m_max: "\xB0C", temperature_2m_min: "\xB0C", precipitation_sum: "mm", sunshine_duration: "s", daylight_duration: "s", wind_speed_10m_max: "kn", snowfall_sum: "cm" };
  var OPTIONAL_DAILY_UNITS = { wind_speed_10m_mean: "kn", wind_direction_10m_dominant: "\xB0", cloud_cover_mean: "%", wind_gusts_10m_max: "kn" };
  function finiteShare(values, count) {
    if (!count) return 0;
    let finite3 = 0;
    for (let index = 0; index < count; index++) {
      const raw = values[index];
      if (typeof raw === "number" && Number.isFinite(raw)) finite3++;
    }
    return finite3 / count;
  }
  function assertTravelHistoricalPayload(payload) {
    const daily = payload.daily ?? {}, units = payload.daily_units, times = daily.time;
    if (units?.time !== "iso8601" || !Array.isArray(times)) throw new Error("Historische Klimadaten: Zeitachse oder Einheit nicht belegt.");
    const count = times.length;
    if (count < 9e3) throw new Error("Die historische Klimareihe ist unvollst\xE4ndig. Bitte sp\xE4ter erneut versuchen.");
    for (const field of REQUIRED_DAILY_FIELDS) {
      const values = daily[field];
      if (units[field] !== REQUIRED_DAILY_UNITS[field]) throw new Error(`Historische Klimadaten: Einheit nicht kompatibel (${field}).`);
      if (!Array.isArray(values) || values.length !== count || finiteShare(values, count) < 0.9) throw new Error(`Historische Klimadaten unvollst\xE4ndig (${field}).`);
    }
    const sunshine = daily.sunshine_duration, daylight = daily.daylight_duration, wind = daily.wind_speed_10m_max;
    const hasDaylight = daylight.some((value) => typeof value === "number" && value > 6 * 3600), hasSunshine = sunshine.some((value) => typeof value === "number" && value > 0), hasWind = wind.some((value) => typeof value === "number" && value > 0.05);
    if (hasDaylight && !hasSunshine) throw new Error("Historische Sonnenscheindauer ist f\xFCr diese Quelle unplausibel (durchgehend 0 h).");
    if (!hasWind) throw new Error("Historische Windreihe ist f\xFCr diese Quelle unplausibel (durchgehend 0).");
    const qualifiedDaily = { ...daily };
    for (const [field, unit2] of Object.entries(OPTIONAL_DAILY_UNITS)) {
      const values = daily[field];
      if (units[field] !== unit2 || !Array.isArray(values) || values.length !== count) delete qualifiedDaily[field];
    }
    return { ...payload, daily: qualifiedDaily };
  }
  function aggregateTravelClimate(payload) {
    const daily = payload.daily ?? {}, times = daily.time ?? [], indices = /* @__PURE__ */ new Map(), duplicates = /* @__PURE__ */ new Map(), buckets = /* @__PURE__ */ new Map(), dayFrequencies = emptyClimateDayFrequencies();
    for (let index = 0; index < times.length; index++) {
      const date = times[index];
      if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < "1991-01-01" || date > "2020-12-31") continue;
      const epoch = Date.parse(date + "T00:00:00Z");
      if (!Number.isFinite(epoch) || new Date(epoch).toISOString().slice(0, 10) !== date) continue;
      if (indices.has(date)) {
        if (indices.get(date) !== -1) {
          const key = dateKey(date);
          duplicates.set(key, (duplicates.get(key) ?? 0) + 1);
        }
        indices.set(date, -1);
      } else indices.set(date, index);
    }
    const nonnegative = (value) => value >= 0 ? value : NaN;
    const percentage = (value) => value >= 0 && value <= 100 ? value : NaN;
    for (const [date, index] of indices) {
      if (index < 0) continue;
      const key = dateKey(date), bucket = buckets.get(key) ?? emptyBucket();
      let max = numberAt(daily.temperature_2m_max ?? [], index), min = numberAt(daily.temperature_2m_min ?? [], index);
      if (Number.isFinite(max) && Number.isFinite(min) && max < min) {
        max = NaN;
        min = NaN;
      }
      const precipitation = nonnegative(numberAt(daily.precipitation_sum ?? [], index)), sunshine = nonnegative(numberAt(daily.sunshine_duration ?? [], index)), daylight = nonnegative(numberAt(daily.daylight_duration ?? [], index)), wind = nonnegative(numberAt(daily.wind_speed_10m_max ?? [], index)), windMean = nonnegative(numberAt(daily.wind_speed_10m_mean ?? [], index)), gust = nonnegative(numberAt(daily.wind_gusts_10m_max ?? [], index)), windDirection = numberAt(daily.wind_direction_10m_dominant ?? [], index), cloud = percentage(numberAt(daily.cloud_cover_mean ?? [], index)), snowfall = nonnegative(numberAt(daily.snowfall_sum ?? [], index)), code = numberAt(daily.weather_code ?? [], index), meanValue = Number.isFinite(max) && Number.isFinite(min) ? max / 2 + min / 2 : NaN;
      addFinite(bucket.max, max);
      addFinite(bucket.min, min);
      addFinite(bucket.mean, meanValue);
      addFinite(bucket.precipitation, precipitation);
      addFinite(bucket.sunshine, sunshine / 3600);
      addFinite(bucket.daylight, daylight / 3600);
      addFinite(bucket.wind, wind);
      addFinite(bucket.windMean, windMean);
      addFinite(bucket.gust, gust);
      addFinite(bucket.windDirection, pairedDailyWindDirection(windDirection, windMean, payload.daily_units));
      addFinite(bucket.snowfall, snowfall);
      addFinite(bucket.cloud, cloud);
      countClimateDay(dayFrequencies, Number(date.slice(5, 7)), { cloud, direction: pairedDailyWindDirection(windDirection, windMean, payload.daily_units), wind: windMean, gust });
      if (Number.isFinite(precipitation) && precipitation >= 1) bucket.wet++;
      if (Number.isFinite(snowfall) && snowfall >= 0.1) bucket.snow++;
      if (Number.isInteger(code) && code >= 0 && code <= 99) bucket.codes.set(code, (bucket.codes.get(code) ?? 0) + 1);
      buckets.set(key, bucket);
    }
    const days = {};
    for (const [key, bucket] of buckets) {
      const expectedYears = key === "02-29" ? 8 : 30, minimumYears = Math.ceil(expectedYears * 0.8), codeYears = [...bucket.codes.values()].reduce((sum, n) => sum + n, 0);
      const valid = { max: bucket.max.length, min: bucket.min.length, pairedMean: bucket.mean.length, precipitation: bucket.precipitation.length, sunshine: bucket.sunshine.length, daylight: bucket.daylight.length, wind: bucket.wind.length, windMean: bucket.windMean.length, gust: bucket.gust.length, windDirection: bucket.windDirection.length, snowfall: bucket.snowfall.length, cloud: bucket.cloud.length, weatherCode: codeYears };
      const admitted = (values) => values.length >= minimumYears ? values : [];
      const amount = admitted(bucket.precipitation), snow = admitted(bucket.snowfall), max = admitted(bucket.max), min = admitted(bucket.min), gust = admitted(bucket.gust);
      const years = Math.max(...Object.values(valid));
      days[key] = { key, maxMean: mean(max), minMean: mean(min), meanMean: mean(admitted(bucket.mean)), maxP25: quantile(max, 0.25), maxP75: quantile(max, 0.75), minP25: quantile(min, 0.25), minP75: quantile(min, 0.75), precipitationMean: mean(amount), wetProbability: amount.length ? bucket.wet / amount.length * 100 : NaN, sunshineMeanHours: mean(admitted(bucket.sunshine)), daylightMeanHours: mean(admitted(bucket.daylight)), windMaxMean: mean(admitted(bucket.wind)), windMean: mean(admitted(bucket.windMean)), gustMaxMean: gust.length ? mean(gust) : void 0, gustRecordMax: gust.length ? Math.max(...gust) : void 0, windDirection: circularMean(admitted(bucket.windDirection)), snowfallMean: mean(snow), snowProbability: snow.length ? bucket.snow / snow.length * 100 : NaN, cloudMean: mean(admitted(bucket.cloud)), weatherCode: codeYears >= minimumYears ? mode(bucket.codes) : NaN, years, referenceCoverage: { expectedYears, minimumYears, duplicateYears: duplicates.get(key) ?? 0, valid } };
    }
    return { createdAt: Date.now(), latitude: Number(payload.latitude), longitude: Number(payload.longitude), elevation: Number.isFinite(Number(payload.elevation)) ? Number(payload.elevation) : void 0, timezone: String(payload.timezone || "auto"), source: "Open-Meteo ERA5-Seamless \xB7 ERA5-Land + ERA5", referencePeriod: "1991\u20132020", dailyReferenceSchema: "mid-reference-years-v1", dailyTimeBasis: dailySnowBasis(payload), days, dayFrequencies, snowDepthIncluded: false };
  }
  function snowBasisValid(basis) {
    return !!basis && basis.convention === "fixed-offset-iso8601-v1" && typeof basis.timezone === "string" && basis.timezone.length > 0 && basis.timezone !== "auto" && Number.isInteger(basis.utcOffsetSeconds) && Math.abs(basis.utcOffsetSeconds) <= 14 * 3600 && basis.utcOffsetSeconds % 60 === 0;
  }
  function dailySnowBasis(payload) {
    if (payload.daily_units?.time !== "iso8601" || typeof payload.timezone !== "string" || typeof payload.utc_offset_seconds !== "number") return void 0;
    const basis = { convention: "fixed-offset-iso8601-v1", timezone: payload.timezone, utcOffsetSeconds: payload.utc_offset_seconds };
    return snowBasisValid(basis) ? basis : void 0;
  }
  function snowCalendarKeyValid(key) {
    if (!/^\d{2}-\d{2}$/.test(key)) return false;
    const epoch = Date.parse("2000-" + key + "T00:00:00Z");
    return Number.isFinite(epoch) && new Date(epoch).toISOString().slice(5, 10) === key;
  }
  function snowDepthEvidenceValid(row, key) {
    if (!row || !snowCalendarKeyValid(key) || row.statistic !== "hourly-sampled-daily-max-v1") return false;
    const expected = key === "02-29" ? 8 : 30;
    if (row.expectedYears !== expected || row.minimumYears !== Math.ceil(expected * 0.8) || ![row.years, row.invalidDays, row.absentDays].every((n) => Number.isInteger(n) && n >= 0 && n <= expected) || row.years + row.invalidDays + row.absentDays !== expected) return false;
    if (row.mean === null && row.probability === null) return true;
    return row.years >= row.minimumYears && typeof row.mean === "number" && Number.isFinite(row.mean) && row.mean >= 0 && typeof row.probability === "number" && Number.isFinite(row.probability) && row.probability >= 0 && row.probability <= 100;
  }
  function snowDepthReference(payload, basis) {
    if (!snowBasisValid(basis) || payload.timezone !== basis.timezone || payload.utc_offset_seconds !== basis.utcOffsetSeconds || payload.hourly_units?.time !== "iso8601" || payload.hourly_units?.snow_depth !== "m") return null;
    const time = payload.hourly?.time, values = payload.hourly?.snow_depth;
    if (!Array.isArray(time) || !Array.isArray(values) || !time.length || time.length !== values.length || time.length > 10958 * 24) return null;
    const rows = /* @__PURE__ */ new Map(), FULL = (1 << 24) - 1;
    for (let i = 0; i < time.length; i++) {
      const t = time[i];
      if (typeof t !== "string" || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):00(?::00)?$/.test(t)) return null;
      const date = t.slice(0, 10), hour = Number(t.slice(11, 13));
      if (date < "1991-01-01" || date > "2020-12-31") return null;
      let row = rows.get(date);
      if (!row) {
        const stamp = Date.parse(date + "T00:00:00Z");
        if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== date) return null;
        row = { seen: 0, valid: 0, max: 0, duplicate: false };
        rows.set(date, row);
      }
      const bit = 1 << hour;
      if (row.seen & bit) {
        row.duplicate = true;
        continue;
      }
      row.seen |= bit;
      const v = values[i];
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || !Number.isFinite(v * 100)) continue;
      row.valid |= bit;
      row.max = Math.max(row.max, v * 100);
    }
    const bins = /* @__PURE__ */ Object.create(null);
    for (let month = 1; month <= 12; month++) {
      const maxDay = new Date(Date.UTC(2e3, month, 0)).getUTCDate();
      for (let day = 1; day <= maxDay; day++) {
        const key = String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
        bins[key] = { expectedYears: key === "02-29" ? 8 : 30, years: 0, invalidDays: 0, sum: 0, cover: 0 };
      }
    }
    for (const [date, row] of rows) {
      const b = bins[date.slice(5)];
      if (row.duplicate || row.seen !== FULL || row.valid !== FULL) {
        b.invalidDays++;
        continue;
      }
      b.years++;
      b.sum += row.max;
      if (row.max >= 1) b.cover++;
    }
    const result = /* @__PURE__ */ Object.create(null);
    for (const [key, b] of Object.entries(bins)) {
      const minimumYears = Math.ceil(b.expectedYears * 0.8), qualified = b.years >= minimumYears && Number.isFinite(b.sum);
      result[key] = { statistic: "hourly-sampled-daily-max-v1", expectedYears: b.expectedYears, minimumYears, years: b.years, invalidDays: b.invalidDays, absentDays: b.expectedYears - b.years - b.invalidDays, mean: qualified ? b.sum / b.years : null, probability: qualified ? b.cover / b.years * 100 : null };
    }
    return result;
  }
  function readSnowCache(key, basis) {
    const cached = readCache(key);
    if (!cached || !snowBasisValid(cached.basis) || cached.basis.timezone !== basis.timezone || cached.basis.utcOffsetSeconds !== basis.utcOffsetSeconds || !cached.values || typeof cached.values !== "object" || Array.isArray(cached.values)) return null;
    const entries = Object.entries(cached.values);
    return entries.length === 366 && entries.every(([key2, row]) => snowDepthEvidenceValid(row, key2)) ? cached : null;
  }
  function readBaseClimateCache(key) {
    const dataset = readCache(key);
    if (!dataset || dataset.dailyReferenceSchema !== "mid-reference-years-v1" || !dataset.days || typeof dataset.days !== "object" || Array.isArray(dataset.days) || !climateDayFrequenciesValid(dataset.dayFrequencies)) return null;
    const entries = Object.entries(dataset.days);
    if (!entries.length || entries.length > 366 || !entries.every(([key2, day]) => day?.key === key2) || !travelReferenceCoverageValid(entries.map(([, day]) => day))) return null;
    return dataset;
  }
  async function fetchTravelClimatology(location, includeSnowDepth, signal) {
    const climateLocation = normalizedClimateLocation(location), baseKey = cacheKey(BASE_CACHE_PREFIX, climateLocation.latitude, climateLocation.longitude, climateLocation.elevation);
    let dataset = readBaseClimateCache(baseKey);
    if (!dataset) {
      const request = sharedRequest(baseKey, async () => {
        const cached = readBaseClimateCache(baseKey);
        if (cached) return cached;
        const makeParams = (daily) => {
          const params = new URLSearchParams({ latitude: String(climateLocation.latitude), longitude: String(climateLocation.longitude), start_date: "1991-01-01", end_date: "2020-12-31", daily, timezone: "auto", models: "era5_seamless", cell_selection: "land", temperature_unit: "celsius", precipitation_unit: "mm", wind_speed_unit: "kn" });
          if (Number.isFinite(climateLocation.elevation)) params.set("elevation", String(climateLocation.elevation));
          return params;
        };
        let payload;
        try {
          payload = await fetchJson(`https://archive-api.open-meteo.com/v1/archive?${makeParams(DAILY_VARIABLES)}`);
        } catch {
          payload = await fetchJson(`https://archive-api.open-meteo.com/v1/archive?${makeParams(DAILY_VARIABLES_WITHOUT_GUST)}`);
        }
        const result = aggregateTravelClimate(assertTravelHistoricalPayload(payload));
        writeCache(baseKey, result);
        return result;
      });
      dataset = await waitForShared(request, signal);
    }
    if (!includeSnowDepth) return dataset;
    const basis = dataset.dailyTimeBasis;
    if (!snowBasisValid(basis) || basis.timezone !== dataset.timezone) return { ...dataset, snowDepthIncluded: false, snowDepthWarning: "Historische Schneeh\xF6he: Zeitbasis der Tagesdaten nicht belegt." };
    const snowKey = cacheKey(SNOW_CACHE_PREFIX, climateLocation.latitude, climateLocation.longitude, climateLocation.elevation) + ":" + encodeURIComponent(basis.timezone) + ":" + basis.utcOffsetSeconds;
    let snow = readSnowCache(snowKey, basis)?.values;
    if (!snow) {
      try {
        const request = sharedRequest(snowKey, async () => {
          const cached = readSnowCache(snowKey, basis);
          if (cached) return cached;
          const params = new URLSearchParams({ latitude: String(climateLocation.latitude), longitude: String(climateLocation.longitude), start_date: "1991-01-01", end_date: "2020-12-31", hourly: "snow_depth", timezone: "auto", models: "era5_land", cell_selection: "land", precipitation_unit: "mm" });
          if (Number.isFinite(climateLocation.elevation)) params.set("elevation", String(climateLocation.elevation));
          const values = snowDepthReference(await fetchJson(`https://archive-api.open-meteo.com/v1/archive?${params}`), basis);
          if (!values) throw new Error("Zeitbasis, Einheit oder Stundenstruktur nicht kompatibel.");
          const value = { createdAt: Date.now(), basis, values };
          writeCache(snowKey, value);
          return value;
        });
        snow = (await waitForShared(request, signal)).values;
      } catch (error) {
        if (signal?.aborted) throw abortError();
        return { ...dataset, snowDepthIncluded: false, snowDepthWarning: error instanceof Error ? `Historische Schneeh\xF6he nicht verf\xFCgbar: ${error.message}` : "Historische Schneeh\xF6he nicht verf\xFCgbar." };
      }
    }
    const days = { ...dataset.days };
    let qualified = 0, partial = false;
    for (const [key, day] of Object.entries(days)) {
      const row = snow[key];
      if (!row || !snowDepthEvidenceValid(row, key)) {
        partial = true;
        continue;
      }
      if (row.mean !== null && row.probability !== null) qualified++;
      else partial = true;
      days[key] = { ...day, snowDepthMean: row.mean ?? void 0, snowCoverProbability: row.probability ?? void 0, snowDepthEvidence: row };
    }
    return { ...dataset, days, snowDepthIncluded: qualified > 0, snowDepthWarning: partial || !qualified ? "Historische Schneeh\xF6he: nicht alle Kalendertage erreichen die erforderliche unabh\xE4ngige Referenzjahrabdeckung." : void 0 };
  }
  function parseIsoDate(value) {
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12)) : new Date(Number.NaN);
  }
  function isoDate(date) {
    return date.toISOString().slice(0, 10);
  }
  function addDays(value, days) {
    const date = parseIsoDate(value);
    if (!Number.isFinite(date.getTime())) return value;
    date.setUTCDate(date.getUTCDate() + days);
    return isoDate(date);
  }
  function daysBetween(start, end) {
    const a = parseIsoDate(start), b = parseIsoDate(end);
    if (!Number.isFinite(a.getTime()) || !Number.isFinite(b.getTime())) return Number.NaN;
    return Math.round((b.getTime() - a.getTime()) / 864e5);
  }
  function dateRange(start, end) {
    const span = daysBetween(start, end);
    if (!Number.isFinite(span) || span < 0 || span > 366) return [];
    return Array.from({ length: span + 1 }, (_, index) => addDays(start, index));
  }
  function interpolatedLeapDay(dataset) {
    const before = dataset.days["02-28"], after = dataset.days["03-01"];
    if (!before || !after) return void 0;
    const mix = (a, b) => Number.isFinite(a) && Number.isFinite(b) ? (Number(a) + Number(b)) / 2 : void 0;
    return { ...before, key: "02-29", referenceCoverage: void 0, nativeMean2mClimatology: void 0, snowDepthEvidence: void 0, maxMean: mix(before.maxMean, after.maxMean) ?? NaN, minMean: mix(before.minMean, after.minMean) ?? NaN, meanMean: mix(before.meanMean, after.meanMean) ?? NaN, maxP25: mix(before.maxP25, after.maxP25) ?? NaN, maxP75: mix(before.maxP75, after.maxP75) ?? NaN, minP25: mix(before.minP25, after.minP25) ?? NaN, minP75: mix(before.minP75, after.minP75) ?? NaN, precipitationMean: mix(before.precipitationMean, after.precipitationMean) ?? NaN, wetProbability: mix(before.wetProbability, after.wetProbability) ?? NaN, sunshineMeanHours: mix(before.sunshineMeanHours, after.sunshineMeanHours) ?? NaN, daylightMeanHours: mix(before.daylightMeanHours, after.daylightMeanHours) ?? NaN, windMaxMean: mix(before.windMaxMean, after.windMaxMean) ?? NaN, windMean: mix(before.windMean, after.windMean), gustMaxMean: mix(before.gustMaxMean, after.gustMaxMean), gustRecordMax: Number.isFinite(before.gustRecordMax) || Number.isFinite(after.gustRecordMax) ? Math.max(Number(before.gustRecordMax ?? Number.NEGATIVE_INFINITY), Number(after.gustRecordMax ?? Number.NEGATIVE_INFINITY)) : void 0, windDirection: Number.isFinite(before.windDirection) && Number.isFinite(after.windDirection) && Number.isFinite(before.windMean) && Number.isFinite(after.windMean) && before.windMean > 0 && after.windMean > 0 ? circularMean([Number(before.windDirection), Number(after.windDirection)]) : NaN, snowfallMean: mix(before.snowfallMean, after.snowfallMean) ?? NaN, snowProbability: mix(before.snowProbability, after.snowProbability), snowDepthMean: mix(before.snowDepthMean, after.snowDepthMean), snowCoverProbability: mix(before.snowCoverProbability, after.snowCoverProbability), cloudMean: mix(before.cloudMean, after.cloudMean) ?? NaN, weatherCode: before.weatherCode, years: Math.min(before.years, after.years) };
  }
  function travelClimateForDate(dataset, date) {
    const key = dateKey(date), value = dataset.days[key] ?? (key === "02-29" && dataset.dailyReferenceSchema !== "mid-reference-years-v1" ? interpolatedLeapDay(dataset) : void 0);
    return value ? { ...value, date } : void 0;
  }
  var REFERENCE_FIELDS = ["max", "min", "pairedMean", "precipitation", "sunshine", "daylight", "wind", "windMean", "gust", "windDirection", "snowfall", "cloud", "weatherCode"];
  function travelReferenceCoverageValid(value, snowDepthIncluded = false) {
    if (!Array.isArray(value) || !value.length) return false;
    return value.every((point) => {
      if (!point || typeof point !== "object" || Array.isArray(point) || typeof point.key !== "string" || !/^\d{2}-\d{2}$/.test(point.key)) return false;
      const epoch = Date.parse("2000-" + point.key + "T00:00:00Z");
      if (!Number.isFinite(epoch) || new Date(epoch).toISOString().slice(5, 10) !== point.key) return false;
      if ("date" in point && (typeof point.date !== "string" || point.date.slice(5, 10) !== point.key)) return false;
      const row = point.referenceCoverage, expected = point.key === "02-29" ? 8 : 30;
      if (!row || typeof row !== "object" || Array.isArray(row) || row.expectedYears !== expected || row.minimumYears !== Math.ceil(expected * 0.8) || !Number.isInteger(row.duplicateYears) || row.duplicateYears < 0 || row.duplicateYears > expected) return false;
      return row.valid && typeof row.valid === "object" && !Array.isArray(row.valid) && REFERENCE_FIELDS.every((field) => Number.isInteger(row.valid[field]) && row.valid[field] >= 0 && row.valid[field] <= expected - row.duplicateYears) && (!snowDepthIncluded || snowDepthEvidenceValid(point.snowDepthEvidence, point.key) && (point.snowDepthEvidence.mean === null ? point.snowDepthMean == null : point.snowDepthMean === point.snowDepthEvidence.mean) && (point.snowDepthEvidence.probability === null ? point.snowCoverProbability == null : point.snowCoverProbability === point.snowDepthEvidence.probability));
    });
  }

  // src/travelForecastPeriodEvidence.ts
  var HOUR = 36e5;
  var UTC_HOUR = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):00(?::00)?Z?$/;
  var UTC_DATE = /^\d{4}-\d{2}-\d{2}$/;
  function parseHour(value) {
    if (typeof value !== "string") return null;
    const m = UTC_HOUR.exec(value);
    if (!m) return null;
    const epoch = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4]);
    return Number.isFinite(epoch) && new Date(epoch).toISOString().slice(0, 16) === value.slice(0, 16) ? epoch : null;
  }
  function utcDay(epoch) {
    return new Date(epoch).toISOString().slice(0, 10);
  }
  function parseDay(value) {
    if (typeof value !== "string" || !UTC_DATE.test(value)) return null;
    const epoch = Date.parse(value + "T00:00:00.000Z");
    return Number.isFinite(epoch) && utcDay(epoch) === value ? epoch : null;
  }
  function finiteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }
  function nativeFinite(value) {
    return finiteNumber(value) ? value : void 0;
  }
  function consecutiveUtcWeek(days) {
    if (days.length !== 7) return false;
    const start = parseDay(days[0]);
    return start !== null && days.every((day, i) => parseDay(day) === start + i * 24 * HOUR);
  }
  function aggregateGefsUtcDays(hourly, units, utcOffsetSeconds) {
    const times = hourly?.time, temperatures = hourly?.temperature_2m, precip = hourly?.precipitation;
    if (!Array.isArray(times) || !Array.isArray(temperatures) || !Array.isArray(precip) || times.length !== temperatures.length || times.length !== precip.length || utcOffsetSeconds !== 0) return [];
    const tempUnit = units?.temperature_2m, precipUnit = units?.precipitation;
    const tempUnitOk = tempUnit === "\xB0C" || tempUnit === "\xB0c" || tempUnit === "C";
    const precipUnitOk = precipUnit === "mm";
    const buckets = /* @__PURE__ */ new Map();
    const get = (day) => {
      let b = buckets.get(day);
      if (!b) {
        b = { temps: /* @__PURE__ */ new Map(), rain: /* @__PURE__ */ new Map() };
        buckets.set(day, b);
      }
      return b;
    };
    let last = -Infinity;
    for (let i = 0; i < times.length; i++) {
      const epoch = parseHour(times[i]);
      if (epoch === null || epoch <= last) return [];
      last = epoch;
      const temp = temperatures[i];
      get(utcDay(epoch)).temps.set(epoch, finiteNumber(temp) && temp > -100 && temp < 80 ? temp : null);
      const rain = precip[i];
      get(utcDay(epoch - 1)).rain.set(epoch, finiteNumber(rain) && rain >= 0 ? rain : null);
    }
    return [...buckets].sort(([a], [b]) => a.localeCompare(b)).map(([date, b]) => {
      const start = parseDay(date);
      const temps = [], rain = [];
      for (let h = 0; h < 24; h++) {
        const value = b.temps.get(start + h * HOUR);
        if (finiteNumber(value)) temps.push(value);
      }
      for (let h = 1; h <= 24; h++) {
        const value = b.rain.get(start + h * HOUR);
        if (finiteNumber(value)) rain.push(value);
      }
      const temperatureComplete = tempUnitOk && b.temps.size === 24 && temps.length === 24;
      const precipitationComplete = precipUnitOk && b.rain.size === 24 && rain.length === 24;
      const precipitationExtreme = rain.some((value) => value >= 200);
      return {
        date,
        min: temperatureComplete ? Math.min(...temps) : NaN,
        max: temperatureComplete ? Math.max(...temps) : NaN,
        mean: temperatureComplete ? temps.reduce((a, b2) => a + b2, 0) / 24 : NaN,
        precipitation: precipitationComplete ? rain.reduce((sum, value) => sum + value, 0) : null,
        temperatureComplete,
        precipitationComplete,
        temperatureHours: temps.length,
        precipitationHours: rain.length,
        precipitationExtreme
      };
    });
  }
  function ec46DailyApplicability(signal, day) {
    const temperature = finiteNumber(signal.tempMeanAnomaly) && [day.meanMean, day.maxMean, day.minMean, day.maxP25, day.maxP75, day.minP25, day.minP75].every(finiteNumber);
    const wind = finiteNumber(signal.windAnomalyKn) && finiteNumber(day.windMean);
    const cloud = finiteNumber(signal.cloudAnomalyPct) && finiteNumber(day.cloudMean);
    const snowDepth = false;
    return { temperature, wind, cloud, snowDepth };
  }
  function seasonalTemperatureScenario(base, anomaly, share) {
    if (!finiteNumber(anomaly) || !finiteNumber(share) || share < 0 || share > 1) return void 0;
    const keys = ["maxMean", "minMean", "meanMean", "maxP25", "maxP75", "minP25", "minP75"];
    if (keys.some((key) => !finiteNumber(base[key]))) return void 0;
    const delta = anomaly * share;
    if (!Number.isFinite(delta)) return void 0;
    return { ...base, maxMean: base.maxMean + delta, minMean: base.minMean + delta, meanMean: base.meanMean + delta, maxP25: base.maxP25 + delta, maxP75: base.maxP75 + delta, minP25: base.minP25 + delta, minP75: base.minP75 + delta };
  }
  var NATIVE_DAILY_FORECAST_SOURCE = "Operationelle Tagesprognose + Klimareferenz";
  function ec46DailyTemperatureScenario(base, signal, share) {
    return seasonalTemperatureScenario(base, signal.tempMeanAnomaly, share);
  }

  // mid-event-transport:weather
  var forecast = () => {
    throw new Error("Use MID forecast-fusion for medium range");
  };
  var ensembles = forecast;
  var mapDays = forecast;

  // mid-event-transport:seasonalForecast
  var loadSeasonalForecast = () => {
    throw new Error("Seasonal daily event forecast is not part of this product");
  };

  // src/travelForecastFusion.ts
  var EC46_ENDPOINT = "https://seasonal-api.open-meteo.com/v1/seasonal";
  var ENSEMBLE_ENDPOINT = "https://ensemble-api.open-meteo.com/v1/ensemble";
  var MEDIUM_LAST_LEAD = 13;
  var SUBSEASONAL_LAST_LEAD = 45;
  var MAX_SOURCE_WAIT_MS = 18e3;
  function localToday() {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(/* @__PURE__ */ new Date()), get = (type) => parts.find((part) => part.type === type)?.value;
      return `${get("year")}-${get("month")}-${get("day")}`;
    } catch {
      return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    }
  }
  function finite(value) {
    return nativeFinite(value);
  }
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function blend(base, target, share) {
    return travelStrictBlend(base, target, share);
  }
  function dateKey2(value) {
    return value.slice(5, 10);
  }
  function monthKey(value) {
    return value.slice(0, 7);
  }
  function mean2(values) {
    const finiteValues = values.filter((value) => typeof value === "number" && Number.isFinite(value));
    return finiteValues.length ? finiteValues.reduce((sum, value) => sum + value, 0) / finiteValues.length : void 0;
  }
  function modelShareForMedium(lead) {
    return clamp(0.94 - Math.max(0, lead) * 0.014, 0.75, 0.94);
  }
  function modelShareForSubseasonal(lead) {
    const position = clamp((lead - 14) / 31, 0, 1);
    return 0.62 * (1 - position) + 0.16 * position;
  }
  function modelShareForSeasonal(lead) {
    const position = clamp((lead - 46) / 74, 0, 1);
    return 0.16 * (1 - position) + 0.06 * position;
  }
  function sourceTimeout(parent, label) {
    const controller = new AbortController(), abort = () => controller.abort(parent.reason ?? new DOMException("Abgebrochen", "AbortError")), timer = globalThis.setTimeout(() => controller.abort(new DOMException(`${label} hat das Zeitbudget \xFCberschritten.`, "TimeoutError")), MAX_SOURCE_WAIT_MS);
    if (parent.aborted) abort();
    else parent.addEventListener("abort", abort, { once: true });
    return { signal: controller.signal, cleanup() {
      globalThis.clearTimeout(timer);
      parent.removeEventListener("abort", abort);
    } };
  }
  async function fetchJson2(url, signal) {
    const response = await guardedOpenMeteoFetch(url, { signal, cache: "default", headers: { Accept: "application/json" } }, { priority: "normal" }), payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.error) throw new Error(String(payload.reason || `Open-Meteo HTTP ${response.status}`));
    return payload;
  }
  function valueAt(section, key, index) {
    const values = section?.[key];
    return Array.isArray(values) ? finite(values[index]) : void 0;
  }
  function unit(section, key) {
    return String(section?.[key] || "").toLowerCase();
  }
  function anomalyValue(payload, key, index, expected) {
    const value = valueAt(payload.weekly, key, index);
    if (value === void 0) return void 0;
    const u = unit(payload.weekly_units, key);
    if (expected === "temperature") return /°c|celsius|kelvin|\bk\b/.test(u) || !u ? value : void 0;
    if (expected === "precipitation") return /mm|millimet/.test(u) || !u ? value : void 0;
    if (expected === "sunshine") {
      if (/hour|\bh\b/.test(u)) return value;
      if (/second|\bs\b/.test(u) || !u) return value / 3600;
      return void 0;
    }
    if (expected === "wind") {
      if (/kn|knot/.test(u) || !u) return value;
      if (/km\/h|kmh/.test(u)) return value / 1.852;
      if (/m\/s|ms/.test(u)) return value / 0.514444;
      return void 0;
    }
    if (expected === "cloud") return /%|percent/.test(u) || !u ? value : void 0;
    if (expected === "snowfall") {
      if (/cm|centimet/.test(u) || !u) return value;
      if (/mm|millimet/.test(u)) return value / 10;
      if (/meter|metre|\bm\b/.test(u)) return value * 100;
      return void 0;
    }
    if (expected === "snow-depth") {
      if (/cm|centimet/.test(u)) return value;
      if (/meter|metre|\bm\b/.test(u) || !u) return value * 100;
      return void 0;
    }
    return void 0;
  }
  async function fetchEc46Weeks(location, signal) {
    const params = new URLSearchParams({ latitude: String(location.latitude), longitude: String(location.longitude), models: "ecmwf_ec46_ensemble_mean", forecast_days: "46", timezone: "GMT", wind_speed_unit: "kn", cell_selection: "nearest", weekly: ["temperature_2m_anomaly", "temperature_max6h_2m_anomaly", "temperature_min6h_2m_anomaly", "precipitation_anomaly", "sunshine_duration_anomaly", "cloud_cover_anomaly", "wind_speed_10m_anomaly", "snowfall_anomaly", "snow_depth_anomaly"].join(",") });
    const payload = await fetchJson2(`${EC46_ENDPOINT}?${params}`, signal), times = Array.isArray(payload.weekly?.time) ? payload.weekly.time.map(String) : [];
    return times.map((start, index) => ({ start, end: addDays(start, 6), tempMeanAnomaly: anomalyValue(payload, "temperature_2m_anomaly", index, "temperature"), tempMaxAnomaly: anomalyValue(payload, "temperature_max6h_2m_anomaly", index, "temperature"), tempMinAnomaly: anomalyValue(payload, "temperature_min6h_2m_anomaly", index, "temperature"), precipitationAnomaly: anomalyValue(payload, "precipitation_anomaly", index, "precipitation"), sunshineAnomalyHours: anomalyValue(payload, "sunshine_duration_anomaly", index, "sunshine"), windAnomalyKn: anomalyValue(payload, "wind_speed_10m_anomaly", index, "wind"), cloudAnomalyPct: anomalyValue(payload, "cloud_cover_anomaly", index, "cloud"), snowfallAnomalyCm: anomalyValue(payload, "snowfall_anomaly", index, "snowfall"), snowDepthAnomalyCm: anomalyValue(payload, "snow_depth_anomaly", index, "snow-depth") })).filter((row) => row.start && row.end);
  }
  async function fetchGefsDaily(location, signal) {
    const params = new URLSearchParams({ latitude: String(location.latitude), longitude: String(location.longitude), models: "ncep_gefs05_ensemble_mean", forecast_days: "35", timezone: "GMT", temperature_unit: "celsius", precipitation_unit: "mm", wind_speed_unit: "kn", hourly: "temperature_2m,precipitation" });
    const payload = await fetchJson2(ENSEMBLE_ENDPOINT + "?" + params.toString(), signal);
    return aggregateGefsUtcDays(payload.hourly, payload.hourly_units, payload.utc_offset_seconds);
  }
  function weekDates(week) {
    return dateRange(week.start, week.end);
  }
  function sign(value, threshold) {
    return value === void 0 || Math.abs(value) < threshold ? 0 : value > 0 ? 1 : -1;
  }
  function gefsCorroboration(week, gefs, dataset) {
    const dates = weekDates(week);
    const basis = dataset.dailyTimeBasis;
    if (!consecutiveUtcWeek(dates) || dataset.dailyReferenceSchema !== "mid-reference-years-v1" || basis?.convention !== "fixed-offset-iso8601-v1" || basis.utcOffsetSeconds !== 0 || typeof basis.timezone !== "string" || !basis.timezone || basis.timezone === "auto" || basis.timezone !== dataset.timezone) return { factor: 1, familyCount: 1 };
    const byDate = new Map(gefs.map((row) => [row.date, row]));
    const model = dates.map((date) => byDate.get(date));
    const climate = dates.map((date) => travelClimateForDate(dataset, date));
    if (model.some((row) => !row?.temperatureComplete || !Number.isFinite(row.mean)) || climate.some((row) => {
      if (!row || !Number.isFinite(row.nativeMean2mClimatology)) return true;
      const r = row.referenceCoverage, expected = row.key === "02-29" ? 8 : 30, n = r?.valid?.nativeMean2m;
      return !r || r.expectedYears !== expected || r.minimumYears !== Math.ceil(expected * 0.8) || !Number.isInteger(r.duplicateYears) || r.duplicateYears < 0 || r.duplicateYears > expected || typeof n !== "number" || !Number.isInteger(n) || n < r.minimumYears || n > expected - r.duplicateYears;
    })) return { factor: 1, familyCount: 1 };
    const modelMean = mean2(model.map((row) => row?.mean)), climateMean = mean2(climate.map((row) => row?.nativeMean2mClimatology));
    const ecTemp = week.tempMeanAnomaly;
    if (ecTemp === void 0 || modelMean === void 0 || climateMean === void 0) return { factor: 1, familyCount: 1 };
    const gefsTemp = modelMean - climateMean;
    const agreement = sign(ecTemp, 0.35) * sign(gefsTemp, 0.35);
    return { factor: agreement > 0 ? 1.08 : agreement < 0 ? 0.78 : 1, familyCount: 2 };
  }
  function applyEc46Week(days, dataset, week, from, to, gefs, today) {
    const dates = weekDates(week);
    if (!consecutiveUtcWeek(dates) || dates.some((date) => daysBetween(today, date) < 0 || daysBetween(today, date) > SUBSEASONAL_LAST_LEAD)) return { covered: 0, shareTotal: 0, familyCount: 0 };
    const selected = dates.filter((date) => date >= from && date <= to && daysBetween(today, date) >= 14 && Boolean(travelClimateForDate(dataset, date)) && Boolean(days[dateKey2(date)]));
    if (!selected.length) return { covered: 0, shareTotal: 0, familyCount: 0 };
    const lead = mean2(dates.map((date) => daysBetween(today, date))) ?? 14;
    const corroboration = gefsCorroboration(week, gefs, dataset);
    const baseShare = clamp(modelShareForSubseasonal(lead), 0.12, 0.66);
    const share = clamp(baseShare * corroboration.factor, 0.12, 0.66);
    let applied = 0, shareTotal = 0, temperatureApplied = false;
    for (const date of selected) {
      const key = dateKey2(date), base = days[key], eligibility = ec46DailyApplicability(week, base);
      if (!eligibility.temperature && !eligibility.cloud && !eligibility.snowDepth) continue;
      const day = { ...base };
      const shifted = eligibility.temperature ? ec46DailyTemperatureScenario(day, week, share) : void 0;
      if (shifted) {
        Object.assign(day, shifted);
        temperatureApplied = true;
      }
      if (!shifted && !eligibility.cloud) continue;
      if (eligibility.wind) day.windMean = Math.max(0, Number(day.windMean) + week.windAnomalyKn * baseShare);
      if (eligibility.cloud) day.cloudMean = clamp(day.cloudMean + week.cloudAnomalyPct * baseShare, 0, 100);
      day.forecastSource = "EC46-Wochenanomalie + ERA5-Tagesklima";
      day.forecastShare = shifted ? share : baseShare;
      shareTotal += day.forecastShare;
      days[key] = day;
      applied++;
    }
    return { covered: applied, shareTotal, familyCount: applied ? temperatureApplied ? corroboration.familyCount : 1 : 0 };
  }
  function mediumDay(day, ensemble, best, lead) {
    const share = modelShareForMedium(lead), maxTarget = finite(ensemble?.maxMean) ?? finite(best?.max), minTarget = finite(ensemble?.minMean) ?? finite(best?.min), precipTarget = finite(ensemble?.precipitationMean) ?? finite(best?.precipitation), sunTarget = finite(ensemble?.sunshineDurationMean) !== void 0 ? Number(ensemble.sunshineDurationMean) / 3600 : finite(best?.sunshineDuration) !== void 0 ? Number(best.sunshineDuration) / 3600 : void 0, windTarget = finite(ensemble?.windMean) ?? finite(best?.wind), snowTarget = finite(best?.snowfall), familyCount = Math.max(1, Number(ensemble?.modelCount) || 0), sources = [...(ensemble?.modelSummaries ?? []).map((row) => row.family || row.label), best?.weatherSourceLabel].filter(Boolean);
    const result = { ...day };
    if (maxTarget !== void 0) result.maxMean = blend(day.maxMean, maxTarget, share);
    if (minTarget !== void 0) result.minMean = blend(day.minMean, minTarget, share);
    result.meanMean = Number.isFinite(result.maxMean) && Number.isFinite(result.minMean) ? (result.maxMean + result.minMean) / 2 : NaN;
    if (ensemble) {
      result.maxP25 = blend(day.maxP25, ensemble.maxQ25, share);
      result.maxP75 = blend(day.maxP75, ensemble.maxQ75, share);
      result.minP25 = blend(day.minP25, ensemble.minQ25, share);
      result.minP75 = blend(day.minP75, ensemble.minQ75, share);
    }
    if (precipTarget !== void 0) result.precipitationMean = Math.max(0, blend(day.precipitationMean, precipTarget, share));
    if (sunTarget !== void 0) result.sunshineMeanHours = clamp(blend(day.sunshineMeanHours, sunTarget, share), 0, day.daylightMeanHours || 24);
    if (windTarget !== void 0) result.windMaxMean = Math.max(0, blend(day.windMaxMean, windTarget, share));
    if (snowTarget !== void 0) result.snowfallMean = Math.max(0, blend(day.snowfallMean, snowTarget, share));
    if (best) result.weatherCode = best.code;
    result.forecastSource = NATIVE_DAILY_FORECAST_SOURCE;
    result.forecastShare = share;
    return { day: result, share, familyCount, sources: [...new Set(sources)] };
  }
  function qualityFactor(metric) {
    if (metric?.classification === "better") return 1.08;
    if (metric?.classification === "similar") return 1;
    if (metric?.classification === "worse") return 0.78;
    return 0.92;
  }
  function dwdSignal(bundle, date, kind) {
    const period = bundle.dwdPerspective?.periods.find((row) => row.startDate && row.endDate && date >= row.startDate && date <= row.endDate);
    if (!period) return void 0;
    return kind === "temperature" ? { value: finite(period.temperatureAnomaly), weight: qualityFactor(period.temperatureQuality) } : { value: finite(period.precipitationAnomalyPercent), weight: qualityFactor(period.precipitationQuality) };
  }
  function seasonalModelMonth(model, date) {
    return model.months.find((month) => monthKey(month.date) === monthKey(date));
  }
  function seasonalSignals(bundle, date) {
    const modelRows = bundle.pointModels.map((model) => ({ model, month: seasonalModelMonth(model, date) })).filter((row) => row.month), tempRows = modelRows.filter((row) => finite(row.month?.temperatureAnomaly) !== void 0), temp = mean2(tempRows.map((row) => finite(row.month?.temperatureAnomaly))), precipPct = mean2(modelRows.map((row) => {
      const direct = finite(row.month?.precipitationAnomalyPercent);
      if (direct !== void 0) return direct;
      const anomaly = finite(row.month?.precipitationAnomaly), climate = finite(row.month?.climatePrecipitation);
      return anomaly !== void 0 && climate !== void 0 && Math.abs(climate) > 0.05 ? anomaly / climate * 100 : void 0;
    })), dwdTemp = dwdSignal(bundle, date, "temperature"), dwdPrecip = dwdSignal(bundle, date, "precipitation"), tempFinal = temp === void 0 ? dwdTemp?.value : dwdTemp?.value === void 0 ? temp : temp * 0.8 + dwdTemp.value * 0.2 * dwdTemp.weight, precipFinal = precipPct === void 0 ? dwdPrecip?.value : dwdPrecip?.value === void 0 ? precipPct : precipPct * 0.85 + dwdPrecip.value * 0.15 * dwdPrecip.weight;
    return { temperatureAnomaly: tempFinal, precipitationAnomalyPercent: precipFinal, familyCount: tempRows.length, labels: tempRows.map((row) => row.model.family), familyIds: tempRows.map((row) => row.model.independenceKey || row.model.family), dwdUsed: Boolean(dwdTemp?.value !== void 0) };
  }
  async function loadTravelForecastFusion(location, climate, start, end, signal, forceFresh = false) {
    const today = localToday(), startLead = daysBetween(today, start), endLead = daysBetween(today, end), days = { ...climate.days }, sourceStatuses = [], warnings = [], sourceLabels = /* @__PURE__ */ new Set(), families = /* @__PURE__ */ new Set();
    let covered = 0, shareTotal = 0, usedMedium = false, usedSub = false, usedSeasonal = false;
    const needsMedium = endLead >= 0 && startLead <= MEDIUM_LAST_LEAD, needsSub = endLead >= 14 && startLead <= SUBSEASONAL_LAST_LEAD, needsSeasonal = endLead >= 46;
    let bestDays = [], ensembleDays = [];
    if (needsMedium) {
      const budget = sourceTimeout(signal, "Mittelfristmodelle");
      try {
        const [best, eps] = await Promise.allSettled([forecast(location.latitude, location.longitude, budget.signal, { priority: "normal", forceFresh }), ensembles(location.latitude, location.longitude, budget.signal, "normal", location.timezone, forceFresh)]);
        if (best.status === "fulfilled") bestDays = mapDays(best.value);
        if (eps.status === "fulfilled") ensembleDays = eps.value.days;
        if (!bestDays.length && !ensembleDays.length) throw new Error("keine aktuelle Modellprognose verf\xFCgbar");
        const bestMap = new Map(bestDays.map((row) => [row.date, row])), ensembleMap = new Map(ensembleDays.map((row) => [row.date, row]));
        for (const date of dateRange(start, end)) {
          const lead = daysBetween(today, date);
          if (lead < 0 || lead > MEDIUM_LAST_LEAD) continue;
          const base = days[dateKey2(date)], ensemble = ensembleMap.get(date), bestDay = bestMap.get(date);
          if (!base || !ensemble && !bestDay) continue;
          const fused = mediumDay(base, ensemble, bestDay, lead);
          days[dateKey2(date)] = fused.day;
          covered++;
          shareTotal += fused.share;
          usedMedium = true;
          fused.sources.forEach((source) => sourceLabels.add(source));
          if (ensemble) for (const row of ensemble.modelSummaries ?? []) families.add(row.independenceGroup || row.family || row.label);
          else families.add("best-match");
        }
        sourceStatuses.push({ id: "medium-ensemble", label: "Operationelle Mittelfrist-Ensembles", state: "used", coverage: "bis Tag 14", parameters: ["Temperatur", "Niederschlag", "Sonne", "Wind", "Wetterart"], detail: `${ensembleDays.length ? "Unabh\xE4ngige Ensemblefamilien werden \xFCber den bestehenden MID-Ensemblekern gewichtet." : "Best Match dient als Fallback, weil die Ensembleauswertung nicht vollst\xE4ndig verf\xFCgbar war."} Regentage (\u2265 1 mm/Tag) bleiben klimatologisch, solange keine schwellen- und intervallgleiche Modellwahrscheinlichkeit belegt ist.` });
      } catch (error) {
        if (signal.aborted) throw error;
        warnings.push(error instanceof Error ? error.message : String(error));
        sourceStatuses.push({ id: "medium-ensemble", label: "Operationelle Mittelfrist-Ensembles", state: "unavailable", coverage: "bis Tag 14", parameters: ["Temperatur", "Niederschlag", "Sonne", "Wind", "Wetterart"], detail: "Aktuelle Mittelfristdaten waren beim Abruf nicht verf\xFCgbar; Klimatologie bleibt erhalten." });
      } finally {
        budget.cleanup();
      }
    } else sourceStatuses.push({ id: "medium-ensemble", label: "Operationelle Mittelfrist-Ensembles", state: "outside-horizon", coverage: "bis Tag 14", parameters: ["Temperatur", "Niederschlag", "Sonne", "Wind", "Wetterart"], detail: "Der gew\xE4hlte Reisezeitraum liegt au\xDFerhalb dieses Prognosehorizonts." });
    let ec46 = [], gefs = [];
    if (needsSub) {
      const ecBudget = sourceTimeout(signal, "ECMWF EC46"), gefsBudget = sourceTimeout(signal, "NOAA GEFS");
      try {
        const [ec, gefsReply] = await Promise.allSettled([fetchEc46Weeks(location, ecBudget.signal), fetchGefsDaily(location, gefsBudget.signal)]);
        if (ec.status === "fulfilled") ec46 = ec.value;
        if (gefsReply.status === "fulfilled") gefs = gefsReply.value;
        if (!ec46.length) throw new Error("ECMWF EC46-Wochenanomalien sind derzeit nicht verf\xFCgbar.");
        let localCovered = 0, localShare = 0, maxFamilies = 1;
        for (const week of ec46) {
          const applied = applyEc46Week(days, climate, week, start, end, gefs, today);
          localCovered += applied.covered;
          localShare += applied.shareTotal;
          maxFamilies = Math.max(maxFamilies, applied.familyCount);
        }
        covered += localCovered;
        shareTotal += localShare;
        if (localCovered) {
          usedSub = true;
          sourceLabels.add("ECMWF EC46");
          families.add("ecmwf-ec46");
          if (maxFamilies > 1) {
            sourceLabels.add("NOAA GEFS");
            families.add("ncep-gefs");
          }
        } else warnings.push("EC46-Wochenfelder ohne anwendbares Modell-Mittel: Reise bleibt klimatologisch.");
        sourceStatuses.push({ id: "ec46", label: "ECMWF EC46 \xB7 Wochenanomalien", state: localCovered ? "used" : "unavailable", coverage: "Tag 15\u201346", parameters: ["Wochenmitteltemperatur", "mittlere Windgeschwindigkeit", "mittlere Bew\xF6lkung"], detail: localCovered ? "EC46-Wochenmittel werden als schwach gewichtete Klimaszenarien dargestellt. Native 6h-Temperatur-Extreme sind NICHT Tages-Tmax/Tmin; Tagesregen/PoP/Sonnenschein/Neuschnee/Schneeh\xF6henmaxima bleiben klimatologisch, keine tagesgenauen Ereignisprognosen." : "Keine auf die Reise anwendbare native Wochenmittel-Anomalie; nur die Klimareferenz wird angezeigt." });
        sourceStatuses.push({ id: "gefs-corroboration", label: "NOAA GEFS \xB7 unabh\xE4ngige Best\xE4tigung", state: maxFamilies > 1 && localCovered ? "used" : "unavailable", coverage: "bis etwa Tag 35", parameters: ["Temperatur"], detail: maxFamilies > 1 ? "Vollst\xE4ndige GEFS-Temperatur-Tageswerte best\xE4tigen oder relativieren das EC46-Wochensignal; Regen wird mangels belegter vergleichbarer Wochen-Akkumulation nicht zur Gewichtung herangezogen." : "Keine vollst\xE4ndige GEFS-Woche mit vergleichbarer Temperatur-Originaldatenqualit\xE4t f\xFCr eine unabh\xE4ngige Best\xE4tigung." });
        if (maxFamilies > 1) families.add("ncep-gefs");
      } catch (error) {
        if (signal.aborted) throw error;
        warnings.push(error instanceof Error ? error.message : String(error));
        sourceStatuses.push({ id: "ec46", label: "ECMWF EC46 \xB7 Wochenanomalien", state: "unavailable", coverage: "Tag 15\u201346", parameters: ["Temperatur", "Niederschlag", "Sonne", "Wind", "Bew\xF6lkung", "Schnee"], detail: "Witterungssignal war beim Abruf nicht verf\xFCgbar; Klimatologie bleibt als Fallback erhalten." });
      } finally {
        ecBudget.cleanup();
        gefsBudget.cleanup();
      }
    } else {
      sourceStatuses.push({ id: "ec46", label: "ECMWF EC46 \xB7 Wochenanomalien", state: "outside-horizon", coverage: "Tag 15\u201346", parameters: ["Temperatur", "Niederschlag", "Sonne", "Wind", "Bew\xF6lkung", "Schnee"], detail: "Der gew\xE4hlte Reisezeitraum liegt au\xDFerhalb dieses Prognosehorizonts." });
      sourceStatuses.push({ id: "gefs-corroboration", label: "NOAA GEFS \xB7 unabh\xE4ngige Best\xE4tigung", state: "outside-horizon", coverage: "bis etwa Tag 35", parameters: ["Temperatur", "Niederschlag"], detail: "F\xFCr den gew\xE4hlten Zeitraum nicht erforderlich." });
    }
    let seasonal = null;
    if (needsSeasonal) {
      const budget = sourceTimeout(signal, "Saisonmodelle");
      try {
        seasonal = await loadSeasonalForecast(location.latitude, location.longitude, budget.signal, { refresh: forceFresh });
        let localCovered = 0, localShare = 0;
        const actualSeasonalFamilies = /* @__PURE__ */ new Set();
        for (const date of dateRange(start, end)) {
          const lead = daysBetween(today, date);
          if (lead < 46) continue;
          const base = days[dateKey2(date)];
          if (!base) continue;
          const signalRow = seasonalSignals(seasonal, date);
          if (signalRow.temperatureAnomaly === void 0) continue;
          const share = modelShareForSeasonal(lead), day = seasonalTemperatureScenario(base, signalRow.temperatureAnomaly, share);
          if (!day) continue;
          day.forecastSource = "Saisonales Monatsmittel + ERA5-Tagesklima";
          day.forecastShare = share;
          days[dateKey2(date)] = day;
          localCovered++;
          localShare += share;
          signalRow.labels.forEach((label) => sourceLabels.add(label));
          signalRow.familyIds.forEach((id) => actualSeasonalFamilies.add(id));
          if (signalRow.dwdUsed) {
            sourceLabels.add("DWD GCFS2.2 / EPISODES");
            actualSeasonalFamilies.add("dwd-gcfs2");
          }
        }
        covered += localCovered;
        shareTotal += localShare;
        if (localCovered) {
          usedSeasonal = true;
          actualSeasonalFamilies.forEach((id) => families.add(id));
        }
        sourceStatuses.push({ id: "seasonal-mme", label: "Saison-Multi-Modell", state: localCovered ? "used" : "unavailable", coverage: "ab Tag 47", parameters: ["Temperatur-Monatstrend"], detail: localCovered ? `${actualSeasonalFamilies.size} tats\xE4chlich genutzte unabh\xE4ngige Temperatur-Modellfamilien; Temperatur-Monatsanomalien werden als Klimaszenario ged\xE4mpft \xFCbertragen. Monatliche Niederschlagsanomalien erzeugen ausdr\xFCcklich KEINE t\xE4glichen Regenmengen oder Regenwahrscheinlichkeiten.` : "F\xFCr die gew\xE4hlten Monate lag kein auf Tages-Klimaszenarien anwendbares Temperatur-Monatssignal vor; Monatsregen ist keine t\xE4gliche PoP." });
        sourceStatuses.push({ id: "dwd-seasonal", label: "DWD GCFS2.2 / EPISODES", state: seasonal.dwdPerspective ? "used" : seasonal.dwdEpisodesStatus.state === "outside-domain" ? "outside-horizon" : "unavailable", coverage: "Deutschland \xB7 saisonal/subseasonal", parameters: ["Temperatur", "Niederschlag"], detail: seasonal.dwdPerspective ? "DWD-Anomalien werden mit den vorhandenen G\xFCtema\xDFen als regionaler Qualit\xE4tsanker verwendet, nicht als zus\xE4tzliche unabh\xE4ngige ECMWF-Stimme." : seasonal.dwdEpisodesStatus.detail });
      } catch (error) {
        if (signal.aborted) throw error;
        warnings.push(error instanceof Error ? error.message : String(error));
        sourceStatuses.push({ id: "seasonal-mme", label: "Saison-Multi-Modell", state: "unavailable", coverage: "ab Tag 47", parameters: ["Temperatur", "Niederschlag"], detail: "Saisonmodelle waren beim Abruf nicht rechtzeitig verf\xFCgbar; Klimatologie bleibt erhalten." });
      } finally {
        budget.cleanup();
      }
    } else sourceStatuses.push({ id: "seasonal-mme", label: "Saison-Multi-Modell", state: "outside-horizon", coverage: "ab Tag 47", parameters: ["Temperatur", "Niederschlag"], detail: "Der gew\xE4hlte Reisezeitraum liegt noch vor dem saisonalen Anwendungsbereich." });
    const sourceMode = usedMedium && usedSub ? "Prognose + Witterung + Klima" : usedMedium ? "Modellprognose + Klima" : usedSub ? "Witterungstrend + Klima" : usedSeasonal ? "Saisontrend + Klima" : "Nur Klimatologie", modelSharePct = covered ? Math.round(shareTotal / covered * 100) : 0, modelSources = [...sourceLabels].sort((a, b) => a.localeCompare(b, "de")), modelFamilyCount = families.size, sourceDetail = sourceMode === "Nur Klimatologie" ? `Keine aktuelle Modellquelle deckte den ausgewerteten Zeitraum belastbar ab; ${climate.source} (${climate.referencePeriod}) bleibt die Basis.` : `${covered} Reisetage werden durch aktuelle Modell-/Anomaliesignale erg\xE4nzt; Klimatologie ${climate.referencePeriod} bleibt als lokaler, mit dem Horizont zunehmend dominanter Referenzrahmen.`;
    return { dataset: { ...climate, days, source: `${sourceMode} \xB7 ${climate.source}` }, sourceMode, sourceDetail, modelSharePct, modelFamilyCount, modelCoveredDays: covered, modelSources, sourceStatuses, warnings };
  }

  // src/partnerData/partnerContract.ts
  var decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  function numeric(raw) {
    const text = raw?.trim() ?? "";
    if (!decimal.test(text)) return null;
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
  }
  function dateEpoch(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const epoch = Date.parse(value + "T00:00:00Z");
    return Number.isFinite(epoch) && new Date(epoch).toISOString().slice(0, 10) === value ? epoch : null;
  }
  function parsePartnerRequest(url) {
    const q = url.searchParams, fail = (code) => ({ ok: false, code });
    for (const name of ["mode", "api_version", "lat", "lon", "date", "start", "end", "timezone", "elevation"]) if (q.getAll(name).length > 1) return fail("DUPLICATE_PARAMETER");
    const version = q.get("api_version"), legacy = q.has("date");
    if (version !== null && version !== "1") return fail("UNSUPPORTED_API_VERSION");
    if (q.get("mode") === "partner-capabilities") return version === "1" ? { ok: true, query: { kind: "capabilities" } } : fail("API_VERSION_REQUIRED");
    if (!legacy && version !== "1") return fail("API_VERSION_REQUIRED");
    const latitude = numeric(q.get("lat")), longitude = numeric(q.get("lon"));
    if (latitude === null || longitude === null || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return fail("INVALID_COORDINATES");
    if (legacy) {
      if (["start", "end", "timezone", "elevation"].some((name) => q.has(name))) return fail("AMBIGUOUS_LEGACY_REQUEST");
      const date = q.get("date");
      return dateEpoch(date) === null || date < "1900-01-01" || date > "2200-12-31" ? fail("INVALID_DATE") : { ok: true, query: { kind: "legacy", latitude, longitude, date } };
    }
    const start = q.get("start") ?? "", end = q.get("end") ?? "", a = dateEpoch(start), b = dateEpoch(end);
    if (a === null || b === null || b < a || b - a > 30 * 864e5) return fail("INVALID_PERIOD");
    const timezone = q.get("timezone") ?? "";
    try {
      if (!timezone || timezone.trim() !== timezone || /^[+-]/.test(timezone)) return fail("INVALID_TIMEZONE");
      new Intl.DateTimeFormat("en", { timeZone: timezone }).format(0);
    } catch {
      return fail("INVALID_TIMEZONE");
    }
    const elevation = q.has("elevation") ? numeric(q.get("elevation")) : void 0;
    if (elevation === null) return fail("INVALID_ELEVATION");
    return { ok: true, query: { kind: "period", latitude, longitude, start, end, timezone, ...elevation === void 0 ? {} : { elevation } } };
  }
  function partnerCapabilities() {
    return { schema: "mid.partner.capabilities.v1", apiVersion: 1, products: [{ product: "event-weather", schema: "mid.event-weather.v1", apiVersion: 1, status: "unavailable", maximumPeriodDays: 31, interval: "inclusive-local-dates", requiredParameters: ["lat", "lon", "start", "end", "timezone"], optionalParameters: ["elevation"], legacyProfile: "date" }] };
  }

  // src/eventWeatherProduct.ts
  var finite2 = (v) => typeof v === "number" && Number.isFinite(v);
  var nullable = (v) => finite2(v) ? v : null;
  function eventProductWeek(date) {
    const weekday = (/* @__PURE__ */ new Date(date + "T12:00:00Z")).getUTCDay(), weekStart = addDays(date, -((weekday + 6) % 7)), weekEnd = addDays(weekStart, 6);
    return { weekStart, weekEnd, eligibleOn: addDays(weekEnd, -45) };
  }
  function projection(day, source) {
    const r = day?.referenceCoverage;
    return { available: finite2(day?.minMean) && finite2(day?.maxMean), min: nullable(day?.minMean), max: nullable(day?.maxMean), minP25: nullable(day?.minP25), minP75: nullable(day?.minP75), maxP25: nullable(day?.maxP25), maxP75: nullable(day?.maxP75), precip: nullable(day?.precipitationMean), wet: nullable(day?.wetProbability), wetLabel: "Historisches Niederschlagsrisiko (\u2265 1 mm)", gust: nullable(day?.gustMaxMean), snowProbability: nullable(day?.snowProbability), years: r ? Math.min(r.valid.min ?? 0, r.valid.max ?? 0) : 0, expectedYears: r?.expectedYears ?? null, referenceCoverage: r ?? null, source: "MID \xB7 " + source, reference: "1991\u20132020" };
  }
  async function eventWeatherProduct(location, date, signal, evidence = {}, sourceDigest = "") {
    const generatedAt = (/* @__PURE__ */ new Date()).toISOString(), requestedOn = generatedAt.slice(0, 10), lead = daysBetween(requestedOn, date), week = eventProductWeek(date);
    const dataset = await fetchTravelClimatology(location, false, signal), reference = travelClimateForDate(dataset, date), climate = { ...projection(reference, dataset.source), generatedAt: new Date(dataset.createdAt).toISOString(), grid: { latitude: dataset.latitude, longitude: dataset.longitude }, timeBasis: dataset.dailyTimeBasis ?? null };
    const outside = lead < 14 || lead > 45, coverageEnd = addDays(requestedOn, 45);
    const provenance = { delivery: "MID", viaMidService: true, upstream: "Open-Meteo", climateEngine: "travelPlanner", fusionEngine: "travelForecastFusion", sourceDigest, timeBasis: "UTC", parameters: ["weekly.temperature_2m_anomaly"], precipitation: "climatology", gust: "climatology" };
    const common = { available: false, outside, ...week, coverageEnd, requestedOn, provenance };
    if (outside) return { schema: "mid.event-weather.v1", date, generatedAt, provenance, units: { temperature: "\xB0C", precipitation: "mm", wind: "kn" }, climate, subseasonal: common };
    if (week.weekStart < requestedOn || week.weekEnd > coverageEnd) return { schema: "mid.event-weather.v1", date, generatedAt, provenance, units: { temperature: "\xB0C", precipitation: "mm", wind: "kn" }, climate, subseasonal: { ...common, reason: "target-week-incomplete" } };
    const fusion = await loadTravelForecastFusion(location, dataset, date, date, signal), point = travelClimateForDate(fusion.dataset, date), index = evidence.weekly?.weekly?.time?.indexOf(week.weekStart), anomaly = index >= 0 ? evidence.weekly?.weekly?.temperature_2m_anomaly?.[index] : void 0, temperatureApplied = !!reference && ec46DailyApplicability({ tempMeanAnomaly: anomaly }, reference).temperature, applied = temperatureApplied && point?.forecastSource === "EC46-Wochenanomalie + ERA5-Tagesklima" && finite2(point.forecastShare);
    return { schema: "mid.event-weather.v1", date, generatedAt, provenance, units: { temperature: "\xB0C", precipitation: "mm", wind: "kn" }, climate, subseasonal: applied ? { ...common, ...projection(point, "ECMWF EC46 \xFCber Open-Meteo \xB7 " + point.forecastSource), available: true, share: point.forecastShare, anomaly, generatedAt, families: fusion.modelFamilyCount, modelSources: fusion.modelSources, sourceStatuses: fusion.sourceStatuses } : { ...common, reason: evidence.failed ? "source-unavailable" : climate.available ? "missing-week-signal" : "missing-reference" }, sourceStatuses: fusion.sourceStatuses };
  }
  return __toCommonJS(eventWeatherProduct_exports);
})();

return {...MIDEventWeatherProduct,eventWeatherProduct:(location,date,signal)=>MIDEventWeatherProduct.eventWeatherProduct(location,date,signal,midEventWeatherTransport.evidence,MID_EVENT_WEATHER_SOURCE_DIGEST)};
}
