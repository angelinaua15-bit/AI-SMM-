const MONTHS: Record<string, number> = {
  січ: 1, лют: 2, бер: 3, кві: 4, тра: 5, чер: 6, лип: 7, сер: 8, вер: 9, жов: 10, лис: 11, гру: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Turns the AI's day labels into a date: "Пн, 21.12", "21.12.2026", "2026-12-21", "21 грудня".
 * Without a year, picks the nearest upcoming occurrence (a date far in the past rolls to next year).
 */
export function parseDay(label: string, today = new Date()): string | null {
  const s = label.trim().toLowerCase();
  const iso = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${pad(+iso[2])}-${pad(+iso[3])}`;

  let day: number | undefined;
  let month: number | undefined;
  let year: number | undefined;
  const dm = s.match(/(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?/);
  if (dm) {
    day = +dm[1];
    month = +dm[2];
    if (dm[3]) year = dm[3].length === 2 ? 2000 + +dm[3] : +dm[3];
  } else {
    const named = s.match(/(\d{1,2})\s+([a-zа-яіїєґ]{3,})/);
    if (named) {
      day = +named[1];
      month = MONTHS[named[2].slice(0, 3)];
    }
  }
  if (!day || !month || month > 12 || day > 31) return null;
  if (!year) {
    year = today.getFullYear();
    const candidate = new Date(year, month - 1, day);
    if (candidate.getTime() < today.getTime() - 60 * 864e5) year += 1;
  }
  const d = new Date(year, month - 1, day);
  if (d.getMonth() !== month - 1) return null;
  return isoDate(d);
}
