import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, PRODUCT } from '../config';
import { ProductImage } from '../components/ProductImage';
import { AnimatedText } from '../components/AnimatedText';

export const HeroVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Continuous slow rotation of glow
  const glowAngle = interpolate(frame, [0, 600], [0, 360]);
  const glowX = 50 + Math.sin(glowAngle * Math.PI / 180) * 20;
  const glowY = 50 + Math.cos(glowAngle * Math.PI / 180) * 15;

  return (
    <AbsoluteFill style={{
      background: COLORS.bg,
      fontFamily: "'Satoshi', sans-serif",
      overflow: 'hidden',
    }}>
      {/* Moving ambient glow */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(ellipse at ${glowX}% ${glowY}%, ${COLORS.accentGlow}, transparent 60%)`,
        opacity: 0.5,
      }} />

      {/* === Scene 1: Cinematic product reveal (0-8s) === */}
      <Sequence from={0} durationInFrames={240}>
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Left text */}
          <div style={{ position: 'absolute', left: 120, top: '50%', transform: 'translateY(-50%)' }}>
            <AnimatedText text="Chargez tout." fontSize={68} delay={10} color={COLORS.text} />
            <div style={{ height: 8 }} />
            <AnimatedText text="Un seul geste." fontSize={68} delay={25} color={COLORS.accent} />
            <div style={{ height: 24 }} />
            <AnimatedText text={PRODUCT.name} fontSize={22} fontWeight={400} delay={40} color={COLORS.muted}
              style={{ fontFamily: "'Space Mono', monospace", letterSpacing: 2 }} type="typewriter" />
          </div>
          {/* Right image */}
          <div style={{ position: 'absolute', right: 100 }}>
            <ProductImage src={PRODUCT.images[0]} width={500} height={500} delay={15} kenBurns />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 2: Image cycle (8-16s) === */}
      <Sequence from={240} durationInFrames={240}>
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {PRODUCT.images.slice(1, 4).map((img, i) => {
            const imgStart = i * 80;
            const imgEnd = imgStart + 80;
            const localFrame = frame - 240;
            const visible = localFrame >= imgStart && localFrame < imgEnd;
            const opacity = visible
              ? interpolate(localFrame - imgStart, [0, 15, 65, 80], [0, 1, 1, 0], { extrapolateRight: 'clamp' })
              : 0;
            return (
              <div key={i} style={{ position: 'absolute', opacity }}>
                <ProductImage src={img} width={550} height={550} delay={0} kenBurns={false} />
              </div>
            );
          })}
          {/* Persistent text */}
          <div style={{ position: 'absolute', bottom: 80, left: 120, right: 120, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{
              fontFamily: "'Clash Display', sans-serif",
              fontSize: 28,
              fontWeight: 600,
              color: COLORS.text,
            }}>
              {PRODUCT.name}
            </span>
            <span style={{
              fontFamily: "'Clash Display', sans-serif",
              fontSize: 36,
              fontWeight: 700,
              color: COLORS.accent,
              textShadow: `0 0 30px ${COLORS.accentGlow}`,
            }}>
              {PRODUCT.price}
            </span>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 3: Final brand (16-20s) === */}
      <Sequence from={480} durationInFrames={120}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 20 }}>
          <AnimatedText text="GAVIO" fontSize={96} delay={5} color={COLORS.accent}
            style={{ letterSpacing: 12 }} type="fade" />
          <AnimatedText text={PRODUCT.tagline} fontSize={28} fontWeight={400} delay={20} color={COLORS.muted} type="fade" />
        </AbsoluteFill>
      </Sequence>

      {/* Top accent line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`,
      }} />
    </AbsoluteFill>
  );
};
