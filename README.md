# Ibrahim Stitou: portfolio

Site personnel en une page, bilingue (FR sur `/`, EN sur `/en/`), généré en statique.

**Stack** : Next.js 16 (App Router, `output: "export"`), React 19, TypeScript, Tailwind CSS 4, Lucide.
Aucune autre dépendance d'exécution : les animations utilisent un `IntersectionObserver` partagé et des transitions CSS.

## Commandes

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # site statique dans out/
npm run lint     # vérification TypeScript
npm run images   # régénère les WebP des captures et public/og.png (sources dans C:/laragon/www)
```

## Organisation

| Chemin | Rôle |
|---|---|
| `src/content/fr.ts`, `en.ts` | Tout le texte du site, typé par `types.ts` : les deux langues ont exactement la même structure |
| `src/content/site.ts` | Données communes (contact, liens, dépôts GitHub, URL du site) |
| `src/app/(fr)`, `src/app/(en)/en` | Deux layouts racine, pour un `<html lang>` correct sur chaque langue |
| `src/components/` | Sections, galerie de captures avec visionneuse (`<dialog>` natif), en-tête, thème |
| `public/cv/` | CV PDF (FR et EN) |
| `public/film/` | Film de présentation (FR et EN) : 1080p à 60 i/s pour ordinateur, 720p pour téléphone, vignettes et affiches |
| `public/projects/` | Captures optimisées (WebP, 720 px et 1600 px) |

Le thème sombre est appliqué par défaut. Le choix de l'utilisateur est enregistré dans `localStorage`, et un script en ligne l'applique avant l'affichage pour éviter le flash de thème.

## Le film de présentation

La photo du hero est la porte du film : au clic, elle éclate en 40 000 points (WebGL, `src/lib/points.ts`) qui deviennent la première image. À la fin, la dernière image se défait et reforme la photo.

- `src/content/film.ts` : chapitres, minutages, section de la page liée à chaque chapitre.
- `src/components/Cinema.tsx` : lecteur (frise par chapitre, bascule FR/EN au même instant, lien vers la section) et repères « 0:34 dans le film ».
- `src/components/FilmPortrait.tsx` : portrait en points sous le curseur.
- Accès : clic sur la photo, touche `F`, commande `film` du terminal, palette, ou lien direct [`/#film`](https://ibrahim-stitou.vercel.app/#film) (`/#film=34` démarre à 34 s).

## Déploiement (Vercel)

1. Pousser le dépôt sur GitHub, puis l'importer dans Vercel (framework détecté : Next.js).
2. Si l'URL finale n'est pas `https://ibrahim-stitou.vercel.app`, la changer dans `src/content/site.ts`, `public/robots.txt` et `public/sitemap.xml`.

Le dossier `out/` peut aussi être déposé tel quel sur Netlify, GitHub Pages ou n'importe quel hébergement statique.
