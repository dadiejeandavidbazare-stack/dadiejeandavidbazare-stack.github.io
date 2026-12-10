// ─────────────────────────────────────────────────────────────
//  AJOUTER UN PROJET : copiez un bloc ci-dessous, changez l'id,
//  les textes FR/EN, la stack, et (optionnel) `image` / `link`.
//  Image : déposez un PNG/JPG dans /source-images puis `npm run images`
//  → le WebP est créé dans /public/img (ex: "/img/mon-projet.webp").
// ─────────────────────────────────────────────────────────────
export const projects = [
  {
    id: 'relancecash',
    image: null, // ← '/img/relancecash.webp' une fois les visuels fournis
    imageAlt: { fr: 'Capture de l’interface RelanceCash', en: 'RelanceCash interface screenshot' },
    link: null,
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    fr: {
      title: 'RelanceCash',
      tag: 'SaaS · facturation',
      summary: 'Mon SaaS de facturation et de relances pour PME.',
      problem: 'Les petites et moyennes entreprises doivent à la fois émettre leurs factures et relancer leurs clients, souvent avec des outils séparés et beaucoup de suivi manuel.',
      solution: 'RelanceCash réunit facturation et relances dans un seul SaaS conçu pour les PME.',
      result: 'Un produit complet, conçu et développé par mes soins, de la facturation jusqu’aux relances.',
    },
    en: {
      title: 'RelanceCash',
      tag: 'SaaS · invoicing',
      summary: 'My invoicing and payment-reminder SaaS for small businesses.',
      problem: 'Small and mid-sized businesses have to issue invoices and chase their customers, often with separate tools and a lot of manual follow-up.',
      solution: 'RelanceCash brings invoicing and reminders together in a single SaaS built for small businesses.',
      result: 'A complete product, designed and built by me, from invoicing through to reminders.',
    },
  },
  {
    id: 'slb-delfi',
    image: null,
    link: 'https://github.com/dadiejeandavidbazare-stack/slb-delfi-pipeline',
    stack: ['Python', 'Docker', 'MinIO', 'Parquet', 'Streamlit', 'Pandas'],
    fr: {
      title: 'SLB DELFI',
      tag: 'Data pipeline · IoT',
      summary: 'Pipeline data et dashboard IoT sur des données de puits simulées.',
      problem: 'Exploiter des données de capteurs de puits (simulées) demande de les collecter, de les normaliser selon un standard et de les rendre lisibles en continu.',
      solution: 'ETL Python sur données de puits simulées, mapping vers l’OSDU Core Schema, stockage en Parquet sur MinIO (S3), le tout orchestré avec Docker Compose et exposé dans un dashboard Streamlit / Plotly temps réel.',
      result: 'Une chaîne complète, de la donnée brute au dashboard temps réel, reproductible en une commande Docker Compose.',
    },
    en: {
      title: 'SLB DELFI',
      tag: 'Data pipeline · IoT',
      summary: 'Data pipeline and IoT dashboard built on simulated well data.',
      problem: 'Working with well sensor data (simulated here) means collecting it, normalising it to a standard and keeping it readable in real time.',
      solution: 'Python ETL on simulated well data, mapped to the OSDU Core Schema, stored as Parquet on MinIO (S3), orchestrated with Docker Compose and surfaced in a real-time Streamlit / Plotly dashboard.',
      result: 'A full chain from raw data to a real-time dashboard, reproducible with a single Docker Compose command.',
    },
  },
  {
    id: 'agronova',
    image: null,
    link: null,
    stack: ['Python', 'TensorFlow/Keras', 'FastAPI', 'Streamlit', 'Docker'],
    fr: {
      title: 'Agronova Apollo',
      tag: 'IA · vision',
      summary: 'Détection de maladies des plantes par intelligence artificielle.',
      problem: 'Repérer tôt une maladie sur une feuille de plante demande de l’expertise ; l’IA peut aider à la reconnaître à partir d’une simple photo.',
      solution: 'Modèle MobileNetV2 (TensorFlow/Keras) entraîné sur 38 classes, exposé par une API FastAPI, avec une interface Streamlit, le tout orchestré par Docker Compose.',
      result: 'Environ 95 % de précision en validation sur 38 classes.',
    },
    en: {
      title: 'Agronova Apollo',
      tag: 'AI · vision',
      summary: 'Plant disease detection powered by AI.',
      problem: 'Spotting a plant disease early takes expertise; AI can help recognise it from a simple leaf photo.',
      solution: 'A MobileNetV2 model (TensorFlow/Keras) trained on 38 classes, served by a FastAPI API with a Streamlit interface, all orchestrated with Docker Compose.',
      result: 'Around 95% validation accuracy across 38 classes.',
    },
  },
  {
    id: 'charging-admin',
    image: null,
    link: null,
    confidential: true,
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'Docker', 'GitHub Actions'],
    fr: {
      title: 'Charging Administration',
      tag: 'MTN · stage',
      summary: 'Plateforme de gestion des identités et des accès, réalisée pendant mon stage à la DSI de MTN Côte d’Ivoire.',
      problem: 'Gérer les identités et les accès de la plateforme Charging Administration de façon sûre et traçable.',
      solution: 'API REST FastAPI/SQLAlchemy d’environ 40 endpoints, authentification JWT + MFA, contrôle d’accès RBAC, workflow de double approbation, journal d’audit et console d’administration.',
      result: 'Plus de 45 tests pytest, conteneurisation Docker et intégration continue GitHub Actions. Projet interne : aucune capture d’écran et aucun détail confidentiel.',
    },
    en: {
      title: 'Charging Administration',
      tag: 'MTN · internship',
      summary: 'Identity and access management platform built during my internship at MTN Côte d’Ivoire’s IT department.',
      problem: 'Managing identities and access for the Charging Administration platform in a safe, traceable way.',
      solution: 'A FastAPI/SQLAlchemy REST API of about 40 endpoints, JWT + MFA authentication, RBAC, a dual-approval workflow, an audit log and an admin console.',
      result: 'Over 45 pytest tests, Docker packaging and GitHub Actions CI. Internal project: no screenshots and no confidential details.',
    },
  },
]
