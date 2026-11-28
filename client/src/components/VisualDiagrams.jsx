import React from 'react';

export function VisualDiagram({ type, lowBandwidth = false }) {
  if (lowBandwidth) {
    return (
      <div className="p-3 rounded-xl border border-dashed border-amber-400 bg-amber-50 text-xs text-amber-900">
        <strong>2G/3G Lite Diagram Placeholder:</strong> [{type || 'visual'}] compressed to save mobile data (~0.2 KB).
      </div>
    );
  }

  if (type === 'shaded-half') {
    return (
      <div className="flex flex-col items-center p-4 bg-orange-50/70 rounded-xl border border-orange-200">
        <svg viewBox="0 0 120 110" className="w-32 h-28">
          <circle cx="60" cy="55" r="42" fill="#fed7aa" stroke="#ea580c" strokeWidth="3" />
          <path d="M60,55 L60,13 A42,42 0 0,1 60,97 Z" fill="#f97316" />
          <line x1="60" y1="13" x2="60" y2="97" stroke="#9a3412" strokeWidth="2" />
          <line x1="18" y1="55" x2="102" y2="55" stroke="#9a3412" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (type === 'fractions') {
    return (
      <div className="flex flex-col items-center p-4 bg-orange-50/70 rounded-xl border border-orange-200">
        <svg viewBox="0 0 260 110" className="w-64 h-28">
          <circle cx="55" cy="55" r="42" fill="#fed7aa" stroke="#ea580c" strokeWidth="3" />
          <path d="M55,55 L55,13 A42,42 0 0,1 55,97 Z" fill="#f97316" />
          <line x1="55" y1="13" x2="55" y2="97" stroke="#9a3412" strokeWidth="2" />
          <line x1="13" y1="55" x2="97" y2="55" stroke="#9a3412" strokeWidth="2" />
          <text x="115" y="45" fontSize="16" fontWeight="bold" fill="#9a3412">2 / 4 = 1 / 2</text>
          <text x="115" y="68" fontSize="11" fill="#7c2d12">Shaded = Half Roti</text>
        </svg>
      </div>
    );
  }

  if (type === 'photosynthesis') {
    return (
      <div className="flex flex-col items-center p-4 bg-emerald-50/70 rounded-xl border border-emerald-200">
        <svg viewBox="0 0 260 120" className="w-64 h-30">
          <circle cx="38" cy="30" r="18" fill="#facc15" />
          <path d="M58,36 L95,55" stroke="#eab308" strokeWidth="2.5" strokeDasharray="4" />
          <text x="15" y="64" fontSize="10" fill="#a16207" fontWeight="bold">Sunlight</text>
          <path d="M135,105 L135,55" stroke="#15803d" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="155" cy="58" rx="34" ry="18" fill="#22c55e" stroke="#166534" strokeWidth="2" />
          <text x="132" y="62" fontSize="10" fill="#fff" fontWeight="bold">Leaf (Chlorophyll)</text>
          <text x="85" y="114" fontSize="10" fill="#0369a1" fontWeight="bold">Water (Roots)</text>
          <text x="195" y="34" fontSize="11" fill="#0f766e" fontWeight="bold">+ Oxygen (O2)</text>
          <text x="195" y="90" fontSize="10" fill="#166534" fontWeight="bold">+ Glucose</text>
        </svg>
      </div>
    );
  }

  if (type === 'computer') {
    return (
      <div className="flex flex-col items-center p-4 bg-violet-50/70 rounded-xl border border-violet-200">
        <svg viewBox="0 0 270 90" className="w-68 h-24">
          <rect x="8" y="22" width="68" height="44" rx="8" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="2" />
          <text x="42" y="48" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5b21b6">INPUT</text>
          <path d="M78,44 L96,44" stroke="#6d28d9" strokeWidth="2.5" />
          <rect x="98" y="16" width="74" height="56" rx="8" fill="#7c3aed" />
          <text x="135" y="48" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff">CPU Brain</text>
          <path d="M174,44 L192,44" stroke="#6d28d9" strokeWidth="2.5" />
          <rect x="194" y="22" width="68" height="44" rx="8" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="2" />
          <text x="228" y="48" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5b21b6">OUTPUT</text>
        </svg>
      </div>
    );
  }

  if (type === 'watercycle') {
    return (
      <div className="flex flex-col items-center p-4 bg-sky-50/70 rounded-xl border border-sky-200">
        <svg viewBox="0 0 260 110" className="w-64 h-28">
          <circle cx="32" cy="26" r="14" fill="#fbbf24" />
          <ellipse cx="170" cy="28" rx="34" ry="15" fill="#94a3b8" />
          <ellipse cx="195" cy="30" rx="26" ry="13" fill="#cbd5e1" />
          <path d="M170,48 L166,70 M190,48 L186,70" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="3" />
          <rect x="12" y="84" width="236" height="18" rx="6" fill="#38bdf8" />
          <text x="55" y="65" fontSize="10" fill="#0369a1" fontWeight="bold">Evaporation ↑</text>
          <text x="160" y="80" fontSize="10" fill="#0369a1" fontWeight="bold">Rain ↓</text>
          <text x="125" y="96" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="bold">Indian Rivers &amp; Ponds</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-4 bg-amber-50/70 rounded-xl border border-amber-200">
      <svg viewBox="0 0 240 80" className="w-60 h-20">
        <rect x="10" y="14" width="220" height="52" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
        <text x="120" y="44" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#92400e">
          Interactive Concept Visual • VidyaQuest India
        </text>
      </svg>
    </div>
  );
}
