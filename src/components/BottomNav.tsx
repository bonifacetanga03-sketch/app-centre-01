/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface BottomNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
  activeDossiersCount: number;
}

export function BottomNav({ currentView, onNavigate, activeDossiersCount }: BottomNavProps) {
  const tabs = [
    { id: 'accueil', label: 'Accueil', icon: 'home' },
    { id: 'demande', label: 'Demande', icon: 'note_add' },
    {
      id: 'dossiers',
      label: 'Dossiers',
      icon: 'folder_open',
      badge: activeDossiersCount > 0 ? activeDossiersCount : undefined
    },
    { id: 'actes', label: 'Actes', icon: 'inventory_2' },
    { id: 'carte', label: 'Centres', icon: 'map' },
    { id: 'verifier', label: 'Vérifier', icon: 'qr_code_scanner' }
  ];

  return (
    <nav
      className="fixed bottom-0 w-full z-40 pb-safe bg-[#ffffff]/95 backdrop-blur-xl border-t border-[#dde9ff] shadow-[0_-2px_12px_rgba(10,37,64,0.06)] no-print"
      aria-label="Navigation principale"
    >
      <div className="flex justify-around items-center h-16 max-w-xl mx-auto px-1">
        {tabs.map((tab) => {
          const isActive =
            currentView === tab.id ||
            (tab.id === 'actes' && currentView === 'specimen');

          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[44px] px-1 transition-all relative ${
                isActive
                  ? 'text-[#3755c3] font-semibold'
                  : 'text-[#43474d] hover:text-[#000f22]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[21px]"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {tab.icon}
                </span>

                {tab.badge !== undefined && (
                  <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#3755c3] text-white font-sans text-[10px] leading-4 flex items-center justify-center font-bold shadow-xs">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-wide leading-tight">{tab.label}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-[#3755c3] mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
