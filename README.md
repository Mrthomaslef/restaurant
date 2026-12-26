# Resto & Ciné

Application web (PWA) de sorties. **Tout le contenu est chiffré** (AES-GCM 256, PBKDF2-SHA256 600 000 itérations) : aucune adresse, date, garde, coordonnée ni nom en clair dans ce dépôt public.

- `node scripts/construire.mjs` fabrique `index.html`, `sw.js` et `app.enc.bin` à partir de la source privée, hors du dépôt. Ne jamais modifier ces trois fichiers à la main.
- L'agenda n'est pas recopié : l'app lit la version chiffrée de l'Agenda Famille, sur le téléphone.
- Mot de passe : une seule fois par téléphone.
- Messages d'enregistrement : neutres, sans lieu, date ni nom.
