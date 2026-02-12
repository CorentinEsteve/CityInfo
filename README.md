# CityInfo – Données des villes de France

CityInfo est une application web qui permet d'explorer, comparer et analyser plus de **32 000 communes françaises** à partir de données publiques (principalement l’Insee, 2020–2023).  
Le site public est disponible sur `https://cityinfo.fr`.

L’objectif est d’offrir une vue synthétique et visuelle sur :

- la démographie et la répartition par âge,
- le marché de l’emploi et le chômage,
- le niveau d’éducation,
- les conditions de transport / mobilité,
- des indicateurs complémentaires (météo, logements, santé, tourisme, produits AOP, etc.),
- ainsi qu’un **CityScore** global par ville.

---

## Sommaire

- [Architecture générale](#architecture-générale)
- [Fonctionnalités principales](#fonctionnalités-principales)
- [Stack technique](#stack-technique)
- [Structure du dépôt](#structure-du-dépôt)
- [Démarrage rapide](#démarrage-rapide)
  - [Front-end (Vite)](#front-end-vite)
  - [Pipeline de données (Python)](#pipeline-de-données-python)
- [CityScore et méthodologie de scoring](#cityscore-et-méthodologie-de-scoring)
- [Sources de données](#sources-de-données)
- [Déploiement](#déploiement)
- [Limitations et pistes d’amélioration](#limitations-et-pistes-damélioration)
- [Auteur](#auteur)

---

## Architecture générale

Le projet est composé de deux grandes briques :

1. **Front-end web** (dossier `villes-de-france-v2/front-end`)  
   - Application monopage (SPA) en JavaScript moderne, packagée avec **Vite**.  
   - Consomme une **API Data MongoDB Atlas** (Data API + Realm) qui expose les villes et leurs indicateurs.

2. **Pipeline de données** (dossier `python_data`)  
   - Scripts et notebooks **Python / pandas** pour fusionner les jeux de données bruts (Insee, météo, AOP, etc.).  
   - Calcule les scores de chaque ville (`Transports`, `Emploi`, `Age`, `Education`, puis `CityScore` global) et génère un CSV final importé dans MongoDB.

Le dépôt **ne contient pas** le backend MongoDB/Realm lui‑même : seules les URLs d’API (Data API + fonctions Realm) sont appelées côté front-end.

---

## Fonctionnalités principales

- **Recherche de ville**
  - Barre de recherche temps réel sur la page d’accueil.
  - Affichage de la carte de France et des cartes de villes correspondantes.

- **Fiche ville détaillée**
  - URL dédiée : `/city/{NomDeVille}` (par ex. `/city/Paris`).
  - Indicateurs clés : population, densité, salaires, emploi, répartition par âge, éducation, logements, santé, tourisme, météo, produits AOP, etc.
  - Cartographie avec **Leaflet** (position géographique).
  - Graphiques avec **Chart.js** pour visualiser les scores et séries temporelles.

- **Comparaison de villes**
  - Bouton *« Comparer avec une autre ville »* ouvrant un popup de recherche.
  - URL de comparaison : `/city/{VilleA}-vs-{VilleB}`.
  - Tableau comparatif des scores et indicateurs clés.

- **Villes en vedette & ville aléatoire**
  - Vue des villes mises en avant (fort CityScore / population, etc.).
  - Page *« Ville au hasard »* pour découvrir une commune aléatoire.

- **SEO & tracking**
  - Balises méta complètes (`title`, `description`, `keywords`, `canonical`).
  - Fichiers `robots.txt` et `sitemap.xml`.
  - Intégration de **Google Analytics** (gtag, ID `G-NYY9D955EY`).

L’interface est actuellement **100 % en français**.

---

## Stack technique

**Front-end**

- JavaScript moderne (ES modules)
- [Vite](https://vitejs.dev/) pour le bundling et le serveur de dev
- **Leaflet** pour les cartes interactives
- **Chart.js** pour les graphiques
- **Font Awesome** pour les icônes
- **Realm Web SDK** (MongoDB Realm) pour certaines données entreprises

**Données & backend (hors dépôt)**

- **MongoDB Atlas** + **Atlas Data API** comme couche d’API REST.
- Fonctions **MongoDB Realm** (ex. `fetchBusiness`) pour certains endpoints spécifiques.

**Pipeline de données**

- Python 3.x
- `pandas`
- Jupyter Notebook pour l’exploration (`city-data-analyse.ipynb`).

---

## Structure du dépôt

```text
villes-de-france/
├── python_data/                     # Pipeline de préparation de données
│   ├── script.py                    # Calcule les scores et génère merged_data_with_score.csv
│   ├── city-data-analyse.ipynb      # Notebook d’analyse et de prototypage
│   ├── merged_data.csv              # Données fusionnées d’entrée (non suivies ici si volumineuses)
│   └── ...                          # Fichiers INSEE / météo / AOP bruts & anciens
│
└── villes-de-france-v2/
    └── front-end/                   # Application web CityInfo
        ├── index.html               # Entrée principale, SEO, balises meta
        ├── main.js                  # Point d’entrée JS, routing client
        ├── components/              # Composants UI (comparaison, popups, tableaux, etc.)
        ├── views/                   # Vues haut niveau (liste, détail, vedettes, aléatoire)
        ├── utils/                   # Fonctions utilitaires (fetch API, navigation, meta, images…)
        ├── integration/             # Intégrations Leaflet / Chart.js
        ├── public/                  # Assets statiques (logo, fonts Montserrat, etc.)
        ├── package.json             # Config du projet front-end (Vite)
        └── package-lock.json
```

---

## Démarrage rapide

### Prérequis

- **Node.js** ≥ 18 (recommandé) et `npm`
- **Python** ≥ 3.8 (pour le pipeline de données)

---

### Front-end (Vite)

Depuis la racine du projet :

```bash
cd villes-de-france-v2/front-end
npm install
```

#### Lancer le serveur de développement

```bash
npm run dev
```

Par défaut, Vite démarre sur `http://localhost:5173` (ou un autre port libre).  
L’application consomme directement les endpoints publics de MongoDB Atlas (aucun backend local n’est nécessaire).

#### Build de production

```bash
npm run build
```

Le build statique est généré dans `dist/` et peut être déployé sur n’importe quel hébergement de fichiers statiques (Netlify, Vercel, OVH, S3, etc.).

#### Prévisualiser le build

```bash
npm run preview
```

---

### Pipeline de données (Python)

Le pipeline de données sert à :

- charger les datasets bruts (Insee, météo, etc.),
- calculer les scores par ville,
- produire un CSV final importable dans MongoDB (`merged_data_with_score.csv`).

Depuis la racine du projet :

```bash
cd python_data
pip install pandas
python script.py
```

Le script :

1. charge `merged_data.csv` (fichier agrégé en amont) ;
2. comble les valeurs manquantes (`fill_empty_fields`) ;
3. calcule les scores `Transports`, `Emploi`, `Age`, `Education` ;
4. calcule un `CityScore` moyen sur ces 4 dimensions ;
5. supprime certaines colonnes techniques (ex. `ligne_5`) et doublons ;
6. sauvegarde le résultat dans `merged_data_with_score.csv`.

Ce fichier est ensuite importé dans une collection MongoDB utilisée par l’API.

---

## CityScore et méthodologie de scoring

Les scores sont calculés dans `python_data/script.py` à partir de nombreuses colonnes issues de l’Insee et de jeux de données complémentaires.

### Transports

- Utilisation des **transports en commun**, du **vélo** et de la **voiture** pour aller travailler.  
- Pondération positive des transports en commun et du vélo, pondération négative de la voiture.  
- Normalisation sur une échelle de **1 à 10**.

### Emploi

- Salaires moyens (global, femmes, hommes).  
- Taux d’activité et taux de chômage.  
- Normalisation des variables puis pondération forte du **taux de chômage** (plus faible = meilleur score).  
- Score final `Emploi` normalisé sur **0–10**.

### Age

- Répartition par tranches d’âge (moins de 15 ans, moins de 25 ans, 25–64, 65+, 75+).  
- Pondération favorisant les tranches d’âge actives (25–64) et pénalisant une proportion très élevée de seniors.  
- Normalisation sur **0–10**.

### Education

- Répartition du niveau de diplôme (sans diplôme, BEPC/brevet, CAP/BEP, Bac, Bac+2, Bac+3/+4, Bac+5+).  
- Pondération négative pour une forte part de non diplômés, positive pour les niveaux d’études supérieurs.  
- Normalisation sur **0–10**.

### CityScore global

Le `CityScore` est la moyenne simple de :

- `Transports`
- `Emploi`
- `Age`
- `Education`

Il est arrondi à **une décimale** et sert d’indicateur global de la ville dans l’interface.

---

## Sources de données

- **Insee** (population, emploi, chômage, salaires, éducation, logements, etc.).  
- Données **météorologiques** (températures moyennes par mois).  
- Données sur les **produits AOP** par commune.  
- Données sur les **équipements de santé, éducation, tourisme, logement** (nombre de crèches, collèges, lycées, médecins, infirmiers, hôtels, campings, etc.).

Les fichiers bruts et intermédiaires sont stockés dans le dossier `python_data/` (ou ses sous-dossiers `old data/`), mais ne sont pas tous suivis dans le contrôle de version s’ils sont volumineux.

---

## Déploiement

L’application front-end est une SPA statique :

- On peut **déployer directement le contenu de `dist/`** sur n’importe quel hébergement statique.  
- Les données sont servies par une **API MongoDB Atlas / Realm** accessible via HTTP(S) (les URLs sont actuellement codées en dur dans les utilitaires `utils/` du front-end).

Pour un clone de production, il faut :

1. disposer d’un cluster MongoDB Atlas avec la collection de villes pré-remplie (via `merged_data_with_score.csv` ou équivalent) ;
2. exposer des endpoints Data API / Realm similaires à ceux utilisés par l’application (ex. `fetchSingleCityV4`, `fetchCitiesByScoreV4`, etc.) ;
3. adapter au besoin les URLs dans les fichiers JS de `utils/`.

---

## Limitations et pistes d’amélioration

- Authentification / protection des endpoints Data API actuellement minimale (Data API publique dans ce dépôt).  
- Pas (encore) de tests automatisés (unitaires ou end-to-end).  
- Internationalisation limitée : interface uniquement en français.  
- Configuration des endpoints via variables d’environnement (`.env`, Vite) plutôt que via des URLs codées en dur serait préférable pour des déploiements multi‑environnements.

---

## Auteur

Projet conçu et développé par **Corentin Esteve**.  
Pour toute question ou suggestion, n’hésitez pas à ouvrir une issue ou à me contacter.

