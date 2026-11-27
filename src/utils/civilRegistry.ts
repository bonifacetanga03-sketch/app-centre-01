/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MarginalMention {
  id: string;
  type: string;
  date: string;
  text: string;
  officier: string;
}

export interface CivilAct {
  id: string;
  reference: string;
  type: 'naissance' | 'mariage' | 'deces' | 'coutumier' | 'pre-declaration';
  typeLabel: string;
  variant: 'copie-integrale' | 'extrait-filiation' | 'extrait-sans-filiation' | 'certificat' | 'pre-declaration';
  variantLabel: string;
  titulaire: {
    nom: string;
    prenoms: string;
    dateNaissance: string;
    lieuNaissance: string;
    sexe?: 'F' | 'M';
  };
  parents?: {
    pere?: { nom: string; prenoms: string; profession?: string; dateLieuNaissance?: string };
    mere?: { nom: string; prenoms: string; profession?: string; dateLieuNaissance?: string };
  };
  centreEtatCivil: string;
  arrondissement: string;
  dateActe: string;
  dateCreation: string;
  officierEtatCivil: string;
  mentionsMarginales: MarginalMention[];
  sha256Fingerprint: string;
  timestampBUNEC: string;
  volume: string;
  folio: string;
  acteNumber: string;
  registreTitre: string;
  transcriptionText: string;
  qrVerificationUrl: string;
  statusText: string;
  timbreFiscal: string;
}

export interface DossierStep {
  label: string;
  date: string;
  detail: string;
  completed: boolean;
}

export interface Dossier {
  id: string;
  reference: string;
  title: string;
  type: string;
  titulaire: string;
  dateDepot: string;
  centre: string;
  centreRetrait?: string;
  status: 'ready' | 'progress' | 'archived';
  statusLabel: string;
  progressPercent: number;
  currentStepLabel?: string;
  steps: DossierStep[];
  actRef?: string;
}

export interface CivilNotification {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  category: 'urgent' | 'demarches' | 'infos';
  group: 'today' | 'yesterday' | 'this-week';
  unread: boolean;
  accentColor: string;
  tag: string;
  icon: string;
  actRef?: string;
  actionPrimary?: { label: string; action: string };
  actionSecondary?: { label: string; action: string };
}

export interface ExportSettings {
  format: 'pdfa' | '2ddoc' | 'xml' | 'tiff';
  dpi: number;
  palette: string;
  enable2DDoc: boolean;
  enableBUNEC: boolean;
  watermarkOpacity: number;
  antiCopyWarning: boolean;
  otpEncryption: boolean;
  maskFiliation: boolean;
  linkValidity: string;
}

export const INITIAL_EXPORT_SETTINGS: ExportSettings = {
  format: 'pdfa',
  dpi: 300,
  palette: 'Vert-Rouge-Jaune officiel BUNEC',
  enable2DDoc: true,
  enableBUNEC: true,
  watermarkOpacity: 40,
  antiCopyWarning: true,
  otpEncryption: false,
  maskFiliation: true,
  linkValidity: '30 jours (Usage administratif)'
};

