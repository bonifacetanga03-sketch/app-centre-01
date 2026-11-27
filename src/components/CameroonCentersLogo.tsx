/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface CameroonCentersLogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
}

/**
 * Emblème institutionnel des Centres d'État Civil du Cameroun (BUNEC / CUD).
 * Combine l'écu souverain, la silhouette du Cameroun, le réseau des centres
 * territoriaux (Douala, Yaoundé, Garoua) et les couleurs nationales.
 */
export function CameroonCentersLogo({
  size = 40,
  className = '',
  showText = false
}: CameroonCentersLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Logo officiel des Centres d'État Civil du Cameroun"
        className="shrink-0 drop-shadow-[0_1px_2px_rgba(10,37,64,0.14)]"
      >
        <defs>
          <linearGradient id="cmShieldBg" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EEF4FF" />
          </linearGradient>
          <linearGradient id="cmTerritoryGrad" x1="20" y1="10" x2="46" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#008A45" />
            <stop offset="100%" stopColor="#006331" />
          </linearGradient>
          <clipPath id="cmBadgeClip">
            <circle cx="32" cy="32" r="26.5" />
          </clipPath>
        </defs>

        {/* Anneau extérieur souverain */}
        <circle cx="32" cy="32" r="30" fill="#0A2540" />
        <circle cx="32" cy="32" r="27.2" fill="url(#cmShieldBg)" stroke="#FCD116" strokeWidth="1.2" />

        {/* Arcs méridiens cartographiques discrets */}
        <g clipPath="url(#cmBadgeClip)" opacity="0.16" stroke="#3755C3" strokeWidth="0.9">
          <ellipse cx="32" cy="32" rx="14" ry="26" />
          <path d="M7 26 C20 29, 44 29, 57 26" />
          <path d="M7 40 C20 43, 44 43, 57 40" />
        </g>

        {/* Ruban tricolore national en arc inférieur */}
        <g clipPath="url(#cmBadgeClip)">
          <rect x="4" y="54" width="18.7" height="6" fill="#007A3D" />
          <rect x="22.7" y="54" width="18.6" height="6" fill="#CE1126" />
          <rect x="41.3" y="54" width="18.7" height="6" fill="#FCD116" />
        </g>

        {/* Silhouette géographique du Cameroun */}
        <path
          d="M38.5 9.5L40.8 14.5L40 19L44 25L47.8 31L48.8 38L47.2 44.5L48.5 50.5L36.5 51L25.5 50.5L23.5 46L22 41.5L18.2 40L16.8 34.8L19.8 30.8L24.2 26.8L28.6 22.5L33 17.5L35.6 12.5Z"
          fill="url(#cmTerritoryGrad)"
          stroke="#0A2540"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Réseau d'interconnexion des centres d'état civil */}
        <path
          d="M22.5 40.5L32.8 41.8L37.2 19.5"
          stroke="#FCD116"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeDasharray="2 1.8"
          opacity="0.95"
        />

        {/* Pôles secondaires (Yaoundé & Septentrion) */}
        <circle cx="32.8" cy="41.8" r="2.2" fill="#FFFFFF" stroke="#0A2540" strokeWidth="1.1" />
        <circle cx="37.2" cy="19.5" r="2" fill="#FFFFFF" stroke="#0A2540" strokeWidth="1.1" />

        {/* Balise principale de centre d'état civil (Douala / Wouri) */}
        <path
          d="M22.5 29.5C19.6 29.5 17.2 31.9 17.2 34.8C17.2 38.4 22.5 43.3 22.5 43.3C22.5 43.3 27.8 38.4 27.8 34.8C27.8 31.9 25.4 29.5 22.5 29.5Z"
          fill="#CE1126"
          stroke="#FFFFFF"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <circle cx="22.5" cy="34.6" r="1.9" fill="#FCD116" />

        {/* Étoile nationale d'or au sommet de l'écusson */}
        <circle cx="32" cy="6.2" r="4.4" fill="#CE1126" stroke="#0A2540" strokeWidth="1" />
        <path
          d="M32 3.3L32.85 5.05L34.78 5.33L33.39 6.68L33.72 8.6L32 7.69L30.28 8.6L30.61 6.68L29.22 5.33L31.15 5.05Z"
          fill="#FCD116"
        />
      </svg>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="font-serif font-bold text-sm text-[#000f22] tracking-tight whitespace-nowrap">
            Centres Cameroun
          </span>
          <span className="text-[10px] font-semibold text-[#43474d] tracking-wide whitespace-nowrap mt-0.5">
            État Civil &amp; BUNEC
          </span>
        </div>
      )}
    </div>
  );
}
