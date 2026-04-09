import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, PRODUCT } from '../config';
import { AnimatedText } from '../components/AnimatedText';
import { ProductImage } from '../components/ProductImage';
import { PriceTag } from '../components/PriceTag';
import { CTAButton } from '../components/CTAButton';
import { FeatureList } from '../components/FeatureList';

export const YouTubeAd: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{
      background: COLORS.bg,
      fontFamily: "'Satoshi', sans-serif",
    }}>
      {/* === Scene 1: Hook 3s === */}
      <Sequence from={0} durationInFrames={90}>
        <AbsoluteFill style={{ justifyContent: 'center', padding: '0 120px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ flex: 1 }}>
              <AnimatedText text="Chargez tout." fontSize={72} delay={5} color={COLORS.text} />
              <AnimatedText text="Un seul geste." fontSize={72} delay={15} color={COLORS.accent} />
            </div>
            <ProductImage src={PRODUCT.images[0]} width={450} height={450} delay={10} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 2: Features 5s === */}
      <Sequence from={90} durationInFrames={150}>
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', padding: '0 120px' }}>
          <div style={{ flex: 1 }}>
            <AnimatedText text={PRODUCT.name} fontSize={44} delay={5} color={COLORS.text} />
            <div style={{ height: 30 }} />
            <FeatureList delay={15} />
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <ProductImage src={PRODUCT.images[2]} width={450} height={450} delay={10} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 3: Price + CTA 7s === */}
      <Sequence from={240} durationInFrames={210}>
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', padding: '0 120px' }}>
          <div style={{ flex: 1 }}>
            <AnimatedText text="Offre speciale" fontSize={24} fontWeight={500} delay={5} color={COLORS.gold}
              style={{ fontFamily: "'Space Mono', monospace", letterSpacing: 4 }} type="typewriter" />
            <div style={{ height: 20 }} />
            <PriceTag delay={15} size="large" />
            <div style={{ height: 30 }} />
            <AnimatedText text="Livraison offerte en France" fontSize={22} fontWeight={400} delay={30} color={COLORS.muted} />
            <div style={{ height: 30 }} />
            <CTAButton delay={40} />
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <ProductImage src={PRODUCT.images[4]} width={450} height={450} delay={10} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Bottom bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 4,
        background: `linear-gradient(90deg, ${COLORS.accent}, ${COLORS.gold})`,
      }} />
    </AbsoluteFill>
  );
};
