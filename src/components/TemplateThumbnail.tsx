import React from 'react';

interface TemplateThumbnailProps {
  templateId: string;
  active: boolean;
}

export const TemplateThumbnail: React.FC<TemplateThumbnailProps> = ({
  templateId,
  active,
}) => {
  const accent = active ? '#F5E2AB' : '#D7C4DA';
  const secondary = active ? '#AA87AF' : '#89739E';
  const dark = '#362B4A';

  return (
    <svg
      viewBox="0 0 120 84"
      className="h-full w-full"
      aria-hidden="true"
    >
      {templateId === 'business-cards-stack' && (
        <g>
          <rect
            x="44"
            y="36"
            width="54"
            height="32"
            rx="3"
            transform="rotate(6 71 52)"
            fill={secondary}
            opacity="0.85"
          />
          <rect
            x="22"
            y="18"
            width="54"
            height="32"
            rx="3"
            transform="rotate(-5 49 34)"
            fill={accent}
          />
          <line x1="32" y1="31" x2="54" y2="29" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="33" y1="38" x2="48" y2="37" stroke={dark} strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        </g>
      )}

      {templateId === 'business-cards-grid' && (
        <g transform="rotate(-18 60 42)">
          <rect x="14" y="16" width="32" height="19" rx="2" fill={accent} />
          <rect x="52" y="16" width="32" height="19" rx="2" fill={secondary} />
          <rect x="90" y="16" width="32" height="19" rx="2" fill={accent} opacity="0.65" />
          <rect x="26" y="42" width="32" height="19" rx="2" fill={secondary} />
          <rect x="64" y="42" width="32" height="19" rx="2" fill={accent} />
          <rect x="14" y="68" width="32" height="19" rx="2" fill={accent} opacity="0.65" />
          <rect x="52" y="68" width="32" height="19" rx="2" fill={secondary} opacity="0.8" />
        </g>
      )}

      {templateId === 'postcard-duo' && (
        <g>
          <rect x="24" y="14" width="34" height="48" rx="2.5" transform="rotate(-3 41 38)" fill={accent} />
          <rect x="64" y="20" width="34" height="48" rx="2.5" transform="rotate(4 81 44)" fill={secondary} />
          <circle cx="41" cy="34" r="7" fill={dark} opacity="0.7" />
          <line x1="72" y1="34" x2="90" y2="35" stroke={dark} strokeWidth="2" />
          <line x1="72" y1="41" x2="86" y2="42" stroke={dark} strokeWidth="1.5" opacity="0.7" />
        </g>
      )}

      {templateId === 'bifold-brochure' && (
        <g>
          <polygon points="28,20 60,14 60,70 28,64" fill={secondary} />
          <polygon points="60,14 92,20 92,64 60,70" fill={accent} />
          <line x1="60" y1="14" x2="60" y2="70" stroke={dark} strokeWidth="1.5" opacity="0.5" />
        </g>
      )}

      {templateId === 'canvas-tote' && (
        <g>
          {/* Left tote */}
          <path d="M29 28 C29 14 45 14 45 28" fill="none" stroke={accent} strokeWidth="3" />
          <path d="M21 28 L53 28 L51 68 L23 68 Z" fill={accent} />
          <rect x="28" y="38" width="18" height="18" rx="1.5" fill={dark} opacity="0.45" />
          {/* Right tote */}
          <path d="M75 28 C75 14 91 14 91 28" fill="none" stroke={secondary} strokeWidth="3" />
          <path d="M67 28 L99 28 L97 68 L69 68 Z" fill={secondary} />
          <rect x="74" y="38" width="18" height="18" rx="1.5" fill={dark} opacity="0.4" />
        </g>
      )}

      {templateId === 'boutique-bag' && (
        <g>
          <path d="M47 26 C47 13 65 13 65 26" fill="none" stroke={accent} strokeWidth="2.5" />
          <polygon points="36,26 74,28 74,70 36,68" fill={accent} />
          <polygon points="74,28 86,23 86,65 74,70" fill={secondary} />
          <circle cx="55" cy="48" r="7" fill={dark} opacity="0.55" />
        </g>
      )}

      {templateId === 'heavyweight-tee' && (
        <g>
          <path
            d="M27 22 L37 22 Q41 28 45 22 L55 22 L61 33 L54 38 L51 34 L51 64 L31 64 L31 34 L28 38 L21 33 Z"
            fill={accent}
          />
          <rect x="36" y="34" width="10" height="12" rx="1" fill={dark} opacity="0.5" />
          <path
            d="M67 22 L77 22 Q81 25 85 22 L95 22 L101 33 L94 38 L91 34 L91 64 L71 64 L71 34 L68 38 L61 33 Z"
            fill={secondary}
          />
          <rect x="75" y="34" width="12" height="14" rx="1" fill={dark} opacity="0.4" />
        </g>
      )}

      {templateId === 'product-box-3d' && (
        <g>
          <polygon points="36,24 62,15 86,24 60,33" fill={accent} opacity="0.95" />
          <polygon points="36,24 60,33 60,70 36,61" fill={accent} opacity="0.82" />
          <polygon points="60,33 86,24 86,61 60,70" fill={secondary} />
          <line x1="60" y1="33" x2="60" y2="70" stroke={dark} strokeWidth="1" opacity="0.4" />
        </g>
      )}

      {templateId === 'coffee-pouch' && (
        <g>
          <path d="M27 18 L55 18 L57 66 Q41 69 25 66 Z" fill={accent} />
          <line x1="28" y1="24" x2="54" y2="24" stroke={dark} strokeWidth="1.5" opacity="0.4" />
          <rect x="32" y="30" width="18" height="24" rx="2" fill={dark} opacity="0.45" />
          <path d="M65 18 L93 18 L95 66 Q79 69 63 66 Z" fill={secondary} />
          <line x1="66" y1="24" x2="92" y2="24" stroke={dark} strokeWidth="1.5" opacity="0.4" />
          <rect x="70" y="30" width="18" height="24" rx="2" fill={dark} opacity="0.35" />
        </g>
      )}

      {templateId === 'ceramic-mug' && (
        <g>
          <path d="M74 30 C92 28 92 58 74 56" fill="none" stroke={secondary} strokeWidth="6" strokeLinecap="round" />
          <rect x="36" y="22" width="40" height="44" rx="5" fill={accent} />
          <ellipse cx="56" cy="22" rx="20" ry="5" fill={secondary} />
          <rect x="40" y="32" width="32" height="24" rx="2" fill={dark} opacity="0.4" />
        </g>
      )}

      {templateId === 'cosmetic-bottle' && (
        <g>
          <rect x="56" y="10" width="8" height="12" rx="4" fill={secondary} />
          <rect x="52" y="20" width="16" height="8" rx="2" fill={secondary} />
          <path d="M52 28 C44 31 44 35 44 40 L44 68 Q44 72 48 72 L72 72 Q76 72 76 68 L76 40 C76 35 76 31 68 28 Z" fill={accent} />
          <rect x="46" y="40" width="28" height="22" rx="1.5" fill={dark} opacity="0.45" />
        </g>
      )}

      {templateId === 'framed-poster' && (
        <g>
          <rect x="37" y="10" width="46" height="64" rx="2" fill={secondary} />
          <rect x="42" y="15" width="36" height="54" fill={accent} />
          <rect x="47" y="20" width="26" height="44" fill={dark} opacity="0.45" />
        </g>
      )}

      {templateId === 'street-posters' && (
        <g>
          <rect x="22" y="15" width="34" height="54" rx="1.5" fill={accent} />
          <rect x="64" y="15" width="34" height="54" rx="1.5" fill={secondary} />
          <circle cx="39" cy="34" r="8" fill={dark} opacity="0.45" />
          <rect x="71" y="26" width="20" height="16" fill={dark} opacity="0.35" />
        </g>
      )}

      {templateId === 'hardcover-book' && (
        <g>
          <rect x="22" y="14" width="8" height="56" rx="1.5" fill={secondary} />
          <rect x="30" y="14" width="36" height="56" rx="1.5" fill={accent} />
          <rect x="72" y="14" width="30" height="56" rx="1.5" fill={secondary} opacity="0.8" />
          <line x1="35" y1="14" x2="35" y2="70" stroke={dark} strokeWidth="1.2" opacity="0.45" />
        </g>
      )}

      {templateId === 'device-pair' && (
        <g>
          <rect x="18" y="18" width="66" height="42" rx="4" fill={secondary} />
          <rect x="22" y="22" width="58" height="34" rx="2" fill={accent} />
          <polygon points="12,60 90,60 86,65 16,65" fill={secondary} />
          <rect x="76" y="34" width="22" height="38" rx="4" fill={dark} stroke={accent} strokeWidth="2" />
          <rect x="80" y="39" width="14" height="28" rx="1.5" fill={accent} opacity="0.85" />
        </g>
      )}
    </svg>
  );
};
