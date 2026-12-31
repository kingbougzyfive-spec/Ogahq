/** Quotes every cell and defuses spreadsheet formulas. */
export const csv = (rows: string[][]) =>
  rows.map((r) => r.map((c) => `"${(/^[=+\-@\t\r]/.test(c) ? "'" + c : c).replaceAll('"', '""')}"`).join(",")).join("\r\n");
