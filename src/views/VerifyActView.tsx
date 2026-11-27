/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import { CivilAct, validateCivilReference } from '../utils/civilRegistry.ts';

interface VerifyActViewProps {
  onSelectAct: (act: CivilAct) => void;
  onNavigate: (view: string) => void;
  onShowToast: (message: string, icon?: string) => void;
}

export function VerifyActView({ onSelectAct, onNavigate, onShowToast }: VerifyActViewProps) {
  const [referenceInput, setReferenceInput] = useState('BUNEC-DLA1-2025-08491');
  const [isScanning, setIsScanning] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    tested: boolean;
    valid: boolean;
    matchedAct?: CivilAct;
    error?: string;
  }>({ tested: false, valid: false });

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const result = validateCivilReference(referenceInput);

    if (result.valid && result.matchedAct) {
      setVerificationResult({
        tested: true,
        valid: true,
        matchedAct: result.matchedAct
      });
      onShowToast(`Acte ${result.matchedAct.reference} certifié conforme au registre de Douala !`, 'verified');
    } else if (result.valid) {
      setVerificationResult({
        tested: true,
        valid: true,
        error: 'Référence valide au format national BUNEC. Données transmises au registre centralisé.'
      });
    } else {
      setVerificationResult({
        tested: true,
        valid: false,
        error: result.error || 'Acte non trouvé dans le registre de Douala.'
      });
      onShowToast('Numéro d\'acte ou référence introuvable.', 'error');
    }
  };

  const handleSimulateScan = () => {
    setIsScanning(true);
    onShowToast('Analyse du code QR 2D-Doc BUNEC...', 'qr_code_scanner');
    setTimeout(() => {
      setIsScanning(false);
      setReferenceInput('BUNEC-DLA1-2025-08491');
      const result = validateCivilReference('BUNEC-DLA1-2025-08491');
      setVerificationResult({
        tested: true,
        valid: true,
        matchedAct: result.matchedAct
      });
      onShowToast('Code QR BUNEC décodé avec succès !', 'check_circle');
    }, 1400);
  };

  return (
    <div className="flex flex-col w-full pb-24 max-w-xl mx-auto space-y-4">
      {/* En-tête */}
      <div className="flex flex-col">
        <h1 className="font-serif font-bold text-xl text-[#000f22] tracking-tight">
          Vérification d'Acte d'État Civil
        </h1>
        <p className="text-xs text-[#43474d] mt-0.5">
          Contrôle d'authenticité juridique et intégrité BUNEC • Mairies de Douala
        </p>
      </div>

      {/* Carte Mode Scanner Optique */}
      <div className="bg-[#000f22] text-white rounded-xl p-4 shadow-md flex flex-col space-y-3 relative overflow-hidden border border-[#000f22]">
        <CameroonRibbon heightClass="h-1.5" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#708cfd] text-[22px]">qr_code_scanner</span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#b8c4ff]">
              Lecteur Optique BUNEC
            </span>
          </div>
          <span className="text-[10px] bg-white/10 text-white px-2 py-0.5 rounded font-mono">
            ANTIC 2D-Doc
          </span>
        </div>

        <p className="text-xs text-[#c4c6ce] leading-relaxed">
          Pointez l'objectif de votre appareil vers le code QR ou le cachet électronique visible (2D-Doc) présent en bas de votre acte officiel de Douala.
        </p>

        {/* Scanner Simulation Window */}
        <div className="relative w-full h-36 bg-black/40 rounded-lg flex items-center justify-center overflow-hidden border border-white/20">
          <div className="w-24 h-24 border-2 border-[#FCD116] rounded-lg relative flex items-center justify-center">
            <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white" />
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-white" />
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-white" />
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white" />
            {isScanning ? (
              <div className="w-full h-0.5 bg-[#FCD116] absolute animate-bounce" />
            ) : (
              <span className="material-symbols-outlined text-white/50 text-[32px]">photo_camera</span>
            )}
          </div>
        </div>

        <button
          onClick={handleSimulateScan}
          disabled={isScanning}
          className="w-full h-11 rounded-lg bg-[#3755c3] hover:bg-[#2c47ab] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs active:scale-[0.99] transition-all disabled:opacity-75"
        >
          {isScanning ? (
            <>
              <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>
              <span>Décodage du sceau républicain...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]">photo_camera</span>
              <span>Scanner le Code QR BUNEC de l'acte</span>
            </>
          )}
        </button>
      </div>

      {/* Saisie Manuelle Numéro d'Acte */}
      <section className="bg-white rounded-xl p-4 shadow-sm border border-[#dde9ff]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#3755c3]">
            <span className="material-symbols-outlined text-[18px]">dialpad</span>
          </div>
          <h2 className="font-serif font-bold text-sm text-[#000f22]">
            Ou saisissez le numéro de référence d'acte
          </h2>
        </div>

        <form onSubmit={handleVerify} className="flex flex-col space-y-3 mt-2">
          <div className="relative">
            <input
              type="text"
              value={referenceInput}
              onChange={(e) => setReferenceInput(e.target.value)}
              placeholder="Ex : BUNEC-DLA1-2025-08491 ou 1482/EC/DLA1/1998"
              className="w-full h-11 px-3.5 pr-10 rounded-lg bg-[#eff4ff] border border-[#dde9ff] text-sm text-[#000f22] font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
            />
            <span className="material-symbols-outlined absolute right-3 top-3 text-[#74777e] text-[20px] pointer-events-none">
              pin
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setReferenceInput('BUNEC-DLA1-2025-08491');
                setTimeout(() => handleVerify(), 50);
              }}
              className="text-[11px] font-mono px-2 py-1 rounded bg-[#eff4ff] text-[#3755c3] hover:bg-[#dde9ff]"
            >
              Exemple 1 : BUNEC-DLA1-2025-08491
            </button>
            <button
              type="button"
              onClick={() => {
                setReferenceInput('1482/EC/DLA1/1998');
                setTimeout(() => handleVerify(), 50);
              }}
              className="text-[11px] font-mono px-2 py-1 rounded bg-[#eff4ff] text-[#3755c3] hover:bg-[#dde9ff]"
            >
              Exemple 2 : 1482/EC/DLA1/1998
            </button>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-[#000f22] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm hover:bg-[#0a2540] active:scale-[0.99] transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>Vérifier au Registre National (BUNEC)</span>
          </button>
        </form>
      </section>

      {/* Résultat de la vérification */}
      {verificationResult.tested && (
        <section
          className={`rounded-xl p-4 shadow-sm border animate-in fade-in duration-200 ${
            verificationResult.valid && verificationResult.matchedAct
              ? 'bg-[#ecfdf5] border-[#007A3D]/40 text-[#065f46]'
              : 'bg-[#fff1f2] border-[#ba1a1a]/40 text-[#9f1239]'
          }`}
        >
          {verificationResult.valid && verificationResult.matchedAct ? (
            <div className="flex flex-col space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#007A3D]/20">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[24px] text-[#007A3D]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    task_alt
                  </span>
                  <div>
                    <span className="text-xs font-bold text-[#007A3D] uppercase tracking-wider block">
                      Acte Authentique & Valide
                    </span>
                    <span className="text-xs text-[#065f46] font-semibold">
                      Certifié par le BUNEC • Mairie de {verificationResult.matchedAct.arrondissement}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-[#007A3D] text-white px-2 py-0.5 rounded-full">
                  100% Intègre
                </span>
              </div>

              <div className="bg-white rounded-lg p-3 text-[#000f22] shadow-2xs border border-[#007A3D]/20 flex flex-col space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#74777e]">Titulaire :</span>
                  <span className="font-bold">
                    {verificationResult.matchedAct.titulaire.prenoms} {verificationResult.matchedAct.titulaire.nom}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#74777e]">Nature de l'acte :</span>
                  <span className="font-semibold">{verificationResult.matchedAct.typeLabel} ({verificationResult.matchedAct.variantLabel})</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#74777e]">Date & Lieu :</span>
                  <span className="font-semibold">
                    {verificationResult.matchedAct.titulaire.dateNaissance} • {verificationResult.matchedAct.titulaire.lieuNaissance}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#74777e]">Centre d'état civil :</span>
                  <span className="font-semibold truncate max-w-[200px]">
                    {verificationResult.matchedAct.centreEtatCivil}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#74777e]">Officier signataire :</span>
                  <span className="font-semibold">{verificationResult.matchedAct.officierEtatCivil}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#74777e]">Timbre fiscal DGI :</span>
                  <span className="font-semibold text-[#007A3D]">Payé (1 500 FCFA)</span>
                </div>
              </div>

              <div className="p-2.5 bg-white/70 rounded-lg text-[11px] text-[#065f46] font-mono truncate">
                Empreinte SHA-256 : {verificationResult.matchedAct.sha256Fingerprint}
              </div>

              <button
                onClick={() => {
                  if (verificationResult.matchedAct) {
                    onSelectAct(verificationResult.matchedAct);
                    onNavigate('specimen');
                  }
                }}
                className="w-full h-11 bg-[#007A3D] hover:bg-[#006030] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">visibility</span>
                <span>Afficher la transcription complète</span>
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[24px] text-[#ba1a1a] shrink-0">
                error
              </span>
              <div>
                <p className="text-xs font-bold text-[#ba1a1a]">Acte introuvable ou invalide</p>
                <p className="text-xs text-[#9f1239] mt-0.5 leading-relaxed">
                  {verificationResult.error || 'Aucun acte ne correspond à cette référence dans les registres de Douala.'}
                </p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
