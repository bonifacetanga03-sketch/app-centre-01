/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CameroonRibbon } from '../components/CameroonRibbon.tsx';
import { CivilNotification } from '../utils/civilRegistry.ts';

interface NotificationsViewProps {
  notifications: CivilNotification[];
  onMarkAllAsRead: () => void;
  onNavigate: (view: string) => void;
  onSelectActByRef: (actRef: string) => void;
  onShowToast: (message: string, icon?: string) => void;
}

export function NotificationsView({
  notifications,
  onMarkAllAsRead,
  onNavigate,
  onSelectActByRef,
  onShowToast
}: NotificationsViewProps) {
  const [filter, setFilter] = useState<'all' | 'urgent' | 'demarches' | 'infos'>('all');
  const [smsActive, setSmsActive] = useState(true);
  const [emailActive, setEmailActive] = useState(true);
  const [pushActive, setPushActive] = useState(true);

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'urgent') return n.category === 'urgent';
    if (filter === 'demarches') return n.category === 'demarches';
    if (filter === 'infos') return n.category === 'infos';
    return true;
  });

  const todayNotifs = filteredNotifs.filter((n) => n.group === 'today');
  const yesterdayNotifs = filteredNotifs.filter((n) => n.group === 'yesterday');
  const thisWeekNotifs = filteredNotifs.filter((n) => n.group === 'this-week');

  const handleAction = (notif: CivilNotification, actionType: string) => {
    if (actionType === 'sign' || actionType === 'view_dossier') {
      onNavigate('dossiers');
    } else if (actionType === 'upload_piece') {
      onNavigate('demande');
    } else if (actionType === 'download') {
      if (notif.actRef) {
        onSelectActByRef(notif.actRef);
      } else {
        onShowToast('Téléchargement de l\'acte certifié BUNEC...', 'download');
      }
    } else if (actionType === 'renew') {
      onNavigate('demande');
    }
  };

  return (
    <div className="flex flex-col w-full pb-24 max-w-xl mx-auto space-y-4">
      {/* Ruban Tricolore Camerounais Décoratif */}
      <CameroonRibbon heightClass="h-1.5" />

      {/* En-tête Principal & Actions Globales */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col">
            <h1 className="font-serif font-bold text-xl text-[#000f22] tracking-tight">
              Centre de notifications
            </h1>
            <p className="text-xs text-[#43474d] mt-0.5">
              Communications officielles & alertes de la Mairie de Douala
            </p>
          </div>
          <button
            onClick={onMarkAllAsRead}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#eff4ff] hover:bg-[#dde9ff] text-[#3755c3] text-[11px] font-bold transition-all active:scale-95 shrink-0 shadow-2xs border border-[#dde9ff]"
          >
            <span className="material-symbols-outlined text-[16px]">done_all</span>
            <span>Tout marquer comme lu</span>
          </button>
        </div>

        {/* Barre de Filtres Segmentée (Pills) */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none -mx-1 px-1">
          <button
            onClick={() => setFilter('all')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-transform active:scale-95 whitespace-nowrap shadow-2xs ${
              filter === 'all'
                ? 'bg-[#000f22] text-white shadow-xs'
                : 'bg-white text-[#43474d] hover:text-[#000f22] border border-[#dde9ff]'
            }`}
          >
            <span>Toutes</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${filter === 'all' ? 'bg-white/20 text-white' : 'bg-[#e6eeff] text-[#000f22]'}`}>
              {notifications.length}
            </span>
          </button>

          <button
            onClick={() => setFilter('urgent')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-transform active:scale-95 whitespace-nowrap shadow-2xs ${
              filter === 'urgent'
                ? 'bg-[#000f22] text-white shadow-xs'
                : 'bg-white text-[#43474d] hover:text-[#000f22] border border-[#dde9ff]'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a]" />
            <span>Urgentes</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${filter === 'urgent' ? 'bg-white/20 text-white' : 'bg-[#ffdad6] text-[#93000a]'}`}>
              {notifications.filter((n) => n.category === 'urgent').length}
            </span>
          </button>

          <button
            onClick={() => setFilter('demarches')}
            className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-transform active:scale-95 whitespace-nowrap shadow-2xs ${
              filter === 'demarches'
                ? 'bg-[#000f22] text-white shadow-xs'
                : 'bg-white text-[#43474d] hover:text-[#000f22] border border-[#dde9ff]'
            }`}
          >
            <span>Démarches</span>
          </button>

          <button
            onClick={() => setFilter('infos')}
            className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-transform active:scale-95 whitespace-nowrap shadow-2xs ${
              filter === 'infos'
                ? 'bg-[#000f22] text-white shadow-xs'
                : 'bg-white text-[#43474d] hover:text-[#000f22] border border-[#dde9ff]'
            }`}
          >
            <span>Informations CUD</span>
          </button>
        </div>
      </div>

      {/* Notification Stream */}
      <div className="flex flex-col gap-4">
        {/* GROUPE : AUJOURD'HUI */}
        {todayNotifs.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#3755c3]">
                  Aujourd'hui
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#3755c3]" />
              </div>
              <span className="text-xs text-[#74777e]">{todayNotifs.length} alertes</span>
            </div>

            {todayNotifs.map((notif) => (
              <article
                key={notif.id}
                className="relative bg-white rounded-xl shadow-xs p-4 overflow-hidden border border-[#dde9ff] hover:shadow-md transition-all"
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                  style={{ backgroundColor: notif.accentColor }}
                />
                <div className="flex flex-col gap-2.5 pl-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: notif.category === 'urgent' ? '#ffdad6' : '#eff4ff',
                        color: notif.category === 'urgent' ? '#93000a' : '#00217a'
                      }}
                    >
                      <span className="material-symbols-outlined text-[13px]">priority_high</span>
                      {notif.tag}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[#74777e]">{notif.timeAgo}</span>
                      {notif.unread && (
                        <span className="w-2 h-2 rounded-full bg-[#ba1a1a]" />
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs"
                      style={{
                        backgroundColor: notif.category === 'urgent' ? '#ffdad6' : '#dde9ff',
                        color: notif.category === 'urgent' ? '#ba1a1a' : '#0a2540'
                      }}
                    >
                      <span className="material-symbols-outlined text-[20px]">{notif.icon}</span>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <h2 className="font-serif font-bold text-sm text-[#000f22] leading-tight">
                        {notif.title}
                      </h2>
                      <p className="text-xs text-[#0d1c2f] leading-relaxed">{notif.message}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-1 border-t border-[#eff4ff]">
                    {notif.actionPrimary && (
                      <button
                        onClick={() => handleAction(notif, notif.actionPrimary?.action || '')}
                        className="flex-1 h-10 px-3 rounded-lg bg-[#000f22] hover:bg-[#0a2540] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs active:scale-98 transition-all"
                      >
                        <span className="material-symbols-outlined text-[16px]">draw</span>
                        <span>{notif.actionPrimary.label}</span>
                      </button>
                    )}
                    {notif.actionSecondary && (
                      <button
                        onClick={() => handleAction(notif, notif.actionSecondary?.action || '')}
                        className="h-10 px-3 rounded-lg bg-[#eff4ff] hover:bg-[#dde9ff] text-[#000f22] text-xs font-semibold transition-colors border border-[#dde9ff]"
                      >
                        {notif.actionSecondary.label}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* GROUPE : HIER */}
        {yesterdayNotifs.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#43474d]">
                Hier
              </span>
              <span className="text-xs text-[#74777e]">{yesterdayNotifs.length} notification</span>
            </div>

            {yesterdayNotifs.map((notif) => (
              <article
                key={notif.id}
                className="relative bg-white rounded-xl shadow-xs p-4 overflow-hidden border border-[#dde9ff] hover:shadow-md transition-all"
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                  style={{ backgroundColor: notif.accentColor }}
                />
                <div className="flex flex-col gap-2.5 pl-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46] text-[10px] font-bold uppercase">
                      <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        verified
                      </span>
                      {notif.tag}
                    </span>
                    <span className="text-xs text-[#74777e]">{notif.timeAgo}</span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#ecfdf5] text-[#065f46] flex items-center justify-center shrink-0 shadow-2xs">
                      <span className="material-symbols-outlined text-[20px]">{notif.icon}</span>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <h2 className="font-serif font-bold text-sm text-[#000f22] leading-tight">
                        {notif.title}
                      </h2>
                      <p className="text-xs text-[#0d1c2f] leading-relaxed">{notif.message}</p>
                    </div>
                  </div>

                  {/* Document cartridge */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#eff4ff] text-[#000f22] border border-[#dde9ff]">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded bg-[#dde9ff] flex items-center justify-center text-[#3755c3]">
                        <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#000f22]">ACTE-NAISS-BUNEC-DLA1-8491.pdf</span>
                        <span className="text-[11px] text-[#43474d]">Signé BUNEC Douala 1er • 384 Ko</span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[#3755c3] text-[20px]">qr_code_2</span>
                  </div>

                  {notif.actionPrimary && (
                    <button
                      onClick={() => handleAction(notif, notif.actionPrimary?.action || '')}
                      className="w-full h-10 px-4 rounded-lg bg-[#000f22] hover:bg-[#0a2540] text-white text-xs font-semibold shadow-2xs flex items-center justify-center gap-2 active:scale-98 transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px]">download</span>
                      <span>{notif.actionPrimary.label}</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* GROUPE : CETTE SEMAINE */}
        {thisWeekNotifs.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#43474d]">
                Cette semaine
              </span>
              <span className="text-xs text-[#74777e]">{thisWeekNotifs.length} notifications</span>
            </div>

            {thisWeekNotifs.map((notif) => (
              <article
                key={notif.id}
                className="relative bg-white rounded-xl shadow-xs p-4 overflow-hidden border border-[#dde9ff] hover:shadow-md transition-all"
              >
                <div
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                  style={{ backgroundColor: notif.accentColor }}
                />
                <div className="flex flex-col gap-2 pl-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eff4ff] text-[#00217a] text-[10px] font-bold uppercase">
                      <span className="material-symbols-outlined text-[13px]">{notif.icon}</span>
                      {notif.tag}
                    </span>
                    <span className="text-xs text-[#74777e]">{notif.timeAgo}</span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#3755c3] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{notif.icon}</span>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <h2 className="font-serif font-bold text-sm text-[#000f22] leading-tight">
                        {notif.title}
                      </h2>
                      <p className="text-xs text-[#0d1c2f] leading-relaxed">{notif.message}</p>
                    </div>
                  </div>

                  {notif.actionSecondary && (
                    <div className="pt-1">
                      <button
                        onClick={() => handleAction(notif, notif.actionSecondary?.action || '')}
                        className="text-xs text-[#3755c3] font-bold hover:underline flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[15px]">replay</span>
                        <span>{notif.actionSecondary.label}</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Encart Gestion Canaux d'Alerte au Cameroun */}
      <aside className="bg-[#eff4ff] rounded-xl p-4 flex flex-col gap-3 shadow-2xs border border-[#dde9ff]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-[#3755c3] flex items-center justify-center shrink-0 shadow-2xs">
            <span className="material-symbols-outlined text-[20px]">tune</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-serif font-bold text-sm text-[#000f22]">
              Canaux d'alerte certifiés au Cameroun
            </h3>
            <p className="text-xs text-[#43474d] leading-relaxed">
              Recevez les notifications officielles d'état civil par SMS local (MTN / Orange), courriel ou notification push.
            </p>
          </div>
        </div>

        {/* Canaux actifs */}
        <div className="grid grid-cols-3 gap-2 py-1">
          <button
            type="button"
            onClick={() => setSmsActive(!smsActive)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              smsActive ? 'bg-white text-[#007A3D] shadow-2xs' : 'bg-white/60 text-[#74777e]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              {smsActive ? 'check_circle' : 'radio_button_unchecked'}
            </span>
            <span>SMS (+237)</span>
          </button>

          <button
            type="button"
            onClick={() => setEmailActive(!emailActive)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              emailActive ? 'bg-white text-[#007A3D] shadow-2xs' : 'bg-white/60 text-[#74777e]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              {emailActive ? 'check_circle' : 'radio_button_unchecked'}
            </span>
            <span>Courriel</span>
          </button>

          <button
            type="button"
            onClick={() => setPushActive(!pushActive)}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              pushActive ? 'bg-white text-[#007A3D] shadow-2xs' : 'bg-white/60 text-[#74777e]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              {pushActive ? 'check_circle' : 'radio_button_unchecked'}
            </span>
            <span>Push app</span>
          </button>
        </div>
      </aside>

      {/* Mentions Légales Camerounaises */}
      <div className="flex flex-col items-center justify-center gap-1 text-center px-4">
        <div className="flex items-center gap-1.5 text-[#43474d]">
          <span className="material-symbols-outlined text-[15px]">security</span>
          <span className="text-[11px] font-bold">Plateforme certifiée conforme BUNEC • ANTIC Cameroun</span>
        </div>
        <p className="text-[10px] text-[#74777e] leading-tight max-w-sm">
          Les délais administratifs de déclaration de naissance font foi conformément à l'article 30 de la Loi N° 2011/011 de la République du Cameroun.
        </p>
      </div>
    </div>
  );
}
