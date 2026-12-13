import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '../../lib/theme';
import { cn } from '../../lib/cn';
import { damp, isLowEnd, mulberry32, useSceneActivity, useWindowPointer } from './sceneUtils';

// Metafor: öğrenci (mavi) ve şirket (turuncu) kümeleri; düzenli aralıklarla bir çift "eşleşir",
// aralarında ışık yayı çizilir ve iki düğüm nabız atar.

interface Palette {
  student: string;
  company: string;
  line: string;
  star: string;
  blending: THREE.Blending;
  halo: number;
  lineOpacity: number;
}

const palettes: Record<'light' | 'dark', Palette> = {
  // Açık zeminde additive karışım soluklaşır; normal karışım + koyu tonlar.
  light: { student: '#2563eb', company: '#ea580c', line: '#64748b', star: '#94a3b8', blending: THREE.NormalBlending, halo: 0.12, lineOpacity: 0.18 },
  dark: { student: '#60a5fa', company: '#fb923c', line: '#94a3b8', star: '#cbd5e1', blending: THREE.AdditiveBlending, halo: 0.2, lineOpacity: 0.2 },
};

const GROW = 0.75;
const HOLD = 0.45;
const FADE = 0.8;
const LIFE = GROW + HOLD + FADE;
const SEGMENTS = 64;
const RADIAL = 6;
const PULSE = 0.9;

interface Node { pos: THREE.Vector3; size: number }
interface Match { id: number; s: number; c: number; start: number; bend: number }

function makeCluster(seed: number, count: number, center: THREE.Vector3): Node[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: count }, () => {
    // Elipsoid içinde merkeze yoğunlaşan dağılım.
    const u = rnd() * Math.PI * 2;
    const v = Math.acos(2 * rnd() - 1);
    const r = Math.cbrt(rnd()) * 1.15;
    const pos = new THREE.Vector3(r * Math.sin(v) * Math.cos(u) * 0.9, r * Math.sin(v) * Math.sin(u), r * Math.cos(v) * 0.7).add(center);
    return { pos, size: 0.6 + rnd() * 0.7 };
  });
}

// Her düğümü en yakın iki komşusuna bağlayan soluk "takımyıldız" çizgileri.
function makeEdges(nodes: Node[]) {
  const seen = new Set<string>();
  const out: number[] = [];
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: a.pos.distanceToSquared(b.pos) }))
      .filter((x) => x.j !== i)
      .sort((x, y) => x.d - y.d)
      .slice(0, 2)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        const b = nodes[j]!.pos;
        out.push(a.pos.x, a.pos.y, a.pos.z, b.x, b.y, b.z);
      });
  });
  return new Float32Array(out);
}

