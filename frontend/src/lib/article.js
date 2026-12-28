/**
 * Splits the text of an article into parts: [{ kind: "heading" | "text", text } | { kind: "list", lines }].
 * "## " starts a heading, "- " a line of a list, and an empty line a new paragraph.
 */
export const articleParts = (body = "") => {
  const parts = [];
  let open = null; // the paragraph or list that the next line can still join
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) open = null;
    else if (line.startsWith("## ")) {
      parts.push({ kind: "heading", text: line.slice(3).trim() });
      open = null;
    } else if (line.startsWith("- ")) {
      if (open?.kind !== "list") parts.push((open = { kind: "list", lines: [] }));
      open.lines.push(line.slice(2).trim());
    } else if (open?.kind === "text") open.text += `\n${line}`;
    else parts.push((open = { kind: "text", text: line }));
  }
  return parts;
};
