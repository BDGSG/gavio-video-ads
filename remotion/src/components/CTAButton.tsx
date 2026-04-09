import React from 'react';
import { interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { COLORS } from '../config';

interface CTAButtonProps {
  text?: string;
  delay?: number;
  fontSize?: number;
}

export const CTAButton: React.FC<CTAButtonProps> = ({
  text = 'Commander maintenant',
  delay = 0,
  fontSize = 28,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const spr = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 120 } });
  const opacity = interpolate(spr, [0, 1], [0, 1]);
  const scale = interpolate(spr, [0, 1], [0.8, 1]);

  // Pulse glow
  const glowIntensity = interpolate(
    Math.sin((frame - delay) * 0.08),
    [-1, 1],
    [30, 60]
  );

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: '18px 40px',
        background: COLORS.accent,
        color: COLORS.white,
        fontFamily: "'Clash Display', sans-serif",
        fontSize,
        fontWeight: 600,
        borderRadius: 16,
        boxShadow: `0 0 ${glowIntensity}px ${COLORS.accentGlow}, 0 4px 20px rgba(0,0,0,0.4)`,
      }}
    >
      {text}
    </div>
  );
};
