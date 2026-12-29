/**
 * The day a person picked, as YYYY-MM-DD in their own time zone.
 * toISOString() would give the UTC day, which is the day before when someone
 * east of UTC picks a date at midnight.
 */
export function dateToDateString(date: Date | null) {
  if (!date) return "";

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}
