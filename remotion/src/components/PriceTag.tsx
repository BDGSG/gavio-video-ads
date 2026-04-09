import React from 'react';
import { interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { COLORS, PRODUCT } from '../config';

interface PriceTagProps {
  delay?: number;
  size?: 'normal' | 'large';
}

export const PriceTag: React.FC<PriceTagProps> = ({ delay = 0, size = 'normal' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const spr = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 100 } });
  const opacity = interpolate(spr, [0, 1], [0, 1]);
  const scale = interpolate(spr, [0, 1], [0.5, 1]);
  const fontSize = size === 'large' ? 72 : 52;

  // Discount badge bounce
  const badgeSpr = spring({ frame: frame - delay - 8, fps, config: { damping: 10, stiffness: 150 } });
  const badgeScale = interpolate(badgeSpr, [0, 1], [0, 1]);

  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, opacity, transform: `scale(${scale})` }}>
      {/* Main price */}
      <span style={{
        fontFamily: "'Clash Display', sans-serif",
        fontSize,
        fontWeight: 700,
        color: COLORS.accent,
        textShadow: `0 0 40px ${COLORS.accentGlow}`,
      }}>
        {PRODUCT.price}
      </span>
      {/* Old price */}
      <span style={{
        fontFamily: "'Satoshi', sans-serif",
        fontSize: fontSize * 0.5,
        fontWeight: 400,
        color: COLORS.muted,
        textDecoration: 'line-through',
      }}>
        {PRODUCT.oldPrice}
      </span>
      {/* Discount badge */}
      <span style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: 18,
        fontWeight: 700,
        color: COLORS.red,
        background: 'rgba(239,68,68,0.15)',
        padding: '6px 14px',
        borderRadius: 20,
        transform: `scale(${badgeScale})`,
        display: 'inline-block',
      }}>
        {PRODUCT.discount}
      </span>
    </div>
  );
};
