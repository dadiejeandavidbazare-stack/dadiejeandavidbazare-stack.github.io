// ─────────────────────────────────────────────────────────────
//  AJOUTER UN PROJET : copiez un bloc, changez l'id, les textes FR/EN et la stack.
//  Visuels : déposez des PNG/JPG dans /source-images puis `npm run images`
//  → WebP créés dans /public/img. `npm run check` échoue si un visuel manque.
//  `src` peut être un chemin, ou { light, dark } pour une image par thème.
//  `diagram` remplace les images par un schéma dessiné (projet confidentiel).
// ─────────────────────────────────────────────────────────────
const themed = (name) => ({ light: `/img/${name}-light.webp`, dark: `/img/${name}-dark.webp` })

export const projects = [
  {
    id: 'relancecash',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL'],
    visuals: [
      {
        src: '/img/relancecash.webp',
        alt: { fr: 'Tableau de bord de RelanceCash avec des données de démonstration', en: 'RelanceCash dashboard with demo data' },
        caption: { fr: 'Tableau de bord, rempli avec des données de démonstration.', en: 'Dashboard, filled with demo data.' },
      },
    ],
    fr: {
      title: 'RelanceCash',
      tag: 'SaaS · relances',
      summary: 'Mon SaaS de relance des factures impayées, pour les PME.',
      role: 'Projet personnel : conception et développement.',
      problem: 'Les petites et moyennes entreprises doivent relancer leurs factures impayées, souvent à la main, avec un suivi dispersé.',
      solution: 'Une application web qui réunit les factures et les clients, montre l’ancienneté des retards, liste les factures à relancer et envoie les relances par e-mail et WhatsApp.',
      result: 'Un produit complet, développé de bout en bout. Le code reste privé.',
    },
    en: {
      title: 'RelanceCash',
      tag: 'SaaS · reminders',
      summary: 'My SaaS for chasing unpaid invoices, built for small businesses.',
      role: 'Personal project: design and development.',
      problem: 'Small and mid-sized businesses have to chase unpaid invoices, often by hand and with scattered follow-up.',
      solution: 'A web app that brings invoices and customers together, shows how overdue they are, lists what to chase today and sends reminders by email and WhatsApp.',
      result: 'A complete product, built end to end. The code stays private.',
    },
  },
  {
    id: 'slb-delfi',
    link: 'https://github.com/dadiejeandavidbazare-stack/slb-delfi-pipeline',
    stack: ['Python', 'Pandas', 'Parquet', 'MinIO', 'Streamlit', 'Plotly', 'Docker'],
    visuals: [
      { src: '/img/slb-delfi-1.webp', alt: { fr: 'Dashboard : indicateurs d’un puits du champ Volve', en: 'Dashboard: key figures for a Volve field well' }, caption: { fr: 'Indicateurs d’un puits : pression, température, part d’eau, production.', en: 'Well figures: pressure, temperature, water cut, output.' } },
      { src: '/img/slb-delfi-2.webp', alt: { fr: 'Courbes de production d’huile et de part d’eau dans le temps', en: 'Oil output and water cut over time' }, caption: { fr: 'Production d’huile et part d’eau dans le temps.', en: 'Oil output and water cut over time.' } },
      { src: '/img/slb-delfi-3.webp', alt: { fr: 'Jauges de pression et de température', en: 'Pressure and temperature gauges' }, caption: { fr: 'Jauges de pression et de température.', en: 'Pressure and temperature gauges.' } },
      { src: '/img/slb-delfi-4.webp', alt: { fr: 'Panneau de stockage et carte du champ en mer du Nord', en: 'Storage panel and map of the field in the North Sea' }, caption: { fr: 'Stockage des données et position du champ.', en: 'Data storage and field location.' } },
    ],
    fr: {
      title: 'SLB DELFI',
      tag: 'Data pipeline · IoT',
      summary: 'Pipeline data et dashboard sur les données de puits du champ Volve.',
      notes: ['Données : Volve (Equinor, jeu de données public)', 'Projet personnel inspiré de DELFI, sans lien avec SLB'],
      role: 'Projet personnel de spécialisation : conception et développement.',
      problem: 'Exploiter des données de puits demande de les nettoyer, de les ranger selon un standard et de les rendre lisibles.',
      solution: 'Un moteur ETL en Python (nettoyage, transformation, mapping vers l’OSDU Core Schema), un stockage Parquet sur MinIO (S3) lancé avec Docker Compose, et un dashboard Streamlit / Plotly.',
      result: 'Une chaîne complète, de la donnée brute au dashboard, avec son code public.',
    },
    en: {
      title: 'SLB DELFI',
      tag: 'Data pipeline · IoT',
      summary: 'Data pipeline and dashboard built on Volve field well data.',
      notes: ['Data: Volve (Equinor, public dataset)', 'Personal project inspired by DELFI, not affiliated with SLB'],
      role: 'Personal specialisation project: design and development.',
      problem: 'Working with well data means cleaning it, organising it to a standard and making it readable.',
      solution: 'A Python ETL engine (cleaning, transformation, mapping to the OSDU Core Schema), Parquet storage on MinIO (S3) run with Docker Compose, and a Streamlit / Plotly dashboard.',
      result: 'A full chain from raw data to dashboard, with public code.',
    },
  },
  {
    id: 'agronova',
    figures: [{ to: 38, fr: 'classes', en: 'classes' }, { to: 95, prefix: '≈ ', suffix: ' %', fr: 'de précision en validation', en: 'validation accuracy' }],
    link: 'https://github.com/dadiejeandavidbazare-stack/Smart_Agri_Monitoring',
    stack: ['Python', 'TensorFlow/Keras', 'FastAPI', 'Streamlit', 'Docker'],
    visuals: [
      {
        src: '/img/agronova-interface.webp',
        alt: { fr: 'Interface Agronova : une feuille de tomate reconnue comme atteinte de mildiou', en: 'Agronova interface: a tomato leaf identified as late blight' },
        caption: { fr: 'L’interface en local, sur une image du jeu public PlantVillage.', en: 'The interface running locally, on an image from the public PlantVillage dataset.' },
      },
      {
        src: themed('agronova-predictions'),
        alt: { fr: 'Quatre feuilles avec la classe prédite par le modèle et sa confiance', en: 'Four leaves with the model’s predicted class and confidence' },
        caption: { fr: 'Exemples de prédictions sur des images de validation du jeu public PlantVillage.', en: 'Sample predictions on validation images from the public PlantVillage dataset.' },
      },
      {
        src: themed('agronova-courbes'),
        alt: { fr: 'Précision et perte sur 5 époques d’entraînement', en: 'Accuracy and loss over 5 training epochs' },
        caption: { fr: 'Entraînement : précision et perte, tracées d’après le journal du notebook.', en: 'Training: accuracy and loss, plotted from the notebook log.' },
      },
      {
        src: themed('agronova-matrice'),
        alt: { fr: 'Matrice de confusion des 38 classes', en: 'Confusion matrix over the 38 classes' },
        caption: { fr: 'Matrice de confusion sur les images de validation.', en: 'Confusion matrix on the validation images.' },
      },
    ],
    fr: {
      title: 'Agronova Apollo',
      tag: 'IA · vision',
      summary: 'Reconnaître la maladie d’une plante à partir d’une photo de feuille.',
      role: 'Projet personnel : deep learning et déploiement.',
      problem: 'Repérer tôt une maladie sur une feuille demande de l’expertise ; un modèle peut aider à la reconnaître à partir d’une simple photo.',
      solution: 'Un modèle MobileNetV2 (TensorFlow/Keras) pour 38 catégories de feuilles, une API d’inférence FastAPI et une interface Streamlit, conteneurisées avec Docker Compose.',
      result: 'Environ 95 % de précision en validation sur 38 classes.',
    },
    en: {
      title: 'Agronova Apollo',
      tag: 'AI · vision',
      summary: 'Recognising a plant disease from a photo of a leaf.',
      role: 'Personal project: deep learning and deployment.',
      problem: 'Spotting a leaf disease early takes expertise; a model can help recognise it from a simple photo.',
      solution: 'A MobileNetV2 model (TensorFlow/Keras) for 38 leaf categories, a FastAPI inference API and a Streamlit interface, containerised with Docker Compose.',
      result: 'Around 95% validation accuracy across 38 classes.',
    },
  },
  {
    id: 'charging-admin',
    figures: [{ to: 40, prefix: '≈ ', fr: 'endpoints d’API', en: 'API endpoints' }, { to: 45, suffix: '+', fr: 'tests automatisés', en: 'automated tests' }],
    confidential: true,
    diagram: 'access',
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'Docker', 'GitHub Actions'],
    fr: {
      title: 'Charging Administration',
      tag: 'MTN · stage',
      summary: 'Gestion des identités et des accès, réalisée pendant mon stage à la DSI de MTN Côte d’Ivoire.',
      role: 'Stagiaire IT : conception et développement de la plateforme.',
      problem: 'Gérer les identités et les accès d’une plateforme de façon sûre et traçable : qui peut faire quoi, qui valide, et quelle trace reste.',
      solution: 'Une API REST FastAPI / SQLAlchemy d’environ 40 endpoints (authentification JWT + MFA, contrôle d’accès par rôles, approbation à double contrôle, journal d’audit) et une console d’administration : utilisateurs, matrice des rôles connectée à l’API, sessions et audit.',
      result: 'Plus de 45 tests automatisés (pytest), conteneurisation Docker et intégration continue GitHub Actions. Projet interne : ni code ni capture, le schéma est générique.',
    },
    en: {
      title: 'Charging Administration',
      tag: 'MTN · internship',
      summary: 'Identity and access management, built during my internship at MTN Côte d’Ivoire’s IT department.',
      role: 'IT intern: design and development of the platform.',
      problem: 'Managing a platform’s identities and access safely and traceably: who can do what, who approves, and what record remains.',
      solution: 'A FastAPI / SQLAlchemy REST API of about 40 endpoints (JWT + MFA authentication, role-based access control, dual approval, audit log) and an admin console: users, role matrix wired to the API, sessions and audit.',
      result: 'Over 45 automated tests (pytest), Docker packaging and GitHub Actions CI. Internal project: no code or screenshots, the diagram is generic.',
    },
  },
]
