const START_TIME = "2021-05-15T00:00:00+08:00";
const FIXED_TZ_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const SECOND_MS = 1000;

const lineYearMonthDay = document.getElementById("timer-line-1");
const lineHourMinuteSecond = document.getElementById("timer-line-2");
const lineMilliseconds = document.getElementById("timer-line-3");

const startTimestamp = Date.parse(START_TIME);

function pad(value, length) {
  return String(value).padStart(length, "0");
}

function toFixedZoneDate(timestamp) {
  return new Date(timestamp + FIXED_TZ_OFFSET_MS);
}

function getDaysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function fromFixedZoneParts(parts) {
  return Date.UTC(
    parts.year,
    parts.month,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    parts.millisecond
  ) - FIXED_TZ_OFFSET_MS;
}

function extractFixedZoneParts(timestamp) {
  const zonedDate = toFixedZoneDate(timestamp);

  return {
    year: zonedDate.getUTCFullYear(),
    month: zonedDate.getUTCMonth(),
    day: zonedDate.getUTCDate(),
    hour: zonedDate.getUTCHours(),
    minute: zonedDate.getUTCMinutes(),
    second: zonedDate.getUTCSeconds(),
    millisecond: zonedDate.getUTCMilliseconds()
  };
}

function addFixedZoneYears(timestamp, amount) {
  const parts = extractFixedZoneParts(timestamp);
  const targetYear = parts.year + amount;
  const targetDay = Math.min(parts.day, getDaysInMonth(targetYear, parts.month));

  return fromFixedZoneParts({
    ...parts,
    year: targetYear,
    day: targetDay
  });
}

function addFixedZoneMonths(timestamp, amount) {
  const parts = extractFixedZoneParts(timestamp);
  const totalMonths = parts.year * 12 + parts.month + amount;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const targetDay = Math.min(parts.day, getDaysInMonth(targetYear, targetMonth));

  return fromFixedZoneParts({
    ...parts,
    year: targetYear,
    month: targetMonth,
    day: targetDay
  });
}

function calculateElapsed(nowTimestamp) {
  const safeNow = Math.max(nowTimestamp, startTimestamp);
  const startParts = extractFixedZoneParts(startTimestamp);
  const nowParts = extractFixedZoneParts(safeNow);

  let years = Math.max(0, nowParts.year - startParts.year);
  let cursor = addFixedZoneYears(startTimestamp, years);

  if (cursor > safeNow) {
    years -= 1;
    cursor = addFixedZoneYears(startTimestamp, years);
  }

  let months = 0;

  while (months < 12) {
    const nextMonth = addFixedZoneMonths(cursor, 1);
    if (nextMonth > safeNow) {
      break;
    }
    cursor = nextMonth;
    months += 1;
  }

  let remaining = safeNow - cursor;

  const days = Math.floor(remaining / DAY_MS);
  remaining -= days * DAY_MS;

  const hours = Math.floor(remaining / HOUR_MS);
  remaining -= hours * HOUR_MS;

  const minutes = Math.floor(remaining / MINUTE_MS);
  remaining -= minutes * MINUTE_MS;

  const seconds = Math.floor(remaining / SECOND_MS);
  remaining -= seconds * SECOND_MS;

  const milliseconds = remaining;

  return {
    years,
    months,
    days,
    hours,
    minutes,
    seconds,
    milliseconds
  };
}

function renderTimer() {
  const elapsed = calculateElapsed(Date.now());

  lineYearMonthDay.textContent =
    `${elapsed.years}\u5e74 ${pad(elapsed.months, 2)}\u6708 ${pad(elapsed.days, 2)}\u65e5`;
  lineHourMinuteSecond.textContent =
    `${pad(elapsed.hours, 2)}\u65f6 ${pad(elapsed.minutes, 2)}\u5206 ${pad(elapsed.seconds, 2)}\u79d2`;
  lineMilliseconds.textContent = `${pad(elapsed.milliseconds, 3)}\u6beb\u79d2`;

  window.requestAnimationFrame(renderTimer);
}

renderTimer();
