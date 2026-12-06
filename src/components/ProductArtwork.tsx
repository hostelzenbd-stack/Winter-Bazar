import React, { useEffect, useState } from 'react';
import { ArtworkVariant, CategorySlug } from '../types/store';

interface ProductVisualProps {
  image?: string;
  artwork?: ArtworkVariant;
  title: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  image,
  artwork,
  title,
  className = 'w-full h-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [image]);

  if (image && !imgFailed) {
    return (
      <img
        src={image}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-contain bg-white select-none`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center bg-white p-2 select-none`}
      aria-label={title}
    >
      <WinterApparelSvg variant={artwork || 'cable-sweater'} />
    </div>
  );
};

const WinterApparelSvg: React.FC<{ variant: ArtworkVariant }> = ({ variant }) => {
  switch (variant) {
    case 'denim-sherpa':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <defs>
            <linearGradient id="denimGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b5e8c" />
              <stop offset="100%" stopColor="#203857" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="202" rx="64" ry="8" fill="#e5e7eb" />
          {/* Sleeves */}
          <path d="M58 52 L24 128 L44 137 L68 78 Z" fill="url(#denimGrad)" stroke="#17253a" strokeWidth="2" />
          <path d="M162 52 L196 128 L176 137 L152 78 Z" fill="url(#denimGrad)" stroke="#17253a" strokeWidth="2" />
          {/* Cuffs */}
          <path d="M24 128 L44 137 L40 147 L20 138 Z" fill="#f3eadb" stroke="#cbd5e1" strokeWidth="1.5" />
          <path d="M196 128 L176 137 L180 147 L200 138 Z" fill="#f3eadb" stroke="#cbd5e1" strokeWidth="1.5" />
          {/* Body */}
          <path d="M58 46 L162 46 L156 184 L64 184 Z" fill="url(#denimGrad)" stroke="#17253a" strokeWidth="2" />
          {/* Sherpa Collar */}
          <path d="M74 34 Q110 26 146 34 L138 66 L110 56 L82 66 Z" fill="#f5efe2" stroke="#d6cbb7" strokeWidth="2" />
          {/* Center Placket & Buttons */}
          <line x1="110" y1="56" x2="110" y2="184" stroke="#162336" strokeWidth="2" />
          {[74, 98, 122, 146, 170].map((y) => (
            <circle key={y} cx="110" cy={y} r="3" fill="#d97706" stroke="#78350f" strokeWidth="1" />
          ))}
          {/* Chest Pockets */}
          <rect x="72" y="76" width="26" height="28" rx="2" fill="#2c4a72" stroke="#1b304d" strokeWidth="1.5" />
          <path d="M72 76 L85 88 L98 76 Z" fill="#3a5d8a" stroke="#1b304d" strokeWidth="1.5" />
          <rect x="122" y="76" width="26" height="28" rx="2" fill="#2c4a72" stroke="#1b304d" strokeWidth="1.5" />
          <path d="M122 76 L135 88 L148 76 Z" fill="#3a5d8a" stroke="#1b304d" strokeWidth="1.5" />
          {/* Stitching seams */}
          <line x1="98" y1="56" x2="94" y2="184" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
          <line x1="122" y1="56" x2="126" y2="184" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
        </svg>
      );

    case 'cable-sweater':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <defs>
            <linearGradient id="oatGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#efe7d6" />
              <stop offset="100%" stopColor="#d8cbb4" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="202" rx="62" ry="8" fill="#e5e7eb" />
          <path d="M56 54 L22 142 L44 148 L68 82 Z" fill="url(#oatGrad)" stroke="#b8a88c" strokeWidth="2" />
          <path d="M164 54 L198 142 L176 148 L152 82 Z" fill="url(#oatGrad)" stroke="#b8a88c" strokeWidth="2" />
          <path d="M56 46 Q110 38 164 46 L158 184 L62 184 Z" fill="url(#oatGrad)" stroke="#b8a88c" strokeWidth="2" />
          {/* Neckline */}
          <path d="M84 44 Q110 64 136 44" fill="none" stroke="#a69578" strokeWidth="6" strokeLinecap="round" />
          {/* Cable knit braids */}
          {[82, 110, 138].map((x) => (
            <path
              key={x}
              d={`M${x} 66 Q${x - 6} 82 ${x} 98 Q${x + 6} 114 ${x} 130 Q${x - 6} 146 ${x} 166`}
              fill="none"
              stroke="#b8a78b"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          {/* Ribbed bottom */}
          <rect x="62" y="170" width="96" height="14" fill="#d3c4aa" stroke="#b8a88c" strokeWidth="1.5" />
          {[72, 82, 92, 102, 112, 122, 132, 142, 152].map((x) => (
            <line key={x} x1={x} y1="170" x2={x} y2="184" stroke="#b09f83" strokeWidth="1" />
          ))}
        </svg>
      );

    case 'leather-biker':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <defs>
            <linearGradient id="leatherGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#523526" />
              <stop offset="100%" stopColor="#261710" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="202" rx="64" ry="8" fill="#e5e7eb" />
          <path d="M56 52 L22 140 L44 146 L68 80 Z" fill="url(#leatherGrad)" stroke="#1c110b" strokeWidth="2" />
          <path d="M164 52 L198 140 L176 146 L152 80 Z" fill="url(#leatherGrad)" stroke="#1c110b" strokeWidth="2" />
          <path d="M56 44 L164 44 L156 182 L64 182 Z" fill="url(#leatherGrad)" stroke="#1c110b" strokeWidth="2" />
          {/* Asymmetric Zip & Lapels */}
          <path d="M84 44 L110 86 L136 44 Z" fill="#2c1b12" stroke="#1a0f0a" strokeWidth="1.5" />
          <path d="M84 44 L70 76 L96 84 Z" fill="#63402e" stroke="#1c110b" strokeWidth="1.5" />
          <path d="M136 44 L150 76 L124 84 Z" fill="#63402e" stroke="#1c110b" strokeWidth="1.5" />
          <line x1="118" y1="78" x2="112" y2="180" stroke="#cbd5e1" strokeWidth="2.5" />
          {/* Zip Pockets */}
          <line x1="72" y1="126" x2="94" y2="146" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="148" y1="126" x2="126" y2="146" stroke="#cbd5e1" strokeWidth="2" />
          {/* Belt */}
          <rect x="64" y="166" width="92" height="10" fill="#1e120c" />
          <rect x="103" y="164" width="14" height="14" rx="2" fill="none" stroke="#d4d4d8" strokeWidth="2" />
        </svg>
      );

    case 'zip-fleece':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="60" ry="8" fill="#e5e7eb" />
          <path d="M58 54 L26 142 L46 148 L70 82 Z" fill="#283d54" stroke="#182738" strokeWidth="2" />
          <path d="M162 54 L194 142 L174 148 L150 82 Z" fill="#283d54" stroke="#182738" strokeWidth="2" />
          <path d="M58 46 L162 46 L156 184 L64 184 Z" fill="#314a66" stroke="#182738" strokeWidth="2" />
          <rect x="86" y="30" width="48" height="20" rx="4" fill="#22354a" stroke="#182738" strokeWidth="2" />
          <line x1="110" y1="32" x2="110" y2="184" stroke="#e2e8f0" strokeWidth="2.5" />
          <line x1="72" y1="130" x2="88" y2="152" stroke="#94a3b8" strokeWidth="2" />
          <line x1="148" y1="130" x2="132" y2="152" stroke="#94a3b8" strokeWidth="2" />
        </svg>
      );

    case 'corduroy-shirt':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="60" ry="8" fill="#e5e7eb" />
          <path d="M58 52 L24 140 L44 146 L68 80 Z" fill="#9a462b" stroke="#662916" strokeWidth="2" />
          <path d="M162 52 L196 140 L176 146 L152 80 Z" fill="#9a462b" stroke="#662916" strokeWidth="2" />
          <path d="M58 44 L162 44 L158 182 Q110 190 62 182 Z" fill="#a84e31" stroke="#662916" strokeWidth="2" />
          {/* Corduroy wales */}
          {[70, 80, 90, 100, 120, 130, 140, 150].map((x) => (
            <line key={x} x1={x} y1="48" x2={x} y2="180" stroke="#7c331d" strokeWidth="1" opacity="0.35" />
          ))}
          <path d="M84 42 L110 62 L136 42 L124 34 L110 42 L96 34 Z" fill="#8c3b22" stroke="#662916" strokeWidth="1.5" />
          <line x1="110" y1="62" x2="110" y2="185" stroke="#662916" strokeWidth="1.5" />
          <rect x="70" y="78" width="26" height="28" rx="2" fill="#9a462b" stroke="#662916" strokeWidth="1.5" />
          <rect x="124" y="78" width="26" height="28" rx="2" fill="#9a462b" stroke="#662916" strokeWidth="1.5" />
        </svg>
      );

    case 'pashmina-shawl':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="68" ry="8" fill="#e5e7eb" />
          <path d="M44 46 Q110 34 176 46 L184 182 Q110 192 36 182 Z" fill="#7a1f2b" stroke="#4c1018" strokeWidth="2" />
          {/* Fold drape */}
          <path d="M44 46 L112 184 L36 182 Z" fill="#631620" opacity="0.5" />
          {/* Ornate Golden Paisley Border */}
          <rect x="44" y="150" width="132" height="24" fill="#942b39" stroke="#e5b869" strokeWidth="1.5" />
          {[58, 84, 110, 136, 162].map((cx) => (
            <path
              key={cx}
              d={`M${cx} 156 C${cx + 8} 156 ${cx + 8} 168 ${cx} 168 C${cx - 6} 168 ${cx - 4} 158 ${cx} 156 Z`}
              fill="#f3cf88"
            />
          ))}
          {/* Fringe */}
          {Array.from({ length: 17 }).map((_, i) => (
            <line key={i} x1={42 + i * 8.5} y1="183" x2={42 + i * 8.5} y2="196" stroke="#b98a4a" strokeWidth="1.5" />
          ))}
        </svg>
      );

    case 'knit-cardigan':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="62" ry="8" fill="#e5e7eb" />
          <path d="M56 54 L22 142 L44 148 L68 82 Z" fill="#b88f96" stroke="#855e65" strokeWidth="2" />
          <path d="M164 54 L198 142 L176 148 L152 82 Z" fill="#b88f96" stroke="#855e65" strokeWidth="2" />
          <path d="M56 46 L164 46 L160 184 L60 184 Z" fill="#c79da4" stroke="#855e65" strokeWidth="2" />
          <path d="M88 46 L110 88 L132 46" fill="#fff" stroke="#855e65" strokeWidth="2" />
          <line x1="110" y1="88" x2="110" y2="184" stroke="#855e65" strokeWidth="2" />
          {[96, 120, 144, 168].map((y) => (
            <circle key={y} cx="110" cy={y} r="3.5" fill="#4a3129" />
          ))}
          <rect x="68" y="132" width="26" height="30" rx="4" fill="#b58991" stroke="#855e65" strokeWidth="1.5" />
          <rect x="126" y="132" width="26" height="30" rx="4" fill="#b58991" stroke="#855e65" strokeWidth="1.5" />
        </svg>
      );

    case 'women-parka':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="64" ry="8" fill="#e5e7eb" />
          {/* Fur Hood */}
          <path d="M74 44 Q110 14 146 44 L138 64 L82 64 Z" fill="#b6936c" stroke="#785c3d" strokeWidth="2" />
          <path d="M58 54 L24 140 L44 146 L68 82 Z" fill="#44523a" stroke="#293322" strokeWidth="2" />
          <path d="M162 54 L196 140 L176 146 L152 82 Z" fill="#44523a" stroke="#293322" strokeWidth="2" />
          <path d="M58 50 L162 50 L168 188 L52 188 Z" fill="#4b5b40" stroke="#293322" strokeWidth="2" />
          {/* Quilted seams */}
          {[82, 114, 146].map((y) => (
            <line key={y} x1="56" y1={y} x2="164" y2={y} stroke="#36422d" strokeWidth="1.5" />
          ))}
          <line x1="110" y1="54" x2="110" y2="188" stroke="#242d1e" strokeWidth="2.5" />
        </svg>
      );

    case 'velvet-kurti':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="60" ry="8" fill="#e5e7eb" />
          <path d="M64 48 L30 132 L48 138 L72 78 Z" fill="#114b46" stroke="#082926" strokeWidth="2" />
          <path d="M156 48 L190 132 L172 138 L148 78 Z" fill="#114b46" stroke="#082926" strokeWidth="2" />
          <path d="M64 44 L156 44 L168 188 L52 188 Z" fill="#155b55" stroke="#082926" strokeWidth="2" />
          {/* Gold Zari Neck Embroidery */}
          <path d="M88 44 Q110 74 132 44" fill="none" stroke="#eab308" strokeWidth="4" />
          <rect x="104" y="60" width="12" height="38" rx="4" fill="none" stroke="#eab308" strokeWidth="2" />
          <line x1="52" y1="180" x2="168" y2="180" stroke="#eab308" strokeWidth="2.5" />
        </svg>
      );

    case 'women-turtleneck':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="56" ry="8" fill="#e5e7eb" />
          <path d="M62 56 L28 140 L46 146 L70 84 Z" fill="#b6895b" stroke="#855e38" strokeWidth="2" />
          <path d="M158 56 L192 140 L174 146 L150 84 Z" fill="#b6895b" stroke="#855e38" strokeWidth="2" />
          <path d="M62 50 L158 50 L152 182 L68 182 Z" fill="#c49566" stroke="#855e38" strokeWidth="2" />
          {/* High Turtleneck */}
          <rect x="88" y="24" width="44" height="28" rx="4" fill="#b6895b" stroke="#855e38" strokeWidth="2" />
          {[78, 90, 102, 114, 126, 138].map((x) => (
            <line key={x} x1={x} y1="54" x2={x} y2="180" stroke="#9e7247" strokeWidth="1" opacity="0.4" />
          ))}
        </svg>
      );

    case 'beanie-cap':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="186" rx="64" ry="9" fill="#e5e7eb" />
          {/* Pom-pom */}
          <circle cx="110" cy="48" r="18" fill="#466b56" stroke="#1e3829" strokeWidth="2" />
          {/* Dome */}
          <path d="M46 136 C46 72 174 72 174 136 Z" fill="#2c4c3b" stroke="#182e22" strokeWidth="2.5" />
          {[72, 90, 110, 130, 148].map((x) => (
            <path key={x} d={`M${x} 76 Q110 100 ${x} 136`} fill="none" stroke="#1e3829" strokeWidth="1.5" opacity="0.5" />
          ))}
          {/* Folded Ribbed Cuff */}
          <rect x="42" y="132" width="136" height="38" rx="10" fill="#355b47" stroke="#182e22" strokeWidth="2.5" />
          {[56, 70, 84, 98, 112, 126, 140, 154, 166].map((x) => (
            <line key={x} x1={x} y1="134" x2={x} y2="168" stroke="#1e3829" strokeWidth="1.5" />
          ))}
        </svg>
      );

    case 'wool-muffler':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="196" rx="64" ry="8" fill="#e5e7eb" />
          {/* Draped scarf */}
          <path d="M56 54 Q110 38 164 54 L160 88 Q110 102 60 88 Z" fill="#c29563" stroke="#7d5932" strokeWidth="2" />
          <rect x="66" y="84" width="38" height="94" rx="4" fill="#b88958" stroke="#7d5932" strokeWidth="2" />
          <rect x="114" y="84" width="38" height="82" rx="4" fill="#c99d6d" stroke="#7d5932" strokeWidth="2" />
          {/* Tartan lines */}
          <line x1="85" y1="84" x2="85" y2="178" stroke="#7f1d1d" strokeWidth="3" opacity="0.6" />
          <line x1="133" y1="84" x2="133" y2="166" stroke="#1e3a5f" strokeWidth="3" opacity="0.6" />
          <line x1="66" y1="120" x2="104" y2="120" stroke="#1e3a5f" strokeWidth="2.5" opacity="0.6" />
          <line x1="114" y1="118" x2="152" y2="118" stroke="#7f1d1d" strokeWidth="2.5" opacity="0.6" />
          {/* Fringes */}
          {[72, 80, 88, 96].map((x) => (
            <line key={x} x1={x} y1="178" x2={x} y2="190" stroke="#7d5932" strokeWidth="1.5" />
          ))}
          {[120, 128, 136, 144].map((x) => (
            <line key={x} x1={x} y1="166" x2={x} y2="178" stroke="#7d5932" strokeWidth="1.5" />
          ))}
        </svg>
      );

    case 'touch-gloves':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="196" rx="64" ry="8" fill="#e5e7eb" />
          {/* Left Glove */}
          <g transform="translate(22, 22) rotate(-8 60 100)">
            <path d="M40 144 L40 84 C40 72 52 72 52 84 L52 60 C52 48 64 48 64 60 L64 52 C64 40 76 40 76 52 L76 64 C76 52 88 52 88 64 L88 104 L98 92 C106 84 114 92 106 102 L88 134 L88 164 L40 164 Z" fill="#1f2937" stroke="#0f172a" strokeWidth="2" />
            <circle cx="58" cy="56" r="4" fill="#f48221" />
            <circle cx="102" cy="94" r="4" fill="#f48221" />
          </g>
          {/* Right Glove */}
          <g transform="translate(92, 24) rotate(8 60 100)">
            <path d="M36 104 L26 92 C18 84 10 92 18 102 L36 134 L36 164 L84 164 L84 84 C84 72 72 72 72 84 L72 60 C72 48 60 48 60 60 L60 52 C60 40 48 40 48 52 L48 64 C48 52 36 52 36 64 Z" fill="#273244" stroke="#0f172a" strokeWidth="2" />
            <circle cx="66" cy="56" r="4" fill="#f48221" />
            <circle cx="22" cy="94" r="4" fill="#f48221" />
          </g>
        </svg>
      );

    case 'thermal-socks':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="196" rx="68" ry="8" fill="#e5e7eb" />
          {/* 3 Layered Socks */}
          {[
            { dx: -28, color: '#475569', heel: '#94a3b8' },
            { dx: 0, color: '#1e3a5f', heel: '#f48221' },
            { dx: 28, color: '#334155', heel: '#cbd5e1' },
          ].map((s, idx) => (
            <g key={idx} transform={`translate(${s.dx}, ${idx * 4})`}>
              <path
                d="M78 46 L112 46 L112 132 L138 152 C148 160 142 178 124 178 L86 178 C74 178 74 160 78 144 Z"
                fill={s.color}
                stroke="#0f172a"
                strokeWidth="2"
              />
              <rect x="78" y="46" width="34" height="14" fill={s.heel} opacity="0.85" />
              <path d="M78 144 Q94 148 92 168 L78 168 Z" fill={s.heel} opacity="0.85" />
            </g>
          ))}
        </svg>
      );

    case 'thermal-set':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="202" rx="68" ry="8" fill="#e5e7eb" />
          {/* Thermal Top */}
          <path d="M46 46 L20 112 L34 116 L52 68 L52 134 L112 134 L112 68 L130 116 L144 112 L118 46 Z" fill="#3f3f46" stroke="#18181b" strokeWidth="2" />
          {/* Thermal Pants */}
          <path d="M126 94 L182 94 L190 184 L168 184 L154 128 L140 184 L118 184 Z" fill="#27272a" stroke="#18181b" strokeWidth="2" />
          <rect x="126" y="90" width="56" height="8" fill="#52525b" />
        </svg>
      );

    case 'kids-hoodie':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="196" rx="58" ry="8" fill="#e5e7eb" />
          {/* Bear Ears */}
          <circle cx="84" cy="38" r="12" fill="#b47746" stroke="#7c4b23" strokeWidth="2" />
          <circle cx="136" cy="38" r="12" fill="#b47746" stroke="#7c4b23" strokeWidth="2" />
          {/* Hood */}
          <path d="M78 62 Q110 24 142 62 Z" fill="#c48653" stroke="#7c4b23" strokeWidth="2" />
          {/* Body */}
          <path d="M62 64 L32 132 L50 138 L70 90 L70 176 L150 176 L150 90 L170 138 L188 132 L158 64 Z" fill="#c98c5b" stroke="#7c4b23" strokeWidth="2" />
          <line x1="110" y1="64" x2="110" y2="176" stroke="#7c4b23" strokeWidth="2" />
          <path d="M84 134 L136 134 L142 162 L78 162 Z" fill="#b47746" stroke="#7c4b23" strokeWidth="1.5" />
        </svg>
      );

    case 'winter-boots':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="192" rx="70" ry="9" fill="#e5e7eb" />
          {/* Boot */}
          <path d="M56 54 L112 54 L118 132 L166 146 C178 150 180 172 164 176 L54 176 Z" fill="#9c6638" stroke="#5c391b" strokeWidth="2.5" />
          {/* Fur Collar */}
          <rect x="52" y="46" width="64" height="18" rx="6" fill="#f3ead8" stroke="#cbbba0" strokeWidth="2" />
          {/* Elastic Chelsea Gore */}
          <rect x="74" y="76" width="22" height="54" rx="4" fill="#3e2716" />
          {/* Rugged Sole */}
          <path d="M52 172 L172 172 L170 184 L52 184 Z" fill="#1f2937" />
        </svg>
      );

    case 'combo-couple-hoodie':
    case 'combo-men-pack':
    case 'combo-women-shawl':
    case 'combo-family-set': {
      const boxColor =
        variant === 'combo-couple-hoodie'
          ? '#064e3b'
          : variant === 'combo-men-pack'
            ? '#1e293b'
            : variant === 'combo-women-shawl'
              ? '#7f1d1d'
              : '#3f4d36';
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full max-h-44">
          <ellipse cx="110" cy="192" rx="76" ry="9" fill="#e5e7eb" />
          {/* Gift Box */}
          <rect x="34" y="64" width="152" height="114" rx="6" fill="#ffffff" stroke="#d1d5db" strokeWidth="2" />
          <rect x="34" y="64" width="152" height="44" rx="6" fill={boxColor} />
          <text x="110" y="90" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" letterSpacing="1">
            WINTER COMBO
          </text>
          {/* Folded Apparel Inside Preview */}
          <rect x="48" y="118" width="56" height="46" rx="4" fill="#e5e7eb" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="114" y="118" width="58" height="46" rx="4" fill="#d97706" opacity="0.85" />
          {/* Red Gift Ribbon */}
          <rect x="103" y="64" width="14" height="114" fill="#dc2626" />
          <rect x="34" y="112" width="152" height="12" fill="#dc2626" />
          {/* Bow */}
          <path d="M110 118 C82 96 76 128 110 118 C144 96 138 128 110 118 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
          <circle cx="110" cy="118" r="7" fill="#b91c1c" />
        </svg>
      );
    }

    default:
      return null;
  }
};

