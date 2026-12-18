const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const DIST_DIR = path.join(__dirname, "..", "dist");
const EXCLUDED_FILES = new Set(["readme.md"]);

function packageTarget(target) {
  const targetDir = path.join(DIST_DIR, target);
  const manifestPath = path.join(targetDir, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing manifest.json in ${targetDir}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const compactVersion = String(manifest.version).replace(/\./g, "");
  const zipName = `kick-resumer-${compactVersion}-${target}.zip`;
  const outputPath = path.join(DIST_DIR, zipName);

  const entries = fs
    .readdirSync(targetDir)
    .filter((name) => !EXCLUDED_FILES.has(name.toLowerCase()));

  if (fs.existsSync(outputPath)) {
    fs.unlinkSync(outputPath);
  }

  execFileSync("tar", ["-a", "-cf", outputPath, ...entries], { cwd: targetDir });
  console.log(`Packaged ${zipName}`);
  return outputPath;
}

if (require.main === module) {
  packageTarget("firefox");
  packageTarget("chrome");
}

module.exports = { packageTarget };
