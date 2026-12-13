import { useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { cn } from '../../lib/cn';
import { damp, isLowEnd, useSceneActivity, useWindowPointer } from './sceneUtils';

// Giriş/kayıt marka paneli için sakin ortam sahnesi. Şekiller kenarlarda kalır ki beyaz metin okunur kalsın.

function Glossy({ opacity = 0.4, tint = '#ffffff' }: { opacity?: number; tint?: string }) {
  return <meshPhysicalMaterial color={tint} roughness={0.18} metalness={0.05} clearcoat={1} clearcoatRoughness={0.15} transparent opacity={opacity} />;
}

function Shape({ position, speed, children }: { position: [number, number, number]; speed: number; children: ReactNode }) {
  return (
    <Float position={position} speed={speed} rotationIntensity={0.6} floatIntensity={0.8}>
      {children}
    </Float>
  );
}

function Shapes({ low, reduced }: { low: boolean; reduced: boolean }) {
  const { width: w, height: h } = useThree((s) => s.viewport);
  const group = useRef<THREE.Group>(null);
  const pointer = useWindowPointer(!reduced);

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.rotation.y = damp(group.current.rotation.y, pointer.current.x * 0.12, 2, dt);
    group.current.rotation.x = damp(group.current.rotation.x, pointer.current.y * 0.08, 2, dt);
  });

  // Görünüm alanına göre kenarlara yerleşir.
  const x = w / 2;
  const y = h / 2;
  return (
    <group ref={group}>
      <Shape position={[x * 0.78, y * 0.7, -0.5]} speed={1.1}>
        <mesh>
          <icosahedronGeometry args={[0.85, 0]} />
          <Glossy opacity={0.45} />
        </mesh>
      </Shape>
      <Shape position={[-x * 0.82, -y * 0.68, -0.3]} speed={0.9}>
        <mesh rotation={[0.9, 0.3, 0]}>
          <torusGeometry args={[0.7, 0.24, 24, 64]} />
          <Glossy opacity={0.4} tint="#bfdbfe" />
        </mesh>
      </Shape>
      {!low && (
        <>
          <Shape position={[-x * 0.85, y * 0.62, -1.2]} speed={0.8}>
            <RoundedBox args={[0.9, 0.9, 0.9]} radius={0.18} smoothness={4} rotation={[0.5, 0.6, 0]}>
              <Glossy opacity={0.3} tint="#c7d2fe" />
            </RoundedBox>
          </Shape>
          <Shape position={[x * 0.84, -y * 0.6, -0.8]} speed={1}>
            <mesh rotation={[0, 0, 0.7]}>
              <capsuleGeometry args={[0.3, 0.8, 8, 24]} />
              <Glossy opacity={0.38} />
            </mesh>
          </Shape>
          <Shape position={[x * 0.25, -y * 0.88, -1.5]} speed={1.3}>
            <mesh>
              <sphereGeometry args={[0.28, 32, 24]} />
              <Glossy opacity={0.35} tint="#dbeafe" />
            </mesh>
          </Shape>
        </>
      )}
    </group>
  );
}

export default function AuthScene({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const { frameloop, reduced } = useSceneActivity(wrap);
  const [low] = useState(isLowEnd);
  const [ready, setReady] = useState(false);

  return (
    <div
      ref={wrap}
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0', className)}
    >
      <Canvas
        frameloop={frameloop}
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: !low, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 6], fov: 45 }}
        onCreated={() => setReady(true)}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <pointLight position={[-4, -2, 3]} intensity={12} color="#93c5fd" />
        <Shapes low={low} reduced={reduced} />
      </Canvas>
    </div>
  );
}
