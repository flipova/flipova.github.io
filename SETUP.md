# Réglages à faire à la main

Ce que le code et les pipelines ne font pas seuls, dans l'ordre. Une fois par environnement, sauf mention contraire. Les
valeurs vivent dans le vault de Corral, jamais dans le dépôt : la liste complète est dans [ENVIRONMENT.md](ENVIRONMENT.md).

## 1. GitHub Pages

| Réglage | Où | Sans lui |
| --- | --- | --- |
| Source | GitHub, Settings, Pages : *GitHub Actions* | la documentation n'est pas publiée |
| L'environnement `production` | Settings, Environments : si une approbation est demandée, chaque release **attend un clic** (Actions, la release, Review deployments) | la release reste « waiting » |
| `ORG_READ_TOKEN` | partagé | les bibliothèques `@flipova` ne s'installent pas |

## 2. Vérifier

`flipova.github.io` montre la version livrée, et le lien Flippa ouvre `flippa.flipova.fr`.
