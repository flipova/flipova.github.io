<!-- corral:section:start id="cover" type="cover" locked="true" order="0" after="" -->
**PRÉSENTATION DU PROJET**

**Page d’accueil du projet**

Site web public

**Informations**

|                        |                                     |
|------------------------|-------------------------------------|
| **Titre du document**  | <!--auto:doc.title-->Portail développeur, présentation<!--/auto--> |
| **Version**            | <!--auto:doc.version-->0.2<!--/auto--> |
| **Date de mise à jour** | <!--auto:doc.date-->01/01/2027<!--/auto--> |

<!-- corral:section:end id="cover" -->

<!-- corral:section:start id="sec-1" type="section" title="En bref" level="1" order="1" after="cover" -->
# 1. En bref

Le portail public des développeurs : les projets ouverts de Flipova, comment les installer, leurs versions, et la référence de l'API. Adresse : https://flipova.github.io. Ce document complète et met à jour les documents 0.1 du dépôt.
<!-- corral:section:end id="sec-1" -->

<!-- corral:section:start id="sec-2" type="section" title="Fonctionnalités" level="1" order="2" after="sec-1" -->
# 2. Fonctionnalités

| **Fonctionnalité** | **Ce que ça apporte** |
|---|---|
| Projets ouverts | Corral et Foundation : installation, code, documentation, dernières versions lues sur npm |
| Sites et services | ce qui est public autour des outils |
| Référence de l'API | guides et routes, construits depuis flipova.api, avec des exemples en curl, JavaScript et Python |
| Langues | français, anglais, espagnol pour les pages ; les guides de l'API sont en français |
<!-- corral:section:end id="sec-2" -->

<!-- corral:section:start id="sec-3" type="section" title="Installation rapide" level="1" order="3" after="sec-2" -->
# 3. Installation rapide

```bash
npm ci
npm run dev     # http://localhost:5173
npm test
```
<!-- corral:section:end id="sec-3" -->

<!-- corral:section:start id="sec-4" type="section" title="Exemple" level="1" order="4" after="sec-3" -->
# 4. Exemple

Ajouter un outil : un bloc dans `links.yaml`, son nom et son résumé dans `@flipova/languages` (surface `developers`, trois langues), puis `npm test`, qui refuse un outil sans texte ou une adresse sans https.
<!-- corral:section:end id="sec-4" -->

<!-- corral:section:start id="sec-5" type="section" title="Architecture" level="1" order="5" after="sec-4" -->
# 5. Architecture

| **Où** | **Ce qu'on y trouve** |
|---|---|
| `links.yaml` | projets, services, adresses, commandes |
| `src/` | les pages ; `src/api-reference/` la référence de l'API |
| `api-reference/` | la copie de la référence, quand l'API n'est pas joignable au build |
<!-- corral:section:end id="sec-5" -->

<!-- corral:section:start id="sec-6" type="section" title="Données et sécurité" level="1" order="6" after="sec-5" -->
# 6. Données et sécurité

- **Rien de privé** : un test refuse une adresse ou un nom interne.
- **Aucun compte, aucune mesure.** Le choix de la langue reste dans le navigateur.
<!-- corral:section:end id="sec-6" -->

<!-- corral:section:start id="sec-7" type="section" title="Réglages" level="1" order="7" after="sec-6" -->
# 7. Réglages

Aucune variable d'environnement n'est nécessaire à l'utilisation.
<!-- corral:section:end id="sec-7" -->

<!-- corral:section:start id="sec-8" type="section" title="Exploitation" level="1" order="8" after="sec-7" -->
# 8. Exploitation

- Un tag stable construit le site et le publie sur GitHub Pages après l'accord de l'environnement `production`.
<!-- corral:section:end id="sec-8" -->

<!-- corral:section:start id="sec-9" type="section" title="Limites connues" level="1" order="9" after="sec-8" -->
# 9. Limites connues

- La liste des versions se lit sur npm à l'ouverture : sans réponse, la page renvoie vers GitHub.
<!-- corral:section:end id="sec-9" -->

<!-- corral:section:start id="sec-10" type="section" title="Compatibilité" level="1" order="10" after="sec-9" -->
# 10. Compatibilité

| **Environnement** | **Versions prises en charge** |
|---|---|
| Navigateurs | Chrome, Edge, Firefox, Safari récents |
| Node.js (développement) | 22 et plus |
<!-- corral:section:end id="sec-10" -->

<!-- corral:section:start id="sec-11" type="section" title="Pour aller plus loin" level="1" order="11" after="sec-10" -->
# 11. Pour aller plus loin

- Code source : https://github.com/flipova/flipova.github.io
- Signaler un problème : https://github.com/flipova/flipova.github.io/issues
- Démarrage : README.md du dépôt ; réglages à faire une fois : SETUP.md
- Variables d'environnement : ENVIRONMENT.md
- Coûts et plan d'affaires de l'écosystème : FLP-BIZ-001 (dépôt flipova)
<!-- corral:section:end id="sec-11" -->

<!-- corral:section:start id="sec-12" type="section" title="Licence et contact" level="1" order="12" after="sec-11" -->
# 12. Licence et contact

Licence : MIT, voir LICENSE.

Contact : la page Contact de flipova.fr.
<!-- corral:section:end id="sec-12" -->
