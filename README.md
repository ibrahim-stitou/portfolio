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
| `public/projects/` | Captures optimisées (WebP, 720 px et 1600 px) |

Le thème sombre est appliqué par défaut. Le choix de l'utilisateur est enregistré dans `localStorage`, et un script en ligne l'applique avant l'affichage pour éviter le flash de thème.

## Déploiement (Vercel)

1. Pousser le dépôt sur GitHub, puis l'importer dans Vercel (framework détecté : Next.js).
2. Si l'URL finale n'est pas `https://ibrahim-stitou.vercel.app`, la changer dans `src/content/site.ts`, `public/robots.txt` et `public/sitemap.xml`.

Le dossier `out/` peut aussi être déposé tel quel sur Netlify, GitHub Pages ou n'importe quel hébergement statique.
