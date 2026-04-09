import React from 'react';
import { interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { COLORS, PRODUCT } from '../config';

interface FeatureListProps {
  delay?: number;
  fontSize?: number;
}

export const FeatureList: React.FC<FeatureListProps> = ({ delay = 0, fontSize = 22 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {PRODUCT.features.map((feat, i) => {
        const itemDelay = delay + i * 6;
        const spr = spring({ frame: frame - itemDelay, fps, config: { damping: 20, stiffness: 100 } });
        const opacity = interpolate(spr, [0, 1], [0, 1]);
        const x = interpolate(spr, [0, 1], [-30, 0]);

        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              opacity,
              transform: `translateX(${x}px)`,
            }}
          >
            <div style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: COLORS.accent,
              boxShadow: `0 0 10px ${COLORS.accentGlow}`,
              flexShrink: 0,
            }} />
            <span style={{
              fontFamily: "'Satoshi', sans-serif",
              fontSize,
              color: COLORS.muted,
            }}>
              {feat}
            </span>
          </div>
        );
      })}
    </div>
  );
};
