export const LAT = 66.0086;
export const LON = 22.1628;
export const USER_AGENT = "aviken-widgets/1.0 github.com/ranevarg/aviken-widgets";
export const TIME_ZONE = "Europe/Stockholm";

const LEVELS = ["low", "possible", "good", "high"];

export function round4(value) {
  return Math.round(Number(value) * 10000) / 10000;
}

export function nearestOvation(coordinates, lat = LAT, lon = LON) {
  let best = null;
  for (const row of coordinates || []) {
    if (!Array.isArray(row) || row.length < 3) continue;
    let gridLon = Number(row[0]);
    const gridLat = Number(row[1]);
    const probability = Number(row[2]);
    if (gridLon > 180) gridLon -= 360;
    const distance = (gridLat - lat) ** 2 + (gridLon - lon) ** 2;
    if (!best || distance < best.distance) {
      best = { distance, lat: gridLat, lon: gridLon, probability };
    }
  }
  return best ? { lat: best.lat, lon: best.lon, probability: best.probability } : null;
}

export function levelFromOvation(probability) {
  if (probability == null || Number.isNaN(probability)) return null;
  if (probability >= 50) return "high";
  if (probability >= 25) return "good";
  if (probability >= 10) return "possible";
  return "low";
}

export function levelFromKp(kp) {
  if (kp == null || Number.isNaN(kp)) return null;
  if (kp >= 5) return "high";
  if (kp >= 3) return "good";
  if (kp >= 2) return "possible";
  return "low";
}

export function stronger(left, right) {
  if (!left) return right;
  if (!right) return left;
  return LEVELS[Math.max(LEVELS.indexOf(left), LEVELS.indexOf(right))];
}

export function cloudPenalty(level, cloud) {
  if (!level || cloud == null) return level;
  const steps = cloud >= 85 ? 2 : cloud >= 60 ? 1 : 0;
  return LEVELS[Math.max(0, LEVELS.indexOf(level) - steps)];
}

export function isBrightSeason(date) {
  const month = Number(String(date).slice(5, 7));
  return month >= 5 && month <= 7;
}

export function stockholmOffsetMinutes(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    timeZoneName: "shortOffset",
  }).formatToParts(date);
  const name = parts.find((part) => part.type === "timeZoneName")?.value || "GMT+1";
  const match = name.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) return 60;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3] || 0));
}

export function offsetString(date) {
  const minutes = stockholmOffsetMinutes(date);
  const sign = minutes >= 0 ? "+" : "-";
  const absolute = Math.abs(minutes);
  const hours = String(Math.floor(absolute / 60)).padStart(2, "0");
  const mins = String(absolute % 60).padStart(2, "0");
  return `${sign}${hours}:${mins}`;
}

export function localParts(date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date).filter((part) => part.type !== "literal").map((part) => [part.type, part.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  };
}

