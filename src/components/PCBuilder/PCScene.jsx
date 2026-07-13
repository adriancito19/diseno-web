import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Float, Box, Cylinder } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

// --- Procedural Components ---

const Motherboard = () => (
  <group position={[0, -0.2, -1]}>
    {/* Main Board */}
    <Box args={[3.2, 4.2, 0.05]} castShadow receiveShadow>
      <meshStandardMaterial color="#0a0a0f" roughness={0.9} metalness={0.4} />
    </Box>
    {/* Motherboard Traces / Decals (simulated) */}
    <Box args={[3.0, 4.0, 0.06]} position={[0, 0, 0]}>
      <meshStandardMaterial color="#050508" wireframe={true} transparent opacity={0.3} />
    </Box>
    {/* VRM Heatsinks */}
    <Box position={[-1.2, 1.5, 0.1]} args={[0.4, 0.8, 0.2]} castShadow>
      <meshStandardMaterial color="#1f1f2e" metalness={0.9} roughness={0.2} />
    </Box>
    <Box position={[0, 1.8, 0.1]} args={[1.5, 0.4, 0.2]} castShadow>
      <meshStandardMaterial color="#1f1f2e" metalness={0.9} roughness={0.2} />
    </Box>
    {/* Chipset Heatsink */}
    <Box position={[0.8, -1.2, 0.1]} args={[1, 1, 0.15]} castShadow>
      <meshStandardMaterial color="#1f1f2e" metalness={0.9} roughness={0.2} />
      {/* Small glowing accent on chipset */}
      <mesh position={[0, 0, 0.08]}>
         <planeGeometry args={[0.5, 0.5]} />
         <meshBasicMaterial color="#333" />
      </mesh>
    </Box>
  </group>
);

const CPUCooler = ({ config }) => {
  const ringRef = useRef();
  
  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.elapsedTime * 2;
    }
  });

  let glowColor = '#ffffff';
  if (config.id === 'ryzen7') glowColor = '#ef4444'; // AMD Red
  else if (config.id === 'corei7') glowColor = '#3b82f6'; // Intel Blue
  else if (config.id === 'corei9') glowColor = '#06b6d4'; // Cyan High-End

  return (
    <group position={[-0.4, 0.8, -0.8]}>
      {/* CPU Socket Area */}
      <Box args={[0.8, 0.8, 0.05]} position={[0, 0, -0.05]}>
        <meshStandardMaterial color="#111" />
      </Box>
      
      {/* AIO Pump Block */}
      <Cylinder args={[0.35, 0.35, 0.3, 32]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.15]} castShadow>
        <meshStandardMaterial color="#050505" metalness={0.9} roughness={0.1} />
      </Cylinder>
      
      {/* Glowing Infinity Ring */}
      <mesh ref={ringRef} position={[0, 0, 0.31]}>
        <ringGeometry args={[0.25, 0.3, 32]} />
        <meshBasicMaterial color={glowColor} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.31]}>
        <circleGeometry args={[0.15, 32]} />
        <meshBasicMaterial color={glowColor} />
      </mesh>
    </group>
  );
};

