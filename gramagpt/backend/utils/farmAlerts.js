// Turns a 7-day forecast into farming alerts. Each alert is a code the frontend
// translates, plus the day and value that triggered it.
const kharifMonths = new Set([6, 7, 8, 9, 10]);

export function computeFarmAlerts(forecast, month = new Date().getMonth() + 1) {
  const days = forecast?.daily || [];
  if (!days.length) return [];
  const alerts = [];
  const rain = (day) => day.rainMillimeters ?? 0;

  const heavy = days.find((day) => rain(day) >= 50);
  if (heavy) alerts.push({ code: "heavyRain", level: "danger", date: heavy.date, value: rain(heavy) });

  const soon = days.slice(0, 2);
  const rainSoon = soon.find((day) => rain(day) >= 5 || (day.rainChancePercent ?? 0) >= 70);
  if (rainSoon) {
    alerts.push({ code: "sprayDelay", level: "warning", date: rainSoon.date, value: rain(rainSoon) });
  } else if (soon.every((day) => rain(day) < 1 && (day.maxWindKmh ?? 0) < 20)) {
    alerts.push({ code: "goodSprayWindow", level: "good", date: soon[0].date, value: null });
  }

  const weekRain = days.reduce((total, day) => total + rain(day), 0);
  if (weekRain < 2 && kharifMonths.has(month)) {
    alerts.push({ code: "drySpell", level: "warning", date: days[0].date, value: Math.round(weekRain * 10) / 10 });
  }

  const hot = days.find((day) => (day.maxCelsius ?? -Infinity) >= 38);
  if (hot) alerts.push({ code: "heat", level: "warning", date: hot.date, value: hot.maxCelsius });

  const cold = days.find((day) => (day.minCelsius ?? Infinity) <= 10);
  if (cold) alerts.push({ code: "cold", level: "warning", date: cold.date, value: cold.minCelsius });

  const windy = days.find((day) => (day.maxWindKmh ?? 0) >= 40);
  if (windy) alerts.push({ code: "strongWind", level: "warning", date: windy.date, value: windy.maxWindKmh });

  const humid = (forecast.current?.relativeHumidity ?? 0) >= 85;
  if (humid && days.slice(0, 3).some((day) => rain(day) >= 2)) {
    alerts.push({ code: "fungalRisk", level: "info", date: days[0].date, value: forecast.current.relativeHumidity });
  }

  return alerts;
}