export function addDays(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

export function localDateTimeToUtc(date, hour, minute = 0) {
  const stamp = `${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00Z`;
  const guess = new Date(stamp);
  return new Date(guess.getTime() - stockholmOffsetMinutes(guess) * 60000);
}

export function parseKpRows(rows) {
  return (rows || []).flatMap((row) => {
    if (!row || typeof row !== "object" || row.kp == null || !row.time_tag) return [];
    const time = row.time_tag.endsWith("Z") ? row.time_tag : `${row.time_tag}Z`;
    const start = new Date(time);
    if (Number.isNaN(start.getTime())) return [];
    return [{
      start: start.toISOString(),
      end: new Date(start.getTime() + 3 * 3600000).toISOString(),
      kp: Number(row.kp),
    }];
  });
}

export function maxKpOverlapping(bins, startIso, endIso) {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  let max = null;
  for (const bin of bins || []) {
    const binStart = new Date(bin.start).getTime();
    const binEnd = new Date(bin.end).getTime();
    if (binStart < end && binEnd > start) max = max == null ? bin.kp : Math.max(max, bin.kp);
  }
  return max;
}

export function averageCloud(samples, startIso, endIso) {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  const values = (samples || []).filter((sample) => {
    const time = new Date(sample.time).getTime();
    return time >= start && time < end && sample.cloud != null;
  }).map((sample) => sample.cloud);
  if (!values.length) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function bestWindow(samples, startIso, endIso) {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  const points = (samples || []).filter((sample) => {
    const time = new Date(sample.time).getTime();
    return time >= start && time < end;
  });
  if (points.length < 2) return { start: startIso, end: endIso };
  let best = null;
  for (let index = 0; index < points.length; index += 1) {
    const window = points.slice(index, index + 3);
    if (window.length < 2) break;
    const clouds = window.map((sample) => sample.cloud).filter((value) => value != null);
    const mean = clouds.length ? clouds.reduce((sum, value) => sum + value, 0) / clouds.length : 50;
    const middle = localParts(new Date(window[Math.floor(window.length / 2)].time));
    const evening = middle.hour >= 17 || middle.hour <= 1;
    const score = mean + (evening ? 0 : 35);
    const endTime = Math.min(new Date(window[window.length - 1].time).getTime() + 3600000, end);
    const candidate = {
      score,
      start: window[0].time,
      end: new Date(endTime).toISOString(),
    };
    if (!best || candidate.score < best.score) best = candidate;
  }
  return best ? { start: best.start, end: best.end } : { start: startIso, end: endIso };
}

export function solarElevation(date, lat = LAT, lon = LON) {
  const rad = Math.PI / 180;
  const n = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const meanLongitude = (280.460 + 0.9856474 * n) % 360;
  const meanAnomaly = ((357.528 + 0.9856003 * n) % 360) * rad;
  let ecliptic = (meanLongitude + 1.915 * Math.sin(meanAnomaly) + 0.020 * Math.sin(2 * meanAnomaly)) % 360;
  if (ecliptic < 0) ecliptic += 360;
  const obliquity = (23.439 - 0.0000004 * n) * rad;
  const lambda = ecliptic * rad;
  const rightAscension = Math.atan2(Math.cos(obliquity) * Math.sin(lambda), Math.cos(lambda));
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(lambda));
  const gmstHours = (18.697374558 + 24.06570982441908 * n) % 24;
  const gmst = (gmstHours < 0 ? gmstHours + 24 : gmstHours) * 15;
  let hourAngle = (gmst + lon - (rightAscension / rad)) % 360;
  if (hourAngle > 180) hourAngle -= 360;
  if (hourAngle < -180) hourAngle += 360;
  const latitude = lat * rad;
  const sine = Math.sin(latitude) * Math.sin(declination)
    + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle * rad);
  return Math.asin(Math.max(-1, Math.min(1, sine))) / rad;
}

function crossing(startMs, endMs, target, falling) {
  let low = startMs;
  let high = endMs;
  for (let step = 0; step < 24; step += 1) {
    const mid = (low + high) / 2;
    const elevation = solarElevation(new Date(mid));
    if (falling ? elevation > target : elevation < target) low = mid;
    else high = mid;
  }
  return new Date((low + high) / 2);
}

export function nauticalDark(eveningDate, lat = LAT, lon = LON) {
  const noon = localDateTimeToUtc(eveningDate, 12).getTime();
  const nextNoon = localDateTimeToUtc(addDays(eveningDate, 1), 12).getTime();
  let lowest = 90;
  let lowestAt = noon;
  for (let time = noon; time <= nextNoon; time += 10 * 60000) {
    const elevation = solarElevation(new Date(time), lat, lon);
    if (elevation < lowest) {
      lowest = elevation;
      lowestAt = time;
    }
  }
  if (lowest > -12) return { neverDark: true, start: null, end: null };
  const dusk = crossing(noon, lowestAt, -12, true);
  const dawn = crossing(lowestAt, nextNoon, -12, false);
  return { neverDark: false, start: dusk.toISOString(), end: dawn.toISOString() };
}

export function activityFromKp(kp) {
  if (kp == null || Number.isNaN(Number(kp))) return null;
  const rounded = Math.round(Number(kp));
  let activity = "low";
  if (rounded >= 6) activity = "high";
  else if (rounded >= 4) activity = "good";
  else if (rounded >= 3) activity = "possible";
  return { kp: rounded, activity };
}

export function symbolKey(code) {
  const base = String(code || "").replace(/_(day|night|polartwilight)$/, "");
  if (/thunder/.test(base)) return "storm";
  if (/sleet|snow/.test(base)) return /rain/.test(base) ? "sleet" : "snow";
  if (/rain|drizzle/.test(base)) return "rain";
  if (/fog/.test(base)) return "fog";
  if (/clearsky|fair/.test(base)) return "clear";
  if (/partlycloudy/.test(base)) return "partly";
  if (/cloudy/.test(base)) return "cloud";
  return "cloud";
}

function nightBounds(eveningDate) {
  const dark = nauticalDark(eveningDate);
  if (dark.neverDark) return { neverDark: true, polarNight: false, start: null, end: null };
  const noonElevation = solarElevation(localDateTimeToUtc(eveningDate, 12));
  return { ...dark, polarNight: noonElevation < 0, neverDark: false };
}

