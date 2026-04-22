import { motion } from 'framer-motion'
import { useState } from 'react'
import type { NiveauSante } from '../types'

export type JoyMood = 'excellent' | 'bon' | 'neutre' | 'surveiller' | 'risque'

export function mapHealthToMood(sante: NiveauSante): JoyMood {
  const map: Record<NiveauSante, JoyMood> = {
    'Excellent':     'excellent',
    'Bon':           'bon',
    'À surveiller':  'surveiller',
    'À risque':      'risque',
  }
  return map[sante] ?? 'neutre'
}

interface JoyDropProps {
  mood?: JoyMood
  size?: number
  animate?: boolean
}

// 3 teintes par mood : light (highlight), mid (corps), dark (bords/ombres)
const MOOD_CONFIG = {
  excellent: { light: '#FFF2B3', mid: '#FFE580', dark: '#D4A017', gradId: 'grad-excellent' },
  bon:        { light: '#FFD0C7', mid: '#FFA99E', dark: '#E15A45', gradId: 'grad-bon' },
  neutre:     { light: '#D9EEF8', mid: '#A8D4F0', dark: '#4A9DD4', gradId: 'grad-neutre' },
  surveiller: { light: '#EEE0FF', mid: '#D9C0F5', dark: '#9B6ECC', gradId: 'grad-surveiller' },
  risque:     { light: '#D9EEF8', mid: '#A8D4F0', dark: '#3C7EAD', gradId: 'grad-risque' },
}

const DROP_ASPECT = 1.25

// ─── Expressions SVG, viewBox 100×125, refaites "grosses frimousses" ───────

function ExpressionExcellent() {
  // Goutte dorée qui rit à gorge déployée (yeux fermés ^_^ + grande bouche ouverte)
  return (
    <g>
      {/* Yeux fermés souriants, courbes remontantes */}
      <path d="M 28 60 Q 37 52 46 60" stroke="#2A1F35" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
      <path d="M 54 60 Q 63 52 72 60" stroke="#2A1F35" strokeWidth="3.5" strokeLinecap="round" fill="none"/>

      {/* Grande bouche ouverte (intérieur sombre) */}
      <path d="M 30 76 Q 50 74 70 76 Q 72 92 50 97 Q 28 92 30 76 Z" fill="#2A1F35"/>
      {/* Langue / fond de bouche plus clair */}
      <ellipse cx="50" cy="91" rx="14" ry="4.5" fill="#E11D48" opacity="0.55"/>
      {/* Petit reflet de dent en haut */}
      <rect x="47" y="76" width="6" height="3" fill="white" opacity="0.9"/>
    </g>
  )
}

function ExpressionBon() {
  // Goutte corail avec yeux en cœur + grand sourire
  return (
    <g>
      {/* Œil gauche - cœur */}
      <path d="M 38 60
               C 36 55 29 54 27 59
               C 25 64 31 69 38 73
               C 45 69 51 64 49 59
               C 47 54 40 55 38 60 Z"
            fill="#DC2626"/>
      {/* Œil droit - cœur */}
      <path d="M 62 60
               C 60 55 53 54 51 59
               C 49 64 55 69 62 73
               C 69 69 75 64 73 59
               C 71 54 64 55 62 60 Z"
            fill="#DC2626"/>
      {/* Petits reflets sur les cœurs */}
      <ellipse cx="33" cy="59" rx="2" ry="2.5" fill="white" opacity="0.7"/>
      <ellipse cx="57" cy="59" rx="2" ry="2.5" fill="white" opacity="0.7"/>

      {/* Grand sourire ouvert */}
      <path d="M 34 82 Q 50 95 66 82 Q 50 88 34 82 Z" fill="#2A1F35"/>

      {/* Joues roses */}
      <ellipse cx="20" cy="80" rx="6" ry="4" fill="#FF99B1" opacity="0.55"/>
      <ellipse cx="80" cy="80" rx="6" ry="4" fill="#FF99B1" opacity="0.55"/>
    </g>
  )
}

