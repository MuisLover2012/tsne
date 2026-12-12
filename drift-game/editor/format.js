// ===== editor: turning level data into level-file text, and a few plain-data helpers =====
// The text matches the style of content/levels/*.js: unquoted keys, short arrays on one line, angles as PI fractions.
const EDITOR = {};
(() => {
  const WIDTH = 130;
  // a deep copy of plain data (JSON shapes only), which also un-shares objects that two setups pointed at
  EDITOR.clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  // do two pieces of plain data hold the same things, in the same key order
  EDITOR.deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // the angle k eighths of a half turn, as the source text and the exact value that text evaluates to
  EDITOR.angleOf = k => {
    const g = (a, b) => (b ? g(b, a % b) : a),
      d0 = g(Math.abs(k), 8),
      n = k / d0,
      d = 8 / d0,
      s = Math.abs(n);
    const body = d === 1 ? (s === 1 ? "PI" : `${s} * PI`) : s === 1 ? `PI / ${d}` : `(${s} * PI) / ${d}`;
    const text = (n < 0 ? "-" : "") + body;
    return { text, value: new Function("PI", `return ${text}`)(Math.PI) };
  };
  // how far a value is from a whole number of eighths of a half turn (0 when it is one, to the last bit)
  EDITOR.eighths = v => {
    const k = Math.round(v / (Math.PI / 8));
    return k !== 0 && Math.abs(k) <= 32 && EDITOR.angleOf(k).value === v ? k : null;
  };
  // a number as source text: an angle that is a multiple of PI/8 reads as a PI fraction
  const num = v => {
    if (!Number.isFinite(v) || Number.isInteger(v) || Math.abs(v) < 0.3) return String(v);
    const k = EDITOR.eighths(v);
    return k === null ? String(v) : EDITOR.angleOf(k).text;
  };
  const keyText = k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
  const entries = o => Object.entries(o).filter(([, v]) => v !== undefined);
  const isBox = v => v !== null && typeof v === "object";
  const size = v => (Array.isArray(v) ? v.length : entries(v).length);
  // prettier's rule: an array of several arrays (or several objects) always gets a line each
  const forced = v =>
    Array.isArray(v) &&
    v.length > 1 &&
    (v.every(e => Array.isArray(e) && e.length > 1) || v.every(e => isBox(e) && !Array.isArray(e) && size(e) > 1));
  // a value on one line, or null if it has to break
  const flat = v => {
    if (!isBox(v)) return typeof v === "number" ? num(v) : JSON.stringify(v);
    if (forced(v)) return null;
    const parts = Array.isArray(v) ? v.map(flat) : entries(v).map(([k, e]) => ({ k, e: flat(e) }));
    if (parts.some(p => p === null || (p.k !== undefined && p.e === null))) return null;
    if (Array.isArray(v)) return "[" + parts.join(", ") + "]";
    return parts.length ? "{ " + parts.map(p => `${keyText(p.k)}: ${p.e}`).join(", ") + " }" : "{}";
  };
  // a box laid out one item to a line
  const broken = (v, ind) => {
    const pad = " ".repeat(ind + 2),
      close = " ".repeat(ind) + (Array.isArray(v) ? "]" : "}");
    if (Array.isArray(v)) return "[\n" + v.map(e => pad + fmt(e, ind + 2, ind + 2) + ",\n").join("") + close;
    return (
      "{\n" +
      entries(v)
        .map(([k, e]) => pad + keyText(k) + ": " + fmt(e, ind + 2, ind + 2 + keyText(k).length + 2) + ",\n")
        .join("") +
      close
    );
  };
  // a value starting at column col, indented ind
  const fmt = (v, ind, col) => {
    const one = flat(v);
    return one !== null && col + one.length < WIDTH ? one : isBox(v) ? broken(v, ind) : one;
  };
  // the text of a level file for one level's data
  EDITOR.exportText = level =>
    `// ===== Level: ${level.name} =====\n` +
    `// Made in the level editor (editor.html). Only data lives here; the format is in content/README.md.\n` +
    `(() => {\n  addLevel(${broken(level, 2)});\n})();\n`;
  // the data a level text holds, found by running it with a stub addLevel (null if it does not run)
  EDITOR.parseText = text => {
    let got = null;
    try {
      new Function("addLevel", "PI", text)(d => (got = d), Math.PI);
    } catch (e) {
      return null;
    }
    return got;
  };
})();
