# Travelio

Travelio est une application web de carnet de voyage publiée sur GitHub Pages. Elle permet de colorer les pays visités ou à découvrir, de créer un compte dans l’application et de conserver ses voyages dans Firebase.

## Services

- Firebase Authentication (e-mail et mot de passe) pour les comptes.
- Cloud Firestore, base `travelio` située à Paris (`europe-west9`), pour les pays et les itinéraires privés.
- Un guide de voyage intégré qui assemble une proposition d’itinéraire selon la destination, la durée, le budget et les centres d’intérêt. Il fonctionne sans service IA externe, compte tiers, clé API ou facturation. Les suggestions sont indicatives et ne remplacent pas la vérification des tarifs et horaires.
- GitHub Pages pour héberger le site statique.

La configuration publique Firebase est dans `firebase-config.js`. Elle identifie le projet, mais ne contient pas de secret administrateur. Les règles `firestore.rules` limitent chaque utilisateur à ses propres documents.

## Développement local

Depuis la racine du projet, démarre un serveur HTTP local (par exemple l’extension Live Server de VS Code). Ouvrir directement `index.html` en `file://` ne permet pas de charger les modules JavaScript Firebase.

Les changements poussés sur la branche publiée par GitHub Pages sont déployés automatiquement.
