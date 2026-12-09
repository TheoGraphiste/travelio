# Travelio

Travelio est une première version responsive d’un carnet de voyage : carte du monde, pays visités ou à découvrir, et planificateur de séjour.

## Lancer le projet

Le site est statique et ne nécessite ni compilation ni installation. Lance un petit serveur local depuis ce dossier pour charger aussi le fichier de carte :

```sh
python3 -m http.server 8000
```

Puis visite `http://localhost:8000`.

## Publier sur GitHub Pages

1. Crée un dépôt GitHub et pousse les fichiers de ce projet à la branche `main`.
2. Dans **Settings → Pages**, choisis **Deploy from a branch**, la branche `main` et le dossier `/ (root)`.
3. Enregistre. GitHub Pages publiera le site à l’adresse indiquée dans ces paramètres.

## Ce que contient cette version

- Une interface adaptée aux écrans mobiles et ordinateurs.
- Une vraie carte politique du monde à frontières nationales, basée sur les polygones Natural Earth. Chaque pays est cliquable, coloré par statut, recherchable et zoomable. Le fichier vectoriel est fourni dans le dépôt, sans dépendance à un service de tuiles externe.
- Tous les pays commencent à l’état « pas encore exploré » ; chacun peut ensuite marquer ses pays visités et ses envies.
- Connexion et création de compte par e-mail, avec cartes et itinéraires enregistrés dans des tables privées par utilisateur.
- Un planificateur qui appelle une fonction serveur Supabase et l’API Responses d’OpenAI, avec recherche Web pour proposer un vrai itinéraire. La clé OpenAI reste côté serveur.

## Activer les comptes et le planificateur IA

Ces services nécessitent un projet Supabase et une clé API OpenAI. GitHub Pages sert le site, tandis que Supabase gère les comptes, les données privées et la fonction IA.

1. Crée un projet Supabase. Dans **SQL Editor**, exécute le contenu de [`supabase/schema.sql`](supabase/schema.sql). Les règles Row Level Security limitent chaque utilisateur à ses propres pays et voyages.
2. Dans **Project Settings → API**, copie l’URL du projet et la clé `anon`/publishable dans [`supabase-config.js`](supabase-config.js). Cette clé publique peut être dans le site ; n’y ajoute jamais une clé `service_role`.
3. Dans Supabase **Authentication → URL Configuration**, ajoute l’URL GitHub Pages du site à **Redirect URLs**. Active la confirmation d’adresse e-mail si tu souhaites vérifier les nouvelles inscriptions.
4. Dans **Edge Functions → Secrets**, ajoute `OPENAI_API_KEY` et `OPENAI_MODEL` avec une clé OpenAI et un modèle activé pour ton compte. Ne mets jamais la clé OpenAI dans GitHub, le navigateur ou `supabase-config.js`.
5. Depuis un terminal avec la CLI Supabase installée, lie le projet puis déploie la fonction :

   ```sh
   supabase login
   supabase link --project-ref TON_PROJECT_REF
   supabase functions deploy travel-plan
   ```

   La vérification JWT est activée par défaut pour la fonction ; seuls les comptes connectés peuvent demander un itinéraire.
6. Publie ensuite le dossier sur GitHub Pages. Ajoute aussi `http://localhost:8000/**` aux URL de redirection pendant le développement local.

Sans ces identifiants de projet, Travelio reste consultable en mode local, mais la création de compte, la synchronisation entre appareils et l’appel IA ne peuvent pas fonctionner. L’assistant s’appuie sur l’API Responses et son outil de recherche Web, conformément à la [documentation OpenAI](https://developers.openai.com/api/docs/guides/text).

Les frontières de la carte proviennent de [Natural Earth](https://www.naturalearthdata.com/), via le jeu GeoJSON [geo-countries](https://github.com/datasets/geo-countries). Ce jeu est généralisé pour la cartographie mondiale ; il restitue les contours et frontières à l’échelle du monde, pas les détails cadastraux ou les différends frontaliers.
