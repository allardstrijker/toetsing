# Toetsing in het hbo

Elke pagina staat als Markdown in `content/`. Bewerk het bijbehorende bestand om de tekst te wijzigen. Het bestand `paginas.json` bepaalt de volgorde, titels, afbeeldingen en inhoudsopgaven. Gebruik voor een nieuwe pagina een unieke bestandsnaam en neem die zonder extensie op als `id`. Verwijs met `?pagina=naam` of `?pagina=naam#onderwerp`. Koppen kunnen een anker krijgen met `## Onderwerp {#onderwerp}`.

De enige lezer is `index.html`. Die gebruikt lokaal opgeslagen Marked en DOMPurify. Bekijk de website lokaal met `python -m http.server`. GitHub Pages gebruikt `404.markdown` om oude adressen door te sturen.
