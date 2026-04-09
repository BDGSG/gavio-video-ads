import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, PRODUCT } from '../config';
import { AnimatedText } from '../components/AnimatedText';
import { ProductImage } from '../components/ProductImage';
import { PriceTag } from '../components/PriceTag';

export const StoryAd: React.FC = () => {
  const frame = useCurrentFrame();
  const bgShift = interpolate(frame, [0, 360], [0, 30]);

  return (
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse at 50% ${50 + bgShift}%, ${COLORS.surface}, ${COLORS.bg})`,
      fontFamily: "'Satoshi', sans-serif",
    }}>
      {/* === Scene 1: Fast hook (0-2s) === */}
      <Sequence from={0} durationInFrames={60}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <AnimatedText text="3 appareils." fontSize={56} delay={0} color={COLORS.text} type="reveal" />
          <AnimatedText text="1 chargeur." fontSize={56} delay={10} color={COLORS.accent} type="reveal" />
          <AnimatedText text="0 cable." fontSize={56} delay={20} color={COLORS.gold} type="reveal" />
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 2: Product (2-7s) === */}
      <Sequence from={60} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <ProductImage src={PRODUCT.images[0]} width={750} height={750} delay={5} />
          <div style={{ position: 'absolute', bottom: 200 }}>
            <AnimatedText text={PRODUCT.name} fontSize={36} delay={20} color={COLORS.text} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 3: Price + swipe up (7-12s) === */}
      <Sequence from={210} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <PriceTag delay={10} size="large" />
          <AnimatedText text="Livraison gratuite" fontSize={24} fontWeight={400} delay={25} color={COLORS.muted} />
          {/* Swipe up indicator */}
          <div style={{
            position: 'absolute', bottom: 100,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              border: `2px solid ${COLORS.accent}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `translateY(${Math.sin(frame * 0.1) * 8}px)`,
            }}>
              <span style={{ color: COLORS.accent, fontSize: 20, transform: 'rotate(-90deg)' }}>→</span>
            </div>
            <AnimatedText text="Swipe up" fontSize={14} fontWeight={500} delay={35} color={COLORS.muted}
              style={{ fontFamily: "'Space Mono', monospace" }} type="fade" />
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
