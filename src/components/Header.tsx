/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { User } from 'firebase/auth';
import { CameroonCentersLogo } from './CameroonCentersLogo.tsx';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
  unreadNotificationsCount: number;
  onBack?: () => void;
  user?: User | null;
  onAuthAction?: () => void;
}

export function Header({
  currentView,
  onNavigate,
  unreadNotificationsCount,
  onBack,
  user,
  onAuthAction
}: HeaderProps) {
  const isSubView =
    currentView === 'specimen' ||
    currentView === 'notifications' ||
    currentView === 'settings';

  const getTitle = () => {
    switch (currentView) {
      case 'specimen':
        return 'Acte D\'État Civil Certifié';
      case 'notifications':
        return 'Centre de Notifications';
      case 'settings':
        return 'Paramètres d\'Export & Sécurité';
      case 'demande':
        return 'Nouvelle Demande d\'Acte';
      case 'dossiers':
        return 'Suivi de vos Dossiers';
      case 'actes':
        return 'Historique & Coffre-fort';
      case 'verifier':
        return 'Contrôle d\'Authenticité BUNEC';
      case 'carte':
        return 'Centres & Mairies Douala';
      case 'accueil':
      default:
        return 'État Civil Douala';
    }
  };

  const getSubtitle = () => {
    switch (currentView) {
      case 'specimen':
        return 'Centre Principal de Douala 1er • Bonanjo';
      case 'notifications':
        return 'Alertes Officielles & Délais Légaux';
      case 'settings':
        return 'BUNEC • Moteur de Sécurisation Cryptographique';
      case 'demande':
        return 'Portail Citoyen CUD • Étape par étape';
      case 'dossiers':
        return 'Cameroun • Département du Wouri';
      case 'actes':
        return 'Tous vos actes certifiés BUNEC';
      case 'verifier':
        return 'Vérification Signature 2D-Doc & Sceau';
      case 'carte':
        return 'Google Maps • Douala (Wouri)';
      case 'accueil':
      default:
        return 'Portail Citoyen • CUD / BUNEC Littoral';
    }
  };

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join('')
    : 'EN';

  return (
    <header className="fixed top-0 w-full z-40 pt-safe bg-[#f8f9ff]/95 backdrop-blur-xl border-b border-[#dde9ff] shadow-[0_1px_8px_rgba(10,37,64,0.04)] no-print">
      <div className="h-16 px-4 flex items-center justify-between max-w-xl mx-auto">
        <div className="flex items-center gap-2 min-w-0">
          {isSubView ? (
            <button
              aria-label="Retour"
              onClick={onBack || (() => onNavigate('accueil'))}
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#0d1c2f] hover:bg-[#e6eeff] active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </button>
          ) : (
            <button
              type="button"
              aria-label="Accueil Portail Centres Cameroun"
              onClick={() => onNavigate('accueil')}
              className="shrink-0 rounded-full hover:scale-105 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3755c3]"
            >
              <CameroonCentersLogo size={38} />
            </button>
          )}

          <div className="flex flex-col min-w-0">
            <h1 className="font-serif font-bold text-[15px] sm:text-[17px] leading-tight text-[#000f22] tracking-tight truncate">
              {getTitle()}
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#43474d] truncate">
              {getSubtitle()}
            </span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Settings button */}
          <button
            aria-label="Paramètres d'export et sécurité"
            onClick={() => onNavigate('settings')}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              currentView === 'settings'
                ? 'bg-[#0a2540] text-white shadow-xs'
                : 'text-[#43474d] hover:bg-[#e6eeff] hover:text-[#000f22]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
          </button>

          {/* Notifications bell */}
          <button
            aria-label="Notifications officielles"
            onClick={() => onNavigate('notifications')}
            className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              currentView === 'notifications'
                ? 'bg-[#0a2540] text-white shadow-xs'
                : 'text-[#43474d] hover:bg-[#e6eeff] hover:text-[#000f22]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ba1a1a] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-[#f8f9ff]">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* User Profile Avatar / Cloud Auth */}
          <button
            aria-label={
              user
                ? `Compte citoyen connecté : ${user.displayName || user.email}`
                : 'Connexion compte citoyen Google'
            }
            onClick={onAuthAction || (() => onNavigate('accueil'))}
            className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-[#00217a] to-[#3755c3] text-white font-bold text-[11px] flex items-center justify-center ring-2 ring-[#FCD116] shadow-2xs hover:scale-105 active:scale-95 transition-all"
          >
            <span>{initials}</span>
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white ${
                user ? 'bg-[#007A3D]' : 'bg-[#74777e]'
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
