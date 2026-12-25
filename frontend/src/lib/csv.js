// Quotes every text, and stops Excel from running text that starts like a formula
const cell = (value) => {
  if (typeof value === "number") return value;
  const text = String(value ?? "");
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

/** Saves rows (arrays, the first one with the titles) as a file for Excel */
export const downloadCsv = (name, rows) => {
  // The first character tells Excel that the file is UTF-8, so Khmer shows correctly
  const file = new Blob(["\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `${name}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