export const CategoryIllustration: React.FC<{ slug: CategorySlug }> = ({ slug }) => {
  switch (slug) {
    case 'mens-jackets':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M22 18 L8 46 L16 50 L24 30 L24 66 L56 66 L56 30 L64 50 L72 46 L58 18 Z" fill="#2c3e50" stroke="#1a252f" strokeWidth="2" strokeLinejoin="round" />
          <line x1="40" y1="18" x2="40" y2="66" stroke="#f48221" strokeWidth="2" />
          <line x1="24" y1="36" x2="56" y2="36" stroke="#1a252f" strokeWidth="1.5" />
          <line x1="24" y1="50" x2="56" y2="50" stroke="#1a252f" strokeWidth="1.5" />
        </svg>
      );
    case 'womens-coats':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M25 14 L12 46 L20 49 L27 28 L20 68 L60 68 L53 28 L60 49 L68 46 L55 14 Z" fill="#d4a373" stroke="#7f5539" strokeWidth="2" strokeLinejoin="round" />
          <line x1="26" y1="42" x2="54" y2="42" stroke="#7f5539" strokeWidth="3" />
          <circle cx="36" cy="30" r="2" fill="#582f0e" />
          <circle cx="44" cy="30" r="2" fill="#582f0e" />
        </svg>
      );
    case 'hoodies':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M30 22 Q40 8 50 22" fill="#4f6d47" stroke="#2c3e26" strokeWidth="2" />
          <path d="M22 22 L10 48 L18 52 L25 32 L25 66 L55 66 L55 32 L62 52 L70 48 L58 22 Z" fill="#587b4e" stroke="#2c3e26" strokeWidth="2" strokeLinejoin="round" />
          <rect x="30" y="48" width="20" height="12" rx="2" fill="#46633e" stroke="#2c3e26" strokeWidth="1.5" />
        </svg>
      );
    case 'sweaters':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M22 20 L10 48 L18 52 L25 32 L25 66 L55 66 L55 32 L62 52 L70 48 L58 20 Z" fill="#e9d8a6" stroke="#9c6644" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 20 Q40 28 48 20" fill="none" stroke="#9c6644" strokeWidth="2" />
          <path d="M34 32 Q38 42 34 52" fill="none" stroke="#b08968" strokeWidth="2" />
          <path d="M46 32 Q42 42 46 52" fill="none" stroke="#b08968" strokeWidth="2" />
        </svg>
      );
    case 'shawls':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M18 18 Q40 12 62 18 L66 64 Q40 70 14 64 Z" fill="#9b2226" stroke="#540b0e" strokeWidth="2" />
          <rect x="16" y="52" width="48" height="8" fill="#ca6702" opacity="0.85" />
          <line x1="20" y1="65" x2="20" y2="72" stroke="#540b0e" strokeWidth="1.5" />
          <line x1="30" y1="66" x2="30" y2="73" stroke="#540b0e" strokeWidth="1.5" />
          <line x1="40" y1="66" x2="40" y2="73" stroke="#540b0e" strokeWidth="1.5" />
          <line x1="50" y1="66" x2="50" y2="73" stroke="#540b0e" strokeWidth="1.5" />
          <line x1="60" y1="65" x2="60" y2="72" stroke="#540b0e" strokeWidth="1.5" />
        </svg>
      );
    case 'caps-scarves':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <circle cx="40" cy="18" r="6" fill="#ee9b00" stroke="#9b2226" strokeWidth="1.5" />
          <path d="M20 44 C20 22 60 22 60 44 Z" fill="#0a9396" stroke="#005f73" strokeWidth="2" />
          <rect x="18" y="42" width="44" height="12" rx="4" fill="#ee9b00" stroke="#9b2226" strokeWidth="2" />
        </svg>
      );
    case 'gloves-socks':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M22 18 L38 18 L38 46 L52 54 C56 56 54 64 46 64 L24 64 Z" fill="#bb3e03" stroke="#7f2900" strokeWidth="2" />
          <rect x="22" y="18" width="16" height="6" fill="#e9d8a6" />
          <path d="M46 24 L58 24 L58 44 L46 44 Z" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
    case 'thermals':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M22 16 L12 38 L18 41 L24 26 L24 52 L44 52 L44 26 L50 41 L56 38 L46 16 Z" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <path d="M48 36 L66 36 L68 68 L60 68 L57 48 L54 68 L46 68 Z" fill="#334155" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );
    case 'kids-winter':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <circle cx="30" cy="18" r="5" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
          <circle cx="50" cy="18" r="5" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
          <path d="M24 24 L14 48 L20 50 L26 34 L26 64 L54 64 L54 34 L60 50 L66 48 L56 24 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16">
          <path d="M22 18 L42 18 L44 48 L62 54 C66 56 66 64 60 66 L22 66 Z" fill="#9c6638" stroke="#5c391b" strokeWidth="2" />
          <rect x="20" y="16" width="24" height="7" rx="2" fill="#f3ead8" stroke="#b08968" strokeWidth="1.5" />
        </svg>
      );
  }
};

