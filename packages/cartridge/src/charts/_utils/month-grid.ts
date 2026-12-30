/** The weeks of a "YYYY-MM" month, from Sunday unless `start` says another day. Days outside the month are null. */
export function monthGrid(month: string, start = 0): (string | null)[][] {
  const [year = 1970, m = 1] = month.split("-").map(Number);
  const lead = (new Date(year, m - 1, 1).getDay() - start + 7) % 7;
  const days = new Date(year, m, 0).getDate();
  const cells = Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => {
    const day = i - lead + 1;
    return day >= 1 && day <= days ? `${month}-${String(day).padStart(2, "0")}` : null;
  });
  return Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );
}
