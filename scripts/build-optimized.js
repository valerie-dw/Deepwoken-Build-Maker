const fs = require("node:fs");
const path = require("node:path");
const { minify } = require("terser");
const CleanCSS = require("clean-css");

const root = process.cwd();
const files = [
  ["js/ui_helpers.js", "js/ui_helpers.min.js"],
  ["js/talents.js", "js/talents.min.js"],
  ["js/app.js", "js/app.min.js"]
];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}
function write(rel, content) {
  const target = path.join(root, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

(async () => {
  const backupRoot = "source-backup";
  function backup(rel) {
    const target = path.join(root, backupRoot, rel);
    if (!fs.existsSync(target)) write(path.join(backupRoot, rel), read(rel));
  }
  for (const [source] of files) backup(source);
  backup("css/style.css");
  backup("index.html");

  for (const [source, target] of files) {
    const result = await minify(read(source), {
      compress: true,
      mangle: true,
      format: { comments: false }
    });
    if (!result.code) throw new Error("Terser produced no output for " + source);
    write(target, result.code + "\n");
    console.log(source + ": " + read(source).length + " -> " + result.code.length + " bytes");
  }

  const cssResult = new CleanCSS({ level: 2 }).minify(read("css/style.css"));
  if (cssResult.errors.length) throw new Error(cssResult.errors.join("\n"));
  write("css/style.min.css", cssResult.styles + "\n");
  console.log("css/style.css: " + read("css/style.css").length + " -> " + cssResult.styles.length + " bytes");

  let html = read("index.html");
  for (const [source, target] of files) html = html.replaceAll(source, target);
  html = html.replaceAll("css/style.css", "css/style.min.css");
  write("index.html", html);
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