function ExpressionNeutre() {
  // Goutte bleue aux lunettes rondes, yeux fermés zen
  return (
    <g>
      {/* Branches des lunettes (vers les bords) */}
      <line x1="26" y1="64" x2="16" y2="61" stroke="#2A1F35" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="74" y1="64" x2="84" y2="61" stroke="#2A1F35" strokeWidth="2.5" strokeLinecap="round"/>

      {/* Montures rondes noires */}
      <circle cx="36" cy="65" r="10" fill="rgba(255,255,255,0.25)" stroke="#2A1F35" strokeWidth="2.8"/>
      <circle cx="64" cy="65" r="10" fill="rgba(255,255,255,0.25)" stroke="#2A1F35" strokeWidth="2.8"/>
      {/* Pont central */}
      <line x1="46" y1="65" x2="54" y2="65" stroke="#2A1F35" strokeWidth="2.5" strokeLinecap="round"/>

      {/* Yeux fermés paisibles derrière les verres */}
      <path d="M 31 66 Q 36 63 41 66" stroke="#2A1F35" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
      <path d="M 59 66 Q 64 63 69 66" stroke="#2A1F35" strokeWidth="2.2" strokeLinecap="round" fill="none"/>

      {/* Petit sourire content */}
      <path d="M 44 84 Q 50 87 56 84" stroke="#2A1F35" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
    </g>
  )
}

function ExpressionSurveiller() {
  // Goutte lavande avec grands yeux "puppy dog" inquiets
  return (
    <g>
      {/* Sourcils inquiets — qui se rejoignent vers le haut au centre */}
      <path d="M 26 54 Q 35 49 43 54" stroke="#2A1F35" strokeWidth="2.8" strokeLinecap="round" fill="none"/>
      <path d="M 57 54 Q 65 49 74 54" stroke="#2A1F35" strokeWidth="2.8" strokeLinecap="round" fill="none"/>

      {/* Grands yeux ronds - "puppy eyes" */}
      <ellipse cx="38" cy="66" rx="7" ry="8.5" fill="white"/>
      <ellipse cx="62" cy="66" rx="7" ry="8.5" fill="white"/>
      {/* Pupilles déplacées vers le haut (regard suppliant) */}
      <ellipse cx="38" cy="63" rx="5" ry="6" fill="#2A1F35"/>
      <ellipse cx="62" cy="63" rx="5" ry="6" fill="#2A1F35"/>
      {/* Gros reflets brillants = œil humide */}
      <ellipse cx="40.5" cy="60" rx="2.2" ry="3" fill="white"/>
      <ellipse cx="64.5" cy="60" rx="2.2" ry="3" fill="white"/>
      <circle cx="36" cy="64.5" r="1" fill="white"/>
      <circle cx="60" cy="64.5" r="1" fill="white"/>

      {/* Petite bouche triste, presque neutre */}
      <path d="M 43 84 Q 50 82 57 84" stroke="#2A1F35" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
    </g>
  )
}

function ExpressionRisque() {
  // Goutte bleue qui pleure à chaudes larmes
  return (
    <g>
      {/* Sourcils très tombants */}
      <path d="M 26 56 Q 35 51 43 56" stroke="#2A1F35" strokeWidth="2.8" strokeLinecap="round" fill="none"/>
      <path d="M 57 56 Q 65 51 74 56" stroke="#2A1F35" strokeWidth="2.8" strokeLinecap="round" fill="none"/>

      {/* Yeux ronds */}
      <ellipse cx="38" cy="67" rx="6.5" ry="7.5" fill="white"/>
      <ellipse cx="62" cy="67" rx="6.5" ry="7.5" fill="white"/>
      <ellipse cx="38" cy="67" rx="4.5" ry="5.5" fill="#2A1F35"/>
      <ellipse cx="62" cy="67" rx="4.5" ry="5.5" fill="#2A1F35"/>
      <circle cx="40" cy="64.5" r="1.5" fill="white"/>
      <circle cx="64" cy="64.5" r="1.5" fill="white"/>

      {/* Larmes jaillissant de chaque œil — grosses gouttes */}
      <path d="M 31 74
               Q 28 80 31 86
               Q 34 80 31 74 Z"
            fill="#7FC8F2"/>
      <path d="M 69 74
               Q 66 80 69 86
               Q 72 80 69 74 Z"
            fill="#7FC8F2"/>
      {/* Petit reflet sur les larmes */}
      <ellipse cx="30" cy="79" rx="0.8" ry="1.5" fill="white" opacity="0.9"/>
      <ellipse cx="68" cy="79" rx="0.8" ry="1.5" fill="white" opacity="0.9"/>

      {/* Bouche retournée, triste */}
      <path d="M 40 90 Q 50 82 60 90" stroke="#2A1F35" strokeWidth="3" strokeLinecap="round" fill="none"/>
    </g>
  )
}

