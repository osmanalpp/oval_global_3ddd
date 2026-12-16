import React from 'react';

interface SceneLightingProps {
  variant?: 'daylight' | 'maritime' | 'studio' | 'globe';
}

export const SceneLighting: React.FC<SceneLightingProps> = ({ variant = 'daylight' }) => {
  if (variant === 'globe') {
    return (
      <>
        <ambientLight intensity={0.75} color="#EAF2FF" />
        <hemisphereLight args={['#FFFFFF', '#001D3D', 0.8]} />
        <directionalLight position={[8, 6, 8]} intensity={1.8} color="#FFFFFF" />
        <directionalLight position={[-8, -4, -6]} intensity={0.9} color="#38BDF8" />
        <pointLight position={[0, 4, 6]} intensity={0.6} color="#0057FF" />
      </>
    );
  }

  if (variant === 'maritime') {
    return (
      <>
        <ambientLight intensity={0.8} color="#EAF2FF" />
        <hemisphereLight args={['#FFFFFF', '#7BB8F5', 0.95]} />
        <directionalLight
          position={[14, 18, 12]}
          intensity={1.95}
          color="#FFFFFF"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={55}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-12, 8, -10]} intensity={0.65} color="#38BDF8" />
      </>
    );
  }

  if (variant === 'studio') {
    return (
      <>
        <ambientLight intensity={0.85} color="#F5F9FF" />
        <hemisphereLight args={['#FFFFFF', '#CBDDF5', 0.9]} />
        <directionalLight
          position={[10, 16, 12]}
          intensity={1.7}
          color="#FFFFFF"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={45}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-10, 10, -8]} intensity={0.6} color="#93C5FD" />
      </>
    );
  }

  // Default architectural crisp daylight
  return (
    <>
      <ambientLight intensity={0.85} color="#F0F6FF" />
      <hemisphereLight args={['#FFFFFF', '#C6DEF8', 0.95]} />
      <directionalLight
        position={[15, 22, 14]}
        intensity={1.9}
        color="#FFFFFF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={60}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-14, 10, -10]} intensity={0.7} color="#7DD3FC" />
    </>
  );
};