export const BrandLogoMark: React.FC<{ brandId: string }> = ({ brandId }) => {
  switch (brandId) {
    case 'winter-bazar':
      return (
        <img
          src="/assets/aistudio/___________________________1__1898ac0a.png"
          alt="নিবাস উইন্টার ফ্যাশন"
          referrerPolicy="no-referrer"
          className="h-14 w-auto object-contain"
        />
      );
    case 'northpeak':
      return (
        <div className="px-5 py-2 rounded-full bg-gradient-to-b from-[#1e3a5f] to-[#0f233c] border-2 border-[#d4a373] shadow-xs">
          <span className="text-white font-bold tracking-wider text-sm">NORTHPEAK</span>
        </div>
      );
    case 'shitkala':
      return (
        <div className="text-center">
          <span className="text-2xl font-bold italic tracking-tight text-[#111827]">
            Shitkala<sup className="text-[10px] not-italic ml-0.5">TM</sup>
          </span>
        </div>
      );
    case 'warmthread':
      return (
        <div className="text-center">
          <span className="text-xl font-black tracking-tight text-[#062c27]">
            WARM<span className="text-[#f48221]">THREAD</span>
          </span>
        </div>
      );
    case 'himalaya-knit':
      return (
        <div className="text-center">
          <span className="text-lg font-bold tracking-wide text-[#7c2d36]">HIMALAYA KNIT</span>
        </div>
      );
    default:
      return (
        <div className="text-center">
          <span className="text-lg font-bold tracking-widest text-[#1f2937]">DHAKA LOOM</span>
        </div>
      );
  }
};