function Cluster({ nodes, color, pal, pulses }: { nodes: Node[]; color: string; pal: Palette; pulses: RefObject<Float32Array> }) {
  const core = useRef<THREE.InstancedMesh>(null);
  const halo = useRef<THREE.InstancedMesh>(null);
  const edges = useMemo(() => makeEdges(nodes), [nodes]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!core.current || !halo.current) return;
    const t = clock.elapsedTime;
    nodes.forEach((n, i) => {
      const since = t - (pulses.current[i] ?? -99);
      const bump = since >= 0 && since < PULSE ? Math.sin((since / PULSE) * Math.PI) : 0;
      const s = n.size * (1 + 0.12 * Math.sin(t * 1.3 + i * 1.7) + bump * 0.9);
      dummy.position.copy(n.pos);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      core.current!.setMatrixAt(i, dummy.matrix);
      dummy.scale.setScalar(s * (1 + bump * 0.8));
      dummy.updateMatrix();
      halo.current!.setMatrixAt(i, dummy.matrix);
    });
    core.current.instanceMatrix.needsUpdate = true;
    halo.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={core} args={[undefined, undefined, nodes.length]}>
        <sphereGeometry args={[0.055, 16, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={halo} args={[undefined, undefined, nodes.length]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshBasicMaterial color={color} transparent opacity={pal.halo} blending={pal.blending} depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[edges, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={pal.lineOpacity} blending={pal.blending} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

// Yay geometrisine öğrenci→şirket renk geçişi boyar (halka başına bir renk).
function paintGradient(geo: THREE.TubeGeometry, a: THREE.Color, b: THREE.Color) {
  const ringSize = RADIAL + 1;
  const count = geo.attributes.position!.count;
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    c.lerpColors(a, b, Math.floor(i / ringSize) / SEGMENTS);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function MatchArc({ match, from, to, pal }: { match: Match; from: THREE.Vector3; to: THREE.Vector3; pal: Palette }) {
  const group = useRef<THREE.Group>(null);
  const coreMesh = useRef<THREE.Mesh>(null);
  const glowMesh = useRef<THREE.Mesh>(null);
  const spark = useRef<THREE.Mesh>(null);

  const arc = useMemo(() => {
    const dist = from.distanceTo(to);
    const dir = to.clone().sub(from);
    const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize().multiplyScalar(dist * 0.18 * match.bend);
    const mid = from.clone().add(to).multiplyScalar(0.5).add(perp);
    mid.z += dist * 0.4;
    const curve = new THREE.QuadraticBezierCurve3(from.clone(), mid, to.clone());
    const a = new THREE.Color(pal.student);
    const b = new THREE.Color(pal.company);
    return {
      curve,
      core: paintGradient(new THREE.TubeGeometry(curve, SEGMENTS, 0.012, RADIAL), a, b),
      glow: paintGradient(new THREE.TubeGeometry(curve, SEGMENTS, 0.04, RADIAL), a, b),
    };
  }, [from, to, match.bend, pal.student, pal.company]);

  // Geometriler JSX dışında üretildiği için elle temizlenir.
  useEffect(() => () => { arc.core.dispose(); arc.glow.dispose(); }, [arc]);

  useFrame(({ clock }) => {
    if (!group.current || !coreMesh.current || !glowMesh.current || !spark.current) return;
    const t = clock.elapsedTime - match.start;
    group.current.visible = t >= 0 && t < LIFE;
    if (!group.current.visible) return;
    const g = Math.min(1, t / GROW);
    const grow = 1 - Math.pow(1 - g, 3);
    const fade = t < GROW + HOLD ? 1 : 1 - Math.min(1, (t - GROW - HOLD) / FADE);
    const n = Math.floor(grow * SEGMENTS) * RADIAL * 6;
    coreMesh.current.geometry.setDrawRange(0, n);
    glowMesh.current.geometry.setDrawRange(0, n);
    (coreMesh.current.material as THREE.MeshBasicMaterial).opacity = 0.95 * fade;
    (glowMesh.current.material as THREE.MeshBasicMaterial).opacity = pal.halo * 1.6 * fade;
    spark.current.position.copy(arc.curve.getPoint(grow));
    spark.current.scale.setScalar(fade * (g < 1 ? 1 : 1.4 - 0.4 * fade));
  });

  return (
    <group ref={group} visible={false}>
      <mesh ref={coreMesh} geometry={arc.core}>
        <meshBasicMaterial vertexColors transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={glowMesh} geometry={arc.glow}>
        <meshBasicMaterial vertexColors transparent blending={pal.blending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={spark}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshBasicMaterial color={pal.company} transparent opacity={0.9} blending={pal.blending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Stars({ count, color }: { count: number; color: string }) {
  const positions = useMemo(() => {
    const rnd = mulberry32(7);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = rnd() * Math.PI * 2;
      const v = Math.acos(2 * rnd() - 1);
      const r = 4 + rnd() * 5;
      arr.set([r * Math.sin(v) * Math.cos(u), r * Math.sin(v) * Math.sin(u), -Math.abs(r * Math.cos(v)) - 1], i * 3);
    }
    return arr;
  }, [count]);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.035} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
    </points>
  );
}

function Network({ pal, low, reduced }: { pal: Palette; low: boolean; reduced: boolean }) {
  const aspect = useThree((s) => s.viewport.aspect);
  const vertical = aspect < 0.8;
  const count = low ? 12 : 22;
  const { students, companies } = useMemo(() => {
    const off = vertical ? new THREE.Vector3(0, 1.55, 0) : new THREE.Vector3(1.7, 0, 0);
    return { students: makeCluster(11, count, off.clone().negate()), companies: makeCluster(23, count, off) };
  }, [count, vertical]);

  const studentPulses = useRef(new Float32Array(count).fill(-99));
  const companyPulses = useRef(new Float32Array(count).fill(-99));

  const [matches, setMatches] = useState<Match[]>([]);
  const nextAt = useRef(0.8);
  const nextId = useRef(0);
  const root = useRef<THREE.Group>(null);
  const stars = useRef<THREE.Group>(null);
  const pointer = useWindowPointer(!reduced);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const p = pointer.current;
    if (root.current) {
      const r = root.current;
      r.rotation.y = damp(r.rotation.y, Math.sin(t * 0.07) * 0.35 + p.x * 0.22, 2.5, dt);
      r.rotation.x = damp(r.rotation.x, p.y * 0.14, 2.5, dt);
      r.position.y = Math.sin(t * 0.5) * 0.08;
    }
    if (stars.current) {
      stars.current.rotation.y = t * 0.01 + p.x * 0.06;
      stars.current.rotation.x = p.y * 0.04;
    }
    if (reduced || t < nextAt.current) return;
    // Sekme uzun süre kapalı kaldıysa saat sıçrar; zamanlayıcıyı şimdiye göre kur.
    nextAt.current = t + 1.5 + Math.random() * 0.5;
    const s = Math.floor(Math.random() * count);
    const c = Math.floor(Math.random() * count);
    studentPulses.current[s] = t;
    companyPulses.current[c] = t + GROW;
    const m: Match = { id: ++nextId.current, s, c, start: t, bend: Math.random() < 0.5 ? -1 : 1 };
    setMatches((list) => [...list.filter((x) => t - x.start < LIFE), m]);
  });

  return (
    <>
      <group ref={stars}>
        <Stars count={low ? 220 : 520} color={pal.star} />
      </group>
      <group ref={root} rotation={[0, 0, vertical ? 0 : -0.06]}>
        <Cluster nodes={students} color={pal.student} pal={pal} pulses={studentPulses} />
        <Cluster nodes={companies} color={pal.company} pal={pal} pulses={companyPulses} />
        {matches.map((m) => {
          const a = students[m.s];
          const b = companies[m.c];
          return a && b ? <MatchArc key={m.id} match={m} from={a.pos} to={b.pos} pal={pal} /> : null;
        })}
      </group>
    </>
  );
}

export default function HeroScene({ className }: { className?: string }) {
  const { theme } = useTheme();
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
        gl={{ alpha: true, antialias: !low, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 7], fov: 45 }}
        onCreated={() => setReady(true)}
      >
        <Network pal={palettes[theme]} low={low} reduced={reduced} />
      </Canvas>
    </div>
  );
}
