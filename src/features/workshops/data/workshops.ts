import type { Workshop } from '../types'

const D = (s: string) => new Date(s)

export const WORKSHOPS: Workshop[] = [
  // ============ CATÉGORIE 01 — PRÉVENTION ============
  {
    id: 'premiers-pas-sante-mentale',
    slug: 'premiers-pas-sante-mentale',
    categoryId: 'prevention',
    title: 'Premiers pas pour prendre soin de sa santé mentale',
    shortDescription:
      "Conférence d'introduction à la santé mentale pour démocratiser le sujet et donner les premiers outils.",
    formats: [
      { type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' },
    ],
    speakers: ['larissa-kalisch', 'berenice-lefevre'],
    objectives: [
      'Enlever les tabous autour de la santé mentale',
      'Savoir par où commencer pour en prendre soin',
    ],
    program: [
      { title: "Qu'est-ce que la santé mentale ?", bullets: ['Définitions', 'Tous concernés', "Fluctuations normales et points d'attention"] },
      { title: 'Prendre soin de sa santé mentale', bullets: ['Par où commencer', 'Mini recette', 'Apports des TCC'] },
      { title: 'Le soutien psychologique', bullets: ['Différents professionnels & thématiques', "Déroulement d'une séance"] },
    ],
    targetAudience: [
      'Entreprises souhaitant démocratiser le sujet de la santé mentale',
      'Sans donnée Teale ou avec un score bas en bien-être physique',
    ],
    proposeIf: [
      'Début de contrat',
      "Jamais d'atelier effectué, entreprise novice sur le sujet",
      'Facette basse "bien-être physique"',
      'Score WBT bas',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'reflexe-premiers-gestes',
    slug: 'reflexe-premiers-gestes-sante-mentale',
    categoryId: 'prevention',
    title: 'Réflexe : les premiers gestes en santé mentale',
    shortDescription:
      "Reconnaître les signaux faibles et adopter les bons réflexes face à une personne en difficulté.",
    formats: [
      { type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' },
    ],
    speakers: ['ambre-sanchez-valero', 'victoire-oeschlin', 'milija-simlesa', 'larissa-kalisch'],
    objectives: [
      "Reconnaître que l'équilibre d'une personne est menacé",
      "Adopter les règles d'or en toutes circonstances",
    ],
    program: [
      { title: "Détecter et accompagner pour prévenir l'apparition d'un trouble", bullets: ['Signaux faibles', "Reconnaître qu'un trouble s'installe", 'Focus sur trois troubles au choix : crise anxieuse, dépression, burnout, crise suicidaire ou addictions'] },
      { title: 'Premiers secours en santé mentale', bullets: ['Attitudes face à une personne en difficulté', "Exercice pratique : guide d'entretien d'urgence", 'Savoir vers qui orienter'] },
      { title: 'Se protéger et prendre soin de soi', bullets: [] },
    ],
    targetAudience: [
      'Données Teale identifiant des personnes à risque/critique',
      "Cas de burn-out connus dans l'entreprise",
      'Sensibilisation des référents (RH, managers, élus CSE)',
    ],
    proposeIf: [
      'Sensibilisation des équipes (RH, manager, élus)',
      'Personnes à risques identifiées',
      'Cas de burn out / dépression connus',
      'Scores Teale faibles (<60)',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'prevenir-rps',
    slug: 'prevenir-risques-psychosociaux',
    categoryId: 'prevention',
    title: 'Prévenir les risques psychosociaux',
    shortDescription:
      "Comprendre les RPS, leur cadre juridique et le rôle de chacun dans leur prévention.",
    formats: [
      { type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' },
    ],
    speakers: ['carola-gawehn', 'milija-simlesa', 'adrien-bournas'],
    objectives: [
      'Comprendre les facteurs de risques, les risques et conséquences',
      'Savoir prendre soin de soi et se tourner vers les bons acteurs',
    ],
    program: [
      { title: 'La prévention des RPS', bullets: ['Cadre juridique', 'Niveaux de prévention', 'Rôles et responsabilités'] },
      { title: 'Comprendre les RPS', bullets: ['Facteurs', 'Risques', 'Conséquences'] },
      { title: 'Mon rôle en tant que collaborateur', bullets: ['Mises en situation', 'Outils et démarches pratiques', 'Se protéger'] },
    ],
    targetAudience: [
      'Collaborateurs non sensibilisés aux RPS',
      'Entreprise en changement',
      'Sensibilisation des référents',
      'Scores bas sur thématiques liées au travail',
    ],
    proposeIf: [],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },

  // ============ CATÉGORIE 02 — STRESS & ÉMOTIONS ============
  {
    id: 'gerer-stress',
    slug: 'apprendre-a-gerer-son-stress',
    categoryId: 'stress-emotions',
    title: 'Apprendre à gérer son stress',
    shortDescription:
      'Comprendre les mécanismes du stress et utiliser des techniques concrètes pour le réguler.',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['cora-von-hammerstein', 'nina-harren', 'larissa-kalisch', 'virginie-delhove'],
    objectives: [
      'Comprendre les mécanismes du stress',
      'Utiliser des techniques et outils pour réguler son stress',
    ],
    program: [
      { title: 'Agir sur les conséquences du stress', bullets: ['Deux outils pour la réaction physiologique'] },
      { title: 'Agir sur notre perception', bullets: ['Biais de raisonnement', 'Réévaluation cognitive', 'Pleine conscience'] },
      { title: 'Agir sur les causes', bullets: ['Identifier les sources', "Demander de l'aide"] },
    ],
    targetAudience: [
      'Score de stress élevé',
      'Cas de burn-out',
      "Outils concrets pour périodes d'activité dense",
    ],
    proposeIf: [
      'Facette basse stress / bien-être physique',
      'Client veut du "pratico-pratique"',
      'Complémentaire à "charge mentale" et "RPS"',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'cerveau-emotions-reactions',
    slug: 'cerveau-emotions-reactions',
    categoryId: 'stress-emotions',
    title: 'Notre cerveau, nos émotions, nos réactions',
    shortDescription:
      'Comprendre, réguler et faire bon usage de nos émotions au quotidien.',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['larissa-kalisch'],
    objectives: ['Comprendre, réguler et faire bon usage de nos émotions'],
    program: [
      { title: 'Notre cerveau', bullets: ['6 émotions primaires', "Traitement de l'information"] },
      { title: 'Nos émotions', bullets: ['Conscience de soi', 'Reprendre le contrôle'] },
      { title: 'Nos réactions', bullets: ['Assertivité', 'Communication non violente'] },
    ],
    targetAudience: [
      'Scores bas en régulation / expression des émotions',
      'Situations exigeant une régulation et expression émotionnelle',
    ],
    proposeIf: [],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'apaiser-charge-mentale',
    slug: '5-astuces-apaiser-charge-mentale',
    categoryId: 'stress-emotions',
    title: '5 astuces pour apaiser ma charge mentale',
    shortDescription:
      "Détecter les signaux d'alerte et reprendre le contrôle face à la charge mentale.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['priscille-d-arexy', 'larissa-kalisch', 'adrien-bournas', 'nina-harren', 'carola-gawehn', 'lawrence-bru'],
    objectives: [
      'Comprendre le processus derrière la charge mentale',
      "Détecter les signes d'alerte et préserver sa santé",
    ],
    program: [
      { title: 'Le processus insidieux de la charge mentale', bullets: ["Étapes vers l'épuisement"] },
      { title: "Les signaux d'alerte", bullets: ['Faire le point', 'Que faire si dépassé'] },
      { title: '5 conseils pour reprendre le contrôle', bullets: ["Astuces pour alléger l'esprit", 'Exemples concrets'] },
    ],
    targetAudience: [
      'Charge mentale importante',
      'Cas de burn-out',
      "Périodes d'activité intense",
    ],
    proposeIf: [],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'epuisement-professionnel',
    slug: 'comprendre-se-proteger-epuisement-professionnel',
    categoryId: 'stress-emotions',
    title: "Comprendre et se protéger de l'épuisement professionnel",
    shortDescription:
      'Détecter les facteurs de risque du burnout et adopter les bonnes stratégies de prévention.',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['larisa-ribot', 'adrien-bournas', 'carola-gawehn', 'emilie-de-bueil'],
    objectives: [
      'Détecter les facteurs de risque',
      'Être attentif à soi pour prévenir le burnout',
    ],
    program: [
      { title: 'Partageons un langage commun', bullets: ['Santé mentale', 'Définition burn-out'] },
      { title: 'Détecter le burn-out', bullets: ['Manifestations', 'Conséquences', 'Différence avec dépression'] },
      { title: 'Causes du burnout', bullets: ['Environnement de travail', 'RPS', 'Profils favorables'] },
      { title: 'Stratégie de prévention', bullets: ['Collective', 'Individuelle'] },
      { title: 'La prise en charge', bullets: [] },
    ],
    targetAudience: [
      'Taux de stress et charge mentale importants',
      'Cas de burn-out connus',
      'Démystifier le syndrome',
    ],
    proposeIf: [],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },

  // ============ CATÉGORIE 03 — ÉPANOUISSEMENT ============
  {
    id: 'identifier-forces',
    slug: 'identifier-ses-forces',
    categoryId: 'epanouissement',
    title: "Identifier ses forces pour mieux s'en servir",
    shortDescription:
      "Reconnaître la valeur de ses forces et apprendre à les mobiliser au quotidien.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['larissa-kalisch', 'milija-simlesa'],
    objectives: [
      "Reconnaître la valeur d'une force",
      'Identifier ses forces et apprendre à les utiliser',
    ],
    program: [
      { title: "Qu'est-ce qu'une force ?", bullets: ['Exercice : se présenter à travers un référent', 'Définition'] },
      { title: 'La valeur des forces', bullets: ["3 principes de l'approche basée sur les forces", 'Au travail'] },
      { title: 'Reconnaître ses points forts', bullets: ['Identifier', 'Différence avec les compétences', "Savoir s'en servir"] },
    ],
    targetAudience: [
      'Scores bas en évolution professionnelle / ressources / curiosité',
      'Désir de développement professionnel',
      "Demande d'atelier positif",
    ],
    proposeIf: [
      'Facette basse évolution pro, ressources, curiosité',
      "Envie d'atelier positif",
      'Redonner confiance après un changement organisationnel',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'sommeil-insomnies',
    slug: 'sommeil-5-astuces-insomnies',
    categoryId: 'epanouissement',
    title: 'Sommeil — 5 astuces pour en finir avec les insomnies',
    shortDescription:
      'Comprendre les mécanismes du sommeil et adopter les bonnes habitudes pour mieux dormir.',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['danae-holler', 'philippe-beaulieu'],
    objectives: [
      'Comprendre les mécanismes du sommeil',
      'Adopter les bonnes habitudes',
    ],
    program: [
      { title: "Comprendre l'insomnie", bullets: ['Définition', 'Chiffres', 'Installation chronique', 'Mécanismes du sommeil'] },
      { title: 'Boîte à outils — 5 astuces', bullets: ['Bonne routine', 'Conditionnement négatif', 'Rythme biologique'] },
      { title: "Connaître les professionnels vers qui s'adresser", bullets: [] },
    ],
    targetAudience: [
      'Bien-être physique dégradé',
      'Niveau de stress important',
      'Sujet parlant à beaucoup',
    ],
    proposeIf: [],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'muscler-optimisme',
    slug: 'muscler-son-optimisme',
    categoryId: 'epanouissement',
    title: 'Muscler son optimisme',
    shortDescription:
      "Faire de l'optimisme une force pour améliorer sa performance et son bien-être.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['larissa-kalisch', 'milija-simlesa'],
    objectives: [
      "Comprendre comment l'optimisme peut être une force",
      'Muscler son optimisme pour améliorer sa performance',
    ],
    program: [
      { title: "Comprendre ce qu'est l'optimisme", bullets: ['Deux définitions', 'Style explicatif'] },
      { title: 'Impact et bénéfices', bullets: ['Dérives', 'Bénéfices individuels et organisationnels'] },
      { title: 'Techniques et outils', bullets: ['Émotions positives', 'Manager avec optimisme'] },
    ],
    targetAudience: [
      'Faible régulation des émotions',
      'Scores bas de fierté / optimisme',
      'Ambiance dégradée',
      'Focus sur les échecs',
    ],
    proposeIf: [
      'Facette basse régulation des émotions, optimisme, fierté',
      "Envie d'un atelier feel-good",
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },

  // ============ CATÉGORIE 04 — RELATIONS ============
  {
    id: 'maitriser-feedback',
    slug: 'maitriser-art-feedback',
    categoryId: 'relations',
    title: "Maîtriser l'art du feedback",
    shortDescription:
      'Savoir donner et recevoir un feedback constructif ou positif dans toutes les situations.',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['berenice-lefevre', 'marta-galan-cambon'],
    objectives: [
      'Savoir recevoir et donner un feedback positif ou constructif',
      'Connaître les prérequis et les pièges à éviter',
    ],
    program: [
      { title: 'Définition et prérequis', bullets: ['Feedback constructif vs positif', 'Vigilance', 'Connaître son équipe'] },
      { title: '4 situations pratiques', bullets: ['Feedback difficile', 'Feedback à son manager', 'En télétravail', 'Recevoir une critique'] },
      { title: 'Comment solliciter des feedbacks', bullets: [] },
    ],
    targetAudience: [
      'Facettes basses : reconnaissance / développement professionnel / relation supérieur',
      "Mise en place d'une culture du feedback",
      'Améliorer la communication',
    ],
    proposeIf: [
      'Anticipation entretien annuel',
      'Manque de communication ou de transparence',
      'Instaurer une culture du feedback',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'cohesion-equipe',
    slug: 'cohesion-equipe',
    categoryId: 'relations',
    title: "La cohésion d'équipe",
    shortDescription:
      "Comprendre l'impact de la cohésion sur la performance et renforcer ses 4 piliers.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['cecile-pichon', 'marta-galan-cambon'],
    objectives: [
      "Comprendre l'impact de la cohésion sur la performance et les RPS",
      "Établir un plan d'action pour renforcer les 4 piliers",
    ],
    program: [
      { title: 'Définition et objectifs', bullets: [] },
      { title: "Cohésion d'équipe — enjeux et conditions", bullets: ['Impact sur la performance', 'Lien avec les RPS'] },
      { title: 'Les 4 piliers', bullets: ['Collaboration', 'Entraide', 'Communication', 'Convivialité', "Plan d'actions"] },
    ],
    targetAudience: [
      'Score bas en relations positives',
      'Manque de communication entre équipes',
      'Renforcer la cohésion',
    ],
    proposeIf: [
      'Facette basse relations positives, reconnaissance',
      'Manque de communication / entraide',
      'Ressouder après un changement organisationnel',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'assertivite',
    slug: 'assertivite-apprendre-s-affirmer',
    categoryId: 'relations',
    title: "Assertivité : apprendre à s'affirmer",
    shortDescription:
      "Comprendre l'affirmation de soi et s'entraîner à s'exprimer en milieu professionnel.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['berenice-lefevre', 'larissa-kalisch'],
    objectives: [
      "Comprendre l'affirmation de soi et savoir quand être assertif",
      "S'entraîner à s'exprimer et s'affirmer",
    ],
    program: [
      { title: "Qu'est-ce que l'affirmation de soi", bullets: ['Comportement assertif'] },
      { title: "L'affirmation de soi en milieu professionnel — exercices pratiques", bullets: ['Exprimer une demande', 'Formuler un refus', 'Faire / recevoir une critique', 'Faire / recevoir un compliment'] },
    ],
    targetAudience: [
      'Facettes basses : assertivité / expression des émotions / respect',
      'Difficultés de communication',
      "Aider à s'affirmer",
    ],
    proposeIf: [
      'Facette basse assertivité, expression des émotions, respect',
      'Collaborateurs intéressés par séries "affirmation de soi", "dire non", "gérer les conflits"',
      'Au contact de clients',
    ],
    avoidIf: [
      'Atelier feedback réalisé récemment (similaire)',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'parentalite-adolescence',
    slug: 'parentalite-tempete-adolescence',
    categoryId: 'relations',
    title: "Parentalité — Traverser la tempête de l'adolescence",
    shortDescription:
      "Partager ses difficultés de parents et trouver des outils pour reconnecter avec son ado.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['valentin-spitz', 'ophelie-segade'],
    objectives: [
      'Partager ses difficultés de parents',
      'Connaître outils et bonnes pratiques pour reconnecter avec son enfant',
    ],
    program: [
      { title: "C'est quoi être parent", bullets: ['Être authentique', 'Se souvenir de sa propre adolescence'] },
      { title: 'Rendre ses enfants "heureux" et accompagner leurs difficultés', bullets: ['Conseils face aux préoccupations'] },
      { title: 'Outils et bonnes pratiques', bullets: ['Parents épanouis', 'Retrouver le dialogue', "Accepter d'être imparfait"] },
    ],
    targetAudience: [
      'Stress pro / perso élevé',
      "Parents nombreux dans l'entreprise",
      'Culture inclusive et bienveillante envers les familles',
    ],
    proposeIf: [
      'Facette basse expression des émotions, équilibre vie pro / perso',
      'Intérêt pour des séries parentalité',
      "Campagne sur la parentalité ou l'équilibre de vie",
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },

  // ============ CATÉGORIE 05 — RÉSILIENCE ============
  {
    id: 'maladie-chronique',
    slug: 'maladie-chronique-inclusion',
    categoryId: 'resilience',
    title: "Maladie chronique — Sensibiliser pour plus d'inclusion",
    shortDescription:
      "Sensibiliser aux maladies chroniques et donner des outils pour mieux collaborer.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['emilie-de-bueil', 'adrien-bournas', 'danae-holler'],
    objectives: [
      'Sensibiliser aux maladies chroniques et leurs implications pour les salariés concernés',
      'Connaître les outils pour mieux collaborer',
    ],
    program: [
      { title: 'Comprendre', bullets: ['De quoi parle-t-on', 'Qui est concerné', 'Implications'] },
      { title: 'Connaître les outils pour améliorer la qualité de vie', bullets: ['Pour le salarié hors entreprise', "Ce que l'entreprise peut mettre en place"] },
      { title: 'Allier santé et travail', bullets: ['4 outils pour la compréhension et l\'inclusion'] },
    ],
    targetAudience: [
      'Personnes à risque / critique',
      'Scores faibles en bien-être physique / stress personnel',
      'Salariés concernés',
      'Sensibilisation',
    ],
    proposeIf: [
      'Bien-être physique faible',
      'Stress perso élevé',
      'Contexte type "semaine du handicap"',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'handicap-travail',
    slug: 'handicap-au-travail-inclusion',
    categoryId: 'resilience',
    title: "Handicap au travail — Sensibiliser pour plus d'inclusion",
    shortDescription:
      'Sensibiliser au handicap au travail et acquérir les outils pour être plus inclusif.',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['adrien-bournas', 'emilie-de-bueil', 'danae-holler'],
    objectives: [
      'Sensibiliser au handicap au travail',
      'Connaître les outils pour être plus inclusif',
    ],
    program: [
      { title: 'Connaître', bullets: ['De quoi parle-t-on', 'Qui est concerné'] },
      { title: 'Comprendre', bullets: ['Défis rencontrés', 'Capacités et résilience'] },
      { title: 'Inclure', bullets: ['4 outils pour collaborer', 'Conseils de communication'] },
    ],
    targetAudience: [
      'Salariés en situation de handicap',
      'Politique diversité et inclusion',
      'Difficultés de collaboration',
    ],
    proposeIf: [
      'Semaine du handicap',
      'Entreprise peu en avance sur diversité et inclusion',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'accompagner-changement',
    slug: 'accompagner-le-changement',
    categoryId: 'resilience',
    title: 'Accompagner le changement',
    shortDescription:
      'Comprendre le processus de changement et savoir accompagner les émotions associées (pour managers / référents).',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['carola-gawehn', 'cecile-pichon', 'adrien-bournas'],
    objectives: [
      'Comprendre le processus de changement',
      'Accompagner les réactions et émotions associées',
    ],
    program: [
      { title: 'Le processus de changement', bullets: [] },
      { title: 'Les réactions face au changement', bullets: ['Courbe de deuil', 'Préoccupations', 'Comportements'] },
      { title: 'Accompagner le changement — facteur humain', bullets: ['Accompagner les émotions', 'OSBD', 'Adresser les préoccupations'] },
      { title: 'Détecter et orienter une personne en difficulté', bullets: [] },
    ],
    targetAudience: [
      'Personnes à risque / critique',
      'Cas de burn-out',
      'Sensibiliser les référents / relais',
    ],
    proposeIf: [],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'mieux-vivre-changement',
    slug: 'mieux-vivre-le-changement',
    categoryId: 'resilience',
    title: 'Mieux vivre le changement',
    shortDescription:
      'Comprendre nos réactions face au changement et acquérir les outils pour mieux le vivre (collaborateurs).',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['larissa-kalisch', 'carola-gawehn', 'cecile-pichon', 'adrien-bournas'],
    objectives: [
      'Comprendre le mécanisme du changement et nos réactions',
      'Connaître les outils pour mieux vivre le changement',
    ],
    program: [
      { title: 'Changement et incertitude', bullets: ['Cerveau et habitudes', 'Processus de changement'] },
      { title: 'Nos réactions face au changement', bullets: ['Courbe de deuil', 'Résistance ou soutien'] },
      { title: 'Agir pour le changement', bullets: ["Booster l'optimisme", "Cercles d'influence / préoccupations"] },
      { title: 'Prendre soin de soi', bullets: [] },
    ],
    targetAudience: [
      'Personnes à risque / critique',
      'Cas de burn-out',
      'Sensibilisation des référents',
    ],
    proposeIf: [
      "Entreprise a vécu un changement important (pas trop tôt, sensibiliser les managers d'abord)",
      'Facette basse capacité à faire face / adaptation',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'comprendre-resilience',
    slug: 'comprendre-resilience-muscler',
    categoryId: 'resilience',
    title: 'Comprendre la résilience et la muscler',
    shortDescription:
      'Découvrir le concept de résilience et renforcer ses capacités via 4 leviers concrets.',
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['larissa-kalisch', 'milija-simlesa', 'carola-gawehn', 'pascal-gautier'],
    objectives: [
      'Découvrir le concept de résilience et ses applications',
      'Renforcer ses capacités en identifiant les leviers',
    ],
    program: [
      { title: 'Le concept de résilience', bullets: ['Physique vs psychologique', 'Face au stress'] },
      { title: 'Les 4 leviers de la résilience', bullets: ['Flexibilité mentale', 'Gratitude / relations positives', 'Forces et confiance en soi'] },
      { title: 'Maintenir une énergie positive', bullets: ['Se ressourcer et récupérer'] },
    ],
    targetAudience: [
      'Facettes basses capacité à faire face / adaptation',
      'Bouleversements importants',
    ],
    proposeIf: [
      'Intérêt pour séries résilience, maladie chronique, deuil',
      'Après un changement organisationnel (pas trop tôt)',
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
  {
    id: 'comportements-addictions',
    slug: 'comportements-addictions',
    categoryId: 'resilience',
    title: 'Comportements & addictions',
    shortDescription:
      "Comprendre les mécanismes de l'addiction et reprendre le contrôle sur les comportements indésirables.",
    formats: [{ type: 'conference', duration: 60, delivery: ['visio'], attendance: 'libre' }],
    speakers: ['cora-von-hammerstein'],
    objectives: [
      "Mieux comprendre les mécanismes de l'addiction",
      'Reprendre le contrôle sur les comportements indésirables',
    ],
    program: [
      { title: 'Comprendre nos comportements', bullets: ["Qu'est-ce qu'une addiction", 'Causes multifactorielles'] },
      { title: 'Reprendre le contrôle', bullets: ['Arrêter', 'Changer de perspective avec restructuration cognitive'] },
      { title: "SOS plan d'urgence", bullets: ['Plan personnalisé', 'Conseils pour garder le cap'] },
    ],
    targetAudience: [
      'Comportements addictifs (tabac, alcool)',
      'Mois sans tabac / Dry January',
      'Vouloir arrêter certains comportements (réseaux sociaux)',
    ],
    proposeIf: [
      "Entreprise avec périodes d'activité denses",
      'Niveaux de stress élevés',
      'Startup avec beaucoup de soirées',
      "Pendant le mois sans tabac ou Dry January sans Let's Talk sur le sujet",
    ],
    isInternalOnly: true,
    createdAt: D('2025-01-01'),
    updatedAt: D('2025-01-01'),
  },
]
