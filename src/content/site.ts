/** Locale-independent data shared by both language versions. */
export const site = {
  name: "Ibrahim Stitou",
  url: "https://ibrahim-stitou.vercel.app",
  email: "stitou.brahim.stitou@gmail.com",
  phone: "+212 690 730 913",
  phoneHref: "tel:+212690730913",
  github: "https://github.com/ibrahim-stitou",
  linkedin: "https://www.linkedin.com/in/ibrahimstitou/",
} as const;

const gh = (repo: string) => `${site.github}/${repo}`;

export const repos = {
  logiflow: {
    backend: gh("logiflow-backend"),
    frontend: gh("logiflow-frontend"),
    ai: gh("logiflow-ai-service"),
    infra: gh("logiflow-infra"),
  },
  ges: {
    api: gh("car-rental-api"),
    client: gh("car-rental-client"),
  },
  evolution: gh("evolution-"),
  khwarizm: {
    source: gh("khwarizm"),
    live: "https://khwarizm-one.vercel.app",
  },
  atlas: {
    source: gh("atlas"),
    releases: gh("atlas-releases"),
  },
} as const;
