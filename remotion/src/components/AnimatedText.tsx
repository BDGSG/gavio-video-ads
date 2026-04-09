import React from 'react';
import { interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';

interface AnimatedTextProps {
  text: string;
  delay?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  style?: React.CSSProperties;
  type?: 'fade' | 'slide' | 'reveal' | 'typewriter';
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  delay = 0,
  fontSize = 48,
  fontWeight = 700,
  color = '#e8e8ef',
  style = {},
  type = 'slide',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (type === 'reveal') {
    // Word-by-word reveal
    const words = text.split(' ');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3em', ...style }}>
        {words.map((word, i) => {
          const wordDelay = delay + i * 3;
          const opacity = interpolate(frame - wordDelay, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
          const y = interpolate(frame - wordDelay, [0, 8], [20, 0], { extrapolateRight: 'clamp' });
          return (
            <span
              key={i}
              style={{
                fontSize,
                fontWeight,
                color,
                opacity,
                transform: `translateY(${y}px)`,
                fontFamily: "'Clash Display', sans-serif",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    );
  }

  if (type === 'typewriter') {
    const chars = Math.floor(interpolate(frame - delay, [0, text.length * 2], [0, text.length], { extrapolateRight: 'clamp' }));
    return (
      <div style={{
        fontSize,
        fontWeight,
        color,
        fontFamily: "'Space Mono', monospace",
        ...style,
      }}>
        {text.slice(0, chars)}
        <span style={{ opacity: frame % 20 > 10 ? 1 : 0, color: '#4f6eff' }}>|</span>
      </div>
    );
  }

  // slide or fade
  const spr = spring({ frame: frame - delay, fps, config: { damping: 20, stiffness: 80 } });
  const opacity = interpolate(spr, [0, 1], [0, 1]);
  const translateY = type === 'slide' ? interpolate(spr, [0, 1], [40, 0]) : 0;

  return (
    <div
      style={{
        fontSize,
        fontWeight,
        color,
        opacity,
        transform: `translateY(${translateY}px)`,
        fontFamily: "'Clash Display', sans-serif",
        ...style,
      }}
    >
      {text}
    </div>
  );
};
