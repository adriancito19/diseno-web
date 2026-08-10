import { memo, useCallback, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Float, Box, Cylinder } from '@react-three/drei';
import {
  EffectComposer,
  SelectiveBloom,
  ToneMapping,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';

// --- Procedural Components ---

const BLOOM_LAYER = 10;
const enableBloomLayer = (object) => object.layers.enable(BLOOM_LAYER);

const BrushedMetalMaterial = ({ color }) => (
  <meshStandardMaterial
    color={color}
    metalness={0.82}
    roughness={0.36}
    envMapIntensity={1.35}
  />
);

const MattePlasticMaterial = ({ color = '#111218' }) => (
  <meshStandardMaterial
    color={color}
    metalness={0.08}
    roughness={0.72}
    envMapIntensity={0.45}
  />
);

const NeonMaterial = ({ color, intensity = 4 }) => (
  <meshStandardMaterial
    color={color}
    emissive={color}
    emissiveIntensity={intensity}
    roughness={0.25}
    toneMapped={false}
  />
);

const TOP_VENT_POSITIONS = Array.from({ length: 13 }, (_, index) => -1.44 + index * 0.24);
const FRONT_VENT_POSITIONS = Array.from({ length: 15 }, (_, index) => -1.75 + index * 0.25);

const Motherboard = () => (
  <group position={[0, -0.2, -1]}>
    {/* Main Board */}
    <Box args={[3.2, 4.2, 0.05]} castShadow receiveShadow>
      <meshStandardMaterial color="#0a0a0f" roughness={0.76} metalness={0.18} envMapIntensity={0.5} />
    </Box>
    {/* Motherboard Traces / Decals (simulated) */}
    <Box args={[3.0, 4.0, 0.06]} position={[0, 0, 0]}>
      <meshStandardMaterial color="#050508" wireframe={true} transparent opacity={0.3} />
    </Box>
    {/* VRM Heatsinks */}
    <Box position={[-1.2, 1.5, 0.1]} args={[0.4, 0.8, 0.2]} castShadow>
      <meshStandardMaterial color="#262936" metalness={0.78} roughness={0.35} envMapIntensity={1.2} />
    </Box>
    <Box position={[0, 1.8, 0.1]} args={[1.5, 0.4, 0.2]} castShadow>
      <meshStandardMaterial color="#262936" metalness={0.78} roughness={0.35} envMapIntensity={1.2} />
    </Box>
    {/* Chipset Heatsink */}
    <Box position={[0.8, -1.2, 0.1]} args={[1, 1, 0.15]} castShadow>
      <meshStandardMaterial color="#20232e" metalness={0.76} roughness={0.38} envMapIntensity={1.2} />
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
        <MattePlasticMaterial color="#15161b" />
      </Box>
      
      {/* AIO Pump Block */}
      <Cylinder args={[0.35, 0.35, 0.3, 32]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.15]} castShadow>
        <meshStandardMaterial color="#08090c" metalness={0.7} roughness={0.28} envMapIntensity={1.25} />
      </Cylinder>
      
      {/* Glowing Infinity Ring */}
      <mesh ref={ringRef} position={[0, 0, 0.31]} onUpdate={enableBloomLayer}>
        <ringGeometry args={[0.25, 0.3, 32]} />
        <NeonMaterial color={glowColor} intensity={5} />
      </mesh>
      <mesh position={[0, 0, 0.31]} onUpdate={enableBloomLayer}>
        <circleGeometry args={[0.15, 32]} />
        <NeonMaterial color={glowColor} intensity={3.5} />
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
        <MattePlasticMaterial color="#1b1d23" />
      </Box>

      {/* Main GPU Body */}
      <Box args={size} castShadow receiveShadow>
        <meshStandardMaterial color="#17191e" metalness={0.62} roughness={0.4} envMapIntensity={1.15} />
      </Box>

      {/* Backplate */}
      <Box args={[size[0] - 0.1, size[1] - 0.1, 0.05]} position={[0, 0, -size[2]/2 - 0.02]}>
        <meshStandardMaterial color="#0c0d11" metalness={0.75} roughness={0.32} envMapIntensity={1.2} />
      </Box>

      {/* Glowing GEFORCE RTX Text/Strip */}
      <Box
        args={[1.5, 0.05, 0.01]}
        position={[-0.2, size[1]/2, size[2]/2]}
        onUpdate={enableBloomLayer}
      >
        <NeonMaterial color={neonColor} intensity={4.5} />
      </Box>
      <Box
        args={[size[0], 0.02, 0.02]}
        position={[0, -size[1]/2 + 0.1, size[2]/2]}
        onUpdate={enableBloomLayer}
      >
        <NeonMaterial color={neonColor} intensity={4} />
      </Box>

      {/* Fans */}
      <group position={[0, 0, size[2]/2 + 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh ref={fan1Ref} position={[-0.8, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} />
          <MattePlasticMaterial color="#050609" />
        </mesh>
        <mesh ref={fan2Ref} position={[0, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} />
          <MattePlasticMaterial color="#050609" />
        </mesh>
        {config.id !== 'rtx4060' && (
          <mesh ref={fan3Ref} position={[0.8, 0, 0]}>
            <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} />
            <MattePlasticMaterial color="#050609" />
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
            <meshStandardMaterial color="#181a20" metalness={0.5} roughness={0.48} envMapIntensity={0.9} />
          </Box>
          {/* RGB Top Bar */}
          <Box args={[0.06, 0.88, 0.05]} position={[0, 0, 0.1]} onUpdate={enableBloomLayer}>
            <NeonMaterial color={color} intensity={3.5} />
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
        <MattePlasticMaterial color="#202228" />
      </Box>
      {/* SSD Heatsink Body */}
      <Box args={[0.2, 0.8, 0.08]} position={[0, 0, 0.05]} castShadow>
        <meshStandardMaterial color="#111318" metalness={0.72} roughness={0.36} envMapIntensity={1.1} />
      </Box>
      {/* SSD Glow Strip */}
      <Box args={[0.02, 0.75, 0.01]} position={[0, 0, 0.095]} onUpdate={enableBloomLayer}>
        <NeonMaterial color={glowColor} intensity={4} />
      </Box>
    </group>
  );
};

const Case = ({ config }) => {
  const isIce = config.id === 'ice';
  const frameColor = isIce ? '#dfe5ea' : '#111318';
  const trimColor = isIce ? '#b8c0c8' : '#090a0d';
  const neonColor = isIce ? '#06b6d4' : '#8b5cf6';
  
  return (
    <group position={[0, -0.2, -0.4]}>
      {/* Top/Bottom/Back Frame */}
      <Box args={[3.8, 0.2, 2]} position={[0, 2.4, 0]} castShadow receiveShadow>
        <BrushedMetalMaterial color={frameColor} />
      </Box>
      <Box args={[3.8, 0.2, 2]} position={[0, -2.4, 0]} castShadow receiveShadow>
        <BrushedMetalMaterial color={frameColor} />
      </Box>
      <Box args={[3.8, 5, 0.2]} position={[0, 0, -0.9]} castShadow receiveShadow>
        <BrushedMetalMaterial color={frameColor} />
      </Box>
      
      {/* Front Panel Frame */}
      <Box args={[0.2, 5, 2]} position={[1.8, 0, 0]} castShadow receiveShadow>
        <BrushedMetalMaterial color={frameColor} />
      </Box>
      
      {/* Glass Side Panel */}
      <mesh position={[-0.1, 0, 0.9]} renderOrder={1}>
        <planeGeometry args={[3.6, 4.6]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0}
          roughness={0}
          metalness={0}
          ior={1.45}
          clearcoat={0.15}
          clearcoatRoughness={0}
          envMapIntensity={0.1}
          reflectivity={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Raised rails and ventilation slots add low-cost surface detail. */}
      <Box args={[3.5, 0.035, 0.08]} position={[-0.05, 2.505, 0.83]} castShadow>
        <BrushedMetalMaterial color={trimColor} />
      </Box>
      <Box args={[3.5, 0.035, 0.08]} position={[-0.05, -2.505, 0.83]} castShadow>
        <BrushedMetalMaterial color={trimColor} />
      </Box>
      {TOP_VENT_POSITIONS.map((x) => (
        <Box key={`top-vent-${x}`} args={[0.11, 0.018, 1.25]} position={[x, 2.508, -0.08]}>
          <MattePlasticMaterial color="#050609" />
        </Box>
      ))}
      {FRONT_VENT_POSITIONS.map((y) => (
        <Box key={`front-vent-${y}`} args={[0.018, 0.075, 1.35]} position={[1.908, y, -0.05]}>
          <MattePlasticMaterial color="#050609" />
        </Box>
      ))}
      
      {/* Case RGB Strip */}
      <Box args={[0.05, 4.8, 0.05]} position={[1.7, 0, 0.8]} onUpdate={enableBloomLayer}>
        <NeonMaterial color={neonColor} intensity={5} />
      </Box>
    </group>
  );
};

const PCPostProcessing = memo(({ lights }) => (
  <EffectComposer multisampling={0}>
    <SelectiveBloom
      lights={lights}
      selectionLayer={BLOOM_LAYER}
      intensity={1.9}
      luminanceThreshold={0.14}
      luminanceSmoothing={0.82}
      mipmapBlur
    />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>
));

const PCScene = ({ builderConfig }) => {
  const [bloomLights, setBloomLights] = useState([]);
  const registerBloomLight = useCallback((light) => {
    if (light) {
      setBloomLights((currentLights) => (
        currentLights.includes(light) ? currentLights : [...currentLights, light]
      ));
    }
  }, []);

  return (
    <div className="pc-scene-shell">
      <Canvas
        style={{ touchAction: 'pan-y' }}
        camera={{ position: [4, 1.5, 5], fov: 45 }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.95,
        }}
        shadows
      >
        {/* Environment & Lighting */}
        <color attach="background" args={['#050508']} />
        <ambientLight intensity={0.3} />
        <spotLight
          ref={registerBloomLight}
          position={[5, 8, 5]}
          angle={0.34}
          penumbra={0.85}
          intensity={2.6}
          castShadow
          shadow-bias={-0.0001}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight
          ref={registerBloomLight}
          position={[-4, 3.5, -4]}
          color="#8fdcff"
          intensity={2.2}
          castShadow
          shadow-bias={-0.0002}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight
          ref={registerBloomLight}
          position={[-2.5, 1, 2.5]}
          color="#8b5cf6"
          intensity={2}
          distance={11}
          decay={2}
        />
        <pointLight
          ref={registerBloomLight}
          position={[2.5, 3, 1]}
          color="#06b6d4"
          intensity={1.6}
          distance={10}
          decay={2}
        />

        <Environment preset="studio" environmentIntensity={1.35} />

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
        <ContactShadows
          position={[0, -2.5, 0]}
          opacity={0.95}
          scale={14}
          blur={3.25}
          far={5}
          resolution={512}
          color="#000000"
        />

        {/* Bloom is restricted to meshes on BLOOM_LAYER. */}
        {bloomLights.length === 4 && (
          <PCPostProcessing lights={bloomLights} />
        )}

        {/* Controls */}
        <OrbitControls
          enablePan={false}
          touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
          minDistance={3}
          maxDistance={10}
          autoRotate
          autoRotateSpeed={0.8}
          target={[0, 0, -0.2]}
          maxPolarAngle={Math.PI / 1.5}
          minPolarAngle={Math.PI / 6}
        />
      </Canvas>
    </div>
  );
};

export default PCScene;
