/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import { computeExportSize, ExportSettings, INITIAL_EXPORT_SETTINGS } from '../utils/civilRegistry.ts';

interface ExportSettingsViewProps {
  settings: ExportSettings;
  onSaveSettings: (settings: ExportSettings) => void;
  onShowToast: (message: string, icon?: string) => void;
}

export function ExportSettingsView({
  settings: initialSettings,
  onSaveSettings,
  onShowToast
}: ExportSettingsViewProps) {
  const [settings, setSettings] = useState<ExportSettings>(initialSettings);

  const sizeInfo = computeExportSize(settings.dpi);

  const handleToggle = (key: keyof ExportSettings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSave = () => {
    onSaveSettings(settings);
    onShowToast('Paramètres d\'exportation BUNEC enregistrés avec succès !', 'save');
  };

  const handleReset = () => {
    setSettings(INITIAL_EXPORT_SETTINGS);
    onSaveSettings(INITIAL_EXPORT_SETTINGS);
    onShowToast('Valeurs par défaut BUNEC rétablies.', 'history');
  };

  return (
    <div className="flex flex-col w-full pb-24 max-w-xl mx-auto space-y-4">
      {/* Overview Banner */}
      <div className="bg-[#000f22] text-white p-4 rounded-2xl shadow-sm relative overflow-hidden border border-[#000f22]">
        <CameroonRibbon heightClass="h-1.5" className="mb-2.5" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1 text-[#b8c4ff]">
            <span className="material-symbols-outlined text-[18px]">tune</span>
            <span className="text-[10px] uppercase font-bold tracking-widest">
              Configuration Avancée • BUNEC Wouri
            </span>
          </div>
          <h2 className="font-serif font-bold text-lg mb-1">
            Règles d'exportation & Sûreté Républicaine
          </h2>
          <p className="text-xs text-[#c4c6ce] leading-relaxed">
            Personnalisez la restitution graphique, l'intensité des marquages de sécurité et les formats d'encodage des actes officiels des mairies de Douala.
          </p>
        </div>
      </div>

      {/* SECTION 1: FORMAT DE SORTIE & RENDU VISUEL */}
      <section className="bg-white rounded-2xl p-4 shadow-sm border border-[#dde9ff] flex flex-col gap-3.5">
        <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#3755c3] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#3755c3]">Groupe 01</span>
              <h3 className="font-serif font-bold text-sm text-[#000f22]">Formats & Qualité du rendu</h3>
            </div>
          </div>
          <span className="material-symbols-outlined text-[#74777e] text-[18px]">tune</span>
        </div>

        {/* Dropdown 1: Format du fichier */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="format-select" className="text-xs font-bold text-[#000f22] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-[#3755c3]">description</span>
            Format de fichier d'archivage
          </label>
          <div className="relative">
            <select
              id="format-select"
              value={settings.format}
              onChange={(e) => setSettings({ ...settings, format: e.target.value as any })}
              className="w-full bg-[#eff4ff] border border-[#dde9ff] text-[#000f22] text-xs font-semibold rounded-xl px-3 py-2.5 appearance-none focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
            >
              <option value="pdfa">PDF/A-2b (Archivage pérenne légal BUNEC)</option>
              <option value="2ddoc">PDF Sécurisé 2D-Doc ANTIC Cameroun</option>
              <option value="xml">XML Signé Registre National</option>
              <option value="tiff">TIFF Haute Résolution (600 DPI Mairie)</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-2.5 pointer-events-none text-[#74777e] text-[20px]">
              arrow_drop_down
            </span>
          </div>
          <p className="text-[11px] text-[#43474d]">
            Conforme aux directives du Ministère de l'Administration Territoriale (MINAT).
          </p>
        </div>

        {/* Slider 1: Résolution d'impression (DPI) */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between">
            <label htmlFor="slider-dpi" className="text-xs font-bold text-[#000f22] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#3755c3]">aspect_ratio</span>
              Résolution graphique (Finesse du timbre)
            </label>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#000f22] text-white">
              {settings.dpi} DPI
            </span>
          </div>

          <input
            id="slider-dpi"
            type="range"
            min="150"
            max="600"
            step="75"
            value={settings.dpi}
            onChange={(e) => setSettings({ ...settings, dpi: parseInt(e.target.value, 10) })}
            className="w-full h-1.5 bg-[#eff4ff] rounded-lg appearance-none cursor-pointer accent-[#000f22]"
          />

          <div className="flex justify-between text-[10px] text-[#43474d] font-medium px-0.5">
            <span>150 DPI (Mobile rapide)</span>
            <span>300 DPI (Standard Douala)</span>
            <span>600 DPI (Consulat)</span>
          </div>

          <p className="text-[11px] text-[#43474d] bg-[#eff4ff] p-2 rounded-lg border border-[#dde9ff]">
            Taille unitaire moyenne : <strong className="text-[#000f22] font-bold">{sizeInfo.label}</strong> • {sizeInfo.note}
          </p>
        </div>

        {/* Dropdown 2: Palette officielle */}
        <div className="flex flex-col gap-1.5 pt-1">
          <label htmlFor="palette-select" className="text-xs font-bold text-[#000f22] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-[#3755c3]">palette</span>
            Palette républicaine & contraste
          </label>
          <div className="relative">
            <select
              id="palette-select"
              value={settings.palette}
              onChange={(e) => setSettings({ ...settings, palette: e.target.value })}
              className="w-full bg-[#eff4ff] border border-[#dde9ff] text-[#000f22] text-xs font-semibold rounded-xl px-3 py-2.5 appearance-none focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
            >
              <option>Vert-Rouge-Jaune officiel BUNEC</option>
              <option>Monochrome strict (Noir & Blanc légal)</option>
              <option>Trame anti-copie à micro-armoiries du Cameroun</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-2.5 pointer-events-none text-[#74777e] text-[20px]">
              arrow_drop_down
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: DISPOSITIFS D'AUTHENTICITÉ & FILIGRANES */}
      <section className="bg-white rounded-2xl p-4 shadow-sm border border-[#dde9ff] flex flex-col gap-3.5">
        <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#3755c3] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">fingerprint</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#3755c3]">Groupe 02</span>
              <h3 className="font-serif font-bold text-sm text-[#000f22]">Authenticité & Filigrane</h3>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-[#ecfdf5] text-[#065f46] px-2 py-0.5 rounded-full">
            Actif
          </span>
        </div>

        {/* Toggle 1: 2D-Doc */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded bg-[#eff4ff] text-[#3755c3] flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
            </div>
            <div>
              <span className="text-xs font-bold text-[#000f22] block">Code 2D-Doc sécurisé ANTIC</span>
              <p className="text-[11px] text-[#43474d] leading-tight mt-0.5">
                Empreinte des données pivots de l'acte lisible par la DGSN (Passeports/CNI) et administrations publiques.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.enable2DDoc}
            onClick={() => handleToggle('enable2DDoc')}
            className={`shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              settings.enable2DDoc ? 'bg-[#000f22]' : 'bg-[#c4c6ce]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                settings.enable2DDoc ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Toggle 2: Horodatage BUNEC */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded bg-[#eff4ff] text-[#3755c3] flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">history_toggle_off</span>
            </div>
            <div>
              <span className="text-xs font-bold text-[#000f22] block">Horodatage qualifié BUNEC</span>
              <p className="text-[11px] text-[#43474d] leading-tight mt-0.5">
                Garantit la date et l'heure certifiées de la signature de l'Officier de la Mairie de Douala.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.enableBUNEC}
            onClick={() => handleToggle('enableBUNEC')}
            className={`shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              settings.enableBUNEC ? 'bg-[#000f22]' : 'bg-[#c4c6ce]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                settings.enableBUNEC ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Slider 2: Opacité Filigrane */}
        <div className="flex flex-col gap-2 pt-1 p-3 bg-[#eff4ff] rounded-xl border border-[#dde9ff]">
          <div className="flex items-center justify-between">
            <label htmlFor="slider-wm" className="text-xs font-bold text-[#000f22] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#3755c3]">opacity</span>
              Intensité du filigrane anti-fraude
            </label>
            <span className="text-xs font-bold text-[#000f22] bg-white px-2 py-0.5 rounded-full shadow-2xs">
              {settings.watermarkOpacity}%
            </span>
          </div>

          <input
            id="slider-wm"
            type="range"
            min="10"
            max="90"
            step="5"
            value={settings.watermarkOpacity}
            onChange={(e) => setSettings({ ...settings, watermarkOpacity: parseInt(e.target.value, 10) })}
            className="w-full h-1.5 bg-[#dde9ff] rounded-lg appearance-none cursor-pointer accent-[#000f22]"
          />

          <div className="flex justify-between text-[10px] text-[#43474d]">
            <span>10% (Subtil)</span>
            <span>40% (Idéal)</span>
            <span>90% (Protection max)</span>
          </div>

          {/* Live visual preview simulation */}
          <div className="mt-1 p-2 bg-white rounded-lg flex items-center justify-between border border-[#dde9ff]">
            <span className="text-[11px] text-[#43474d] flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-[#3755c3]">visibility</span>
              Aperçu en transparence :
            </span>
            <span
              className="text-xs font-bold tracking-widest text-[#000f22] border border-[#000f22]/30 px-2.5 py-0.5 rounded transition-opacity"
              style={{ opacity: settings.watermarkOpacity / 100 }}
            >
              RÉPUBLIQUE DU CAMEROUN • DOUALA
            </span>
          </div>
        </div>

        {/* Toggle 3: Mentions anti-copie */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded bg-[#eff4ff] text-[#3755c3] flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">content_copy</span>
            </div>
            <div>
              <span className="text-xs font-bold text-[#000f22] block">Avertisseur 'COPIE NON CONFORME'</span>
              <p className="text-[11px] text-[#43474d] leading-tight mt-0.5">
                Révèle automatiquement la trame de sécurité lors d'une photocopie illicite.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.antiCopyWarning}
            onClick={() => handleToggle('antiCopyWarning')}
            className={`shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              settings.antiCopyWarning ? 'bg-[#000f22]' : 'bg-[#c4c6ce]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                settings.antiCopyWarning ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* SECTION 3: CONFIDENTIALITÉ & TRANSMISSION */}
      <section className="bg-white rounded-2xl p-4 shadow-sm border border-[#dde9ff] flex flex-col gap-3.5">
        <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#3755c3] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">shield</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#3755c3]">Groupe 03</span>
              <h3 className="font-serif font-bold text-sm text-[#000f22]">Confidentialité & Distribution</h3>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#43474d] bg-[#eff4ff] px-2 py-0.5 rounded-full">
            ANTIC
          </span>
        </div>

        {/* Toggle 4: OTP Chiffrement SMS */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded bg-[#eff4ff] text-[#3755c3] flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">lock</span>
            </div>
            <div>
              <span className="text-xs font-bold text-[#000f22] block">
                Chiffrement AES-256 avec code OTP SMS (+237)
              </span>
              <p className="text-[11px] text-[#43474d] leading-tight mt-0.5">
                Exige un mot de passe temporaire reçu par SMS sur le numéro enregistré pour ouvrir l'acte PDF.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.otpEncryption}
            onClick={() => handleToggle('otpEncryption')}
            className={`shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              settings.otpEncryption ? 'bg-[#000f22]' : 'bg-[#c4c6ce]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                settings.otpEncryption ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Toggle 5: Masquage de filiation */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded bg-[#eff4ff] text-[#3755c3] flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[16px]">visibility_off</span>
            </div>
            <div>
              <span className="text-xs font-bold text-[#000f22] block">Masquage automatique de filiation</span>
              <p className="text-[11px] text-[#43474d] leading-tight mt-0.5">
                Occulte les informations des ascendants sur les extraits sans filiation.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.maskFiliation}
            onClick={() => handleToggle('maskFiliation')}
            className={`shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              settings.maskFiliation ? 'bg-[#000f22]' : 'bg-[#c4c6ce]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                settings.maskFiliation ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Dropdown 3: Durée de validité */}
        <div className="flex flex-col gap-1.5 pt-1">
          <label htmlFor="validity-select" className="text-xs font-bold text-[#000f22] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-[#3755c3]">timelapse</span>
            Durée de validité du lien de téléchargement
          </label>
          <div className="relative">
            <select
              id="validity-select"
              value={settings.linkValidity}
              onChange={(e) => setSettings({ ...settings, linkValidity: e.target.value })}
              className="w-full bg-[#eff4ff] border border-[#dde9ff] text-[#000f22] text-xs font-semibold rounded-xl px-3 py-2.5 appearance-none focus:outline-none focus:ring-2 focus:ring-[#3755c3]"
            >
              <option>30 jours (Usage administratif au Cameroun)</option>
              <option>7 jours (Recommandation sécurité)</option>
              <option>24 heures (Sécurité maximale / Données sensibles)</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-2.5 pointer-events-none text-[#74777e] text-[20px]">
              arrow_drop_down
            </span>
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 pt-1">
        <button
          onClick={handleSave}
          type="button"
          className="w-full py-3.5 px-4 bg-[#000f22] hover:bg-[#0a2540] text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">save</span>
          <span>Enregistrer les paramètres d'export</span>
        </button>

        <button
          onClick={handleReset}
          type="button"
          className="w-full py-3 px-4 bg-[#eff4ff] hover:bg-[#dde9ff] text-[#000f22] text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors border border-[#dde9ff]"
        >
          <span className="material-symbols-outlined text-[18px] text-[#74777e]">history</span>
          <span>Rétablir les valeurs par défaut BUNEC</span>
        </button>

        <p className="text-[11px] text-center text-[#74777e] mt-1 leading-relaxed px-4">
          Ce profil d'exportation régit le moteur de génération PDF et d'horodatage cryptographique conforme à la réglementation de l'état civil de la République du Cameroun.
        </p>
      </div>
    </div>
  );
}