const EXPRESSIONS: Record<JoyMood, React.FC> = {
  excellent:  ExpressionExcellent,
  bon:        ExpressionBon,
  neutre:     ExpressionNeutre,
  surveiller: ExpressionSurveiller,
  risque:     ExpressionRisque,
}

// ─── Composant principal ────────────────────────────────────────────────────
// Essaie de charger /drops/{mood}.png — si absent, bascule sur le SVG inline.
// Pour utiliser vos propres PNGs, déposez-les dans /public/drops/{mood}.png
// (noms : excellent.png, bon.png, neutre.png, surveiller.png, risque.png)

export function JoyDrop({ mood = 'bon', size = 80, animate = true }: JoyDropProps) {
  const [pngFailed, setPngFailed] = useState(false)

  const cfg   = MOOD_CONFIG[mood]
  const Expression = EXPRESSIONS[mood]
  const gradId = `${cfg.gradId}-${size}`

  const dropShadow =
    'drop-shadow(0 12px 24px rgba(42, 31, 53, 0.22)) ' +
    'drop-shadow(0 4px 8px rgba(42, 31, 53, 0.12))'

  const width  = size
  const height = Math.round(size * DROP_ASPECT)

  const inner = pngFailed
    ? <DropSVG gradId={gradId} cfg={cfg} width={width} height={height} Expression={Expression} />
    : (
      <img
        src={`/drops/${mood}.png`}
        width={width}
        height={height}
        alt={mood}
        draggable={false}
        style={{ objectFit: 'contain', display: 'block' }}
        onError={() => setPngFailed(true)}
      />
    )

  if (animate) {
    return (
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, ease: 'easeInOut', repeat: Infinity }}
        style={{ width, height, filter: pngFailed ? dropShadow : undefined, transformOrigin: '50% 100%' }}
      >
        {inner}
      </motion.div>
    )
  }

  return (
    <div style={{ width, height, filter: pngFailed ? dropShadow : undefined }}>
      {inner}
    </div>
  )
}

// ─── SVG du corps avec relief 3D clay ───────────────────────────────────────

function DropSVG({
  gradId,
  cfg,
  width,
  height,
  Expression,
}: {
  gradId: string
  cfg: { light: string; mid: string; dark: string }
  width: number
  height: number
  Expression: React.FC
}) {
  const bodyGradId = gradId
  const highlightId = `hl-${gradId}`

  return (
    <svg viewBox="0 0 100 125" width={width} height={height} xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Gradient radial : clair en haut-gauche → bord foncé (volume 3D) */}
        <radialGradient id={bodyGradId} cx="35%" cy="28%" r="80%">
          <stop offset="0%"   stopColor={cfg.light}/>
          <stop offset="55%"  stopColor={cfg.mid}/>
          <stop offset="100%" stopColor={cfg.dark}/>
        </radialGradient>

        {/* Highlight doux supplémentaire */}
        <radialGradient id={highlightId} cx="35%" cy="30%" r="50%">
          <stop offset="0%"   stopColor="rgba(255,255,255,0.55)"/>
          <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
        </radialGradient>
      </defs>

      {/* Corps de la goutte — forme trapue, base très ronde */}
      <path
        d="M 50 3
           C 50 3, 13 45, 13 84
           C 13 108, 30 122, 50 122
           C 70 122, 87 108, 87 84
           C 87 45, 50 3, 50 3 Z"
        fill={`url(#${bodyGradId})`}
      />

      {/* Highlight large flou en haut-gauche */}
      <ellipse cx="34" cy="48" rx="17" ry="26" fill={`url(#${highlightId})`}/>

      {/* Reflet spéculaire fin et brillant (point lumineux) */}
      <ellipse cx="31" cy="38" rx="4" ry="7.5" fill="white" opacity="0.75"/>

      {/* Expression */}
      <Expression />
    </svg>
  )
}
