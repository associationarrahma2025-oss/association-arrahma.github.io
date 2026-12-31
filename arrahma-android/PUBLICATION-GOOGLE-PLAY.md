# ARRAHMA – préparation Google Play, 1.0.0

Identifiant : fr.arrahma.application ; versionCode 3 ; cible Android 16 (API 36), min Android 6 (API 23).
Source et contenus synchronisés avec le site officiel. L'APK de test 0.1.1 reste inchangé.

La CI construit un AAB `release` sans signature et un APK de QA pour l'émulateur Android 16. L'AAB non signé n'est pas encore téléversable dans Play Console. **Ne pas publier l'APK de QA.**

Avant dépôt en production :
- Compte développeur Google Play de l'association (organisation de préférence), propriétaire et vérifications.
- Créer une clé de téléversement dans un coffre sécurisé sous contrôle de l'association. Ne jamais placer la clé privée ni le mot de passe dans le dépôt, le workflow public, un mail ou le chat.
- Signer l'AAB avec cette clé via Android Studio / outils JDK et choisir Play App Signing dans la console. Choisir la clé de signature officielle via Google Play ; conserver la clé de téléversement de l'association.
- Tester le paquet signé sur une piste interne puis appliquer les exigences de test du compte.
- Déclarations App content : questionnaire sécurité des données, public cible/âge, publicité, accès des examinateurs, classification, politique de confidentialité, pays et distribution. Réponses à valider avec le responsable de traitement, notamment les données d'inscription des enfants. Ne pas déclarer « aucune donnée collectée ».
- Les mises à jour des pages du site ne requièrent pas une nouvelle version ; seules les évolutions du code natif passent par Google Play.
- Pour migrer de la bêta 0.1.1 à Play, la différence de signature peut nécessiter la désinstallation de la bêta (les favoris locaux peuvent être perdus). Prévenir les testeurs avant la migration.

## Fiche Play Store – proposition à valider
Nom : ARRAHMA
Description courte (moins de 80 caractères) : Actualités, actions, activités et inscriptions de l’association ARRAHMA.
Catégorie envisagée : Lifestyle / Social (à confirmer dans la console).
Description : ARRAHMA vous permet de suivre la vie de l'association depuis votre téléphone. Découvrez nos actions, consultez les actualités, recherchez les fiches et accédez au calendrier des activités. Les parents peuvent rejoindre le portail des inscriptions, où les demandes restent soumises à confirmation par l'équipe. Enregistrez vos fiches favorites sur votre appareil, partagez des contenus et retrouvez nos coordonnées. L'humain au cœur de nos actions, le territoire comme ressource et non comme frontière.
Contact public : associationarrahma2025@gmail.com
Site officiel : https://associationarrahma2025-oss.github.io/association-arrahma.github.io/
Confidentialité : https://associationarrahma2025-oss.github.io/association-arrahma.github.io/mentions.html#application-android
Version initiale de production : navigation, actualités et recherche synchronisées, fiches, favoris locaux et accès inscriptions.