export function buildNights({ now = new Date(), sunByDate = {}, samples = [], kpBins = [], ovation = null } = {}) {
  const today = localParts(now).date;
  const dates = [];
  for (let offset = -1; offset <= 4; offset += 1) dates.push(addDays(today, offset));
  let first = today;
  for (const date of dates) {
    const bounds = nightBounds(date);
    if (!bounds) continue;
    const start = new Date(bounds.start).getTime();
    const end = new Date(bounds.end).getTime();
    if (now.getTime() < end && now.getTime() >= start - 6 * 3600000) {
      first = date;
      break;
    }
    if (now.getTime() < start) {
      first = date;
      break;
    }
  }
  const nights = [];
  for (let index = 0; index < 3; index += 1) {
    const date = addDays(first, index);
    if (isBrightSeason(date)) {
      nights.push({ date, chance: "bright", cloud: null, kp: null, activity: null, darkStart: null, darkEnd: null, bestStart: null, bestEnd: null, polarNight: false, neverDark: false });
      continue;
    }
    const bounds = nightBounds(date);
    if (!bounds) {
      nights.push({ date, chance: null, cloud: null, kp: null, activity: null, darkStart: null, darkEnd: null, bestStart: null, bestEnd: null, polarNight: false, neverDark: false });
      continue;
    }
    if (bounds.neverDark) {
      nights.push({
        date,
        chance: "bright",
        cloud: null,
        kp: null,
        activity: null,
        darkStart: null,
        darkEnd: null,
        bestStart: null,
        bestEnd: null,
        polarNight: false,
        neverDark: true,
      });
      continue;
    }
    const cloud = averageCloud(samples, bounds.start, bounds.end);
    const kp = maxKpOverlapping(kpBins, bounds.start, bounds.end);
    const activity = activityFromKp(kp);
    const window = bestWindow(samples, bounds.start, bounds.end);
    let chance = index === 0
      ? stronger(levelFromOvation(ovation?.probability), levelFromKp(kp))
      : levelFromKp(kp);
    chance = cloudPenalty(chance || "low", cloud);
    nights.push({
      date,
      chance,
      cloud,
      kp: activity?.kp ?? null,
      activity: activity?.activity ?? null,
      darkStart: bounds.start,
      darkEnd: bounds.end,
      bestStart: window.start,
      bestEnd: window.end,
      polarNight: bounds.polarNight,
      neverDark: false,
    });
  }
  return nights;
}

export function buildDays(samples, now = new Date(), count = 5) {
  const today = localParts(now).date;
  const days = [];
  for (let offset = 0; offset < count; offset += 1) {
    const date = addDays(today, offset);
    const points = (samples || []).filter((sample) => localParts(new Date(sample.time)).date === date);
    if (!points.length) continue;
    const temps = points.map((sample) => sample.temp).filter((value) => value != null);
    const winds = points.map((sample) => sample.wind).filter((value) => value != null);
    let precip = 0;
    let precipKnown = false;
    for (const sample of points) {
      if (sample.precip1 != null) {
        precip += sample.precip1;
        precipKnown = true;
      } else if (sample.precip6 != null) {
        precip += sample.precip6;
        precipKnown = true;
      }
    }
    const noon = localDateTimeToUtc(date, 12).getTime();
    const nearest = [...points].sort((a, b) => Math.abs(new Date(a.time) - noon) - Math.abs(new Date(b.time) - noon))[0];
    days.push({
      date,
      symbol: symbolKey(nearest?.symbol6 || nearest?.symbol1),
      tempMax: temps.length ? Math.round(Math.max(...temps)) : null,
      tempMin: temps.length ? Math.round(Math.min(...temps)) : null,
      wind: winds.length ? Math.round(Math.max(...winds)) : null,
      windFrom: nearest?.windFrom ?? null,
      precip: precipKnown ? Math.round(precip * 10) / 10 : null,
    });
  }
  return days;
}

export function simplifySamples(timeseries) {
  return (timeseries || []).map((entry) => ({
    time: entry.time,
    temp: entry.data?.instant?.details?.air_temperature ?? null,
    cloud: entry.data?.instant?.details?.cloud_area_fraction ?? null,
    wind: entry.data?.instant?.details?.wind_speed ?? null,
    windFrom: entry.data?.instant?.details?.wind_from_direction ?? null,
    precip1: entry.data?.next_1_hours?.details?.precipitation_amount ?? null,
    precip6: entry.data?.next_1_hours ? null : (entry.data?.next_6_hours?.details?.precipitation_amount ?? null),
    symbol1: entry.data?.next_1_hours?.summary?.symbol_code || null,
    symbol6: entry.data?.next_6_hours?.summary?.symbol_code || entry.data?.next_12_hours?.summary?.symbol_code || null,
  }));
}
