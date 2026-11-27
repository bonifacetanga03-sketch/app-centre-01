/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import type { User } from 'firebase/auth';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import { CameroonCentersLogo } from '../components/CameroonCentersLogo.tsx';
import { CivilAct, type DoualaCentreInfo } from '../utils/civilRegistry.ts';

interface HomeViewProps {
  onNavigate: (view: string) => void;
  onSelectAct: (act: CivilAct) => void;
  readyAct: CivilAct;
  onShowToast: (message: string, icon?: string) => void;
  selectedCentre: DoualaCentreInfo;
  onLocateOnMaps: (query: string, label: string) => void;
  user?: User | null;
  authLoading?: boolean;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export function HomeView({
  onNavigate,
  onSelectAct,
  readyAct,
  selectedCentre,
  onLocateOnMaps,
  user,
  authLoading,
  onSignIn,
  onSignOut
}: HomeViewProps) {
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [quickSearchInput, setQuickSearchInput] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

  const handleConsultReadyAct = () => {
    onSelectAct(readyAct);
    onNavigate('specimen');
  };

  const handleStartSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearchInput.trim()) return;
    onNavigate('verifier');
  };

  return (
    <div className="flex flex-col w-full space-y-4 pb-24 max-w-xl mx-auto">
      {/* Bannière Institutionnelle Camerounaise & Bienvenue */}
      <div className="relative overflow-hidden rounded-xl bg-white shadow-sm border border-[#dde9ff]">
        <CameroonRibbon heightClass="h-2" />

        <div className="p-4 flex flex-col space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-bold text-[22px] leading-tight text-[#000f22] tracking-tight">
                  Bonjour, Epossi
                </span>
                <span
                  className="material-symbols-outlined text-[#3755c3] text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
              </div>
              <span className="text-xs text-[#43474d] flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[15px] text-[#007A3D] shrink-0">location_on</span>
                <span className="truncate font-semibold text-[#000f22]">{selectedCentre.name}</span>
              </span>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => onNavigate('carte')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#eff4ff] hover:bg-[#dde9ff] text-[#3755c3] text-[11px] font-bold transition-colors border border-[#dde9ff]"
                >
                  <span className="material-symbols-outlined text-[13px]">swap_horiz</span>
                  Choisir un centre
                </button>
                <button
                  type="button"
                  onClick={() => onLocateOnMaps(selectedCentre.mapsQuery, selectedCentre.name)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[11px] font-bold transition-colors border border-emerald-200"
                >
                  <span className="material-symbols-outlined text-[13px]">map</span>
                  Localiser (Google Maps)
                </button>
              </div>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#e6eeff] text-[#00217a] shadow-2xs shrink-0">
              <span className="material-symbols-outlined text-[14px] text-[#3755c3]">shield</span>
              <span className="text-[11px] font-bold tracking-wide">BUNEC-Connect</span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#eff4ff] flex items-center justify-between gap-2 border border-[#dde9ff]">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-full bg-[#dde1ff] flex items-center justify-center shrink-0 text-[#173bab]">
                <span className="material-symbols-outlined text-[18px]">fingerprint</span>
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[10px] font-bold text-[#74777e] uppercase tracking-wider truncate">
                  CNI LT-980524-042817 • NIU CM-DLA1
                </span>
                <span className="text-xs font-bold text-[#000f22] truncate">
                  EPOSSI NGONO NJOH DIBOUNDJE
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#3755c3] text-white text-[10px] uppercase font-bold shrink-0">
              Niv. Élevé
            </span>
          </div>

          {/* Synchronisation Cloud Firestore & Google Auth */}
          <div className="pt-1 flex items-center justify-between gap-2 text-xs">
            {user ? (
              <>
                <div className="flex items-center gap-1.5 min-w-0 text-emerald-800 font-semibold">
                  <span className="material-symbols-outlined text-[16px] shrink-0">cloud_done</span>
                  <span className="truncate">Synchro Cloud : {user.email}</span>
                </div>
                {onSignOut && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="px-2.5 py-1 rounded-lg bg-[#eff4ff] hover:bg-[#dde9ff] text-[#000f22] text-[11px] font-bold shrink-0 transition-colors"
                  >
                    Déconnexion
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="text-[11px] text-[#43474d] flex items-center gap-1 min-w-0">
                  <span className="material-symbols-outlined text-[15px] text-[#74777e] shrink-0">cloud_off</span>
                  <span className="truncate">Mode local • Connectez Google pour sauvegarder</span>
                </span>
                {onSignIn && (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={onSignIn}
                    className="px-3 py-1.5 rounded-lg bg-[#000f22] hover:bg-[#3755c3] text-white text-[11px] font-bold shrink-0 transition-colors disabled:opacity-60"
                  >
                    {authLoading ? 'Connexion...' : 'Connexion Google'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Choix du Centre & Carte Interactive Google Maps des Centres de Douala */}
      <button
        type="button"
        onClick={() => onNavigate('carte')}
        className="w-full text-left rounded-xl bg-white p-3.5 shadow-sm hover:shadow-md transition-all active:scale-[0.99] border border-[#dde9ff] flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <CameroonCentersLogo size={44} className="shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-[#000f22] truncate">
                Choix du Centre • Mairies de Douala
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold shrink-0">
                Google Maps
              </span>
            </div>
            <p className="text-xs text-[#43474d] mt-0.5 truncate">
              Tous les centres (Douala 1er à 6e, BUNEC) et localisation exacte
            </p>
          </div>
        </div>
        <span className="material-symbols-outlined text-[18px] text-[#74777e] shrink-0">arrow_forward</span>
      </button>

      {/* Alerte Interactive Démarche Prête (Document prêt au téléchargement) */}
      <div className="rounded-xl bg-white shadow-sm border border-[#dde9ff] overflow-hidden">
        <div className="p-4 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex p-1.5 rounded-lg bg-emerald-50 text-emerald-800">
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  task_alt
                </span>
              </span>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900">
                  Document Officiel Prêt
                </span>
                <span className="text-xs text-[#74777e]">Réf. #BUNEC-DLA1-2025-08491 • Bonanjo</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
              100% Validé
            </span>
          </div>

          <div className="flex flex-col space-y-1">
            <div className="flex justify-between items-center text-[#0d1c2f]">
              <span className="text-sm font-bold text-[#000f22]">
                Copie intégrale d'Acte de Naissance
              </span>
              <span className="text-xs text-[#43474d] font-medium">Scellé BUNEC</span>
            </div>
            <div className="w-full bg-[#e6eeff] h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-600 h-full w-full rounded-full transition-all duration-700 ease-out" />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleConsultReadyAct}
              className="flex-1 min-h-[44px] rounded-lg bg-[#000f22] hover:bg-[#0a2540] text-white text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">download_for_offline</span>
              Consulter l'acte certifié
            </button>
            <button
              aria-label="Aperçu rapide"
              onClick={() => setShowPreviewModal(true)}
              className="w-11 h-11 rounded-lg bg-[#dde9ff] hover:bg-[#d5e3fd] text-[#000f22] flex items-center justify-center active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">visibility</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contrôle d'Authenticité Flash BUNEC Douala */}
      <div className="rounded-xl bg-[#000f22] text-white p-4 shadow-md flex flex-col space-y-3 relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-[#3755c3]/25 pointer-events-none blur-2xl" />
        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-[#d2e4ff]">
              <span className="material-symbols-outlined text-[20px]">verified_user</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white">Contrôle d'Authenticité BUNEC</span>
              <span className="text-xs text-[#d5e3fd]">
                Signature Sceau Numérique 2D-Doc • Douala Littoral
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#c4c6ce] leading-relaxed relative z-10">
          Vérifiez instantanément l'authenticité juridique d'un acte de naissance, de mariage ou de décès délivré par les mairies de Douala (1er à 5e arrondissement).
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1 relative z-10">
          <button
            onClick={() => onNavigate('verifier')}
            className="min-h-[44px] rounded-lg bg-[#3755c3] hover:bg-[#2c47ab] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">photo_camera</span>
            Scanner QR BUNEC
          </button>
          <button
            onClick={() => setShowSearchModal(true)}
            className="min-h-[44px] rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 active:bg-white/20 transition-all border border-white/10"
          >
            <span className="material-symbols-outlined text-[18px]">dialpad</span>
            Numéro d'Acte
          </button>
        </div>
      </div>

      {/* Démarches Fréquentes à Douala */}
      <div className="flex flex-col space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex flex-col">
            <span className="font-serif font-bold text-lg text-[#000f22]">
              Démarches Civiques à Douala
            </span>
            <span className="text-xs text-[#43474d]">
              Formalités certifiées par les mairies d'arrondissement et le BUNEC
            </span>
          </div>
          <button
            onClick={() => onNavigate('demande')}
            className="text-xs text-[#3755c3] font-semibold hover:underline"
          >
            Faire une demande
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {/* Carte 1: Acte de Naissance */}
          <button
            onClick={() => onNavigate('demande')}
            className="group text-left block rounded-xl bg-white p-3.5 shadow-sm hover:shadow-md transition-all active:scale-[0.99] border border-[#dde9ff]"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#dde1ff] flex items-center justify-center text-[#173bab] shrink-0 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[22px]">child_friendly</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-bold text-[#000f22] truncate">
                    Acte de Naissance
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#eff4ff] text-[#43474d] text-[10px] font-bold">
                    24h à 48h
                  </span>
                </div>
                <p className="text-xs text-[#43474d] mt-0.5 line-clamp-2">
                  Copie intégrale ou extrait d'acte de naissance certifié conforme. Valable pour CNI, passeport et concours.
                </p>
                <div className="flex items-center gap-3 mt-2 text-[#43474d]">
                  <span className="text-[10px] font-semibold flex items-center gap-1 text-[#3755c3]">
                    <span className="material-symbols-outlined text-[14px]">flash_on</span>
                    Délivrance rapide
                  </span>
                  <span className="text-[10px] font-semibold flex items-center gap-1 text-[#74777e]">
                    <span className="material-symbols-outlined text-[14px]">account_balance</span>
                    Mairies Douala 1er - 5e
                  </span>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px] text-[#74777e] group-hover:text-[#3755c3] group-hover:translate-x-0.5 transition-all self-center">
                arrow_forward
              </span>
            </div>
          </button>

          {/* Carte 2: Déclaration de Naissance Nouveau-né (Délai légal 90 jours) */}
          <button
            onClick={() => onNavigate('demande')}
            className="group text-left block rounded-xl bg-white p-3.5 shadow-sm hover:shadow-md transition-all active:scale-[0.99] border border-[#dde9ff]"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#ffdbca] flex items-center justify-center text-[#763300] shrink-0 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[22px]">assignment_turned_in</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-bold text-[#000f22] truncate">
                    Déclaration Nouveau-né
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#ffdbca]/70 text-[#763300] text-[10px] font-bold">
                    Délai 90 jours
                  </span>
                </div>
                <p className="text-xs text-[#43474d] mt-0.5 line-clamp-2">
                  Préparez la déclaration avec le certificat d'accouchement (Hôpital Laquintinie, Hôpital Général, cliniques).
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] text-[#763300] font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">schedule</span>
                    Article 30 Loi 2011/011 du Cameroun
                  </span>
                </div>
              </div>
              <span className="material-symbols-outlined text-[18px] text-[#74777e] group-hover:text-[#3755c3] group-hover:translate-x-0.5 transition-all self-center">
                arrow_forward
              </span>
            </div>
          </button>

          {/* Carte 3: Acte de Mariage & Homologation Coutumière */}
          <button
            onClick={() => onNavigate('demande')}
            className="group text-left block rounded-xl bg-white p-3.5 shadow-sm hover:shadow-md transition-all active:scale-[0.99] border border-[#dde9ff]"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#dde9ff] flex items-center justify-center text-[#3755c3] shrink-0 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[22px]">favorite</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-bold text-[#000f22] truncate">
                    Acte de Mariage Civil & Coutumier
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#eff4ff] text-[#43474d] text-[10px] font-bold">
                    Officiel
                  </span>
                </div>
                <p className="text-xs text-[#43474d] mt-0.5 line-clamp-2">
                  Extrait avec régime matrimonial (monogamie / polygamie) ou homologation coutumière Sawa (Canton Bell, Akwa, Deido).
                </p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-[#74777e] group-hover:text-[#3755c3] group-hover:translate-x-0.5 transition-all self-center">
                arrow_forward
              </span>
            </div>
          </button>

          {/* Carte 4: Acte de Décès */}
          <button
            onClick={() => onNavigate('demande')}
            className="group text-left block rounded-xl bg-white p-3.5 shadow-sm hover:shadow-md transition-all active:scale-[0.99] border border-[#dde9ff]"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#d5e3fd] flex items-center justify-center text-[#000f22] shrink-0 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[22px]">family_restroom</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-bold text-[#000f22] truncate">
                    Acte de Décès
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#eff4ff] text-[#43474d] text-[10px] font-bold">
                    Prioritaire
                  </span>
                </div>
                <p className="text-xs text-[#43474d] mt-0.5 line-clamp-2">
                  Délivrance rapide pour les formalités successorales, bancaires et notariales à Douala.
                </p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-[#74777e] group-hover:text-[#3755c3] group-hover:translate-x-0.5 transition-all self-center">
                arrow_forward
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Guide Citoyen & Cadre Réglementaire Cameroun */}
      <div className="flex flex-col space-y-2 pt-1">
        <span className="font-serif font-bold text-base text-[#000f22] px-0.5">
          Assistance & Réglementation au Cameroun
        </span>
        <div className="grid grid-cols-1 gap-2">
          <div className="rounded-xl bg-[#eff4ff] p-3 flex items-center justify-between border border-[#dde9ff]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#3755c3] shadow-2xs">
                <span className="material-symbols-outlined text-[18px]">gavel</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[#000f22]">
                  Loi N° 2011/011 & Ordonnance 81-02
                </span>
                <span className="text-[11px] text-[#43474d]">
                  Délai de déclaration de 90 jours • Jugement supplétif au TPI
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-[#74777e]">chevron_right</span>
          </div>

          <div className="rounded-xl bg-[#eff4ff] p-3 flex items-center justify-between border border-[#dde9ff]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#3755c3] shadow-2xs">
                <span className="material-symbols-outlined text-[18px]">support_agent</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[#000f22]">
                  Guichet d'État Civil CUD Douala
                </span>
                <span className="text-[11px] text-[#43474d]">
                  Du lundi au vendredi de 07h30 à 15h30 • Hôtel de Ville Bonanjo
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-[#74777e]">chevron_right</span>
          </div>
        </div>
      </div>

      {/* Badge de Confiance Souveraine BUNEC Cameroun */}
      <div className="rounded-xl p-4 bg-white shadow-xs border border-[#dde9ff] flex flex-col space-y-2 text-center items-center">
        <CameroonCentersLogo size={44} />
        <div className="flex items-center justify-center gap-1.5 text-[#0a2540]">
          <span className="text-[11px] uppercase tracking-wider font-bold">
            Réseau National des Centres d'État Civil • BUNEC Cameroun
          </span>
        </div>
        <p className="text-[11px] text-[#43474d] max-w-sm leading-relaxed">
          Plateforme opérée sous l'autorité du MINAT, du BUNEC et de la Communauté Urbaine de Douala. Données d'état civil souveraines certifiées ANTIC / MINPOSTEL.
        </p>
      </div>

      {/* Modal / Sheet Minimaliste d'Aperçu de Document (Micro-interaction) */}
      {showPreviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#000f22]/60 backdrop-blur-xs flex items-end justify-center p-0"
          onClick={() => setShowPreviewModal(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-2xl p-4 flex flex-col space-y-3 shadow-2xl animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-[#c4c6ce] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#3755c3] text-[24px]">verified</span>
                <div className="flex flex-col">
                  <span className="font-serif font-bold text-base text-[#000f22]">
                    Acte N° 1482/EC/DLA1/1998
                  </span>
                  <span className="text-xs text-[#74777e]">
                    Certifié le 25 Octobre 2025 à Douala (Bonanjo)
                  </span>
                </div>
              </div>
              <button
                aria-label="Fermer"
                onClick={() => setShowPreviewModal(false)}
                className="w-8 h-8 rounded-full bg-[#e6eeff] flex items-center justify-center text-[#0d1c2f]"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Visual simulation of Cameroonian official act */}
            <div className="p-3.5 rounded-xl bg-[#eff4ff] flex flex-col space-y-2 border border-[#dde9ff] relative overflow-hidden">
              <CameroonRibbon heightClass="h-1.5" />
              <div className="flex justify-between border-b border-[#c4c6ce]/40 pb-1.5 pt-1">
                <span className="text-[10px] text-[#000f22] uppercase font-bold">
                  RÉPUBLIQUE DU CAMEROUN • DOUALA 1ER
                </span>
                <span className="text-[10px] text-[#3755c3] font-bold">
                  SCELLÉ BUNEC 2D-DOC
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-[#74777e]">Titulaire de l'acte :</span>
                <span className="text-sm font-bold text-[#000f22]">
                  Epossi Ngono NJOH DIBOUNDJE
                </span>
              </div>
              <div className="flex justify-between text-xs pt-1">
                <div>
                  <span className="text-[11px] text-[#74777e] block">Lieu de naissance :</span>
                  <span className="font-semibold text-[#000f22]">Hôpital Laquintinie de Douala</span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-[#74777e] block">Timbre fiscal :</span>
                  <span className="font-semibold text-[#007A3D]">1 500 FCFA payé</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={handleConsultReadyAct}
                className="flex-1 min-h-[44px] rounded-lg bg-[#000f22] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform"
              >
                <span className="material-symbols-outlined text-[18px]">file_download</span>
                Voir l'Acte Spécimen
              </button>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="min-h-[44px] px-4 rounded-lg bg-[#e6eeff] text-[#000f22] text-xs font-semibold"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Search Reference Modal */}
      {showSearchModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#000f22]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowSearchModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl flex flex-col space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base text-[#000f22]">Recherche d'Acte à Douala</h3>
              <button
                onClick={() => setShowSearchModal(false)}
                className="w-8 h-8 rounded-full bg-[#e6eeff] flex items-center justify-center text-[#0d1c2f]"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-xs text-[#43474d]">
              Saisissez le numéro unique BUNEC ou la référence de la Mairie (ex : <code>1482/EC/DLA1/1998</code> ou <code>BUNEC-DLA1-2025-08491</code>) :
            </p>
            <form onSubmit={handleStartSearch} className="flex flex-col space-y-3">
              <input
                type="text"
                autoFocus
                value={quickSearchInput}
                onChange={(e) => setQuickSearchInput(e.target.value)}
                placeholder="Ex: BUNEC-DLA1-2025-08491"
                className="w-full h-11 px-3.5 rounded-lg bg-[#eff4ff] border border-[#dde9ff] text-sm text-[#000f22] font-mono focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
              />
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#000f22] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">search</span>
                Vérifier dans le Registre de Douala
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