export const INITIAL_ACTS: CivilAct[] = [
  {
    id: 'act-epossi-diboundje',
    reference: '#BUNEC-DLA1-2025-08491',
    type: 'naissance',
    typeLabel: 'Acte Naissance',
    variant: 'copie-integrale',
    variantLabel: 'Copie intégrale',
    titulaire: {
      nom: 'NJOH DIBOUNDJE',
      prenoms: 'Epossi Ngono',
      dateNaissance: '24 mai 1998',
      lieuNaissance: 'Maternité de l\'Hôpital Laquintinie de Douala',
      sexe: 'F'
    },
    parents: {
      pere: {
        nom: 'NJOH DIBOUNDJE',
        prenoms: 'Moukoko Ndongo',
        profession: 'Ingénieur des télécommunications',
        dateLieuNaissance: 'Douala (Deido) le 12 novembre 1970'
      },
      mere: {
        nom: 'MANGA EBELLE',
        prenoms: 'Eyenga Ngoa',
        profession: 'Enseignante certifiée',
        dateLieuNaissance: 'Douala (Akwa) le 03 mars 1972'
      }
    },
    centreEtatCivil: 'Centre Principal d\'État Civil de Douala 1er (Hôtel de Ville de Bonanjo)',
    arrondissement: 'Douala 1er • Département du Wouri',
    dateActe: '25 mai 1998',
    dateCreation: '25 Oct. 2025',
    officierEtatCivil: 'M. Kingue Elong LENGUE MALAPA, Maire & Officier d\'État Civil de Douala 1er',
    mentionsMarginales: [
      {
        id: 'mention-1',
        type: 'Mariage Célébré',
        date: '14 juin 2024',
        text: 'Mariée le 14 juin 2024 à la Mairie de Douala 1er (Bonanjo) avec Kotto Ndema EKANTOU, sous le régime de la monogamie et de la communauté de biens. Mention apposée le 20 juin 2024 par Mme Ngo Bassong KOTTO, Officier délégué d\'état civil.',
        officier: 'Mme Ngo Bassong KOTTO, Officier délégué'
      }
    ],
    sha256Fingerprint: '7a8f6d2e99b0c4a174df9c4b22108ecf93a1c87e2b10934d58e390c8bdf12903',
    timestampBUNEC: '20/06/2024 16:42 GMT+1 (Douala)',
    volume: 'Registre Principal 03',
    folio: 'Feuillet 42 / 1998',
    acteNumber: '1482/EC/DLA1/1998',
    registreTitre: 'REGISTRE DES ACTES DE NAISSANCE — ANNÉE 1998',
    transcriptionText:
      'Le vingt-quatre mai mil neuf cent quatre-vingt-dix-huit à quatorze heures trente minutes est née à la Maternité de l\'Hôpital Laquintinie de Douala, Epossi Ngono NJOH DIBOUNDJE, du sexe féminin, de Moukoko Ndongo NJOH DIBOUNDJE, ingénieur des télécommunications, né à Douala (Deido) le douze novembre mil neuf cent soixante-dix, et de Eyenga Ngoa MANGA EBELLE, enseignante certifiée, née à Douala (Akwa) le trois mars mil neuf cent soixante-douze, son épouse, domiciliés ensemble à Douala (Bonanjo), Département du Wouri, Région du Littoral.',
    qrVerificationUrl: 'https://verification.bunec.cm/verify/act-1482-ec-dla1-diboundje',
    statusText: 'Scellé BUNEC',
    timbreFiscal: 'Timbre fiscal 1 500 FCFA dématérialisé DGI N° CM-DGI-WRI-8491'
  },
  {
    id: 'act-moukoko-diboundje',
    reference: '#BUNEC-DLA2-2025-01044',
    type: 'naissance',
    typeLabel: 'Acte Naissance',
    variant: 'extrait-filiation',
    variantLabel: 'Extrait filiation',
    titulaire: {
      nom: 'NJOH DIBOUNDJE',
      prenoms: 'Moukoko Ndongo',
      dateNaissance: '12 novembre 1970',
      lieuNaissance: 'Douala 2e (New Bell)',
      sexe: 'M'
    },
    parents: {
      pere: { nom: 'DIBOUNDJE', prenoms: 'Dikongue Moukoko' },
      mere: { nom: 'NGANDO', prenoms: 'Ebelle Koum' }
    },
    centreEtatCivil: 'Centre Principal d\'État Civil de Douala 2e (New Bell)',
    arrondissement: 'Douala 2e • Wouri',
    dateActe: '15 novembre 1970',
    dateCreation: '18 Sep. 2025',
    officierEtatCivil: 'M. Mbarga Nkoa EPOPA, Officier d\'état civil de New Bell',
    mentionsMarginales: [],
    sha256Fingerprint: '4c8e19bb0124fe789123aa90021bdfc38290ae513904cd92881023901fbad78e',
    timestampBUNEC: '18/09/2025 08:15 GMT+1',
    volume: 'Tome 01',
    folio: 'Feuillet 88 / 1970',
    acteNumber: '3109/EC/DLA2/1970',
    registreTitre: 'REGISTRE DES ACTES DE NAISSANCE — ANNÉE 1970',
    transcriptionText:
      'Le douze novembre mil neuf cent soixante-dix est né à Douala 2e (New Bell), Moukoko Ndongo NJOH DIBOUNDJE, du sexe masculin, fils légitime de Dikongue Moukoko DIBOUNDJE et de Ebelle Koum NGANDO.',
    qrVerificationUrl: 'https://verification.bunec.cm/verify/act-3109-ec-dla2-diboundje',
    statusText: 'Scellé BUNEC',
    timbreFiscal: 'Timbre fiscal 1 500 FCFA DGI N° CM-DGI-WRI-1044'
  },
  {
    id: 'act-mariage-ekantou',
    reference: '#BUNEC-MAR-2024-00431',
    type: 'mariage',
    typeLabel: 'Acte Mariage',
    variant: 'copie-integrale',
    variantLabel: 'Copie intégrale',
    titulaire: {
      nom: 'EKANTOU & NJOH DIBOUNDJE',
      prenoms: 'Kotto Ndema & Epossi Ngono',
      dateNaissance: '14 Juin 2024',
      lieuNaissance: 'Hôtel de Ville de Douala 1er (Bonanjo)'
    },
    centreEtatCivil: 'Centre Principal d\'État Civil de Douala 1er',
    arrondissement: 'Douala 1er • Bonanjo',
    dateActe: '14 juin 2024',
    dateCreation: '14 Juin 2024',
    officierEtatCivil: 'M. Kingue Elong LENGUE MALAPA, Maire de Douala 1er',
    mentionsMarginales: [],
    sha256Fingerprint: '99bf43a21800de45f8a002bcdef8312001928374829103859610293847561029',
    timestampBUNEC: '14/06/2024 12:00 GMT+1',
    volume: 'Tome Mariage 02',
    folio: 'Feuillet 19 / 2024',
    acteNumber: '0431/MAR/DLA1/2024',
    registreTitre: 'REGISTRE DES ACTES DE MARIAGE — ANNÉE 2024',
    transcriptionText:
      'Le quatorze juin deux mille vingt-quatre a été célébré publiquement à l\'Hôtel de Ville de Bonanjo, Douala 1er, le mariage civil entre Kotto Ndema EKANTOU et Epossi Ngono NJOH DIBOUNDJE, ayant opté pour la monogamie et la communauté de biens.',
    qrVerificationUrl: 'https://verification.bunec.cm/verify/act-0431-mar-dla1',
    statusText: 'Certifié BUNEC',
    timbreFiscal: 'Timbre fiscal 1 500 FCFA DGI N° CM-DGI-WRI-0431'
  },
  {
    id: 'act-coutumier-sawa',
    reference: '#SAWA-COUT-2023-09120',
    type: 'coutumier',
    typeLabel: 'Certificat Mariage Coutumier',
    variant: 'certificat',
    variantLabel: 'Certificat Coutumier Sawa',
    titulaire: {
      nom: 'EKANTOU & NJOH DIBOUNDJE',
      prenoms: 'Kotto & Epossi',
      dateNaissance: '04 Novembre 2023',
      lieuNaissance: 'Canton Bell, Douala (Bali)'
    },
    centreEtatCivil: 'Chefferie Supérieure du Canton Bell • Mairie Douala 1er',
    arrondissement: 'Douala 1er (Bali)',
    dateActe: '04 novembre 2023',
    dateCreation: '04 Nov. 2023',
    officierEtatCivil: 'Sa Majesté Eboumbou DOUALA MANGA BELL & Officier d\'état civil',
    mentionsMarginales: [],
    sha256Fingerprint: 'ee89123049102934857610293847561029384756102938475610293847561029',
    timestampBUNEC: '04/11/2023 15:30 GMT+1',
    volume: 'Registre des Actes Coutumiers 05',
    folio: 'Feuillet 120 / 2023',
    acteNumber: '9120/COUT/BELL/2023',
    registreTitre: 'REGISTRE DES HOMOLOGATIONS D\'ACTES COUTUMIERS — 2023',
    transcriptionText:
      'Attestation d\'homologation de mariage traditionnel selon les us et coutumes Sawa / Duala, homologuée conformément à l\'Ordonnance 81-02 portant organisation de l\'état civil au Cameroun.',
    qrVerificationUrl: 'https://verification.bunec.cm/verify/act-9120-cout-bell',
    statusText: 'Homologué',
    timbreFiscal: 'Timbre fiscal 1 500 FCFA DGI N° CM-DGI-WRI-9120'
  },
  {
    id: 'act-predeclaration-ekollo',
    reference: '#DLA5-DEC-2025-01204',
    type: 'pre-declaration',
    typeLabel: 'Déclaration Naissance',
    variant: 'pre-declaration',
    variantLabel: 'Déclaration nouveau-né',
    titulaire: {
      nom: 'EKANTOU DIBOUNDJE',
      prenoms: 'Ekollo Priso',
      dateNaissance: '14 Août 2025',
      lieuNaissance: 'Hôpital Général de Douala (Ngodi Bakoko / Logpom)'
    },
    centreEtatCivil: 'Centre Principal d\'État Civil de Douala 5e (Bonamoussadi)',
    arrondissement: 'Douala 5e • Wouri',
    dateActe: '14 août 2025',
    dateCreation: '14 Aoû. 2025',
    officierEtatCivil: 'M. Ndoumbe Eyango MFEUNGWANG, Maire de Douala 5e',
    mentionsMarginales: [],
    sha256Fingerprint: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
    timestampBUNEC: '14/08/2025 10:00 GMT+1',
    volume: 'Déclarations Anticipées 2025',
    folio: 'Feuillet 82 / 2025',
    acteNumber: '1204/PRD/DLA5/2025',
    registreTitre: 'DÉCLARATION ANTICIPÉE DE NAISSANCE (DÉLAI LÉGAL 90 JOURS)',
    transcriptionText:
      'Déclaration de naissance conjointe pour l\'enfant Ekollo Priso EKANTOU DIBOUNDJE né à l\'Hôpital Général de Douala, enregistrée dans le délai légal prescrit par l\'article 30 de la Loi 2011/011 du Cameroun.',
    qrVerificationUrl: 'https://verification.bunec.cm/verify/prd-1204-dla5',
    statusText: 'Validé BUNEC',
    timbreFiscal: 'Enregistrement gratuit (Délai légal)'
  },
  {
    id: 'act-deces-bessala',
    reference: '#BUNEC-DEC-2022-00192',
    type: 'deces',
    typeLabel: 'Acte Décès',
    variant: 'copie-integrale',
    variantLabel: 'Acte de décès',
    titulaire: {
      nom: 'NJOH DIBOUNDJE',
      prenoms: 'Bessala Dikongue',
      dateNaissance: '15 Mars 1942',
      lieuNaissance: 'Douala (Deido)'
    },
    centreEtatCivil: 'Centre Principal d\'État Civil de Douala 1er (Bonanjo)',
    arrondissement: 'Douala 1er • Wouri',
    dateActe: '02 février 2022',
    dateCreation: '02 Fév. 2022',
    officierEtatCivil: 'Mme Ngo Bassong KOTTO, Officier délégué d\'état civil',
    mentionsMarginales: [],
    sha256Fingerprint: 'fe87a91283746192837465019283746519283746501928374651928374650192',
    timestampBUNEC: '02/02/2022 17:45 GMT+1',
    volume: 'Registre des Décès 01',
    folio: 'Feuillet 192 / 2022',
    acteNumber: '0192/DEC/DLA1/2022',
    registreTitre: 'REGISTRE DES ACTES DE DÉCÈS — ANNÉE 2022',
    transcriptionText:
      'Le deux février deux mille vingt-deux est décédé à son domicile sis à Douala 1er (Bali), Bessala Dikongue NJOH DIBOUNDJE, né le 15 mars 1942 à Douala.',
    qrVerificationUrl: 'https://verification.bunec.cm/verify/act-0192-dec-dla1',
    statusText: 'Scellé BUNEC',
    timbreFiscal: 'Timbre fiscal 1 500 FCFA DGI N° CM-DGI-WRI-0192'
  }
];

