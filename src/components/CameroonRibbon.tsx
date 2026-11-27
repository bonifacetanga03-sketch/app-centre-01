/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface CameroonRibbonProps {
  heightClass?: string;
  className?: string;
}

export function CameroonRibbon({ heightClass = 'h-1.5', className = '' }: CameroonRibbonProps) {
  return (
    <div
      className={`w-full ${heightClass} flex rounded-full overflow-hidden shadow-xs relative ${className}`}
      role="img"
      aria-label="Ruban Tricolore Vert Rouge Jaune de la République du Cameroun"
    >
      {/* Vert (Green) */}
      <div className="h-full w-1/3 bg-[#007A3D]" />
      {/* Rouge (Red) with central gold star */}
      <div className="h-full w-1/3 bg-[#CE1126] flex items-center justify-center relative">
        <svg
          className="w-2.5 h-2.5 text-[#FCD116] fill-current"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      </div>
      {/* Jaune (Yellow) */}
      <div className="h-full w-1/3 bg-[#FCD116]" />
    </div>
  );
}
