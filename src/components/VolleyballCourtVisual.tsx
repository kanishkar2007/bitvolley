import type { VolleyballPosition } from '../types';

interface CourtVisualProps {
  position: VolleyballPosition;
  jerseyNumber?: number | null;
  playerName?: string;
  mini?: boolean;
}

export const VolleyballCourtVisual: React.FC<CourtVisualProps> = ({
  position,
  jerseyNumber,
  playerName,
  mini = false,
}) => {
  // Court coordinates (normalized 0-100)
  // Volleyball zones:
  // Net is at top
  // Zone 4 (Front Left - Outside Hitter): x: 25, y: 35
  // Zone 3 (Front Middle - Middle Blocker): x: 50, y: 32
  // Zone 2 (Front Right - Setter / Opposite): x: 75, y: 35
  // Zone 5 (Back Left - Defensive / Outside): x: 25, y: 75
  // Zone 6 (Back Middle - Libero): x: 50, y: 78
  // Zone 1 (Back Right - Server / Opposite): x: 75, y: 75

  const getPositionCoords = (pos: VolleyballPosition) => {
    switch (pos) {
      case 'Setter':
        return { x: 75, y: 32, label: 'SETTER (Z2)' };
      case 'Outside Hitter':
        return { x: 25, y: 35, label: 'OUTSIDE (Z4)' };
      case 'Middle Blocker':
        return { x: 50, y: 30, label: 'MIDDLE (Z3)' };
      case 'Opposite Hitter':
        return { x: 75, y: 70, label: 'OPPOSITE (Z1/Z2)' };
      case 'Libero':
        return { x: 50, y: 80, label: 'LIBERO (Z6)' };
      case 'Defensive Specialist':
        return { x: 25, y: 75, label: 'DEFENSE (Z5)' };
      default:
        return { x: 50, y: 55, label: 'COACH' };
    }
  };

  const coords = getPositionCoords(position);

  if (mini) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20 text-xs font-semibold">
        <span>🏐</span>
        <span>{position}</span>
        {jerseyNumber !== undefined && jerseyNumber !== null && (
          <span className="bg-orange-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded">
            #{jerseyNumber}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-sm mx-auto bg-slate-900 border border-slate-750 rounded-2xl p-4 overflow-hidden shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Court Rotation</span>
        </div>
        <span className="text-xs font-bold text-orange-400">{coords.label}</span>
      </div>

      {/* Half Court Representation */}
      <div className="relative aspect-[4/3] w-full bg-gradient-to-b from-blue-950/70 to-slate-900 border-2 border-orange-500/50 rounded-xl overflow-hidden p-2 flex flex-col justify-between">
        {/* Volleyball Net Top Bar */}
        <div className="w-full h-3 bg-white/90 border-b-2 border-orange-400 flex items-center justify-center shadow-md">
          <span className="text-[8px] font-black uppercase tracking-widest text-slate-900">NET (ATTACK LINE)</span>
        </div>

        {/* 3-meter / 10-foot Attack Line */}
        <div className="absolute top-[40%] left-0 right-0 border-b-2 border-dashed border-sky-400/60 flex items-center justify-end px-2">
          <span className="text-[8px] font-mono text-sky-400/80">3M LINE</span>
        </div>

        {/* Center Line Marker */}
        <div className="absolute top-[40%] bottom-0 left-1/2 w-0 border-r border-dashed border-slate-700/60" />

        {/* Player Marker Position */}
        <div
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-700"
          style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
        >
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-600 to-amber-400 text-white font-black text-sm flex items-center justify-center shadow-lg shadow-orange-500/50 border-2 border-white ring-4 ring-orange-500/20 animate-bounce">
              {jerseyNumber !== null && jerseyNumber !== undefined ? `#${jerseyNumber}` : '🏐'}
            </div>
            {playerName && (
              <span className="mt-1 px-2 py-0.5 bg-slate-950/90 text-white text-[10px] font-bold rounded shadow-md border border-slate-700 whitespace-nowrap">
                {playerName}
              </span>
            )}
          </div>
        </div>

        {/* End Line */}
        <div className="w-full text-center py-0.5 text-[8px] text-slate-500 uppercase tracking-wider">
          Baseline / Service Area
        </div>
      </div>
    </div>
  );
};
