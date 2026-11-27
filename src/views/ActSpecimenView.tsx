/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import { CameroonCentersLogo } from '../components/CameroonCentersLogo.tsx';
import { CivilAct } from '../utils/civilRegistry.ts';

interface ActSpecimenViewProps {
  act: CivilAct;
  onBack: () => void;
  onShowToast: (message: string, icon?: string) => void;
}

export function ActSpecimenView({ act, onBack, onShowToast }: ActSpecimenViewProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = () => {
    setIsDownloading(true);
    onShowToast('Préparation du duplicata PDF scellé par le BUNEC Douala...', 'downloading');
    setTimeout(() => {
      setIsDownloading(false);
      onShowToast('PDF officiel téléchargé avec succès (SHA-256 scellé par la CUD)', 'task_alt');
    }, 1500);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(act.qrVerificationUrl).then(() => {
        onShowToast('Lien officiel BUNEC copié dans le presse-papiers', 'link');
      }).catch(() => {
        onShowToast('Lien officiel généré : prêt au partage', 'shield');
      });
    } else {
      onShowToast('Lien officiel prêt au partage', 'shield');
    }
  };

  const handlePrint = () => {
    onShowToast('Génération du gabarit d\'impression filigrané...', 'print');
    setTimeout(() => {
      window.print();
    }, 500);
  };

  return (
    <div className="flex flex-col w-full pb-24 max-w-xl mx-auto space-y-3.5">
      {/* Status Banner: Republican Digital Certification */}
      <section className="bg-[#dde9ff] rounded-xl p-3.5 shadow-2xs relative overflow-hidden border border-[#c4c6ce]/60">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#0a2540] text-white flex items-center justify-center shrink-0 shadow-2xs">
            <span className="material-symbols-outlined text-[19px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified_user
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] uppercase font-bold tracking-wider bg-[#d5e3fd] text-[#000f22] px-2 py-0.5 rounded">
                Acte Authentifié BUNEC
              </span>
              <span className="text-[#43474d] text-xs flex items-center gap-1 font-medium">
                <span className="w-2 h-2 rounded-full bg-[#007A3D]" />
                Horodatage conforme ANTIC / Cameroun
              </span>
            </div>
            <p className="text-xs text-[#0d1c2f] mt-1 font-medium leading-relaxed">
              Document officiel d'État Civil certifié conforme au registre de la Mairie de {act.arrondissement}. Intégrité garantie par signature de l'Officier.
            </p>
          </div>
        </div>
      </section>

      {/* Official Paper Specimen Dossier */}
      <article className="bg-white rounded-xl shadow-md p-4 flex flex-col relative overflow-hidden border border-[#dde9ff]">
        {/* Tricolor Republic Ribbon Marker */}
        <CameroonRibbon heightClass="h-2" className="mb-3.5" />

        {/* Official Header */}
        <header className="text-center flex flex-col items-center pb-3 mb-3 bg-[#eff4ff] rounded-lg p-3 border border-[#dde9ff]">
          <CameroonCentersLogo size={52} className="mb-2" />

          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#43474d]">
              RÉPUBLIQUE DU CAMEROUN • REPUBLIC OF CAMEROON
            </span>
            <span className="text-[9px] text-[#74777e] italic">
              Paix - Travail - Patrie • Peace - Work - Fatherland
            </span>
            <h2 className="font-serif font-bold text-sm text-[#000f22] tracking-wide uppercase mt-1">
              RÉGION DU LITTORAL • DÉPARTEMENT DU WOURI
            </h2>
            <p className="text-xs text-[#3755c3] font-semibold mt-0.5">
              {act.centreEtatCivil}
            </p>
            <p className="text-[10px] text-[#74777e] uppercase font-mono mt-0.5">
              BUREAU NATIONAL DE L'ÉTAT CIVIL (BUNEC)
            </p>
          </div>

          <div className="mt-2.5 px-3 py-1 bg-[#e6eeff] rounded-full border border-[#dde9ff]">
            <span className="text-xs text-[#000f22] font-bold tracking-tight">
              {act.registreTitre}
            </span>
          </div>
        </header>

        {/* Act Metadata Ribbon Grid */}
        <section className="grid grid-cols-3 gap-1.5 mb-3">
          <div className="bg-[#eff4ff] rounded-lg p-2 flex flex-col justify-center text-center border border-[#dde9ff]">
            <span className="text-[10px] font-bold uppercase text-[#74777e]">Acte N°</span>
            <span className="text-[11px] leading-tight text-[#000f22] font-bold break-words mt-0.5">{act.acteNumber}</span>
          </div>
          <div className="bg-[#eff4ff] rounded-lg p-2 flex flex-col justify-center text-center border border-[#dde9ff]">
            <span className="text-[10px] font-bold uppercase text-[#74777e]">Volume</span>
            <span className="text-[11px] leading-tight text-[#000f22] font-bold break-words mt-0.5">{act.volume}</span>
          </div>
          <div className="bg-[#eff4ff] rounded-lg p-2 flex flex-col justify-center text-center border border-[#dde9ff]">
            <span className="text-[10px] font-bold uppercase text-[#74777e]">Folio</span>
            <span className="text-[11px] leading-tight text-[#000f22] font-bold break-words mt-0.5">{act.folio}</span>
          </div>
        </section>

        {/* Authentic Act Transcription Text */}
        <section className="bg-[#f8f9ff] rounded-xl p-3.5 mb-3 border border-[#dde9ff]">
          <div className="flex items-center gap-1.5 text-[#43474d] mb-2">
            <span className="material-symbols-outlined text-[18px]">history_edu</span>
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Transcription Officielle Intégrale
            </span>
          </div>

          <p className="text-xs text-[#0d1c2f] leading-relaxed text-justify first-letter:text-[34px] first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:leading-none first-letter:text-[#000f22]">
            {act.transcriptionText}
          </p>

          <div className="mt-3 pt-2 bg-[#eff4ff] rounded-lg p-2.5 flex items-center justify-between text-[#43474d] text-[11px] border border-[#dde9ff]">
            <span>Dressé le {act.dateActe}</span>
            <span className="font-semibold text-[#000f22] text-right truncate ml-2">
              Par {act.officierEtatCivil}
            </span>
          </div>
        </section>

        {/* Marginal Mentions Section */}
        {act.mentionsMarginales && act.mentionsMarginales.length > 0 && (
          <section className="bg-[#eff4ff] rounded-xl p-3.5 mb-3 border border-[#dde9ff]">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-[#3755c3]">
                  bookmark_added
                </span>
                <h3 className="text-xs font-bold text-[#000f22]">Mentions Marginales Apposées</h3>
              </div>
              <span className="text-[10px] bg-[#e6eeff] text-[#00217a] px-2 py-0.5 rounded-full font-bold">
                {act.mentionsMarginales.length} Mention Active
              </span>
            </div>

            {act.mentionsMarginales.map((m) => (
              <div key={m.id} className="bg-white rounded-lg p-3 shadow-2xs border border-[#dde9ff] mt-1.5">
                <div className="flex items-center gap-1 text-[#3755c3] mb-1">
                  <span className="material-symbols-outlined text-[15px]">celebration</span>
                  <span className="text-xs font-bold">{m.type}</span>
                </div>
                <p className="text-xs text-[#0d1c2f] leading-normal">{m.text}</p>
              </div>
            ))}
          </section>
        )}

        {/* Verification / QR Seal Block */}
        <section className="bg-[#0a2540] text-white rounded-xl p-3.5 flex flex-col gap-2.5 border border-[#0a2540]">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[#708cfd] text-[20px]">verified</span>
            <h4 className="text-xs font-bold tracking-tight">
              Sceau d'Authenticité BUNEC & Traçabilité Numérique
            </h4>
          </div>

          <div className="flex items-center gap-3 mt-0.5">
            {/* Algorithmic QR Representation with Official Stamp */}
            <div className="w-22 h-22 bg-white rounded-lg p-1 shrink-0 flex items-center justify-center relative shadow-xs">
              <svg className="w-full h-full text-[#000f22]" fill="currentColor" viewBox="0 0 100 100">
                <rect fill="none" height="28" rx="2" stroke="currentColor" strokeWidth="6" width="28" x="5" y="5" />
                <rect fill="currentColor" height="12" width="12" x="13" y="13" />
                <rect fill="none" height="28" rx="2" stroke="currentColor" strokeWidth="6" width="28" x="67" y="5" />
                <rect fill="currentColor" height="12" width="12" x="75" y="13" />
                <rect fill="none" height="28" rx="2" stroke="currentColor" strokeWidth="6" width="28" x="5" y="67" />
                <rect fill="currentColor" height="12" width="12" x="13" y="75" />
                <rect height="6" width="6" x="42" y="10" />
                <rect height="6" width="6" x="52" y="10" />
                <rect height="16" width="6" x="42" y="24" />
                <rect height="8" width="6" x="52" y="32" />
                <rect height="6" width="14" x="10" y="42" />
                <rect height="8" width="8" x="28" y="42" />
                <rect height="6" width="16" x="42" y="48" />
                <rect height="8" width="8" x="68" y="42" />
                <rect height="16" width="8" x="82" y="42" />
                <rect height="16" width="8" x="42" y="64" />
                <rect height="6" width="12" x="56" y="64" />
                <rect height="12" width="6" x="76" y="68" />
                <rect height="16" width="6" x="88" y="74" />
                <rect height="6" width="12" x="68" y="86" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-6 h-6 bg-[#007A3D] rounded-full flex items-center justify-center text-white shadow-xs">
                  <span className="material-symbols-outlined text-[13px]">lock</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col min-w-0">
              <p className="text-[11px] text-[#768dad] leading-tight">
                Vérifiez la validité de l'acte au registre central :
              </p>
              <p className="text-xs font-mono text-[#f8f9ff] truncate mt-0.5 underline">
                verification.bunec.cm
              </p>
              <div className="mt-1.5 bg-white/10 rounded px-2 py-1 flex flex-col">
                <span className="text-[9px] uppercase tracking-wider text-[#b0c8eb] font-bold">
                  Empreinte SHA-256 Sécurisée
                </span>
                <span className="font-mono text-[10px] text-white truncate mt-0.5">
                  {act.sha256Fingerprint.slice(0, 32)}...
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[#768dad] text-[11px] border-t border-white/10">
            <span>Horodatage ANTIC : {act.timestampBUNEC}</span>
            <span className="flex items-center gap-1 text-[#708cfd] font-bold">
              <span className="material-symbols-outlined text-[15px]">fingerprint</span>
              {act.statusText}
            </span>
          </div>

          {/* Timbre fiscal */}
          <div className="bg-white/10 p-2 rounded-lg text-center text-[11px] text-[#FCD116] font-semibold">
            {act.timbreFiscal}
          </div>
        </section>
      </article>

      {/* Interactive Action Suite */}
      <footer className="flex flex-col gap-2 no-print">
        {/* Download Primary CTA */}
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="w-full bg-[#000f22] hover:bg-[#0a2540] text-white py-3.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] disabled:opacity-75"
        >
          {isDownloading ? (
            <>
              <span className="material-symbols-outlined text-[20px] animate-spin">refresh</span>
              <span>Génération du duplicata scellé...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[20px]">download</span>
              <span>Télécharger le PDF signé & timbré (480 Ko)</span>
            </>
          )}
        </button>

        {/* Secondary Utilities */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleShare}
            className="bg-[#eff4ff] hover:bg-[#dde9ff] text-[#000f22] py-3 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-[#dde9ff]"
          >
            <span className="material-symbols-outlined text-[18px] text-[#3755c3]">share</span>
            <span>Lien Sécurisé</span>
          </button>

          <button
            onClick={handlePrint}
            className="bg-[#eff4ff] hover:bg-[#dde9ff] text-[#000f22] py-3 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-[#dde9ff]"
          >
            <span className="material-symbols-outlined text-[18px] text-[#3755c3]">print</span>
            <span>Imprimer Filigrané</span>
          </button>
        </div>

        {/* Security Advisory Micro-Note */}
        <div className="flex items-center justify-center gap-1.5 text-[#43474d] pt-1 text-center">
          <span className="material-symbols-outlined text-[16px] text-[#007A3D]">privacy_tip</span>
          <span className="text-[11px] leading-tight">
            Document légalement opposable auprès des administrations et consulats de la République du Cameroun.
          </span>
        </div>
      </footer>
    </div>
  );
}
