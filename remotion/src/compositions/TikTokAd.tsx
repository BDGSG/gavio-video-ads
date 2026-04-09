import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, PRODUCT } from '../config';
import { AnimatedText } from '../components/AnimatedText';
import { ProductImage } from '../components/ProductImage';
import { PriceTag } from '../components/PriceTag';
import { CTAButton } from '../components/CTAButton';
import { FeatureList } from '../components/FeatureList';

export const TikTokAd: React.FC = () => {
  const frame = useCurrentFrame();

  // Background gradient animation
  const gradAngle = interpolate(frame, [0, 600], [135, 180]);

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(${gradAngle}deg, ${COLORS.bg} 0%, ${COLORS.surface} 50%, ${COLORS.bg} 100%)`,
      fontFamily: "'Satoshi', sans-serif",
    }}>
      {/* Grain texture overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'.04\'/%3E%3C/svg%3E")',
        opacity: 0.3,
      }} />

      {/* === Scene 1: Hook (0-3s) === */}
      <Sequence from={0} durationInFrames={90}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 60 }}>
          <AnimatedText text="Fini les cables." fontSize={64} fontWeight={700} color={COLORS.text} type="reveal" />
          <div style={{ height: 20 }} />
          <AnimatedText text="Pour de vrai." fontSize={64} fontWeight={700} color={COLORS.accent} delay={15} type="reveal" />
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 2: Product reveal (3-8s) === */}
      <Sequence from={90} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 40 }}>
          {/* Badge */}
          <div style={{ position: 'absolute', top: 80 }}>
            <AnimatedText text="NOUVEAU" fontSize={14} fontWeight={700} color={COLORS.gold}
              style={{ letterSpacing: 6, fontFamily: "'Space Mono', monospace" }} type="fade" />
          </div>
          {/* Product image */}
          <ProductImage src={PRODUCT.images[0]} width={800} height={800} delay={10} />
          {/* Product name */}
          <div style={{ position: 'absolute', bottom: 200 }}>
            <AnimatedText text={PRODUCT.name} fontSize={42} delay={20} color={COLORS.text} />
          </div>
          {/* Tagline */}
          <div style={{ position: 'absolute', bottom: 140 }}>
            <AnimatedText text={PRODUCT.tagline} fontSize={24} fontWeight={400} delay={30} color={COLORS.muted} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 3: Features (8-13s) === */}
      <Sequence from={240} durationInFrames={150}>
        <AbsoluteFill style={{ justifyContent: 'center', padding: '0 80px' }}>
          <AnimatedText text="Pourquoi le MagCharge ?" fontSize={36} delay={5} color={COLORS.text} />
          <div style={{ height: 40 }} />
          <FeatureList delay={15} fontSize={26} />
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 4: Second image + price (13-17s) === */}
      <Sequence from={390} durationInFrames={120}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 40 }}>
          <ProductImage src={PRODUCT.images[2]} width={700} height={700} delay={5} />
          <div style={{ position: 'absolute', bottom: 250 }}>
            <PriceTag delay={20} size="large" />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* === Scene 5: CTA (17-20s) === */}
      <Sequence from={510} durationInFrames={90}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 30 }}>
          <AnimatedText text={PRODUCT.tagline} fontSize={48} delay={5} color={COLORS.text} type="reveal" />
          <PriceTag delay={20} size="large" />
          <CTAButton delay={35} fontSize={32} />
          <div style={{ position: 'absolute', bottom: 80 }}>
            <AnimatedText text={PRODUCT.url} fontSize={20} fontWeight={400} delay={45} color={COLORS.muted}
              style={{ fontFamily: "'Space Mono', monospace" }} type="typewriter" />
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
