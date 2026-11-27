/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Header } from './components/Header.tsx';
import { BottomNav } from './components/BottomNav.tsx';
import { Toast } from './components/Toast.tsx';
import { HomeView } from './views/HomeView.tsx';
import { NewRequestView } from './views/NewRequestView.tsx';
import { DossiersView } from './views/DossiersView.tsx';
import { ActsVaultView } from './views/ActsVaultView.tsx';
import { ActSpecimenView } from './views/ActSpecimenView.tsx';
import { VerifyActView } from './views/VerifyActView.tsx';
import { NotificationsView } from './views/NotificationsView.tsx';
import { ExportSettingsView } from './views/ExportSettingsView.tsx';
import { DoualaMapView, type MapFocusRequest } from './views/DoualaMapView.tsx';
import {
  auth,
  createCitizenDossierInCloud,
  ensureCitizenProfileAndSeed,
  markAllCitizenNotificationsReadInCloud,
  saveCitizenExportSettingsInCloud,
  signInCitizenWithGoogle,
  signOutCitizen,
  subscribeCitizenDossiers,
  subscribeCitizenExportSettings,
  subscribeCitizenNotifications,
  subscribeCitizenProfileCenter,
  updateCitizenDossierPickupCenterInCloud,
  updateCitizenPreferredCenterInCloud
} from './lib/firebase.ts';
import {
  CivilAct,
  Dossier,
  CivilNotification,
  DOUALA_CENTRES,
  type DoualaCentreInfo,
  ExportSettings,
  findDoualaCentreByIdOrName,
  INITIAL_ACTS,
  INITIAL_DOSSIERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_EXPORT_SETTINGS
} from './utils/civilRegistry.ts';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('accueil');
  const [acts] = useState<CivilAct[]>(INITIAL_ACTS);
  const [dossiers, setDossiers] = useState<Dossier[]>(INITIAL_DOSSIERS);
  const [notifications, setNotifications] = useState<CivilNotification[]>(INITIAL_NOTIFICATIONS);
  const [selectedAct, setSelectedAct] = useState<CivilAct>(INITIAL_ACTS[0]);
  const [exportSettings, setExportSettings] = useState<ExportSettings>(INITIAL_EXPORT_SETTINGS);
  const [selectedCentre, setSelectedCentre] = useState<DoualaCentreInfo>(DOUALA_CENTRES[0]);
  const [mapFocusQuery, setMapFocusQuery] = useState<MapFocusRequest | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [toast, setToast] = useState<{ message: string | null; icon?: string }>({
    message: null,
    icon: 'check_circle'
  });

  const showToast = (message: string, icon = 'check_circle') => {
    setToast({ message, icon });
    setTimeout(() => {
      setToast({ message: null, icon: 'check_circle' });
    }, 3200);
  };

  // Global listener for Google Maps Platform Case A quota exhaustion
  useEffect(() => {
    const handleQuota = () => {
      setMapsQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Firebase Auth state tracking
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && nextUser.emailVerified) {
        try {
          await ensureCitizenProfileAndSeed(nextUser);
        } catch (err) {
          console.error('Failed to ensure citizen profile:', err);
        }
      } else {
        setDossiers(INITIAL_DOSSIERS);
        setNotifications(INITIAL_NOTIFICATIONS);
        setExportSettings(INITIAL_EXPORT_SETTINGS);
        setSelectedCentre(DOUALA_CENTRES[0]);
      }
    });
    return () => unsub();
  }, []);

  // Real-time Firestore listeners (only attached when auth is ready and user is verified)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const unsubDossiers = subscribeCitizenDossiers(user.uid, (items) => {
      setDossiers(items);
    });
    const unsubNotifications = subscribeCitizenNotifications(user.uid, (items) => {
      setNotifications(items);
    });
    const unsubPrefs = subscribeCitizenExportSettings(user.uid, (prefs) => {
      setExportSettings(prefs);
    });
    const unsubProfileCenter = subscribeCitizenProfileCenter(user.uid, (centreName) => {
      setSelectedCentre(findDoualaCentreByIdOrName(centreName));
    });

    return () => {
      unsubDossiers();
      unsubNotifications();
      unsubPrefs();
      unsubProfileCenter();
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      const signedUser = await signInCitizenWithGoogle();
      showToast(`Connecté : ${signedUser.displayName || signedUser.email}`, 'cloud_done');
    } catch {
      showToast('Connexion Google annulée ou bloquée par le navigateur.', 'info');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutCitizen();
    showToast('Session cloud déconnectée.', 'logout');
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCentre = (centre: DoualaCentreInfo) => {
    setSelectedCentre(centre);
    if (user && user.emailVerified) {
      void updateCitizenPreferredCenterInCloud(user.uid, centre.name);
    }
  };

  const handleLocateOnMaps = (query: string, label: string) => {
    setMapFocusQuery({ query, label, nonce: Date.now() });
    handleNavigate('carte');
  };

  const handleUpdatePickupCenter = (dossierId: string, centreRetrait: string) => {
    setDossiers((prev) =>
      prev.map((d) => (d.id === dossierId ? { ...d, centreRetrait } : d))
    );
    showToast(`Centre de retrait mis à jour : ${centreRetrait}`, 'where_to_vote');
    if (user && user.emailVerified) {
      void updateCitizenDossierPickupCenterInCloud(user.uid, dossierId, centreRetrait);
    }
  };

  const handleSelectAct = (act: CivilAct) => {
    setSelectedAct(act);
    handleNavigate('specimen');
  };

  const handleSelectActByRef = (ref: string) => {
    const clean = ref.replace(/^#/, '').toUpperCase();
    const matched = acts.find(
      (a) =>
        a.reference.replace(/^#/, '').toUpperCase() === clean ||
        a.acteNumber.toUpperCase() === clean ||
        a.reference.toUpperCase().includes(clean)
    );
    if (matched) {
      setSelectedAct(matched);
      handleNavigate('specimen');
    } else {
      setSelectedAct(acts[0]);
      handleNavigate('specimen');
    }
  };

  const handleNewDossierSuccess = (newDossier: Dossier) => {
    const pickupText =
      newDossier.centreRetrait && newDossier.centreRetrait !== newDossier.centre
        ? ` Retrait prévu au ${newDossier.centreRetrait}.`
        : '';

    const newNotif: CivilNotification = {
      id: `notif-${Date.now()}`,
      title: `Demande ${newDossier.reference} enregistrée à Douala`,
      message: `Votre demande pour ${newDossier.titulaire} a été répertoriée au ${newDossier.centre}.${pickupText} Suivi en temps réel activé.`,
      timeAgo: "À l'instant",
      category: 'demarches',
      group: 'today',
      unread: true,
      accentColor: '#007A3D',
      tag: 'NOUVEAU DOSSIER CUD',
      icon: 'note_add',
      actRef: newDossier.reference
    };

    if (user && user.emailVerified) {
      void createCitizenDossierInCloud(user.uid, newDossier, newNotif);
    } else {
      setDossiers((prev) => [newDossier, ...prev]);
      setNotifications((prev) => [newNotif, ...prev]);
    }
  };

  const handleMarkAllNotificationsAsRead = () => {
    if (user && user.emailVerified) {
      void markAllCitizenNotificationsReadInCloud(user.uid, notifications);
    } else {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    }
    showToast('Toutes les notifications sont marquées comme lues', 'done_all');
  };

  const handleSaveExportSettings = (nextSettings: ExportSettings) => {
    setExportSettings(nextSettings);
    if (user && user.emailVerified) {
      void saveCitizenExportSettingsInCloud(user.uid, nextSettings);
    }
  };

  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeDossiersCount = dossiers.filter((d) => d.status === 'progress').length;

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0d1c2f] flex flex-col font-sans selection:bg-[#dde1ff]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Header */}
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        unreadNotificationsCount={unreadCount}
        onBack={() => handleNavigate('accueil')}
        user={user}
        onAuthAction={() => {
          if (user) {
            handleNavigate('accueil');
          } else {
            void handleSignIn();
          }
        }}
      />

      {/* Main Content View Container */}
      <main className="flex-1 w-full pt-20 px-4 max-w-xl mx-auto flex flex-col">
        {currentView === 'accueil' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectAct={handleSelectAct}
            readyAct={acts[0]}
            onShowToast={showToast}
            selectedCentre={selectedCentre}
            onLocateOnMaps={handleLocateOnMaps}
            user={user}
            authLoading={authLoading}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
          />
        )}

        {currentView === 'demande' && (
          <NewRequestView
            selectedCentre={selectedCentre}
            onSelectCentre={handleSelectCentre}
            onLocateOnMaps={handleLocateOnMaps}
            onSuccess={handleNewDossierSuccess}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {currentView === 'dossiers' && (
          <DossiersView
            dossiers={dossiers}
            onSelectActByRef={handleSelectActByRef}
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onLocateOnMaps={handleLocateOnMaps}
            onUpdatePickupCenter={handleUpdatePickupCenter}
          />
        )}

        {currentView === 'actes' && (
          <ActsVaultView
            acts={acts}
            onSelectAct={handleSelectAct}
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onLocateOnMaps={handleLocateOnMaps}
            onSelectCentre={handleSelectCentre}
          />
        )}

        {currentView === 'carte' && (
          <DoualaMapView
            selectedCentre={selectedCentre}
            onSelectCentre={handleSelectCentre}
            mapFocusQuery={mapFocusQuery}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {currentView === 'specimen' && (
          <ActSpecimenView
            act={selectedAct}
            onBack={() => handleNavigate('actes')}
            onShowToast={showToast}
          />
        )}

        {currentView === 'verifier' && (
          <VerifyActView
            onSelectAct={handleSelectAct}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {currentView === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            onMarkAllAsRead={handleMarkAllNotificationsAsRead}
            onNavigate={handleNavigate}
            onSelectActByRef={handleSelectActByRef}
            onShowToast={showToast}
          />
        )}

        {currentView === 'settings' && (
          <ExportSettingsView
            settings={exportSettings}
            onSaveSettings={handleSaveExportSettings}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav
        currentView={currentView}
        onNavigate={handleNavigate}
        activeDossiersCount={activeDossiersCount}
      />

      {/* Global Interactive Feedback Toast */}
      <Toast message={toast.message} icon={toast.icon} />
    </div>
  );
}
