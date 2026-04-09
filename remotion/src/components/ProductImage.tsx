import React from 'react';
import { Img, interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { COLORS } from '../config';

interface ProductImageProps {
  src: string;
  delay?: number;
  width: number;
  height: number;
  kenBurns?: boolean;
  glowColor?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  delay = 0,
  width,
  height,
  kenBurns = true,
  glowColor = COLORS.accentGlow,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entry animation
  const spr = spring({ frame: frame - delay, fps, config: { damping: 25, stiffness: 60 } });
  const opacity = interpolate(spr, [0, 1], [0, 1]);
  const scale = interpolate(spr, [0, 1], [0.85, 1]);

  // Ken Burns slow zoom + pan
  const kbScale = kenBurns
    ? interpolate(frame, [delay, delay + 300], [1, 1.12], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' })
    : 1;
  const kbX = kenBurns
    ? interpolate(frame, [delay, delay + 300], [0, -15], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' })
    : 0;

  return (
    <div
      style={{
        width,
        height,
        opacity,
        transform: `scale(${scale})`,
        overflow: 'hidden',
        borderRadius: 24,
        position: 'relative',
      }}
    >
      {/* Glow behind */}
      <div
        style={{
          position: 'absolute',
          inset: -20,
          background: `radial-gradient(circle, ${glowColor}, transparent 70%)`,
          opacity: 0.6,
          filter: 'blur(30px)',
        }}
      />
      {/* Image */}
      <Img
        src={src}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          transform: `scale(${kbScale}) translateX(${kbX}px)`,
          padding: '8%',
        }}
      />
    </div>
  );
};