export const INITIAL_DOSSIERS: Dossier[] = [
  {
    id: 'dossier-1',
    reference: '#BUNEC-DLA1-2025-08491',
    title: 'Copie intégrale d\'acte de naissance',
    type: 'Naissance',
    titulaire: 'Epossi Ngono NJOH DIBOUNDJE',
    dateDepot: '24 Octobre 2025',
    centre: 'Mairie de Douala 1er (Bonanjo)',
    status: 'ready',
    statusLabel: 'Validé & Prêt',
    progressPercent: 100,
    currentStepLabel: 'Document certifié disponible (BUNEC 2D-Doc)',
    actRef: '#BUNEC-DLA1-2025-08491',
    steps: [
      {
        label: 'Demande reçue et enregistrée au guichet BUNEC',
        date: '24 Oct. • 10:14',
        detail: 'Télé-procédure CUD Douala • Paiement MoMo/Orange Money',
        completed: true
      },
      {
        label: 'Pièces d\'identité et souches d\'archives vérifiées',
        date: '24 Oct. • 14:30',
        detail: 'Contrôleur BUNEC Antenne Régionale du Littoral (Bonanjo)',
        completed: true
      },
      {
        label: 'Acte dressé et signé par l\'Officier d\'État Civil',
        date: '25 Oct. • 09:12',
        detail: 'Signature autorisée par le Maire de Douala 1er',
        completed: true
      },
      {
        label: 'Duplicata numérique scellé avec QR Code sécurisé',
        date: '25 Oct. • 09:15',
        detail: 'Prêt pour légalisation administrative ou visa consulaire',
        completed: true
      }
    ]
  },
  {
    id: 'dossier-2',
    reference: '#DLA5-DEC-2025-01204',
    title: 'Déclaration de naissance nouveau-né',
    type: 'Naissance',
    titulaire: 'Ekollo Priso EKANTOU DIBOUNDJE',
    dateDepot: '28 Octobre 2025',
    centre: 'Mairie de Douala 5e (Bonamoussadi)',
    status: 'progress',
    statusLabel: 'En traitement',
    progressPercent: 66,
    currentStepLabel: 'Étape 2 sur 3 : En attente de signature de l\'Officier',
    steps: [
      {
        label: 'Certificat d\'accouchement Hôpital Général téléversé',
        date: '28 Oct. • 11:20',
        detail: 'Déclaration conjointe des parents enregistrée',
        completed: true
      },
      {
        label: 'Instruction et vérification au registre des naissances',
        date: '29 Oct. • 08:30',
        detail: 'Centre d\'état civil de Bonamoussadi • Délai légal 90 jours respecté',
        completed: true
      },
      {
        label: 'Signature de l\'Officier & apposition du timbre fiscal',
        date: 'Prévu sous 24h',
        detail: 'Notification par SMS au +237 6XX XX XX XX',
        completed: false
      }
    ]
  },
  {
    id: 'dossier-3',
    reference: '#BUNEC-MAR-2024-00431',
    title: 'Extrait d\'acte de mariage civil',
    type: 'Mariage',
    titulaire: 'Kotto Ndema EKANTOU & Epossi Ngono NJOH DIBOUNDJE',
    dateDepot: '12 Janvier 2024',
    centre: 'Mairie de Douala 1er (Bonanjo)',
    status: 'archived',
    statusLabel: 'Délivré',
    progressPercent: 100,
    currentStepLabel: 'Clôturé le 12 Janvier 2024',
    actRef: '#BUNEC-MAR-2024-00431',
    steps: [
      {
        label: 'Demande soumise',
        date: '10 Jan. 2024',
        detail: 'Portail Citoyen Douala',
        completed: true
      },
      {
        label: 'Délivré et conservé au coffre-fort BUNEC',
        date: '12 Jan. 2024',
        detail: 'Sceau de la République du Cameroun apposé',
        completed: true
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: CivilNotification[] = [
  {
    id: 'notif-1',
    title: 'Déclaration de naissance : Délai légal de 90 jours (J-15)',
    message:
      'Il vous reste 15 jours pour finaliser l\'enregistrement de la naissance de Ekollo à la Mairie de Douala 5e (Bonamoussadi). Au-delà des 90 jours légaux prescrits par la Loi N° 2011/011, un jugement supplétif au Tribunal de Première Instance de Ndokoti sera obligatoire.',
    timeAgo: 'Il y a 25 min',
    category: 'urgent',
    group: 'today',
    unread: true,
    accentColor: '#ba1a1a',
    tag: 'URGENT • DÉLAI LÉGAL CAMEROUN',
    icon: 'hourglass_top',
    actRef: '#DLA5-DEC-2025-01204',
    actionPrimary: { label: 'Finaliser la déclaration', action: 'sign' },
    actionSecondary: { label: 'Consulter le dossier', action: 'view_dossier' }
  },
  {
    id: 'notif-2',
    title: 'Attestation de mariage coutumier Sawa requise',
    message:
      'L\'officier d\'état civil de Douala 1er requiert l\'homologation signée de la Chefferie Supérieure du Canton Bell afin de valider la mention conjointe sur votre livret de famille.',
    timeAgo: '09:42',
    category: 'urgent',
    group: 'today',
    unread: true,
    accentColor: '#d86e28',
    tag: 'ACTION REQUISE',
    icon: 'upload_file',
    actRef: '#BUNEC-DLA1-2025-08491',
    actionPrimary: { label: 'Transmettre la pièce', action: 'upload_piece' }
  },
  {
    id: 'notif-3',
    title: 'Copie intégrale d\'acte de naissance délivrée',
    message:
      'Le Maire de Douala 1er a signé votre acte officiel. Votre copie intégrale certifiée conforme avec sceau sécurisé BUNEC et timbre DGI est prête pour téléchargement.',
    timeAgo: 'Hier, 16:15',
    category: 'demarches',
    group: 'yesterday',
    unread: false,
    accentColor: '#065f46',
    tag: 'DISPONIBLE • SCELLÉ BUNEC',
    icon: 'verified_user',
    actRef: '#BUNEC-DLA1-2025-08491',
    actionPrimary: { label: 'Télécharger l\'acte certifié', action: 'download' }
  },
  {
    id: 'notif-4',
    title: 'Permanence d\'état civil à l\'Hôtel de Ville de Bonanjo',
    message:
      'Les guichets de la Mairie de Douala 1er sont ouverts du lundi au vendredi de 07h30 à 15h30. Vos demandes dématérialisées sur ce portail officiel restent accessibles 24h/24.',
    timeAgo: 'Mardi, 11:00',
    category: 'infos',
    group: 'this-week',
    unread: false,
    accentColor: '#3755c3',
    tag: 'INFORMATION CIVIQUE',
    icon: 'account_balance'
  },
  {
    id: 'notif-5',
    title: 'Paiement sécurisé timbre fiscal via Mobile Money',
    message:
      'Paiement de 1 500 FCFA confirmé via MTN MoMo / Orange Money Cameroun pour la délivrance du duplicata N° CM-DGI-WRI-8491.',
    timeAgo: 'Lundi, 18:34',
    category: 'infos',
    group: 'this-week',
    unread: false,
    accentColor: '#74777e',
    tag: 'DGI TIMBRE FISCAL',
    icon: 'payments'
  },
  {
    id: 'notif-6',
    title: 'Extrait d\'acte de mariage archivé au coffre-fort',
    message:
      'Le document délivré à la Mairie de Bonanjo est conservé en toute sécurité dans votre coffre-fort citoyen BUNEC Littoral.',
    timeAgo: '27 oct.',
    category: 'demarches',
    group: 'this-week',
    unread: false,
    accentColor: '#c4c6ce',
    tag: 'ARCHIVÉ',
    icon: 'inventory_2',
    actionSecondary: { label: 'Télécharger à nouveau', action: 'renew' }
  }
];

export interface DoualaCentreInfo {
  id: string;
  arrondissementId: 'dla1' | 'dla2' | 'dla3' | 'dla4' | 'dla5' | 'dla6' | 'bunec';
  arrondissementLabel: string;
  name: string;
  typeLabel: string;
  quartiers: string;
  mapsQuery: string;
}

export const DOUALA_CENTRES: DoualaCentreInfo[] = [
  {
    id: 'dla1-bonanjo',
    arrondissementId: 'dla1',
    arrondissementLabel: 'Douala 1er',
    name: "Centre Principal d'État Civil de Douala 1er (Bonanjo)",
    typeLabel: 'Centre Principal • Mairie Douala 1er',
    quartiers: 'Bonanjo, Bali, Koumassi, Plateau Joss',
    mapsQuery: 'Mairie de Douala 1er Bonanjo Douala Cameroun'
  },
  {
    id: 'dla1-akwa',
    arrondissementId: 'dla1',
    arrondissementLabel: 'Douala 1er',
    name: "Centre Spécial d'État Civil d'Akwa",
    typeLabel: 'Centre Spécial • Douala 1er',
    quartiers: 'Akwa, Akwa-Nord, Bonapriso, Hydrocarbures',
    mapsQuery: 'Mairie Douala 1er Akwa Douala Cameroun'
  },
  {
    id: 'dla1-deido',
    arrondissementId: 'dla1',
    arrondissementLabel: 'Douala 1er',
    name: "Centre Spécial d'État Civil de Deido",
    typeLabel: 'Centre Spécial • Douala 1er',
    quartiers: 'Deido, Grand-Moulin, Bonatone, New-Deido',
    mapsQuery: 'Deido Douala 1er Cameroun'
  },
  {
    id: 'dla2-newbell',
    arrondissementId: 'dla2',
    arrondissementLabel: 'Douala 2e',
    name: "Centre Principal d'État Civil de Douala 2e (New Bell)",
    typeLabel: 'Centre Principal • Mairie Douala 2e',
    quartiers: 'New Bell, Babylone, Nkolmintag, Youpwe',
    mapsQuery: 'Mairie de Douala 2e New Bell Douala Cameroun'
  },
  {
    id: 'dla2-bessengue',
    arrondissementId: 'dla2',
    arrondissementLabel: 'Douala 2e',
    name: "Centre Spécial d'État Civil de Bessengue / Congo",
    typeLabel: 'Centre Spécial • Douala 2e',
    quartiers: 'Bessengue, Camp Yabassi, Congo, Lagos Market',
    mapsQuery: 'Bessengue Douala 2e Cameroun'
  },
  {
    id: 'dla3-logbaba',
    arrondissementId: 'dla3',
    arrondissementLabel: 'Douala 3e',
    name: "Centre Principal d'État Civil de Douala 3e (Logbaba)",
    typeLabel: 'Centre Principal • Mairie Douala 3e',
    quartiers: 'Logbaba, Bassa, Ndokoti, Dakar, Madagascar',
    mapsQuery: 'Mairie de Douala 3e Logbaba Douala Cameroun'
  },
  {
    id: 'dla3-ndogpassi',
    arrondissementId: 'dla3',
    arrondissementLabel: 'Douala 3e',
    name: "Centre Spécial d'État Civil de Ndogpassi",
    typeLabel: 'Centre Spécial • Douala 3e',
    quartiers: 'Ndogpassi I-III, Village, PK10, PK12',
    mapsQuery: 'Ndogpassi Douala 3e Cameroun'
  },
  {
    id: 'dla3-nyalla',
    arrondissementId: 'dla3',
    arrondissementLabel: 'Douala 3e',
    name: "Centre Spécial d'État Civil de Nyalla / Yassa",
    typeLabel: 'Centre Spécial • Douala 3e',
    quartiers: 'Nyalla, Yassa, Japoma, Pk14, Dibamba',
    mapsQuery: 'Nyalla Yassa Douala 3e Cameroun'
  },
  {
    id: 'dla4-bonaberi',
    arrondissementId: 'dla4',
    arrondissementLabel: 'Douala 4e',
    name: "Centre Principal d'État Civil de Douala 4e (Bonabéri)",
    typeLabel: 'Centre Principal • Mairie Douala 4e',
    quartiers: 'Bonabéri, Grand Hangar, Bonassama, Ancienne Route',
    mapsQuery: 'Mairie de Douala 4e Bonaberi Douala Cameroun'
  },
  {
    id: 'dla4-sodiko',
    arrondissementId: 'dla4',
    arrondissementLabel: 'Douala 4e',
    name: "Centre Spécial d'État Civil de Sodiko / Mabanda",
    typeLabel: 'Centre Spécial • Douala 4e',
    quartiers: 'Sodiko, Mabanda, Bojongo, Mambanda',
    mapsQuery: 'Sodiko Bonaberi Douala 4e Cameroun'
  },
  {
    id: 'dla5-bonamoussadi',
    arrondissementId: 'dla5',
    arrondissementLabel: 'Douala 5e',
    name: "Centre Principal d'État Civil de Douala 5e (Bonamoussadi)",
    typeLabel: 'Centre Principal • Mairie Douala 5e',
    quartiers: 'Bonamoussadi, Kotto, Denver, Sable',
    mapsQuery: 'Mairie de Douala 5e Bonamoussadi Douala Cameroun'
  },
  {
    id: 'dla5-makepe',
    arrondissementId: 'dla5',
    arrondissementLabel: 'Douala 5e',
    name: "Centre Spécial d'État Civil de Makèpè / Bepanda",
    typeLabel: 'Centre Spécial • Douala 5e',
    quartiers: 'Makèpè, Bepanda, Cité des Palmiers, Ange Raphaël',
    mapsQuery: 'Makepe Douala 5e Cameroun'
  },
  {
    id: 'dla5-logpom',
    arrondissementId: 'dla5',
    arrondissementLabel: 'Douala 5e',
    name: "Centre Spécial d'État Civil de Logpom / PK14",
    typeLabel: 'Centre Spécial • Douala 5e',
    quartiers: 'Logpom, Logbessou, Lendi, PK14',
    mapsQuery: 'Logpom Douala 5e Cameroun'
  },
  {
    id: 'dla6-manoka',
    arrondissementId: 'dla6',
    arrondissementLabel: 'Douala 6e',
    name: "Centre Principal d'État Civil de Douala 6e (Manoka)",
    typeLabel: 'Centre Principal • Mairie Douala 6e',
    quartiers: 'Île de Manoka, Cap Cameroun, Toube, Youme',
    mapsQuery: 'Manoka Douala 6e Cameroun'
  },
  {
    id: 'bunec-littoral',
    arrondissementId: 'bunec',
    arrondissementLabel: 'BUNEC Littoral',
    name: 'Antenne Régionale BUNEC du Littoral (Bonanjo)',
    typeLabel: 'Centralisation Régionale • BUNEC',
    quartiers: 'Archives Centrales du Wouri, Certification 2D-Doc',
    mapsQuery: 'BUNEC Littoral Bonanjo Douala Cameroun'
  }
];

export const DOUALA_ARRONDISSEMENTS = [
  { id: 'dla1', name: 'Douala 1er (Bonanjo, Akwa, Bali, Deido)', centre: "Centre Principal d'État Civil de Douala 1er (Bonanjo)" },
  { id: 'dla2', name: 'Douala 2e (New Bell, Babylone, Nkolmintag)', centre: "Centre Principal d'État Civil de Douala 2e (New Bell)" },
  { id: 'dla3', name: 'Douala 3e (Logbaba, Ndogpassi, Nyalla)', centre: "Centre Principal d'État Civil de Douala 3e (Logbaba)" },
  { id: 'dla4', name: 'Douala 4e (Bonabéri, Grand Hangar)', centre: "Centre Principal d'État Civil de Douala 4e (Bonabéri)" },
  { id: 'dla5', name: 'Douala 5e (Bonamoussadi, Makepe, Kotto, Logpom)', centre: "Centre Principal d'État Civil de Douala 5e (Bonamoussadi)" },
  { id: 'dla6', name: 'Douala 6e (Manoka, Cap Cameroun)', centre: "Centre Principal d'État Civil de Douala 6e (Manoka)" }
];

export const DOUALA_HOPITAUX = [
  'Hôpital Laquintinie de Douala (Maternité)',
  'Hôpital Général de Douala',
  'Hôpital Gynéco-Obstétrique et Pédiatrique de Douala (Yassa)',
  'Hôpital de District de Deido',
  'Hôpital de District de Bonassama (Bonabéri)',
  'Hôpital de District de New Bell',
  'Hôpital de District de Logbaba',
  'Polyclinique Soppo Priso (Bonapriso)',
  'Clinique Muna (Bonanjo)'
];

export function filterDoualaCentres(arrondissementId: string, query: string): DoualaCentreInfo[] {
  const q = query.trim().toLowerCase();
  return DOUALA_CENTRES.filter((c) => {
    const matchesArrd =
      !arrondissementId || arrondissementId === 'tous' || c.arrondissementId === arrondissementId;
    if (!matchesArrd) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.arrondissementLabel.toLowerCase().includes(q) ||
      c.quartiers.toLowerCase().includes(q) ||
      c.typeLabel.toLowerCase().includes(q)
    );
  });
}

export function findDoualaCentreByIdOrName(idOrName: string): DoualaCentreInfo {
  const clean = idOrName.trim().toLowerCase();
  return (
    DOUALA_CENTRES.find(
      (c) =>
        c.id.toLowerCase() === clean ||
        c.name.toLowerCase() === clean ||
        c.name.toLowerCase().includes(clean) ||
        clean.includes(c.arrondissementLabel.toLowerCase())
    ) || DOUALA_CENTRES[0]
  );
}

/**
 * Validates whether an act reference matches Douala / Cameroon BUNEC format
 */
export function validateCivilReference(rawInput: string): {
  valid: boolean;
  normalized: string;
  matchedAct?: CivilAct;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Veuillez saisir un numéro d\'acte ou une référence BUNEC.' };
  }

  const clean = trimmed.replace(/^#/, '').toUpperCase();
  const matched = INITIAL_ACTS.find(
    (a) =>
      a.reference.replace(/^#/, '').toUpperCase() === clean ||
      a.acteNumber.toUpperCase() === clean ||
      a.reference.toUpperCase().includes(clean) ||
      a.acteNumber.toUpperCase().includes(clean)
  );

  if (matched) {
    return { valid: true, normalized: matched.reference, matchedAct: matched };
  }

  // Check Cameroonian BUNEC patterns: e.g. BUNEC-DLA1-2025-08491, DLA5-DEC-2025-01204, 1482/EC/DLA1/1998
  const refPattern = /^([A-Z0-9]{3,6}-){1,2}\d{4}-\d{4,5}$/;
  const actPattern = /^\d{1,5}(\/[A-Z0-9]+){0,3}\/\d{4}$/;

  if (refPattern.test(clean) || actPattern.test(clean)) {
    return {
      valid: true,
      normalized: clean.startsWith('#') ? clean : `#${clean}`
    };
  }

  return {
    valid: false,
    normalized: clean,
    error: 'Format non reconnu. Exemple attendu : BUNEC-DLA1-2025-08491 ou 1482/EC/DLA1/1998.'
  };
}

/**
 * Filter civil acts based on selected tab and search query
 */
export function filterCivilActs(acts: CivilAct[], category: string, query: string): CivilAct[] {
  const q = query.trim().toLowerCase();

  return acts.filter((act) => {
    let matchesCategory = true;
    if (category === 'naissances') {
      matchesCategory = act.type === 'naissance';
    } else if (category === 'mariages') {
      matchesCategory = act.type === 'mariage' || act.type === 'coutumier';
    } else if (category === 'deces') {
      matchesCategory = act.type === 'deces';
    } else if (category === 'extraits') {
      matchesCategory = act.variant.includes('extrait') || act.variant === 'copie-integrale';
    } else if (category === 'pre-declarations') {
      matchesCategory = act.type === 'pre-declaration';
    }

    if (!matchesCategory) return false;

    if (!q) return true;

    return (
      act.reference.toLowerCase().includes(q) ||
      act.titulaire.nom.toLowerCase().includes(q) ||
      act.titulaire.prenoms.toLowerCase().includes(q) ||
      act.typeLabel.toLowerCase().includes(q) ||
      act.variantLabel.toLowerCase().includes(q) ||
      act.acteNumber.toLowerCase().includes(q) ||
      act.arrondissement.toLowerCase().includes(q) ||
      act.centreEtatCivil.toLowerCase().includes(q)
    );
  });
}

/**
 * Computes estimated file size in MB based on resolution DPI
 */
export function computeExportSize(dpi: number): { sizeMb: number; label: string; note: string } {
  if (dpi <= 150) {
    return {
      sizeMb: 0.45,
      label: '450 Ko',
      note: 'Optimisé mobile et connexion Internet au Cameroun'
    };
  }
  if (dpi <= 300) {
    return {
      sizeMb: 1.2,
      label: '1.2 Mo',
      note: 'Standard préfectures, mairies de Douala & administrations publiques (BUNEC)'
    };
  }
  return {
    sizeMb: 3.6,
    label: '3.6 Mo',
    note: 'Haute définition d\'archivage légal (PDF/A-2b 600 DPI, ambassades & consulats)'
  };
}

/**
 * Formats a date into official administrative format
 */
export function formatFrenchDate(isoOrText: string): string {
  if (!isoOrText) return '';
  if (isoOrText.includes('-')) {
    const parts = isoOrText.split('-');
    if (parts.length === 3) {
      const day = parseInt(parts[2], 10);
      const months = [
        'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
        'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
      ];
      const month = months[parseInt(parts[1], 10) - 1] || parts[1];
      const year = parts[0];
      return `${day} ${month} ${year}`;
    }
  }
  return isoOrText;
}
