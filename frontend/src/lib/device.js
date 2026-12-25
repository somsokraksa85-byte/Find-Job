const BROWSERS = [
  [/Edg/, "Microsoft Edge"],
  [/OPR|Opera/, "Opera"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
];
const SYSTEMS = [
  [/iPhone/, "iPhone", true],
  [/iPad/, "iPad", true],
  [/Android/, "Android", true],
  [/Windows/, "Windows", false],
  [/Mac OS/, "Mac", false],
  [/Linux/, "Linux", false],
];
const find = (list, agent) => list.find(([pattern]) => pattern.test(agent || ""));

/** Turns a browser's own description into { name: "Chrome · Windows", mobile: false }. Unknown ones have no name. */
export const readDevice = (agent) => {
  const system = find(SYSTEMS, agent);
  const name = [find(BROWSERS, agent)?.[1], system?.[1]].filter(Boolean).join(" · ");
  return { name, mobile: Boolean(system?.[2]) };
};
