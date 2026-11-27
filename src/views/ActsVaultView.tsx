/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import {
  CivilAct,
  type DoualaCentreInfo,
  filterCivilActs,
  findDoualaCentreByIdOrName
} from '../utils/civilRegistry.ts';

interface ActsVaultViewProps {
  acts: CivilAct[];
  onSelectAct: (act: CivilAct) => void;
  onNavigate: (view: string) => void;
  onShowToast: (message: string, icon?: string) => void;
  onLocateOnMaps: (query: string, label: string) => void;
  onSelectCentre: (centre: DoualaCentreInfo) => void;
}

export function ActsVaultView({
  acts,
  onSelectAct,
  onNavigate,
  onShowToast,
  onLocateOnMaps,
  onSelectCentre
}: ActsVaultViewProps) {
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [category, setCategory] = useState<string>('tous');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSheetAct, setSelectedSheetAct] = useState<CivilAct | null>(null);

  const filteredActs = filterCivilActs(acts, category, searchQuery);

  const filterChips = [
    { id: 'tous', label: 'Tous', count: acts.length },
    { id: 'naissances', label: 'Naissances', count: acts.filter((a) => a.type === 'naissance').length },
    { id: 'mariages', label: 'Mariages & Coutumiers', count: acts.filter((a) => a.type === 'mariage' || a.type === 'coutumier').length },
    { id: 'deces', label: 'Décès', count: acts.filter((a) => a.type === 'deces').length },
    { id: 'extraits', label: 'Copies & Extraits', count: acts.filter((a) => a.variant.includes('extrait') || a.variant === 'copie-integrale').length },
    { id: 'pre-declarations', label: 'Déclarations', count: acts.filter((a) => a.type === 'pre-declaration').length }
  ];

  const handleOpenSpecimen = (act: CivilAct) => {
    onSelectAct(act);
    onNavigate('specimen');
  };

  const handleQuickDownload = (act: CivilAct, e: React.MouseEvent) => {
    e.stopPropagation();
    onShowToast(`Duplicata officiel de ${act.titulaire.nom} téléchargé (Sceau BUNEC Douala)`, 'download_done');
  };

  const handleShareLink = (act: CivilAct) => {
    navigator.clipboard?.writeText?.(act.qrVerificationUrl);
    onShowToast('Lien sécurisé copié dans le presse-papiers', 'link');
    setSelectedSheetAct(null);
  };

  return (
    <div className="flex flex-col w-full pb-24 max-w-xl mx-auto space-y-3.5">
      {/* Title & Subtitle Banner */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="font-serif font-bold text-xl text-[#000f22] tracking-tight">
              Historique & Coffre-fort
            </h1>
            <p className="text-xs text-[#43474d] mt-0.5">
              Tous vos actes d'état civil certifiés à Douala (BUNEC Littoral)
            </p>
          </div>
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#eff4ff] border border-[#dde9ff] text-[#3755c3] shadow-xs">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              lock
            </span>
          </div>
        </div>
      </div>

      {/* Search & View Layout Toggle Controls */}
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center bg-white rounded-full px-3 py-2 shadow-2xs border border-[#dde9ff]">
          <span className="material-symbols-outlined text-[19px] text-[#74777e] mr-2">search</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher acte, réf, titulaire, Bonanjo..."
            className="w-full bg-transparent text-[#0d1c2f] text-xs outline-none placeholder:text-[#74777e]"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-[#74777e] hover:text-[#000f22]">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>

        <div className="flex items-center bg-white rounded-full p-1 shadow-2xs border border-[#dde9ff]">
          <button
            aria-label="Vue grille"
            onClick={() => setLayoutMode('grid')}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              layoutMode === 'grid'
                ? 'bg-[#0a2540] text-white shadow-xs'
                : 'text-[#74777e] hover:text-[#000f22]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">grid_view</span>
          </button>
          <button
            aria-label="Vue liste"
            onClick={() => setLayoutMode('list')}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              layoutMode === 'list'
                ? 'bg-[#0a2540] text-white shadow-xs'
                : 'text-[#74777e] hover:text-[#000f22]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">view_list</span>
          </button>
        </div>
      </div>

      {/* Filter Chips (Horizontal Scrollable) */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none -mx-1 px-1">
        {filterChips.map((chip) => {
          const isActive = category === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => setCategory(chip.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 shadow-2xs transition-all active:scale-95 ${
                isActive
                  ? 'bg-[#0a2540] text-white shadow-xs'
                  : 'bg-white text-[#43474d] hover:text-[#000f22] border border-[#dde9ff]'
              }`}
            >
              <span>{chip.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#e6eeff] text-[#00217a]'
                }`}
              >
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Civic Security Bar */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-[#eff4ff] shadow-2xs border border-[#dde9ff]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#007A3D] animate-pulse" />
          <span className="text-[11px] font-bold text-[#000f22]">
            {filteredActs.length} documents certifiés BUNEC & scellés 2D-Doc
          </span>
        </div>
        <div className="flex items-center gap-1 text-[#3755c3]">
          <span className="material-symbols-outlined text-[16px]">verified</span>
          <span className="text-[10px] font-bold tracking-wider uppercase">Conforme ANTIC</span>
        </div>
      </div>

      {/* Documents Gallery */}
      {filteredActs.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-[#dde9ff] flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-[36px] text-[#74777e] mb-2">inventory_2</span>
          <p className="text-xs font-bold text-[#000f22]">Aucun acte trouvé</p>
          <p className="text-[11px] text-[#43474d] mt-0.5">Modifiez vos critères de recherche ou de filtre.</p>
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="grid grid-cols-2 gap-2.5">
          {filteredActs.map((act) => (
            <div
              key={act.id}
              className="flex flex-col bg-white rounded-xl shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden relative border border-[#dde9ff]"
            >
              {/* Thumbnail Visual Simulation */}
              <div
                onClick={() => handleOpenSpecimen(act)}
                className="relative w-full aspect-[4/5] bg-[#eff4ff] p-2.5 flex flex-col justify-between overflow-hidden cursor-pointer"
              >
                {/* Miniature tricolor ribbon */}
                <CameroonRibbon heightClass="h-1" />

                {/* Republic watermark stamp backdrop */}
                <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                  <span className="material-symbols-outlined text-[80px] text-[#000f22]">
                    account_balance
                  </span>
                </div>

                {/* Badges on Preview */}
                <div className="flex items-center justify-between relative z-10">
                  <span className="px-1.5 py-0.5 rounded-full bg-[#dde9ff] text-[#000f22] text-[9px] tracking-wide uppercase font-bold">
                    {act.variantLabel}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSheetAct(act);
                    }}
                    className="w-6 h-6 rounded-full bg-white/80 flex items-center justify-center text-[#74777e] hover:text-[#000f22]"
                  >
                    <span className="material-symbols-outlined text-[15px]">more_vert</span>
                  </button>
                </div>

                {/* Miniature body lines */}
                <div className="flex flex-col gap-1 my-auto px-1 opacity-50">
                  <div className="h-1.5 bg-[#43474d]/30 rounded-full w-4/5 mx-auto" />
                  <div className="h-1 bg-[#c4c6ce]/60 rounded-full w-full" />
                  <div className="h-1 bg-[#c4c6ce]/60 rounded-full w-11/12" />
                  <div className="h-1 bg-[#c4c6ce]/60 rounded-full w-4/6" />
                </div>

                {/* Miniature authenticity stamps */}
                <div className="flex items-end justify-between relative z-10 pt-1">
                  <div className="w-6 h-6 bg-[#0a2540] p-0.5 rounded shadow-2xs flex items-center justify-center text-white">
                    <span className="material-symbols-outlined text-[13px]">qr_code_2</span>
                  </div>
                  <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm bg-[#dde9ff] text-[#3755c3] text-[8px] font-bold">
                    <span className="material-symbols-outlined text-[10px]">verified_user</span>
                    <span>BUNEC</span>
                  </div>
                </div>
              </div>

              {/* Card Metadata */}
              <div className="flex flex-col p-2.5 flex-1 justify-between bg-white">
                <div>
                  <span className="text-[9px] text-[#74777e] font-mono uppercase tracking-wider block">
                    {act.reference}
                  </span>
                  <h2 className="font-serif text-xs font-bold leading-snug text-[#000f22] mt-0.5 line-clamp-1">
                    {act.typeLabel} • {act.titulaire.nom}
                  </h2>
                  <p className="text-[11px] leading-tight text-[#43474d] mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px] text-[#3755c3]">verified</span>
                    <span className="truncate">{act.dateCreation} • {act.statusText}</span>
                  </p>
                </div>

                {/* Quick Action Bar */}
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#eff4ff]">
                  <button
                    onClick={() => handleOpenSpecimen(act)}
                    className="flex items-center gap-1 text-[#3755c3] text-[10px] uppercase font-bold hover:underline"
                  >
                    <span className="material-symbols-outlined text-[14px]">visibility</span>
                    <span>Aperçu</span>
                  </button>
                  <button
                    onClick={(e) => handleQuickDownload(act, e)}
                    className="w-7 h-7 rounded-full bg-[#eff4ff] flex items-center justify-center text-[#000f22] hover:bg-[#3755c3] hover:text-white transition-colors"
                    title="Télécharger le duplicata scellé"
                  >
                    <span className="material-symbols-outlined text-[15px]">download</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View Mode */
        <div className="flex flex-col gap-2">
          {filteredActs.map((act) => (
            <div
              key={act.id}
              onClick={() => handleOpenSpecimen(act)}
              className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#dde9ff] hover:shadow-sm cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#3755c3] shrink-0">
                  <span className="material-symbols-outlined text-[20px]">description</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-[#74777e]">{act.reference}</span>
                    <span className="text-[9px] bg-[#dde9ff] text-[#000f22] px-1.5 py-0.2 rounded font-bold uppercase">
                      {act.variantLabel}
                    </span>
                  </div>
                  <span className="font-serif text-xs font-bold text-[#000f22] truncate">
                    {act.typeLabel} • {act.titulaire.prenoms} {act.titulaire.nom}
                  </span>
                  <span className="text-[11px] text-[#43474d] truncate">
                    {act.centreEtatCivil}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 ml-2">
                <button
                  onClick={(e) => handleQuickDownload(act, e)}
                  className="w-8 h-8 rounded-full bg-[#eff4ff] flex items-center justify-center text-[#000f22] hover:bg-[#3755c3] hover:text-white"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSheetAct(act);
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#74777e]"
                >
                  <span className="material-symbols-outlined text-[18px]">more_vert</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Safe Storage Info Box */}
      <div className="flex flex-col p-4 rounded-xl bg-white shadow-2xs border border-[#dde9ff]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#3755c3] text-[20px]">shield</span>
            <span className="text-xs text-[#000f22] font-bold">
              Coffre-fort BUNEC Littoral (Wouri)
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#74777e]">
            {acts.length} / 50 actes archivés
          </span>
        </div>

        <div className="w-full h-1.5 bg-[#eff4ff] rounded-full overflow-hidden mb-2.5">
          <div
            className="h-full bg-[#3755c3] rounded-full"
            style={{ width: `${(acts.length / 50) * 100}%` }}
          />
        </div>

        <p className="text-[11px] text-[#43474d] leading-relaxed">
          Validité permanente avec certification cryptographique de la République du Cameroun et du BUNEC.
        </p>

        <button
          onClick={() => onNavigate('demande')}
          className="mt-3 w-full h-11 bg-[#0a2540] hover:bg-[#3755c3] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-2xs active:scale-[0.99]"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Nouvelle demande d'acte à Douala</span>
        </button>
      </div>

      {/* Interactive Quick Sheet / Overflow Action Dialog */}
      {selectedSheetAct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#000f22]/60 backdrop-blur-xs flex items-end justify-center p-0"
          onClick={() => setSelectedSheetAct(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-2xl p-4 shadow-xl flex flex-col gap-2 animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#c4c6ce] rounded-full mx-auto mb-1" />
            <div className="flex items-center justify-between px-2 pb-2 border-b border-[#eff4ff]">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-[#74777e] uppercase tracking-wider">
                  {selectedSheetAct.reference}
                </span>
                <span className="font-serif font-bold text-base text-[#000f22]">
                  {selectedSheetAct.typeLabel} • {selectedSheetAct.titulaire.prenoms}
                </span>
              </div>
              <button
                onClick={() => setSelectedSheetAct(null)}
                className="w-8 h-8 rounded-full bg-[#eff4ff] flex items-center justify-center text-[#74777e]"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-1 mt-1">
              <button
                onClick={() => handleOpenSpecimen(selectedSheetAct)}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-[#eff4ff] text-[#000f22] text-left text-xs font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[#3755c3] text-[20px]">visibility</span>
                <span>Afficher la transcription authentique</span>
              </button>

              <button
                onClick={() => {
                  onShowToast(`Téléchargement du PDF/A scellé (${selectedSheetAct.reference})`, 'download');
                  setSelectedSheetAct(null);
                }}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-[#eff4ff] text-[#000f22] text-left text-xs font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[#3755c3] text-[20px]">download</span>
                <span>Télécharger le duplicata scellé BUNEC (PDF/A)</span>
              </button>

              <button
                onClick={() => handleShareLink(selectedSheetAct)}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-[#eff4ff] text-[#000f22] text-left text-xs font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[#3755c3] text-[20px]">share</span>
                <span>Partager le lien de vérification officiel</span>
              </button>

              <button
                onClick={() => {
                  onNavigate('verifier');
                  setSelectedSheetAct(null);
                }}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-[#eff4ff] text-[#000f22] text-left text-xs font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[#3755c3] text-[20px]">verified</span>
                <span>Vérifier le cachet électronique (2D-Doc / ANTIC)</span>
              </button>

              <button
                onClick={() => {
                  const centreInfo = findDoualaCentreByIdOrName(selectedSheetAct.centreEtatCivil);
                  onLocateOnMaps(centreInfo.mapsQuery, selectedSheetAct.centreEtatCivil);
                  setSelectedSheetAct(null);
                }}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-emerald-50 text-emerald-950 text-left text-xs font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[#007A3D] text-[20px]">location_on</span>
                <span>Localiser le centre sur Google Maps</span>
              </button>

              <button
                onClick={() => {
                  const centreInfo = findDoualaCentreByIdOrName(selectedSheetAct.centreEtatCivil);
                  onSelectCentre(centreInfo);
                  onNavigate('demande');
                  setSelectedSheetAct(null);
                }}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-[#eff4ff] text-[#000f22] text-left text-xs font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[#3755c3] text-[20px]">where_to_vote</span>
                <span>Demander un retrait en mairie</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
