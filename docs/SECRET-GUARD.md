# Garde-fous des secrets Tifinagh

Aucun secret ne doit être ajouté au dépôt, même pour essayer. Les valeurs d’environnement restent dans le stockage de configuration serveur déjà en place. `.env.example` est une documentation avec des valeurs publiques ou des placeholders exacts, pas un fichier de configuration.

## Contrôles existants + nouveau garde

- `.gitignore` exclut les fichiers `.env` et leurs variantes ; le hook vérifie aussi qu'aucun fichier d’environnement réel/clé privée n'est forcé dans l'index.
- Le hook Husky lance `npm run check:secrets:staged` avant les contrôles qualité. Il examine les octets **staged**, pas les fichiers locaux non suivis, puis lance Gitleaks si la politique locale est respectée. Si Gitleaks n’est pas installé ou en cas d’erreur, le commit est bloqué. Installer Gitleaks depuis ses [versions officielles](https://github.com/gitleaks/gitleaks/releases) (version CI : 8.30.1) ; sur macOS Homebrew est une option.
- La CI existante exécute la politique source et le scan historique avant le build, puis vérifie le bundle `.next/static` avant le smoke. Le binaire libre est épinglé à 8.30.1 et vérifié par SHA-256 ; s’il est déjà installé à cette version, rien n'est téléchargé. Aucun compte de scanner ni service payant supplémentaire.
- Seules les trois variables `NEXT_PUBLIC_*` déjà publiques sont autorisées. Les nouvelles nécessitent une revue explicite ; ne jamais exporter les variables serveur via `next.config.env`. Le helper Blob est serveur uniquement.
- Gitleaks ne produit pas de rapport stocké ni de contenu de fichier dans les logs ; le script ne remonte que le statut et les catégories de politique, sans valeur, nom de fichier ou ligne.

## Limites

Ce garde détecte les fuites courantes, mais ne garantit pas de tout trouver (valeur arbitraire, encodée, dynamique, dépendance). Un hook local peut être contourné ; un job rouge ne bloque pas automatiquement une mise en production Vercel lancée avant la CI. Pour rendre le statut obligatoire avant fusion/déploiement, prévoir une validation séparée des règles de branche et des Deployment Checks compatibles avec le forfait. Les scans ajoutent du temps à la CI existante ; pas de frais de licence supplémentaires, consommation de minutes à mesurer.

Si un secret réel a déjà été poussé, ne pas le copier dans une conversation ni supprimer simplement la ligne : traiter la rotation/révocation et la vérification des accès comme un incident séparé.
