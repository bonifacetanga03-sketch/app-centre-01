/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import {
  DOUALA_CENTRES,
  DOUALA_HOPITAUX,
  type DoualaCentreInfo,
  type Dossier,
  filterDoualaCentres
} from '../utils/civilRegistry.ts';

interface NewRequestViewProps {
  selectedCentre: DoualaCentreInfo;
  onSelectCentre: (centre: DoualaCentreInfo) => void;
  onLocateOnMaps: (query: string, label: string) => void;
  onSuccess: (newDossier: Dossier) => void;
  onNavigate: (view: string) => void;
  onShowToast: (message: string, icon?: string) => void;
}

export function NewRequestView({
  selectedCentre,
  onSelectCentre,
  onLocateOnMaps,
  onSuccess,
  onNavigate,
  onShowToast
}: NewRequestViewProps) {
  const [requestMode, setRequestMode] = useState<'declaration' | 'retrait'>('declaration');
  const [actKind, setActKind] = useState<'Naissance' | 'Mariage' | 'Décès'>('Naissance');
  const [formatVariant, setFormatVariant] = useState<'copie-integrale' | 'extrait-filiation' | 'extrait-sans-filiation'>('copie-integrale');

  // Form fields for Cameroon / Douala
  const [nomNaissance, setNomNaissance] = useState('NJOH DIBOUNDJE');
  const [prenoms, setPrenoms] = useState('Epossi Ngono');
  const [dateNaissance, setDateNaissance] = useState('1998-05-24');
  const [arrondissementFilter, setArrondissementFilter] = useState<string>('tous');
  const [repertoriageCentreId, setRepertoriageCentreId] = useState<string>(selectedCentre.id);
  const [samePickupCentre, setSamePickupCentre] = useState<boolean>(true);
  const [pickupCentreId, setPickupCentreId] = useState<string>(selectedCentre.id);
  const [lieuNaissance, setLieuNaissance] = useState('Hôpital Laquintinie de Douala (Maternité)');

  useEffect(() => {
    setRepertoriageCentreId(selectedCentre.id);
    if (samePickupCentre) {
      setPickupCentreId(selectedCentre.id);
    }
  }, [selectedCentre, samePickupCentre]);

  const activeRepertoriageCentre =
    DOUALA_CENTRES.find((c) => c.id === repertoriageCentreId) || selectedCentre;
  const activePickupCentre = samePickupCentre
    ? activeRepertoriageCentre
    : DOUALA_CENTRES.find((c) => c.id === pickupCentreId) || activeRepertoriageCentre;
  const filteredCentresForSelect = filterDoualaCentres(arrondissementFilter, '');

  // Parents
  const [nomPere, setNomPere] = useState('NJOH DIBOUNDJE');
  const [prenomsPere, setPrenomsPere] = useState('Moukoko Ndongo');
  const [nomMere, setNomMere] = useState('MANGA EBELLE');
  const [prenomsMere, setPrenomsMere] = useState('Eyenga Ngoa');

  // Motif
  const [motif, setMotif] = useState('cni_passeport');

  // Justificatifs
  const [uploadedCni, setUploadedCni] = useState<string | null>('cni_cm_epossi_njoh_rectoverso.pdf');
  const [uploadedLivret, setUploadedLivret] = useState<string | null>(null);

  // Delivery
  const [deliveryMethod, setDeliveryMethod] = useState<'digital' | 'retrait_mairie'>('retrait_mairie');
  const [momoNumber, setMomoNumber] = useState('+237 699 45 12 80');

  // Consent
  const [consentLegal, setConsentLegal] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nomNaissance.trim() || !prenoms.trim() || !dateNaissance) {
      onShowToast('Veuillez renseigner les champs obligatoires.', 'error');
      return;
    }

    if (!consentLegal) {
      onShowToast('Veuillez certifier sur l\'honneur selon le Code Pénal Camerounais.', 'warning');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const randomId = Math.floor(1000 + Math.random() * 9000);
      const code = activeRepertoriageCentre.arrondissementId.toUpperCase();
      const newRef = `#BUNEC-${code}-2025-0${randomId}`;
      const prefixLabel =
        requestMode === 'declaration' ? 'Déclaration officielle' : 'Retrait / Demande';
      const variantText =
        formatVariant === 'copie-integrale'
          ? `Copie intégrale (${actKind.toLowerCase()})`
          : `Extrait d'acte (${actKind.toLowerCase()})`;

      const newDossier: Dossier = {
        id: `dossier-${Date.now()}`,
        reference: newRef,
        title: `${prefixLabel} • ${variantText}`,
        type: actKind,
        titulaire: `${prenoms} ${nomNaissance}`,
        dateDepot: 'Aujourd\'hui',
        centre: activeRepertoriageCentre.name,
        centreRetrait:
          deliveryMethod === 'retrait_mairie' || requestMode === 'retrait'
            ? activePickupCentre.name
            : 'Téléchargement numérique sécurisé 2D-Doc',
        status: 'progress',
        statusLabel: 'En traitement',
        progressPercent: 33,
        currentStepLabel: `Étape 1 sur 3 : Instruction au ${activeRepertoriageCentre.arrondissementLabel}`,
        steps: [
          {
            label:
              requestMode === 'declaration'
                ? 'Déclaration répertoriée sur le registre CUD Douala'
                : 'Demande de retrait enregistrée au guichet CUD',
            date: 'Aujourd\'hui • 10:00',
            detail: activeRepertoriageCentre.name,
            completed: true
          },
          {
            label: 'Vérification de la souche dans le registre des archives',
            date: 'En cours',
            detail: `Contrôleur BUNEC (${activeRepertoriageCentre.arrondissementLabel})`,
            completed: false
          },
          {
            label:
              deliveryMethod === 'retrait_mairie' || requestMode === 'retrait'
                ? `Mise à disposition au guichet : ${activePickupCentre.name}`
                : 'Signature de l\'Officier & Sceau 2D-Doc numérique',
            date: 'Prévu sous 24h',
            detail: 'Délivrance avec timbre fiscal DGI',
            completed: false
          }
        ]
      };

      onSelectCentre(activeRepertoriageCentre);
      onSuccess(newDossier);
      setIsSubmitting(false);
      onShowToast(
        `Dossier ${newRef} répertorié au ${activeRepertoriageCentre.name} !`,
        'check_circle'
      );
      onNavigate('dossiers');
    }, 800);
  };

  return (
    <div className="flex flex-col w-full pb-24 max-w-xl mx-auto space-y-4">
      {/* Progression Stepper Bar */}
      <section className="bg-white shadow-sm rounded-xl p-4 border border-[#dde9ff]">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-[#3755c3] uppercase tracking-wider">
            Étape 2 sur 4
          </span>
          <span className="text-xs text-[#43474d] font-semibold">
            Titulaire & Justificatifs • Mairies de Douala
          </span>
        </div>

        {/* Step Track */}
        <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full rounded-full overflow-hidden bg-[#e6eeff] mb-2.5">
          <div className="bg-[#3755c3] rounded-full h-full" />
          <div className="bg-[#3755c3] rounded-full h-full" />
          <div className="bg-[#d5e3fd] rounded-full h-full" />
          <div className="bg-[#d5e3fd] rounded-full h-full" />
        </div>

        {/* Stepper Labels */}
        <div className="grid grid-cols-4 text-center gap-1">
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[16px] text-[#3755c3]" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
            <span className="text-[10px] text-[#3755c3] font-semibold mt-0.5 truncate w-full">Nature</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[16px] text-[#3755c3]" style={{ fontVariationSettings: "'FILL' 1" }}>
              radio_button_checked
            </span>
            <span className="text-[10px] text-[#000f22] font-semibold mt-0.5 truncate w-full">Titulaire</span>
          </div>
          <div className="flex flex-col items-center opacity-50">
            <span className="material-symbols-outlined text-[16px] text-[#74777e]">attachment</span>
            <span className="text-[10px] text-[#43474d] mt-0.5 truncate w-full">Pièces</span>
          </div>
          <div className="flex flex-col items-center opacity-50">
            <span className="material-symbols-outlined text-[16px] text-[#74777e]">verified</span>
            <span className="text-[10px] text-[#43474d] mt-0.5 truncate w-full">Paiement DGI</span>
          </div>
        </div>
      </section>

      {/* Act Type Notice Banner */}
      <section className="bg-[#0a2540] text-white rounded-xl p-4 shadow-sm relative overflow-hidden border border-[#0a2540]">
        <CameroonRibbon heightClass="h-1" className="mb-2.5" />
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[#dde1ff] text-[22px]">badge</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] uppercase tracking-wider text-[#b8c4ff] font-bold">
                Acte Sollicité à Douala
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FCD116]" />
              <span className="text-[10px] text-[#d2e4ff]">Réf. DLA-BUNEC-2025</span>
            </div>
            <p className="font-serif font-bold text-lg text-white mt-0.5">
              Acte de Naissance Certifié
            </p>
            <p className="text-xs text-[#b0c8eb] mt-0.5">
              Délivré sous le sceau de la République du Cameroun • Région du Littoral
            </p>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
        {/* 0. Type d'opération : Déclaration ou Retrait d'Acte */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff] space-y-3">
          <div>
            <h2 className="font-serif font-bold text-base text-[#000f22]">
              Objet de votre démarche à Douala
            </h2>
            <p className="text-xs text-[#43474d]">
              Choisissez s'il s'agit d'une nouvelle déclaration ou du retrait d'un acte existant
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRequestMode('declaration')}
              className={`min-h-[44px] px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                requestMode === 'declaration'
                  ? 'bg-[#0a2540] text-white border-[#0a2540] shadow-xs'
                  : 'bg-[#eff4ff] text-[#0d1c2f] border-[#dde9ff]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">edit_document</span>
              <span>Déclaration</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRequestMode('retrait');
                setDeliveryMethod('retrait_mairie');
              }}
              className={`min-h-[44px] px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                requestMode === 'retrait'
                  ? 'bg-[#0a2540] text-white border-[#0a2540] shadow-xs'
                  : 'bg-[#eff4ff] text-[#0d1c2f] border-[#dde9ff]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">local_mall</span>
              <span>Retrait d'acte</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['Naissance', 'Mariage', 'Décès'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setActKind(kind)}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold border transition-colors ${
                  actKind === kind
                    ? 'bg-[#3755c3] text-white border-[#3755c3]'
                    : 'bg-[#f8f9ff] text-[#0d1c2f] border-[#dde9ff]'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>
        </section>

        {/* 1. Format du document sollicité */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff]">
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-bold text-[#000f22]">Format du document sollicité</label>
            <span className="text-[11px] text-[#ba1a1a] font-bold">* (requis)</span>
          </div>
          <p className="text-xs text-[#43474d] mb-3">
            Sélectionnez la nature de la transcription certifiée par l'Officier de Douala :
          </p>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => setFormatVariant('copie-integrale')}
              className={`flex items-center justify-between p-3 rounded-lg text-left transition-all ${
                formatVariant === 'copie-integrale'
                  ? 'bg-[#0a2540] text-white shadow-sm ring-1 ring-[#0a2540]'
                  : 'bg-[#eff4ff] text-[#0d1c2f] hover:bg-[#e6eeff]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    formatVariant === 'copie-integrale' ? 'text-[#b8c4ff]' : 'text-[#74777e]'
                  }`}
                  style={formatVariant === 'copie-integrale' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {formatVariant === 'copie-integrale' ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <div>
                  <span className="text-xs font-bold block truncate">Copie intégrale conforme</span>
                  <span className={`text-[11px] block leading-tight ${formatVariant === 'copie-integrale' ? 'text-[#b0c8eb]' : 'text-[#43474d]'}`}>
                    Reproduit fidèlement les mentions marginales, filiations et jugements
                  </span>
                </div>
              </div>
              <span className="text-[10px] bg-[#3755c3] text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 ml-2">
                Recommandé
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFormatVariant('extrait-filiation')}
              className={`flex items-center justify-between p-3 rounded-lg text-left transition-all ${
                formatVariant === 'extrait-filiation'
                  ? 'bg-[#0a2540] text-white shadow-sm ring-1 ring-[#0a2540]'
                  : 'bg-[#eff4ff] text-[#0d1c2f] hover:bg-[#e6eeff]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    formatVariant === 'extrait-filiation' ? 'text-[#b8c4ff]' : 'text-[#74777e]'
                  }`}
                  style={formatVariant === 'extrait-filiation' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {formatVariant === 'extrait-filiation' ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <div>
                  <span className="text-xs font-bold block truncate">Extrait d'acte avec filiation</span>
                  <span className={`text-[11px] block leading-tight ${formatVariant === 'extrait-filiation' ? 'text-[#b0c8eb]' : 'text-[#43474d]'}`}>
                    Synthèse certifiée avec indication des parents
                  </span>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormatVariant('extrait-sans-filiation')}
              className={`flex items-center justify-between p-3 rounded-lg text-left transition-all ${
                formatVariant === 'extrait-sans-filiation'
                  ? 'bg-[#0a2540] text-white shadow-sm ring-1 ring-[#0a2540]'
                  : 'bg-[#eff4ff] text-[#0d1c2f] hover:bg-[#e6eeff]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    formatVariant === 'extrait-sans-filiation' ? 'text-[#b8c4ff]' : 'text-[#74777e]'
                  }`}
                  style={formatVariant === 'extrait-sans-filiation' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {formatVariant === 'extrait-sans-filiation' ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <div>
                  <span className="text-xs font-bold block truncate">Extrait sans filiation</span>
                  <span className={`text-[11px] block leading-tight ${formatVariant === 'extrait-sans-filiation' ? 'text-[#b0c8eb]' : 'text-[#43474d]'}`}>
                    Pour démarches simples ne requérant pas la mention des ascendants
                  </span>
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* 2. Personne concernée à Douala */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff]">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#3755c3]">
              <span className="material-symbols-outlined text-[18px]">person</span>
            </div>
            <div>
              <h2 className="font-serif font-bold text-base text-[#000f22]">Personne concernée</h2>
              <p className="text-xs text-[#43474d]">Identité figurant sur le registre d'état civil de Douala</p>
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            {/* Nom de famille */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-[#000f22]" htmlFor="nom">Nom de naissance (Nom de famille)</label>
                <span className="text-[11px] text-[#ba1a1a] font-bold">*</span>
              </div>
              <input
                id="nom"
                required
                type="text"
                value={nomNaissance}
                onChange={(e) => setNomNaissance(e.target.value)}
                placeholder="Ex : NJOH DIBOUNDJE, TCHOUA, MOUKOKO"
                className="w-full h-11 px-3.5 rounded-lg bg-[#eff4ff] border border-[#dde9ff] text-sm text-[#000f22] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
              />
            </div>

            {/* Prénoms */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-[#000f22]" htmlFor="prenoms">Prénoms</label>
                <span className="text-[11px] text-[#ba1a1a] font-bold">*</span>
              </div>
              <input
                id="prenoms"
                required
                type="text"
                value={prenoms}
                onChange={(e) => setPrenoms(e.target.value)}
                placeholder="Ex : Epossi Ngono"
                className="w-full h-11 px-3.5 rounded-lg bg-[#eff4ff] border border-[#dde9ff] text-sm text-[#000f22] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
              />
            </div>

            {/* Date de naissance */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-[#000f22]" htmlFor="date">Date de naissance</label>
                <span className="text-[11px] text-[#ba1a1a] font-bold">*</span>
              </div>
              <input
                id="date"
                required
                type="date"
                value={dateNaissance}
                onChange={(e) => setDateNaissance(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-[#eff4ff] border border-[#dde9ff] text-sm text-[#000f22] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
              />
            </div>

            {/* Choix du Centre d'État Civil à Douala (Où répertorier l'acte) */}
            <div className="rounded-xl bg-[#eff4ff] p-3 border border-[#dde9ff] space-y-2.5">
              <div className="flex justify-between items-center gap-2">
                <label className="text-xs font-bold text-[#000f22]" htmlFor="centre-repertoriage">
                  Centre de Douala où répertorier cet acte
                </label>
                <span className="text-[11px] text-[#ba1a1a] font-bold">*</span>
              </div>

              {/* Filter by arrondissement */}
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
                {[
                  { id: 'tous', label: 'Tous' },
                  { id: 'dla1', label: 'Douala 1er' },
                  { id: 'dla2', label: 'Douala 2e' },
                  { id: 'dla3', label: 'Douala 3e' },
                  { id: 'dla4', label: 'Douala 4e' },
                  { id: 'dla5', label: 'Douala 5e' },
                  { id: 'dla6', label: 'Douala 6e' },
                  { id: 'bunec', label: 'BUNEC' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setArrondissementFilter(f.id);
                      const matches = filterDoualaCentres(f.id, '');
                      if (matches.length > 0 && !matches.some((c) => c.id === repertoriageCentreId)) {
                        setRepertoriageCentreId(matches[0].id);
                        onSelectCentre(matches[0]);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                      arrondissementFilter === f.id
                        ? 'bg-[#0a2540] text-white'
                        : 'bg-white text-[#43474d] border border-[#dde9ff]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <select
                id="centre-repertoriage"
                value={activeRepertoriageCentre.id}
                onChange={(e) => {
                  const chosen = DOUALA_CENTRES.find((c) => c.id === e.target.value);
                  if (chosen) {
                    setRepertoriageCentreId(chosen.id);
                    onSelectCentre(chosen);
                  }
                }}
                className="w-full h-11 px-3 rounded-lg bg-white border border-[#dde9ff] text-xs text-[#000f22] font-semibold focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
              >
                {filteredCentresForSelect.map((centre) => (
                  <option key={centre.id} value={centre.id}>
                    {centre.arrondissementLabel} — {centre.name}
                  </option>
                ))}
              </select>

              <p className="text-[11px] text-[#43474d]">
                Quartiers couverts : {activeRepertoriageCentre.quartiers}
              </p>

              <button
                type="button"
                onClick={() =>
                  onLocateOnMaps(activeRepertoriageCentre.mapsQuery, activeRepertoriageCentre.name)
                }
                className="w-full min-h-[38px] px-3 py-2 rounded-lg bg-white hover:bg-[#dde9ff] text-[#0a2540] border border-[#dde9ff] text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-[#CE1126]">location_on</span>
                <span>Voir la localisation exacte sur Google Maps</span>
              </button>
            </div>

            {/* Lieu / Hôpital de naissance à Douala */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-[#000f22]" htmlFor="hopital">
                  Lieu ou Formation Sanitaire de naissance
                </label>
                <span className="text-[11px] text-[#ba1a1a] font-bold">*</span>
              </div>
              <select
                id="hopital"
                value={lieuNaissance}
                onChange={(e) => setLieuNaissance(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-[#eff4ff] border border-[#dde9ff] text-sm text-[#000f22] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
              >
                {DOUALA_HOPITAUX.map((h, i) => (
                  <option key={i} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* 3. Filiation déclarée (Parents) */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#3755c3]">
                <span className="material-symbols-outlined text-[18px]">family_restroom</span>
              </div>
              <div>
                <h2 className="font-serif font-bold text-base text-[#000f22]">Filiation déclarée</h2>
                <p className="text-xs text-[#43474d]">Ascendants légaux inscrits au registre de Douala</p>
              </div>
            </div>
            <span className="text-[11px] text-[#ba1a1a] font-bold">* (requis)</span>
          </div>

          {/* Père */}
          <div className="bg-[#eff4ff] rounded-lg p-3 mb-3 border border-[#dde9ff]">
            <span className="text-xs font-bold text-[#3755c3] uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">man</span>
              Parent 1 (Père)
            </span>
            <div className="grid grid-cols-1 gap-2">
              <input
                type="text"
                placeholder="Nom du père (ex: NJOH DIBOUNDJE)"
                value={nomPere}
                onChange={(e) => setNomPere(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#dde9ff] text-xs text-[#000f22] font-medium"
              />
              <input
                type="text"
                placeholder="Prénoms du père (ex: Moukoko Ndongo)"
                value={prenomsPere}
                onChange={(e) => setPrenomsPere(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#dde9ff] text-xs text-[#000f22] font-medium"
              />
            </div>
          </div>

          {/* Mère */}
          <div className="bg-[#eff4ff] rounded-lg p-3 border border-[#dde9ff]">
            <span className="text-xs font-bold text-[#3755c3] uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">woman</span>
              Parent 2 (Mère)
            </span>
            <div className="grid grid-cols-1 gap-2">
              <input
                type="text"
                placeholder="Nom de jeune fille de la mère (ex: MANGA EBELLE)"
                value={nomMere}
                onChange={(e) => setNomMere(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#dde9ff] text-xs text-[#000f22] font-medium"
              />
              <input
                type="text"
                placeholder="Prénoms de la mère (ex: Eyenga Ngoa)"
                value={prenomsMere}
                onChange={(e) => setPrenomsMere(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#dde9ff] text-xs text-[#000f22] font-medium"
              />
            </div>
          </div>
        </section>

        {/* 4. Motif de la démarche au Cameroun */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#3755c3]">
                <span className="material-symbols-outlined text-[18px]">assignment_turned_in</span>
              </div>
              <label className="text-sm font-bold text-[#000f22]">Motif de la démarche</label>
            </div>
            <span className="text-[11px] text-[#ba1a1a] font-bold">*</span>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              { id: 'cni_passeport', label: 'CNI / Passeport CEMAC', icon: 'credit_card' },
              { id: 'mariage', label: 'Mariage / Dot Sawa', icon: 'favorite' },
              { id: 'concours', label: 'Concours / ENS / ENAM', icon: 'school' },
              { id: 'autre', label: 'Autre démarche CUD', icon: 'more_horiz' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMotif(m.id)}
                className={`flex items-center gap-2 p-2.5 rounded-lg text-left text-xs font-bold transition-all ${
                  motif === m.id
                    ? 'bg-[#000f22] text-white shadow-xs'
                    : 'bg-[#eff4ff] text-[#0d1c2f] hover:bg-[#e6eeff]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{m.icon}</span>
                <span className="truncate">{m.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 5. Pièces justificatives avec empreinte SHA-256 */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff]">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#3755c3]">
              <span className="material-symbols-outlined text-[18px]">lock</span>
            </div>
            <div>
              <h2 className="font-serif font-bold text-base text-[#000f22]">Pièces justificatives</h2>
              <p className="text-xs text-[#43474d]">Transmission chiffrée selon les normes BUNEC / ANTIC</p>
            </div>
          </div>

          <div className="flex flex-col space-y-3 mt-2">
            {/* CNI du demandeur */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-[#000f22]">
                  1. CNI Camerounaise ou Passeport en cours de validité
                </span>
                <span className="text-[10px] bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px]">check_circle</span>
                  Conforme
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#eff4ff] flex items-center justify-between border border-[#dde9ff]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#dde1ff] flex items-center justify-center text-[#173bab] shrink-0">
                    <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#000f22] truncate">{uploadedCni}</p>
                    <span className="text-[11px] text-[#007A3D] font-medium flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[12px]">security</span>
                      Empreinte SHA-256 certifiée BUNEC
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Certificat d'accouchement ou livret */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-[#000f22]">
                  2. Certificat d'accouchement ou Livret de famille
                </span>
                <span className="text-[10px] bg-[#dde9ff] text-[#000f22] px-2 py-0.5 rounded-full font-bold">
                  Recommandé
                </span>
              </div>
              {uploadedLivret ? (
                <div className="p-3 rounded-lg bg-[#eff4ff] flex items-center justify-between border border-[#dde9ff]">
                  <span className="text-xs font-bold text-[#000f22] truncate">{uploadedLivret}</span>
                  <button
                    type="button"
                    onClick={() => setUploadedLivret(null)}
                    className="text-red-600 hover:text-red-800 text-xs font-semibold"
                  >
                    Supprimer
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => setUploadedLivret('certificat_maternite_laquintinie_dla.pdf')}
                  className="p-3.5 rounded-lg bg-[#eff4ff] border-2 border-dashed border-[#b0c8eb] flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#e6eeff] transition-colors"
                >
                  <span className="material-symbols-outlined text-[24px] text-[#3755c3] mb-1">
                    cloud_upload
                  </span>
                  <span className="text-xs font-bold text-[#000f22]">
                    Téléverser le certificat de la maternité de Douala
                  </span>
                  <span className="text-[10px] text-[#43474d] mt-0.5">PDF, PNG ou JPEG (max. 10 Mo)</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Mode de délivrance & Paiement DGI (MTN / Orange Money) */}
        <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#3755c3]">
              <span className="material-symbols-outlined text-[18px]">payments</span>
            </div>
            <div>
              <h2 className="font-serif font-bold text-base text-[#000f22]">Modalités & Timbre Fiscal</h2>
              <p className="text-xs text-[#43474d]">Timbre fiscal DGI de 1 500 FCFA dématérialisé</p>
            </div>
          </div>

          <div className="flex flex-col space-y-2.5">
            <label
              className={`flex items-start gap-3 p-3.5 rounded-lg cursor-pointer transition-all ${
                deliveryMethod === 'digital'
                  ? 'bg-[#0a2540] text-white shadow-sm ring-1 ring-[#0a2540]'
                  : 'bg-[#eff4ff] text-[#0d1c2f]'
              }`}
            >
              <input
                type="radio"
                name="delivery"
                checked={deliveryMethod === 'digital'}
                onChange={() => setDeliveryMethod('digital')}
                className="mt-1 accent-[#FCD116]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold">Duplicata Numérique Scellé BUNEC</span>
                  <span className="text-[10px] bg-[#3755c3] text-white px-2 py-0.2 rounded-full font-bold">
                    Immédiat
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-900 px-1.5 py-0.2 rounded-full font-bold">
                    QR Code Sécurisé
                  </span>
                </div>
                <p className={`text-[11px] mt-1 leading-snug ${deliveryMethod === 'digital' ? 'text-[#b0c8eb]' : 'text-[#43474d]'}`}>
                  Fichier PDF sécurisé avec sceau officiel du Maire de Douala 1er et cachet serveur BUNEC.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3.5 rounded-lg cursor-pointer transition-all ${
                deliveryMethod === 'retrait_mairie'
                  ? 'bg-[#0a2540] text-white shadow-sm ring-1 ring-[#0a2540]'
                  : 'bg-[#eff4ff] text-[#0d1c2f]'
              }`}
            >
              <input
                type="radio"
                name="delivery"
                checked={deliveryMethod === 'retrait_mairie'}
                onChange={() => setDeliveryMethod('retrait_mairie')}
                className="mt-1 accent-[#FCD116]"
              />
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold">Retrait physique en Mairie / Centre d'état civil</span>
                <p className={`text-[11px] mt-1 leading-snug ${deliveryMethod === 'retrait_mairie' ? 'text-[#b0c8eb]' : 'text-[#43474d]'}`}>
                  Retrait au guichet physique du centre choisi à Douala muni de votre CNI et du récépissé Mobile Money.
                </p>
              </div>
            </label>
          </div>

          {(deliveryMethod === 'retrait_mairie' || requestMode === 'retrait') && (
            <div className="mt-3 p-3.5 rounded-xl bg-[#eff4ff] border border-[#dde9ff] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#000f22]">
                  Choix du centre de retrait de l'acte
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#3755c3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={samePickupCentre}
                    onChange={(e) => setSamePickupCentre(e.target.checked)}
                    className="accent-[#0a2540]"
                  />
                  <span>Même centre</span>
                </label>
              </div>

              {!samePickupCentre ? (
                <select
                  aria-label="Centre de retrait à Douala"
                  value={activePickupCentre.id}
                  onChange={(e) => setPickupCentreId(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-white border border-[#dde9ff] text-xs font-semibold text-[#000f22] focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
                >
                  {DOUALA_CENTRES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.arrondissementLabel} — {c.name}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs font-semibold text-[#0a2540]">
                  {activePickupCentre.name}
                </p>
              )}

              <button
                type="button"
                onClick={() =>
                  onLocateOnMaps(activePickupCentre.mapsQuery, activePickupCentre.name)
                }
                className="w-full min-h-[38px] px-3 py-2 rounded-lg bg-white hover:bg-[#dde9ff] text-[#0a2540] border border-[#dde9ff] text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-[#007A3D]">map</span>
                <span>Localiser ce centre de retrait sur Google Maps</span>
              </button>
            </div>
          )}

          <div className="mt-3 p-3 rounded-lg bg-[#eff4ff] border border-[#dde9ff] flex flex-col space-y-1.5">
            <span className="text-xs font-bold text-[#000f22] flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-[#007A3D]">check_circle</span>
              Paiement du timbre fiscal légal (1 500 FCFA)
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={momoNumber}
                onChange={(e) => setMomoNumber(e.target.value)}
                placeholder="+237 6XX XX XX XX"
                className="w-full h-9 px-3 rounded bg-white border border-[#dde9ff] text-xs font-mono text-[#000f22]"
              />
              <span className="text-[10px] font-bold bg-[#FCD116] text-[#000f22] px-2 py-1.5 rounded uppercase shrink-0">
                MoMo / Orange
              </span>
            </div>
          </div>
        </section>

        {/* 7. Avertissement Pénal Camerounais (Article 216 du Code Pénal) */}
        <section className="bg-[#fef3c7] text-[#78350f] rounded-xl p-4 shadow-sm border border-[#fde68a]">
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[22px] text-[#b45309] shrink-0 mt-0.5">gavel</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide">
                Déclaration sur l'honneur & Code Pénal du Cameroun
              </p>
              <p className="text-[11px] leading-relaxed text-[#92400e] mt-1">
                En vertu de l'<strong>Article 216 du Code Pénal de la République du Cameroun</strong>, toute fausse déclaration ou falsification d'acte d'état civil est punie d'un <strong>emprisonnement de six mois à cinq ans et d'une amende de 50 000 à 500 000 FCFA</strong>.
              </p>
              <label className="flex items-start gap-2.5 mt-2.5 pt-2 text-[#78350f] cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={consentLegal}
                  onChange={(e) => setConsentLegal(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#0a2540]"
                />
                <span className="text-[11px] leading-tight font-semibold">
                  Je certifie sur l'honneur l'exactitude des déclarations fournies et ma qualité d'ayant droit pour solliciter cet acte à Douala.
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Action buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('accueil')}
            className="flex-1 h-12 rounded-lg bg-white text-[#000f22] text-xs font-semibold shadow-sm hover:bg-[#eff4ff] transition-all flex items-center justify-center gap-1.5 border border-[#dde9ff]"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-[2] h-12 rounded-lg bg-[#000f22] text-white text-xs font-semibold shadow-md hover:bg-[#3755c3] transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-75"
          >
            {isSubmitting ? (
              <>
                <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>
                <span>Transmission à la Mairie...</span>
              </>
            ) : (
              <>
                <span>Valider et transmettre au BUNEC</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
