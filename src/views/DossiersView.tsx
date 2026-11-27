/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import { DOUALA_CENTRES, Dossier, findDoualaCentreByIdOrName } from '../utils/civilRegistry.ts';

interface DossiersViewProps {
  dossiers: Dossier[];
  onSelectActByRef: (actRef: string) => void;
  onNavigate: (view: string) => void;
  onShowToast: (message: string, icon?: string) => void;
  onLocateOnMaps: (query: string, label: string) => void;
  onUpdatePickupCenter: (dossierId: string, centreRetrait: string) => void;
}

export function DossiersView({
  dossiers,
  onSelectActByRef,
  onNavigate,
  onShowToast,
  onLocateOnMaps,
  onUpdatePickupCenter
}: DossiersViewProps) {
  const [filter, setFilter] = useState<'all' | 'progress' | 'ready'>('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filteredDossiers = dossiers.filter((d) => {
    if (filter === 'all') return true;
    if (filter === 'progress') return d.status === 'progress';
    if (filter === 'ready') return d.status === 'ready' || d.status === 'archived';
    return true;
  });

  const handleDownloadDossier = (dossier: Dossier) => {
    setDownloadingId(dossier.id);
    onShowToast(`Génération du duplicata scellé BUNEC pour ${dossier.titulaire}...`, 'downloading');
    setTimeout(() => {
      setDownloadingId(null);
      onShowToast(`Acte officiel pour ${dossier.titulaire} téléchargé (Sceau BUNEC Douala)`, 'task_alt');
    }, 1500);
  };

  const handleConsult = (dossier: Dossier) => {
    if (dossier.actRef) {
      onSelectActByRef(dossier.actRef);
    } else {
      onShowToast('Dossier en cours d\'instruction par l\'Officier de Douala.', 'info');
    }
  };

  return (
    <div className="flex flex-col w-full gap-4 pb-24 max-w-xl mx-auto">
      {/* En-tête contextuel & synthèse républicaine du Wouri */}
      <div className="flex flex-col gap-1 mt-1">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif font-bold text-xl text-[#000f22]">
              Suivi de vos démarches à Douala
            </h1>
            <p className="text-xs text-[#43474d]">
              Mairies d'arrondissement (1er à 6e) & Archives BUNEC Littoral
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#3755c3] shadow-xs border border-[#dde9ff]">
            <span className="material-symbols-outlined text-[24px]">verified_user</span>
          </div>
        </div>
      </div>

      {/* Barre de filtres par statut */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setFilter('all')}
          className={`h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-all ${
            filter === 'all'
              ? 'bg-[#000f22] text-white shadow-sm'
              : 'bg-[#e6eeff] text-[#43474d] hover:bg-[#dde9ff]'
          }`}
        >
          <span>Tous</span>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
            {dossiers.length}
          </span>
        </button>

        <button
          onClick={() => setFilter('progress')}
          className={`h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
            filter === 'progress'
              ? 'bg-[#000f22] text-white shadow-sm'
              : 'bg-[#e6eeff] text-[#43474d] hover:bg-[#dde9ff]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#d86e28]" />
          <span>En cours d'instruction</span>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
            {dossiers.filter((d) => d.status === 'progress').length}
          </span>
        </button>

        <button
          onClick={() => setFilter('ready')}
          className={`h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
            filter === 'ready'
              ? 'bg-[#000f22] text-white shadow-sm'
              : 'bg-[#e6eeff] text-[#43474d] hover:bg-[#dde9ff]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#007A3D]" />
          <span>Prêts / Délivrés</span>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">
            {dossiers.filter((d) => d.status === 'ready' || d.status === 'archived').length}
          </span>
        </button>
      </div>

      {/* Liste des Dossiers */}
      <div className="flex flex-col gap-3.5">
        {filteredDossiers.map((dossier) => {
          const isReady = dossier.status === 'ready';
          const isProgress = dossier.status === 'progress';
          const pickupName = dossier.centreRetrait || dossier.centre;
          const pickupInfo = findDoualaCentreByIdOrName(pickupName);

          return (
            <article
              key={dossier.id}
              className="flex flex-col bg-white rounded-xl shadow-sm border border-[#dde9ff] overflow-hidden relative"
            >
              {/* Liseré officiel Cameroun */}
              <CameroonRibbon heightClass="h-1" />

              <div className="p-4 flex flex-col gap-3">
                {/* Header card */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#3755c3]">
                        {dossier.reference}
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c4c6ce]" />
                      <span className="text-[11px] text-[#43474d]">{dossier.centre}</span>
                    </div>
                    <h2 className="font-serif font-bold text-base text-[#000f22] mt-0.5">
                      {dossier.title}
                    </h2>
                  </div>

                  {/* Status Badge */}
                  {isReady && (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ecfdf5] text-[#065f46] shrink-0 shadow-2xs">
                      <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        check_circle
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-bold">
                        Validé & Prêt
                      </span>
                    </div>
                  )}

                  {isProgress && (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fffbeb] text-[#92400e] shrink-0">
                      <span className="material-symbols-outlined text-[15px] animate-spin">
                        sync
                      </span>
                      <span className="text-[10px] uppercase tracking-wider font-bold">
                        En traitement
                      </span>
                    </div>
                  )}

                  {dossier.status === 'archived' && (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eff4ff] text-[#43474d] shrink-0">
                      <span className="material-symbols-outlined text-[15px]">inventory_2</span>
                      <span className="text-[10px] uppercase tracking-wider font-semibold">
                        Délivré
                      </span>
                    </div>
                  )}
                </div>

                {/* Metadata row */}
                <div className="bg-[#eff4ff] rounded-lg p-2.5 flex items-center justify-between gap-3 text-[#000f22] border border-[#dde9ff]">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full bg-[#dde1ff] flex items-center justify-center text-[#173bab] shrink-0">
                      <span className="material-symbols-outlined text-[18px]">person</span>
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-[10px] text-[#74777e] uppercase font-bold">
                        Titulaire
                      </span>
                      <span className="text-xs font-bold leading-tight break-words">{dossier.titulaire}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-[10px] text-[#74777e] uppercase font-bold">
                      Date de dépôt
                    </span>
                    <span className="text-xs font-semibold">{dossier.dateDepot}</span>
                  </div>
                </div>

                {/* Répertoriage & Retrait Centres + Google Maps Localization */}
                <div className="rounded-lg bg-[#f8f9ff] border border-[#dde9ff] p-2.5 flex flex-col gap-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase text-[#74777e]">
                        Centre de répertoriage
                      </span>
                      <span className="text-xs font-semibold text-[#000f22] leading-snug">
                        {dossier.centre}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase text-[#007A3D]">
                        Centre de retrait choisi
                      </span>
                      <span className="text-xs font-semibold text-[#000f22] leading-snug">
                        {pickupName}
                      </span>
                    </div>
                  </div>

                  {dossier.status !== 'archived' && (
                    <div className="flex items-center gap-2 pt-1 border-t border-[#dde9ff]/70">
                      <label htmlFor={`pickup-${dossier.id}`} className="sr-only">
                        Changer le centre de retrait
                      </label>
                      <select
                        id={`pickup-${dossier.id}`}
                        value={pickupInfo.id}
                        onChange={(e) => {
                          const chosen = DOUALA_CENTRES.find((c) => c.id === e.target.value);
                          if (chosen) {
                            onUpdatePickupCenter(dossier.id, chosen.name);
                          }
                        }}
                        className="flex-1 min-w-0 h-8 px-2 rounded-lg bg-white border border-[#dde9ff] text-[11px] font-semibold text-[#000f22] focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
                      >
                        {DOUALA_CENTRES.map((c) => (
                          <option key={c.id} value={c.id}>
                            Retrait : {c.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => onLocateOnMaps(pickupInfo.mapsQuery, pickupName)}
                        className="h-8 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-[11px] font-bold flex items-center gap-1 shrink-0 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                        <span>Maps</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Progress bar if in progress */}
                {isProgress && (
                  <div className="flex flex-col gap-1.5 bg-[#fffbeb] p-3 rounded-lg border border-[#fef3c7]">
                    <div className="flex items-center justify-between text-xs font-bold text-[#92400e]">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
                        {dossier.currentStepLabel}
                      </span>
                      <span>{dossier.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#fde68a] overflow-hidden">
                      <div
                        className="h-full bg-[#d86e28] rounded-full transition-all duration-500"
                        style={{ width: `${dossier.progressPercent}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#78350f] mt-0.5">
                      Dossier transmis au Chef de Centre d'État Civil. Délai légal de 90 jours respecté.
                    </p>
                  </div>
                )}

                {/* 4-step vertical timeline if ready */}
                {isReady && dossier.steps && (
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="flex items-center gap-2 py-1">
                      <div className="h-px bg-[#dde9ff] flex-1" />
                      <span className="text-[10px] font-bold text-[#74777e] uppercase flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">history</span>
                        Parcours de certification BUNEC (4/4)
                      </span>
                      <div className="h-px bg-[#dde9ff] flex-1" />
                    </div>

                    <div className="relative pl-6 flex flex-col gap-2.5 my-0.5">
                      <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-[#007A3D]" />
                      {dossier.steps.map((step, idx) => (
                        <div key={idx} className="relative flex items-start gap-2">
                          <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#ecfdf5] text-[#065f46] flex items-center justify-center shadow-2xs border border-[#007A3D]">
                            <span className="material-symbols-outlined text-[13px] font-bold">check</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-[#000f22] leading-tight">
                              {step.label}
                            </span>
                            <span className="text-[11px] text-[#43474d]">
                              {step.date} • {step.detail}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-col gap-2 pt-1">
                  {isReady && (
                    <button
                      onClick={() => handleDownloadDossier(dossier)}
                      disabled={downloadingId === dossier.id}
                      className="w-full h-11 px-4 rounded-lg bg-[#000f22] hover:bg-[#0a2540] text-white text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-all shadow-sm"
                    >
                      {downloadingId === dossier.id ? (
                        <>
                          <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>
                          <span>Scellement cryptographique BUNEC...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[18px]">file_download</span>
                          <span>Télécharger le PDF sécurisé (1.4 Mo • Sceau CUD)</span>
                        </>
                      )}
                    </button>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleConsult(dossier)}
                      className="h-10 px-2 rounded-lg bg-[#eff4ff] hover:bg-[#dde9ff] text-[#000f22] text-[11px] font-bold flex items-center justify-center gap-1 transition-colors border border-[#dde9ff]"
                    >
                      <span className="material-symbols-outlined text-[16px]">visibility</span>
                      <span className="truncate">Voir l'acte</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onLocateOnMaps(pickupInfo.mapsQuery, pickupName)}
                      className="h-10 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors border border-emerald-200"
                    >
                      <span className="material-symbols-outlined text-[16px]">map</span>
                      <span className="truncate">Localiser</span>
                    </button>

                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText?.(
                          `https://verification.bunec.cm/verify/${dossier.reference.replace('#', '')}`
                        );
                        onShowToast('Lien de vérification officiel copié dans le presse-papiers', 'link');
                      }}
                      className="h-10 px-2 rounded-lg bg-[#eff4ff] hover:bg-[#dde9ff] text-[#43474d] hover:text-[#000f22] text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors border border-[#dde9ff]"
                    >
                      <span className="material-symbols-outlined text-[16px]">share</span>
                      <span className="truncate">Partager</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Guide Tribunal de Première Instance (Bonanjo / Ndokoti) */}
      <div className="bg-[#eff4ff] rounded-xl p-3.5 flex items-center gap-3 border border-[#dde9ff]">
        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#3755c3] shrink-0 shadow-2xs">
          <span className="material-symbols-outlined text-[20px]">help_center</span>
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-xs font-bold text-[#000f22] truncate">
            Besoin d'un jugement supplétif à Douala ?
          </span>
          <span className="text-[11px] text-[#43474d]">
            Pour les naissances hors délai de 90 jours : saisine du TPI de Bonanjo ou Ndokoti.
          </span>
        </div>
      </div>

      {/* CTA Nouvelle Demande */}
      <div className="pt-1">
        <button
          onClick={() => onNavigate('demande')}
          className="w-full h-12 rounded-lg bg-[#3755c3] hover:bg-[#2c47ab] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">add_circle</span>
          <span>Faire une nouvelle demande d'acte à Douala</span>
        </button>
      </div>
    </div>
  );
}
