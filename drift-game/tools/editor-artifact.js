// Builds the stand-alone level editor for its own artifact: node drift-game/tools/editor-artifact.js [folder]
// (default /home/user/editor-artifact/). The folder holds index.html and editor.html (the editor), game.html (the game's
// index.html) and js/, css/, content/, editor/ as they are, so the editor's Play-test goes to game.html and back.
const fs = require("fs"),
  path = require("path");
const root = path.resolve(__dirname, "..");
const out = path.resolve(process.argv[2] || "/home/user/editor-artifact");
// copy a folder, skipping notes (.md) except the level format the editor's prompt reads
const copyDir = (from, to) => {
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, f.name),
      b = path.join(to, f.name);
    if (f.isDirectory()) copyDir(a, b);
    else if (!f.name.endsWith(".md") || f.name === "README.md") fs.copyFileSync(a, b);
  }
};
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const d of ["js", "css", "content", "editor"]) copyDir(path.join(root, d), path.join(out, d));
const editor = fs
  .readFileSync(path.join(root, "editor.html"), "utf8")
  .replace(/(<meta name="drift-game" content=")[^"]*"/, '$1game.html"');
if (!editor.includes('content="game.html"')) throw new Error("editor.html has no drift-game meta tag");
fs.writeFileSync(path.join(out, "index.html"), editor);
fs.writeFileSync(path.join(out, "editor.html"), editor);
fs.copyFileSync(path.join(root, "index.html"), path.join(out, "game.html"));
console.log("built " + out);
