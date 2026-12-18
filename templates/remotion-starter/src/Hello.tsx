import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

export const Hello: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  const y = interpolate(frame, [0, 20], [24, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#111', color: '#f4f1ea', justifyContent: 'center', alignItems: 'center' }}>
      <h1 style={{ fontSize: 120, margin: 0, opacity, transform: `translateY(${y}px)` }}>Hello</h1>
    </AbsoluteFill>
  );
};
