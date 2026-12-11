# Manage My OpenSpace

Le frontend Vue affiche une carte isométrique de l'openspace, composée d'une grille et de mobilier indépendant. Sélectionnez un élément à la souris, au toucher ou au clavier pour l'inspecter. Le bouton « Agrandir la carte » permet de voir les détails ; la carte agrandie défile horizontalement.

La carte est actuellement statique : elle ne représente pas encore l'état d'une partie et ne permet pas de déplacer ou d'acheter du mobilier.

Le bouton « Personnes » ouvre la liste des employés et des candidats. L'équipe est limitée au nombre de bureaux disponibles. Après un licenciement, la personne redevient candidate au bout de cinq minutes réelles, même si le jeu est fermé entre-temps. L'équipe est sauvegardée dans le stockage local du navigateur ; elle n'est pas partagée entre appareils ni sauvegardée dans l'API.

Un symbole vert signale les bureaux occupés. Ils sont marqués dans l'ordre de la carte selon l'effectif, sans attribution individuelle à un employé.

Depuis la racine du dépôt :

```sh
npm run dev --workspace managemyopenspaceui
```

Pour tester les règles de gestion du personnel avec Node.js 24 :

```sh
node --test apps/ManageMyOpenSpaceUI/tests/people.test.mjs
```
