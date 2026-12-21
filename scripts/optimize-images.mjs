// Converts the project screenshots into lightweight WebP files and renders the
// Open Graph image. Run with `npm run images` (sources live outside this repo).
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const LOGIFLOW = "C:/laragon/www/LogiFlow/logiflow-repport/figures";
const GES = "C:/laragon/www/GES-CARS-2026/documentation/captures-ecran";
const KHWARIZM = "C:/Users/lenovo/structuraflow/docs/assets";
const ATLAS = "C:/Users/lenovo/lumen/docs/assets";
const OUT = path.resolve("public/projects");

const sources = {
  khwarizm: ["guided", "code", "predict", "mobile", "duel", "light"].map((n) => [n, `${KHWARIZM}/screenshot-${n}.png`]),
  logiflow: [
    ["dashboard", `${LOGIFLOW}/screenshots/03-tableau-de-bord.png`],
    ["voyages", `${LOGIFLOW}/screenshots/07-liste-voyages.png`],
    ["copilote", `${LOGIFLOW}/screenshots/11-copilote.png`],
    ["planification", `${LOGIFLOW}/screenshots/12-planification-ia.png`],
    ["maintenance", `${LOGIFLOW}/screenshots/10-maintenance.png`],
    ["infra-aws", `${LOGIFLOW}/out/infra-aws.png`],
  ],
  ges: [
    ["dashboard", `${GES}/02-tableau-de-bord/01-tableau-de-bord.png`],
    ["calendrier", `${GES}/06-reservations/02-calendrier.png`],
    ["vehicule", `${GES}/04-vehicules/02-detail-vehicule.png`],
    ["facture", `${GES}/07-facturation/02-detail-facture.png`],
    ["permissions", `${GES}/14-utilisateurs-roles/04-permissions-role.png`],
    ["dark", `${GES}/02-tableau-de-bord/04-tableau-de-bord-theme-sombre.png`],
  ],
  atlas: [
    ["claude", `${ATLAS}/screenshot-claude.png`],
    ["git", `${ATLAS}/screenshot-git.png`],
    ["debug", `${ATLAS}/screenshot-debug.png`],
    ["palette", `${ATLAS}/screenshot-palette.png`],
    ["light", `${ATLAS}/screenshot-light.png`],
    ["welcome", `${ATLAS}/screenshot-welcome.png`],
  ],
};

for (const [project, files] of Object.entries(sources)) {
  const dir = path.join(OUT, project);
  await mkdir(dir, { recursive: true });
  for (const [name, src] of files) {
    const base = sharp(src).flatten({ background: "#ffffff" });
    await base
      .clone()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(dir, `${name}.webp`));
    await base
      .clone()
      .resize({ width: 720, withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(path.join(dir, `${name}-sm.webp`));
    const meta = await sharp(path.join(dir, `${name}.webp`)).metadata();
    console.log(`${project}/${name}.webp ${meta.width}x${meta.height}`);
  }
}

// Open Graph image (1200x630)
const og = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#1c2230" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#0a0d12"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="80" y="80" width="10" height="470" fill="#34d399"/>
  <text x="130" y="150" font-family="Consolas, monospace" font-size="28" fill="#34d399">~/portfolio $ whoami</text>
  <text x="130" y="270" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="92" fill="#f1f5f9">Ibrahim Stitou</text>
  <text x="130" y="345" font-family="Segoe UI, Arial, sans-serif" font-size="40" fill="#cbd5e1">Développeur Full Stack &amp; DevOps · IA / Data</text>
  <text x="130" y="430" font-family="Consolas, monospace" font-size="26" fill="#94a3b8">Java · Spring Boot · Angular · Python · AWS · Terraform · Kubernetes</text>
  <text x="130" y="520" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#f1f5f9">Stage PFE · à partir de février 2027 · Tanger → France / Europe</text>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(path.resolve("public/og.png"));
console.log("public/og.png");
