import React from 'react';

interface AttendanceRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  subLabel?: string;
}

export const AttendanceRing: React.FC<AttendanceRingProps> = ({
  percentage,
  size = 120,
  strokeWidth = 10,
  showLabel = true,
  subLabel = 'Attendance',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const validPercentage = Math.min(Math.max(percentage, 0), 100);
  const strokeDashoffset = circumference - (validPercentage / 100) * circumference;

  let strokeColor = '#10B981'; // Green (85%+)
  if (validPercentage < 60) {
    strokeColor = '#EF4444'; // Red
  } else if (validPercentage < 75) {
    strokeColor = '#F59E0B'; // Amber
  } else if (validPercentage < 85) {
    strokeColor = '#0284C7'; // Sky Blue
  }

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1e293b"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Animated Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-black text-white tracking-tight">
            {validPercentage}%
          </span>
          {subLabel && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {subLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
