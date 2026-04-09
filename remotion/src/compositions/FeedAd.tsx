import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, PRODUCT } from '../config';
import { AnimatedText } from '../components/AnimatedText';
import { ProductImage } from '../components/ProductImage';
import { PriceTag } from '../components/PriceTag';
import { CTAButton } from '../components/CTAButton';

export const FeedAd: React.FC = () => {
  const frame = useCurrentFrame();
  const gradAngle = interpolate(frame, [0, 450], [120, 200]);

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(${gradAngle}deg, ${COLORS.bg}, ${COLORS.surface})`,
      fontFamily: "'Satoshi', sans-serif",
    }}>
      {/* === Scene 1: Product centered (0-5s) === */}
      <Sequence from={0} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ position: 'absolute', top: 60 }}>
            <AnimatedText text={PRODUCT.name} fontSize={38} delay={5} color={COLORS.text} />
          </div>
          <ProductImage src={PRODUCT.images[0]} width={650} height={650} delay={10} />
          <div style={{ position: 'absolute', bottom: 100 }}>
            <AnimatedText text={PRODUCT.tagline} fontSize={28} fontWeight={400} delay={25} color={COLORS.muted} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 2: Features grid (5-10s) === */}
      <Sequence from={150} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 60 }}>
          <AnimatedText text="3 appareils. 1 chargeur." fontSize={40} delay={5} color={COLORS.text} />
          <div style={{ height: 40 }} />
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
            {['iPhone', 'Apple Watch', 'AirPods'].map((device, i) => {
              const d = 15 + i * 8;
              const opacity = interpolate(frame - 150 - d, [0, 15], [0, 1], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
              return (
                <div key={device} style={{
                  opacity,
                  padding: '20px 36px',
                  borderRadius: 16,
                  border: `1px solid ${COLORS.border}`,
                  background: COLORS.surface,
                  fontFamily: "'Clash Display', sans-serif",
                  fontSize: 24,
                  fontWeight: 600,
                  color: COLORS.accent,
                }}>
                  {device}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 3: Price + CTA (10-15s) === */}
      <Sequence from={300} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 30 }}>
          <ProductImage src={PRODUCT.images[3]} width={500} height={500} delay={5} />
          <PriceTag delay={20} />
          <CTAButton delay={35} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