const GPU = ({ config }) => {
  let size = [2.4, 1.0, 0.4];
  let neonColor = '#10b981'; // Green for 4060
  
  if (config.id === 'rtx4060') {
    size = [2.0, 0.8, 0.3];
    neonColor = '#10b981';
  } else if (config.id === 'rtx4070ti') {
    size = [2.4, 1.0, 0.4];
    neonColor = '#f8fafc'; // Silver/White for 4070 Ti
  } else if (config.id === 'rtx5090') {
    size = [2.8, 1.2, 0.5];
    neonColor = '#8b5cf6'; // Purple for 5090
  }

  const fan1Ref = useRef();
  const fan2Ref = useRef();
  const fan3Ref = useRef();
  
  useFrame(() => {
    if (fan1Ref.current) fan1Ref.current.rotation.y += 0.2;
    if (fan2Ref.current) fan2Ref.current.rotation.y += 0.2;
    if (fan3Ref.current) fan3Ref.current.rotation.y += 0.2;
  });

  return (
    <group position={[0, -0.8, -0.6]}>
      {/* PCIe Slot */}
      <Box args={[1.8, 0.1, 0.1]} position={[-0.2, 0.6, -0.3]}>
        <meshStandardMaterial color="#222" />
      </Box>

      {/* Main GPU Body */}
      <Box args={size} castShadow receiveShadow>
        <meshStandardMaterial color="#151515" metalness={0.8} roughness={0.3} />
      </Box>

      {/* Backplate */}
      <Box args={[size[0] - 0.1, size[1] - 0.1, 0.05]} position={[0, 0, -size[2]/2 - 0.02]}>
        <meshStandardMaterial color="#0a0a0f" metalness={0.9} roughness={0.2} />
      </Box>

      {/* Glowing GEFORCE RTX Text/Strip */}
      <Box args={[1.5, 0.05, 0.01]} position={[-0.2, size[1]/2, size[2]/2]}>
        <meshBasicMaterial color={neonColor} />
      </Box>
      <Box args={[size[0], 0.02, 0.02]} position={[0, -size[1]/2 + 0.1, size[2]/2]}>
        <meshBasicMaterial color={neonColor} />
      </Box>

      {/* Fans */}
      <group position={[0, 0, size[2]/2 + 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh ref={fan1Ref} position={[-0.8, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} />
          <meshStandardMaterial color="#050505" metalness={0.8} />
        </mesh>
        <mesh ref={fan2Ref} position={[0, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} />
          <meshStandardMaterial color="#050505" metalness={0.8} />
        </mesh>
        {config.id !== 'rtx4060' && (
          <mesh ref={fan3Ref} position={[0.8, 0, 0]}>
            <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} />
            <meshStandardMaterial color="#050505" metalness={0.8} />
          </mesh>
        )}
      </group>
    </group>
  );
};

const RAM = ({ config }) => {
  let sticks = [0, 2];
  let color = '#93c5fd'; // Light blue
  
  if (config.id === '16gb') {
    sticks = [0, 2];
    color = '#93c5fd';
  } else if (config.id === '32gb') {
    sticks = [0, 2];
    color = '#eab308'; // Gold
  } else if (config.id === '64gb') {
    sticks = [0, 1, 2, 3];
    color = '#f43f5e'; // Pink/Red
  }
  
  return (
    <group position={[0.6, 0.8, -0.85]}>
      {sticks.map((slotIdx) => (
        <group key={slotIdx} position={[slotIdx * 0.18, 0, 0]}>
          {/* RAM Stick Body */}
          <Box args={[0.08, 0.9, 0.2]} castShadow>
            <meshStandardMaterial color="#1a1a1a" metalness={0.9} roughness={0.2} />
          </Box>
          {/* RGB Top Bar */}
          <Box args={[0.06, 0.88, 0.05]} position={[0, 0, 0.1]}>
            <meshBasicMaterial color={color} />
          </Box>
        </group>
      ))}
    </group>
  );
};

const SSD = ({ config }) => {
  // 1TB is blue, 2TB is purple
  const glowColor = config.id === '1tb' ? '#3b82f6' : '#c084fc';
  
  return (
    <group position={[-0.4, 0.0, -0.9]}>
      {/* M.2 Slot Area */}
      <Box args={[0.1, 0.8, 0.02]} position={[0, 0, 0]} castShadow>
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.4} />
      </Box>
      {/* SSD Heatsink Body */}
      <Box args={[0.2, 0.8, 0.08]} position={[0, 0, 0.05]} castShadow>
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.2} />
      </Box>
      {/* SSD Glow Strip */}
      <Box args={[0.02, 0.75, 0.01]} position={[0, 0, 0.095]}>
        <meshBasicMaterial color={glowColor} />
      </Box>
    </group>
  );
};

const Case = ({ config }) => {
  const isIce = config.id === 'ice';
  const frameColor = isIce ? '#ffffff' : '#050505';
  
  return (
    <group position={[0, -0.2, -0.4]}>
      {/* Top/Bottom/Back Frame */}
      <Box args={[3.8, 0.2, 2]} position={[0, 2.4, 0]} castShadow>
        <meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.2} />
      </Box>
      <Box args={[3.8, 0.2, 2]} position={[0, -2.4, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.2} />
      </Box>
      <Box args={[3.8, 5, 0.2]} position={[0, 0, -0.9]} receiveShadow>
        <meshStandardMaterial color={frameColor} metalness={0.8} roughness={0.3} />
      </Box>
      
      {/* Front Panel Frame */}
      <Box args={[0.2, 5, 2]} position={[1.8, 0, 0]} castShadow>
        <meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.2} />
      </Box>
      
      {/* Glass Side Panel */}
      <Box args={[3.6, 4.6, 0.05]} position={[-0.1, 0, 0.9]}>
        <meshPhysicalMaterial 
          color={isIce ? '#ffffff' : '#000000'}
          transparent
          opacity={0.15}
          roughness={0.05}
          transmission={0.95}
          thickness={1}
          clearcoat={1}
        />
      </Box>
      
      {/* Case RGB Strip */}
      <Box args={[0.05, 4.8, 0.05]} position={[1.7, 0, 0.8]}>
        <meshBasicMaterial color={isIce ? '#06b6d4' : '#8b5cf6'} />
      </Box>
    </group>
  );
};

const PCScene = ({ builderConfig }) => {
  return (
    <div style={{ width: '100%', height: '100%', minHeight: '450px', cursor: 'grab', background: '#050508' }}>
      <Canvas camera={{ position: [4, 1.5, 5], fov: 45 }} shadows>
        {/* Environment & Lighting */}
        <color attach="background" args={['#050508']} />
        <ambientLight intensity={0.4} />
        <spotLight position={[5, 8, 5]} angle={0.3} penumbra={1} intensity={2} castShadow shadow-bias={-0.0001} />
        <pointLight position={[-2, 1, 2]} color="#8b5cf6" intensity={1.5} distance={10} />
        <pointLight position={[2, 3, 0]} color="#06b6d4" intensity={1} distance={10} />
        
        <Environment preset="city" />
        
        {/* Main PC Assembly */}
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          <group position={[0, 0.2, 0]}>
            <Case config={builderConfig.gabinete} />
            <Motherboard />
            <CPUCooler config={builderConfig.cpu} />
            <GPU config={builderConfig.gpu} />
            <RAM config={builderConfig.ram} />
            <SSD config={builderConfig.ssd} />
          </group>
        </Float>
        
        {/* Floor Shadow */}
        <ContactShadows position={[0, -2.5, 0]} opacity={0.8} scale={15} blur={2.5} far={4} color="#000000" />

        {/* Post Processing for NEON Glow */}
        <EffectComposer>
          <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={1.5} />
        </EffectComposer>

        {/* Controls */}
        <OrbitControls 
          enablePan={false} 
          minDistance={3} 
          maxDistance={10} 
          autoRotate 
          autoRotateSpeed={0.8}
          maxPolarAngle={Math.PI / 1.5}
          minPolarAngle={Math.PI / 6}
        />
      </Canvas>
    </div>
  );
};

export default PCScene;
