/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface ToastProps {
  message: string | null;
  icon?: string;
  badge?: string;
}

export function Toast({ message, icon = 'check_circle', badge = 'BUNEC' }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 max-w-md mx-auto z-50 bg-[#233144] text-[#ebf1ff] p-3.5 rounded-xl shadow-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200 border border-[#49607e]/30"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className="material-symbols-outlined text-[#708cfd] text-[22px] shrink-0"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
        <span className="text-xs font-medium leading-snug truncate">{message}</span>
      </div>
      {badge && (
        <span className="text-[10px] uppercase font-bold tracking-wider bg-white/15 px-2 py-0.5 rounded text-white shrink-0">
          {badge}
        </span>
      )}
    </div>
  );
}
