export function guatemalaDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guatemala",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function saturdayDistance(lastDate: Date | null, now = new Date()) {
  if (!lastDate) return 999;
  const start = new Date(lastDate);
  const current = new Date(now);
  let count = 0;
  const cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);
  current.setHours(0, 0, 0, 0);
  while (cursor < current) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() === 6) count++;
  }
  return count;
}
