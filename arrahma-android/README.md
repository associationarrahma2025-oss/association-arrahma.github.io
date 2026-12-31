# ARRAHMA Android — version de test 0.1.0
Application Android native (Java, sans bibliothèques externes), avec interface de navigation, accès au site officiel, favoris locaux, partage, coordonnées hors connexion et écran d’erreur. Les pages sont chargées depuis le site officiel : vos publications ne sont pas dupliquées. Les liens de paiement, PDF et sites tiers s'ouvrent dans une application externe. Aucun compte, permission sensible ou collecte additionnelle dans l'APK. Les éventuels services tiers du site gardent leurs propres règles.
 
## Construction
Avec Android SDK API 35, build-tools 35.0.0, JDK et le logo public officiel dans le dossier parent :
`bash build-test.sh`.
L'APK de test est généré dans `build/ARRAHMA-test.apk`. La signature jetable de test ne convient pas à la distribution Play Store, ni aux mises à jour stables. Pour production : signature pérenne sous contrôle de l'association, AAB, tests réels et dossier Google Play. Ne conservez pas de secret dans ce dépôt.
 
## Synchronisation
La page application.html et les pages actualites.html, actions.html, inscriptions.html, documents.html, don.html restent sur le site internet officiel. L'accueil Android extrait les actualités publiées par le site : une seule publication. Aucune photo privée n'est copiée dans le dépôt public. L'application a besoin d'internet pour afficher les articles et fiches.
