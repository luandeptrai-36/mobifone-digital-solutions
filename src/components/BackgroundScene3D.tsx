import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, RoundedBox, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreference } from '../context/MotionContext';

gsap.registerPlugin(ScrollTrigger);

// Pre-allocated math helpers at module scope (zero GC in render loop)
const _camPos = new THREE.Vector3();
const _lookPos = new THREE.Vector3();
const _targetFogColor = new THREE.Color();
const _colorWhiteBlue = new THREE.Color('#F2F8FF');
const _colorSkyWash = new THREE.Color('#E6F1FF');
const _colorLightNavy = new THREE.Color('#C8DCF4');
const _colorCtaBlue = new THREE.Color('#E2EEFF');
const _rayPoint = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _emitWorldPos = new THREE.Vector3();
const _prevEmitWorldPos = new THREE.Vector3();

function createCrispDotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.55, 'rgba(255, 255, 255, 0.95)');
    gradient.addColorStop(0.82, 'rgba(255, 255, 255, 0.35)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Maps raw scroll progress [0..1] so that during the 4 Pillars section [0.50..0.84],
 * the camera dwells smoothly at each of the 4 Pillar clusters in turn.
 */
function shapeScrollProgressForPillars(raw: number): number {
  if (raw <= 0.5 || raw >= 0.84) return raw;
  const local = (raw - 0.5) / 0.34; // 0..1 across the 4 Pillars
  const scaled = local * 4;
  const idx = Math.min(3, Math.floor(scaled));
  const frac = scaled - idx;
  // Smooth plateau dwell in the middle of each pillar step, smooth transition at edges
  const easedFrac =
    frac < 0.25
      ? THREE.MathUtils.smoothstep(frac, 0, 0.25) * 0.35
      : frac < 0.75
      ? 0.35 + ((frac - 0.25) / 0.5) * 0.3
      : 0.65 + THREE.MathUtils.smoothstep(frac, 0.75, 1.0) * 0.35;
  return 0.5 + ((idx + easedFrac) / 4) * 0.34;
}

// ============================================================================
// ZONE 1: HERO TELECOM GLOBE (Points + Boosted Network Arcs, Shifted Right)
// ============================================================================
function HeroGlobeZone({
  isMobile,
  reducedMotion,
  dotTexture,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  dotTexture: THREE.CanvasTexture;
}) {
  const globeRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const radius = 2.15;
  const count = isMobile ? 220 : 520;

  const { positions, colors, arcs } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const phi = Math.PI * (3 - Math.sqrt(5));
    const cBlue = new THREE.Color('#0B5CD5');
    const cNavy = new THREE.Color('#0A1F44');
    const cSky = new THREE.Color('#0284C7');

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      pos[i * 3] = Math.cos(theta) * r * radius;
      pos[i * 3 + 1] = y * radius;
      pos[i * 3 + 2] = Math.sin(theta) * r * radius;

      const c = cBlue.clone().lerp(cNavy, ((y + 1) / 2) * 0.65);
      if (i % 5 === 0) c.lerp(cSky, 0.5);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const arcList: { points: THREE.Vector3[]; color: string }[] = [];
    const arcCount = isMobile ? 8 : 16;
    const gr = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < arcCount; i++) {
      const inc1 = Math.acos(1 - (2 * i) / arcCount);
      const az1 = (2 * Math.PI * i) / gr;
      const j = (i * 7 + 3) % arcCount;
      const inc2 = Math.acos(1 - (2 * j) / arcCount);
      const az2 = (2 * Math.PI * j) / gr;

      const start = new THREE.Vector3().setFromSphericalCoords(radius, inc1, az1);
      const end = new THREE.Vector3().setFromSphericalCoords(radius, inc2, az2);
      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(radius + start.distanceTo(end) * 0.32);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      arcList.push({
        points: curve.getPoints(28),
        color: i % 3 === 0 ? '#0A1F44' : i % 2 === 0 ? '#0B5CD5' : '#0284C7',
      });
    }

    return { positions: pos, colors: col, arcs: arcList };
  }, [count, isMobile, radius]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.13;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.08;
    }
  });

  // Shifted slightly further to the right (x = 2.38 on desktop) so it sits cleanly in the right Hero column
  return (
    <group position={[isMobile ? 0.55 : 2.38, 0.18, 0]}>
      <group ref={globeRef} rotation={[0.18, -0.4, 0.06]}>
        <Sphere args={[radius * 0.96, 24, 24]}>
          <meshBasicMaterial
            color="#E2EEFF"
            transparent
            opacity={0.38}
            depthWrite={false}
          />
        </Sphere>
        <Sphere args={[radius * 0.985, 20, 20]}>
          <meshBasicMaterial
            color="#0B5CD5"
            wireframe
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </Sphere>

        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-color" args={[colors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={isMobile ? 0.068 : 0.062}
            vertexColors
            map={dotTexture}
            transparent
            opacity={0.92}
            alphaTest={0.05}
            depthWrite={false}
            blending={THREE.NormalBlending}
            sizeAttenuation
          />
        </points>

        {/* Connecting Arcs with +30% boosted line visibility */}
        {arcs.map((arc, idx) => (
          <Line
            key={idx}
            points={arc.points}
            color={arc.color}
            lineWidth={isMobile ? 1.5 : 1.85}
            transparent
            opacity={0.64}
          />
        ))}

        <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.25, 0]}>
          <torusGeometry args={[radius * 1.22, 0.008, 12, 96]} />
          <meshBasicMaterial color="#0B5CD5" transparent opacity={0.42} />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// ZONE 2: SMART CLOUD (Floating Wireframe Cubes / Server Blocks)
// ============================================================================
const SERVER_BLOCKS = [
  { pos: [-2.3, -7.2, -2.2] as [number, number, number], size: [1.3, 1.7, 1.3] as [number, number, number], speed: 0.22, phase: 0 },
  { pos: [2.2, -7.8, -1.8] as [number, number, number], size: [1.5, 1.1, 1.5] as [number, number, number], speed: -0.18, phase: 1.7 },
  { pos: [-0.4, -8.9, -3.2] as [number, number, number], size: [1.8, 0.9, 1.4] as [number, number, number], speed: 0.15, phase: 3.1 },
  { pos: [1.8, -6.1, -3.0] as [number, number, number], size: [1.1, 1.4, 1.1] as [number, number, number], speed: -0.24, phase: 4.5 },
];

function SmartCloudWireframeZone({ reducedMotion }: { reducedMotion: boolean }) {
  const blockRefs = useRef<(THREE.Group | null)[]>([]);

  const linkLines = useMemo(() => {
    return [
      [SERVER_BLOCKS[0].pos, SERVER_BLOCKS[1].pos],
      [SERVER_BLOCKS[1].pos, SERVER_BLOCKS[2].pos],
      [SERVER_BLOCKS[2].pos, SERVER_BLOCKS[0].pos],
      [SERVER_BLOCKS[3].pos, SERVER_BLOCKS[1].pos],
    ];
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    SERVER_BLOCKS.forEach((b, i) => {
      const grp = blockRefs.current[i];
      if (grp) {
        grp.position.y = b.pos[1] + Math.sin(t * 0.9 + b.phase) * 0.22;
        grp.rotation.y = t * b.speed + b.phase;
        grp.rotation.x = Math.sin(t * 0.5 + b.phase) * 0.15;
      }
    });
  });

  return (
    <group>
      {SERVER_BLOCKS.map((b, i) => (
        <group
          key={i}
          ref={(el) => {
            blockRefs.current[i] = el;
          }}
          position={b.pos}
        >
          {/* Outer Wireframe Server Cage */}
          <mesh>
            <boxGeometry args={b.size} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#0B5CD5' : '#0A1F44'}
              wireframe
              transparent
              opacity={0.38}
            />
          </mesh>
          {/* Inner Server Core Tiers */}
          {[-0.28, 0, 0.28].map((yOff, tierIdx) => (
            <mesh key={tierIdx} position={[0, yOff, 0]}>
              <boxGeometry args={[b.size[0] * 0.78, 0.14, b.size[2] * 0.78]} />
              <meshStandardMaterial
                color={tierIdx === 1 ? '#0B5CD5' : '#DCEBFF'}
                roughness={0.3}
                metalness={0.2}
                transparent
                opacity={0.55}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Boosted Connecting Lines between Server Blocks */}
      {linkLines.map((pair, idx) => (
        <Line
          key={idx}
          points={pair}
          color={idx % 2 === 0 ? '#0B5CD5' : '#0A1F44'}
          lineWidth={1.6}
          transparent
          opacity={0.48}
        />
      ))}
    </group>
  );
}

// ============================================================================
// 3D MINI SOLUTION ICONS (Cloud, Shield, Headset, File) FOR CATEGORY ZONE
// ============================================================================
function CloudIcon3D() {
  return (
    <group>
      {/* Frosted Glass Cloud Base & Lobes */}
      <RoundedBox args={[0.78, 0.26, 0.36]} position={[0, -0.1, 0]} radius={0.12} smoothness={2}>
        <meshPhysicalMaterial
          color="#CFE5FF"
          roughness={0.15}
          metalness={0.08}
          clearcoat={0.9}
          transparent
          opacity={0.72}
        />
      </RoundedBox>
      <Sphere args={[0.28, 16, 16]} position={[-0.04, 0.08, 0]}>
        <meshPhysicalMaterial
          color="#DCEBFF"
          roughness={0.15}
          metalness={0.08}
          clearcoat={0.9}
          transparent
          opacity={0.74}
        />
      </Sphere>
      <Sphere args={[0.21, 14, 14]} position={[-0.26, -0.02, 0.02]}>
        <meshPhysicalMaterial
          color="#B8D8FF"
          roughness={0.18}
          metalness={0.08}
          transparent
          opacity={0.7}
        />
      </Sphere>
      <Sphere args={[0.19, 14, 14]} position={[0.24, -0.03, 0.02]}>
        <meshPhysicalMaterial
          color="#B8D8FF"
          roughness={0.18}
          metalness={0.08}
          transparent
          opacity={0.7}
        />
      </Sphere>

      {/* Wireframe Tech Cage & Orbit Ring */}
      <Sphere args={[0.31, 10, 10]} position={[-0.04, 0.08, 0]}>
        <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.38} />
      </Sphere>
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]} position={[0, -0.02, 0]}>
        <torusGeometry args={[0.54, 0.012, 8, 40]} />
        <meshBasicMaterial color="#0B5CD5" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function ShieldIcon3D() {
  return (
    <group>
      {/* Outer Hexagonal Crest Shield Body */}
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.92, 1, 1.12]}>
        <cylinderGeometry args={[0.42, 0.42, 0.1, 6]} />
        <meshPhysicalMaterial
          color="#C7E0FF"
          roughness={0.16}
          metalness={0.12}
          clearcoat={0.9}
          transparent
          opacity={0.7}
        />
      </mesh>
      {/* Shield Wireframe Rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.95, 1.02, 1.15]}>
        <cylinderGeometry args={[0.43, 0.43, 0.11, 6]} />
        <meshBasicMaterial color="#0A1F44" wireframe transparent opacity={0.46} />
      </mesh>
      {/* Inner Cyber Core */}
      <mesh position={[0, 0, 0.08]}>
        <octahedronGeometry args={[0.19, 0]} />
        <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.75} />
      </mesh>
      {/* Orbiting SOC Radar Ring */}
      <mesh rotation={[0.5, 0.3, 0]}>
        <torusGeometry args={[0.54, 0.012, 8, 40]} />
        <meshBasicMaterial color="#0284C7" transparent opacity={0.52} />
      </mesh>
    </group>
  );
}

function FileIcon3D() {
  return (
    <group>
      {/* Frosted Glass Document Sheet */}
      <RoundedBox args={[0.56, 0.74, 0.07]} radius={0.05} smoothness={2}>
        <meshPhysicalMaterial
          color="#D6E8FF"
          roughness={0.14}
          metalness={0.06}
          clearcoat={0.9}
          transparent
          opacity={0.68}
        />
      </RoundedBox>
      {/* Document Wireframe Frame */}
      <mesh>
        <boxGeometry args={[0.57, 0.75, 0.075]} />
        <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.42} />
      </mesh>
      {/* Document Content Lines */}
      <mesh position={[-0.05, 0.2, 0.042]}>
        <boxGeometry args={[0.26, 0.038, 0.015]} />
        <meshBasicMaterial color="#0A1F44" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 0.08, 0.042]}>
        <boxGeometry args={[0.38, 0.032, 0.015]} />
        <meshBasicMaterial color="#0B5CD5" transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, -0.03, 0.042]}>
        <boxGeometry args={[0.38, 0.032, 0.015]} />
        <meshBasicMaterial color="#0B5CD5" transparent opacity={0.55} />
      </mesh>
      <mesh position={[-0.06, -0.14, 0.042]}>
        <boxGeometry args={[0.24, 0.032, 0.015]} />
        <meshBasicMaterial color="#0284C7" transparent opacity={0.6} />
      </mesh>
      {/* Digital Signature Stamp Seal */}
      <mesh position={[0.14, -0.22, 0.048]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 16]} />
        <meshBasicMaterial color="#0B5CD5" transparent opacity={0.82} />
      </mesh>
    </group>
  );
}

type CategoryIconType = 'cloud' | 'shield' | 'file';

const CATEGORY_FLOATING_ICONS: {
  type: CategoryIconType;
  pos: [number, number, number];
  scale: number;
  phase: number;
  rotSpeed: number;
  anchorNode: [number, number, number];
}[] = [
  // Primary Icons framing the Category Cards section
  {
    type: 'cloud',
    pos: [-2.45, -13.6, -1.65],
    scale: 1.05,
    phase: 0.2,
    rotSpeed: 0.26,
    anchorNode: [-1.4, -14.2, -2.8],
  },
  {
    type: 'file',
    pos: [2.15, -13.85, -1.75],
    scale: 1.02,
    phase: 1.5,
    rotSpeed: -0.24,
    anchorNode: [1.2, -14.4, -2.8],
  },
  {
    type: 'shield',
    pos: [2.2, -16.45, -1.7],
    scale: 1.04,
    phase: 4.1,
    rotSpeed: -0.25,
    anchorNode: [1.3, -15.8, -2.8],
  },
  // Secondary Parallax Icons floating behind translucent glass cards & section margins
  {
    type: 'cloud',
    pos: [0.85, -12.65, -2.45],
    scale: 0.78,
    phase: 0.9,
    rotSpeed: -0.2,
    anchorNode: [0.3, -13.4, -3.2],
  },
  {
    type: 'shield',
    pos: [-0.95, -14.85, -2.35],
    scale: 0.76,
    phase: 2.2,
    rotSpeed: 0.22,
    anchorNode: [-0.2, -15.1, -3.2],
  },
  {
    type: 'file',
    pos: [-0.65, -17.55, -2.4],
    scale: 0.8,
    phase: 4.9,
    rotSpeed: 0.2,
    anchorNode: [-0.2, -16.8, -3.2],
  },
];

// ============================================================================
// ZONE 3: CATEGORIES & DEPARTMENT (Connected Network Node Mesh + 3D Solution Icons)
// ============================================================================
function CategoryNetworkMeshZone({
  dotTexture,
  reducedMotion,
}: {
  dotTexture: THREE.CanvasTexture;
  reducedMotion: boolean;
}) {
  const netGroupRef = useRef<THREE.Group>(null);
  const iconRefs = useRef<(THREE.Group | null)[]>([]);

  const { nodePositions, linePositions } = useMemo(() => {
    const nodes: THREE.Vector3[] = [];
    const nodeCount = 42;
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 4;
      const r = 1.6 + ((i * 13) % 10) * 0.32;
      const x = Math.cos(angle) * r * 1.35;
      const y = -15.2 + ((i / nodeCount) - 0.5) * 6.2;
      const z = -3.5 + Math.sin(angle) * r * 0.75;
      nodes.push(new THREE.Vector3(x, y, z));
    }

    const posArr = new Float32Array(nodes.length * 3);
    nodes.forEach((n, i) => {
      posArr[i * 3] = n.x;
      posArr[i * 3 + 1] = n.y;
      posArr[i * 3 + 2] = n.z;
    });

    const segs: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 2.95) {
          segs.push(
            nodes[i].x,
            nodes[i].y,
            nodes[i].z,
            nodes[j].x,
            nodes[j].y,
            nodes[j].z
          );
        }
      }
    }

    return {
      nodePositions: posArr,
      linePositions: new Float32Array(segs),
    };
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (netGroupRef.current) {
      netGroupRef.current.rotation.y = Math.sin(t * 0.25) * 0.12;
    }

    CATEGORY_FLOATING_ICONS.forEach((item, idx) => {
      const grp = iconRefs.current[idx];
      if (grp) {
        grp.position.y = item.pos[1] + Math.sin(t * 1.15 + item.phase) * 0.22;
        grp.position.x = item.pos[0] + Math.cos(t * 0.75 + item.phase) * 0.08;
        grp.rotation.y = Math.sin(t * 0.6 + item.phase) * 0.42 + t * item.rotSpeed * 0.35;
        grp.rotation.x = Math.cos(t * 0.5 + item.phase) * 0.16;
        grp.rotation.z = Math.sin(t * 0.4 + item.phase) * 0.08;
      }
    });
  });

  return (
    <group>
      <group ref={netGroupRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[nodePositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.12}
            color="#0B5CD5"
            map={dotTexture}
            transparent
            opacity={0.85}
            alphaTest={0.05}
            depthWrite={false}
            blending={THREE.NormalBlending}
          />
        </points>

        {/* Network connecting lines with +30% increased opacity */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            color="#0B5CD5"
            transparent
            opacity={0.46}
          />
        </lineSegments>
      </group>

      {/* Floating 3D Solution Icons (Cloud, Shield, File) around the Category Zone */}
      {CATEGORY_FLOATING_ICONS.map((item, idx) => (
        <React.Fragment key={idx}>
          <group
            ref={(el) => {
              iconRefs.current[idx] = el;
            }}
            position={item.pos}
            scale={item.scale}
          >
            {item.type === 'cloud' && <CloudIcon3D />}
            {item.type === 'shield' && <ShieldIcon3D />}
            {item.type === 'file' && <FileIcon3D />}
          </group>

          {/* Subtle Tether Line linking each 3D Icon to the Network Mesh */}
          <Line
            points={[item.pos, item.anchorNode]}
            color={idx % 2 === 0 ? '#0B5CD5' : '#0284C7'}
            lineWidth={1.2}
            transparent
            opacity={0.38}
          />
        </React.Fragment>
      ))}
    </group>
  );
}

// ============================================================================
// ZONE 4: 4 PILLARS (4 Distinct Clusters where the Camera Stops in Sequence)
// ============================================================================
const PILLAR_CLUSTERS = [
  { center: [-2.1, -23.2, -4.2] as [number, number, number], color: '#0B5CD5', subColor: '#0A1F44' }, // Pillar 01: Cloud
  { center: [2.1, -26.4, -4.2] as [number, number, number], color: '#0284C7', subColor: '#ED1B24' },  // Pillar 02: AI
  { center: [-2.1, -29.6, -4.2] as [number, number, number], color: '#0B5CD5', subColor: '#0284C7' }, // Pillar 03: Digital Office
  { center: [2.1, -32.8, -4.2] as [number, number, number], color: '#0A1F44', subColor: '#10B981' },  // Pillar 04: SOC Security
];

function FourPillarsClustersZone({
  dotTexture,
  reducedMotion,
}: {
  dotTexture: THREE.CanvasTexture;
  reducedMotion: boolean;
}) {
  const clusterRefs = useRef<(THREE.Group | null)[]>([]);

  const clusterData = useMemo(() => {
    return PILLAR_CLUSTERS.map((cluster, cIdx) => {
      const ptsCount = 64;
      const pos = new Float32Array(ptsCount * 3);
      const segs: number[] = [];
      const localPts: THREE.Vector3[] = [];

      for (let i = 0; i < ptsCount; i++) {
        const u = (i + 0.5) / ptsCount;
        const inc = Math.acos(1 - 2 * u);
        const az = Math.PI * (1 + Math.sqrt(5)) * i;
        const rad = 0.95 + ((i * 7 + cIdx) % 5) * 0.16;

        const vx = Math.sin(inc) * Math.cos(az) * rad;
        const vy = Math.cos(inc) * rad;
        const vz = Math.sin(inc) * Math.sin(az) * rad;

        pos[i * 3] = vx;
        pos[i * 3 + 1] = vy;
        pos[i * 3 + 2] = vz;
        localPts.push(new THREE.Vector3(vx, vy, vz));
      }

      for (let i = 0; i < localPts.length; i++) {
        for (let j = i + 1; j < localPts.length; j++) {
          if (localPts[i].distanceTo(localPts[j]) < 0.72) {
            segs.push(
              localPts[i].x,
              localPts[i].y,
              localPts[i].z,
              localPts[j].x,
              localPts[j].y,
              localPts[j].z
            );
          }
        }
      }

      return {
        positions: pos,
        lines: new Float32Array(segs),
      };
    });
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    clusterRefs.current.forEach((grp, idx) => {
      if (grp) {
        grp.rotation.y += delta * (idx % 2 === 0 ? 0.22 : -0.22);
        grp.rotation.x = Math.sin(t * 0.6 + idx) * 0.15;
      }
    });
  });

  return (
    <group>
      {PILLAR_CLUSTERS.map((cluster, idx) => (
        <group
          key={idx}
          ref={(el) => {
            clusterRefs.current[idx] = el;
          }}
          position={cluster.center}
        >
          {/* Cluster Particle Cloud */}
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[clusterData[idx].positions, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.1}
              color={cluster.color}
              map={dotTexture}
              transparent
              opacity={0.9}
              alphaTest={0.05}
              depthWrite={false}
              blending={THREE.NormalBlending}
            />
          </points>

          {/* Cluster Internal Connecting Web (+30% boosted opacity) */}
          <lineSegments>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[clusterData[idx].lines, 3]}
              />
            </bufferGeometry>
            <lineBasicMaterial
              color={cluster.subColor}
              transparent
              opacity={0.5}
            />
          </lineSegments>

          {/* Distinct Geometric Core per Pillar */}
          {idx === 0 && (
            <mesh>
              <boxGeometry args={[0.85, 0.85, 0.85]} />
              <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.45} />
            </mesh>
          )}
          {idx === 1 && (
            <mesh>
              <icosahedronGeometry args={[0.62, 1]} />
              <meshBasicMaterial color="#0284C7" wireframe transparent opacity={0.45} />
            </mesh>
          )}
          {idx === 2 && (
            <mesh>
              <octahedronGeometry args={[0.68, 0]} />
              <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.45} />
            </mesh>
          )}
          {idx === 3 && (
            <mesh>
              <dodecahedronGeometry args={[0.65, 0]} />
              <meshBasicMaterial color="#0A1F44" wireframe transparent opacity={0.45} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// ZONE 5: CTA CONVERGENCE (Particles Converge Toward the Center)
// ============================================================================
function CTAConvergenceZone({
  dotTexture,
  reducedMotion,
  scrollRef,
}: {
  dotTexture: THREE.CanvasTexture;
  reducedMotion: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const { positions, linePositions } = useMemo(() => {
    const count = 180;
    const pos = new Float32Array(count * 3);
    const lines: number[] = [];

    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const inc = Math.acos(1 - 2 * u);
      const az = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.1 + (i % 7) * 0.35;

      const x = Math.sin(inc) * Math.cos(az) * r;
      const y = Math.cos(inc) * r;
      const z = Math.sin(inc) * Math.sin(az) * r;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      if (i % 3 === 0) {
        lines.push(x, y, z, x * 0.22, y * 0.22, z * 0.22);
      }
    }

    return {
      positions: pos,
      linePositions: new Float32Array(lines),
    };
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.25;
    groupRef.current.rotation.z += delta * 0.1;

    // As scroll approaches CTA [0.80 -> 1.0], particles converge tightly toward the center
    const ctaProgress = THREE.MathUtils.clamp(
      (scrollRef.current.progress - 0.78) / 0.22,
      0,
      1
    );
    const targetScale = THREE.MathUtils.lerp(1.65, 0.58, ctaProgress);
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.08)
    );

    if (ringRef.current) {
      ringRef.current.rotation.x -= delta * 0.3;
    }
  });

  return (
    <group position={[0, -39.5, -3.2]}>
      <group ref={groupRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.11}
            color="#0B5CD5"
            map={dotTexture}
            transparent
            opacity={0.92}
            alphaTest={0.05}
            depthWrite={false}
            blending={THREE.NormalBlending}
          />
        </points>

        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#0A1F44" transparent opacity={0.48} />
        </lineSegments>

        <mesh ref={ringRef}>
          <torusGeometry args={[1.15, 0.012, 12, 64]} />
          <meshBasicMaterial color="#0B5CD5" transparent opacity={0.5} />
        </mesh>
      </group>
    </group>
  );
}

// ============================================================================
// FLOATING LIGHT-BLUE GLASS BLOCKS IN INTER-SECTION GAPS
// ============================================================================
const FLOATING_GLASS_BLOCKS = [
  { pos: [-2.8, -3.8, -1.5] as [number, number, number], size: [0.75, 0.75, 0.75] as [number, number, number], phase: 0.4 },
  { pos: [2.6, -4.6, -2.0] as [number, number, number], size: [0.9, 0.55, 0.65] as [number, number, number], phase: 1.8 },
  { pos: [-2.5, -11.6, -2.2] as [number, number, number], size: [0.85, 0.85, 0.45] as [number, number, number], phase: 2.9 },
  { pos: [2.7, -12.4, -1.8] as [number, number, number], size: [0.68, 0.95, 0.68] as [number, number, number], phase: 3.7 },
  { pos: [-2.6, -19.4, -2.5] as [number, number, number], size: [0.82, 0.62, 0.82] as [number, number, number], phase: 4.5 },
  { pos: [2.5, -20.2, -2.2] as [number, number, number], size: [0.72, 0.72, 0.72] as [number, number, number], phase: 5.2 },
  { pos: [0.1, -27.8, -2.6] as [number, number, number], size: [0.65, 0.65, 0.65] as [number, number, number], phase: 1.1 },
  { pos: [-2.2, -36.0, -2.2] as [number, number, number], size: [0.85, 0.58, 0.75] as [number, number, number], phase: 2.4 },
  { pos: [2.3, -36.6, -2.4] as [number, number, number], size: [0.74, 0.74, 0.74] as [number, number, number], phase: 3.9 },
];

function FloatingGlassBlocks({ reducedMotion }: { reducedMotion: boolean }) {
  const glassRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    FLOATING_GLASS_BLOCKS.forEach((b, idx) => {
      const grp = glassRefs.current[idx];
      if (grp) {
        grp.position.y = b.pos[1] + Math.sin(t * 1.1 + b.phase) * 0.24;
        grp.rotation.x = t * 0.22 + b.phase;
        grp.rotation.y = t * 0.28 + b.phase;
      }
    });
  });

  return (
    <group>
      {FLOATING_GLASS_BLOCKS.map((b, idx) => (
        <group
          key={idx}
          ref={(el) => {
            glassRefs.current[idx] = el;
          }}
          position={b.pos}
        >
          {/* Translucent Light-Blue Frosted Glass Cube */}
          <RoundedBox args={b.size} radius={0.08} smoothness={2}>
            <meshPhysicalMaterial
              color="#CFE5FF"
              roughness={0.14}
              metalness={0.06}
              clearcoat={0.9}
              transparent
              opacity={0.56}
            />
          </RoundedBox>
          {/* Crisp MobiFone Blue Edge Highlight */}
          <mesh>
            <boxGeometry args={[b.size[0] * 1.01, b.size[1] * 1.01, b.size[2] * 1.01]} />
            <meshBasicMaterial
              color="#0B5CD5"
              wireframe
              transparent
              opacity={0.38}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 3-LAYER PARALLAX PARTICLE FIELD (Near, Mid, Far move at different speeds)
// ============================================================================
function ParallaxParticleLayers({
  isMobile,
  reducedMotion,
  dotTexture,
  scrollRef,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  dotTexture: THREE.CanvasTexture;
  scrollRef: React.MutableRefObject<{ progress: number }>;
}) {
  const nearRef = useRef<THREE.Points>(null);
  const midRef = useRef<THREE.Points>(null);
  const farRef = useRef<THREE.Points>(null);

  // Total capped at ~1500 on desktop and ~500 on mobile
  const totalCount = isMobile ? 500 : 1500;
  const nearCount = Math.floor(totalCount * 0.2);
  const midCount = Math.floor(totalCount * 0.35);
  const farCount = totalCount - nearCount - midCount;

  const { nearPos, midPos, farPos } = useMemo(() => {
    const createLayer = (count: number, zMin: number, zMax: number, spreadX: number) => {
      const arr = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        // Deterministic pseudo-random distribution across full vertical journey
        const seed1 = ((i * 73 + 19) % 1000) / 1000;
        const seed2 = ((i * 137 + 43) % 1000) / 1000;
        const seed3 = ((i * 251 + 97) % 1000) / 1000;

        arr[i * 3] = (seed1 - 0.5) * spreadX;
        arr[i * 3 + 1] = 4 - seed2 * 48; // Spans Y from +4 down to -44
        arr[i * 3 + 2] = zMin + seed3 * (zMax - zMin);
      }
      return arr;
    };

    return {
      nearPos: createLayer(nearCount, -1.5, 2.2, 12),
      midPos: createLayer(midCount, -5.5, -1.5, 16),
      farPos: createLayer(farCount, -12.0, -5.5, 22),
    };
  }, [nearCount, midCount, farCount]);

  useFrame(() => {
    if (reducedMotion) return;
    const p = scrollRef.current.progress;
    // Different vertical parallax speeds for Near, Mid, and Far layers
    if (nearRef.current) {
      nearRef.current.position.y = p * 6.5;
    }
    if (midRef.current) {
      midRef.current.position.y = p * 2.8;
    }
    if (farRef.current) {
      farRef.current.position.y = -p * 1.8;
    }
  });

  return (
    <group>
      {/* Far Layer (Slowest, Deep Navy) */}
      <points ref={farRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[farPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.055}
          color="#0A1F44"
          map={dotTexture}
          transparent
          opacity={0.42}
          alphaTest={0.05}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>

      {/* Mid Layer (Medium Speed, MobiFone Blue) */}
      <points ref={midRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[midPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          color="#0B5CD5"
          map={dotTexture}
          transparent
          opacity={0.62}
          alphaTest={0.05}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>

      {/* Near Layer (Fastest Foreground Parallax, Royal/Sky Blue) */}
      <points ref={nearRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nearPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.11}
          color="#0284C7"
          map={dotTexture}
          transparent
          opacity={0.75}
          alphaTest={0.05}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>
    </group>
  );
}

// ============================================================================
// INTERACTIVE CURSOR PARTICLE BURST EMITTER (Zero-GC Ring Buffer Pool)
// ============================================================================
const MAX_CURSOR_PARTICLES = 180;
const MAX_CURSOR_LINES = 120;

const BURST_PALETTE = [
  new THREE.Color('#0B5CD5'), // MobiFone Brand Blue
  new THREE.Color('#0284C7'), // Telecom Cyan-Blue
  new THREE.Color('#0A1F44'), // Deep Navy
  new THREE.Color('#38BDF8'), // Bright Sky Cyan
  new THREE.Color('#ED1B24'), // MobiFone Red Spark Accent
];
const _fadeBgColor = new THREE.Color('#EEF6FF');
const _tempBurstColor = new THREE.Color();

interface MouseState {
  x: number;
  y: number;
  moveTick: number;
}

function CursorParticleBurst({
  isMobile,
  prefersReducedMotion,
  cursorEffectEnabled,
  dotTexture,
  mouseRef,
}: {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  cursorEffectEnabled: boolean;
  dotTexture: THREE.CanvasTexture;
  mouseRef: React.MutableRefObject<MouseState>;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  const lastMoveTickRef = useRef(0);
  const hasPrevEmitPosRef = useRef(false);
  const spawnCursorRef = useRef(0);

  // Pre-allocated typed arrays for particle pool & micro-web lines (zero GC in useFrame)
  const pool = useMemo(() => {
    const positions = new Float32Array(MAX_CURSOR_PARTICLES * 3);
    const colors = new Float32Array(MAX_CURSOR_PARTICLES * 3);
    const baseColors = new Float32Array(MAX_CURSOR_PARTICLES * 3);
    const velocities = new Float32Array(MAX_CURSOR_PARTICLES * 3);
    const ages = new Float32Array(MAX_CURSOR_PARTICLES);
    const lifetimes = new Float32Array(MAX_CURSOR_PARTICLES);
    const linePositions = new Float32Array(MAX_CURSOR_LINES * 6);
    const activeIndices = new Int32Array(48);

    // Park all particles off-screen initially
    for (let i = 0; i < MAX_CURSOR_PARTICLES; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 9999;
      ages[i] = 10;
      lifetimes[i] = 1;
    }

    return {
      positions,
      colors,
      baseColors,
      velocities,
      ages,
      lifetimes,
      linePositions,
      activeIndices,
    };
  }, []);

  // Reset particles off-screen when toggled off so re-enabling starts clean
  useEffect(() => {
    if (!cursorEffectEnabled) {
      hasPrevEmitPosRef.current = false;
      lastMoveTickRef.current = mouseRef.current.moveTick;
      for (let i = 0; i < MAX_CURSOR_PARTICLES; i++) {
        pool.positions[i * 3 + 2] = 9999;
        pool.ages[i] = 10;
      }
      for (let l = 0; l < MAX_CURSOR_LINES; l++) {
        pool.linePositions[l * 6 + 2] = 9999;
        pool.linePositions[l * 6 + 5] = 9999;
      }
    }
  }, [cursorEffectEnabled, mouseRef, pool]);

  useFrame((state, delta) => {
    if (isMobile || prefersReducedMotion || !cursorEffectEnabled) return;

    const dt = Math.min(delta, 0.05);
    const cam = state.camera;

    // 1. Check if mouse moved since last frame and emit a particle burst at cursor 3D position
    if (mouseRef.current.moveTick !== lastMoveTickRef.current) {
      lastMoveTickRef.current = mouseRef.current.moveTick;

      // Convert normalized screen coordinates (x in [-1,1], y in [-1,1] top-down) to Three.js NDC
      const ndcX = mouseRef.current.x;
      const ndcY = -mouseRef.current.y;

      _rayPoint.set(ndcX, ndcY, 0.5).unproject(cam);
      _rayDir.copy(_rayPoint).sub(cam.position).normalize();
      // Place emission plane 3.5 units directly in front of the camera
      _emitWorldPos.copy(cam.position).addScaledVector(_rayDir, 3.5);

      if (!hasPrevEmitPosRef.current) {
        _prevEmitWorldPos.copy(_emitWorldPos);
        hasPrevEmitPosRef.current = true;
      }

      const moveDx = _emitWorldPos.x - _prevEmitWorldPos.x;
      const moveDy = _emitWorldPos.y - _prevEmitWorldPos.y;
      const moveDz = _emitWorldPos.z - _prevEmitWorldPos.z;

      const burstCount = 6;
      for (let b = 0; b < burstCount; b++) {
        const idx = spawnCursorRef.current;
        spawnCursorRef.current = (spawnCursorRef.current + 1) % MAX_CURSOR_PARTICLES;
        const i3 = idx * 3;

        const lerpFactor = (b + 1) / burstCount;
        const jitterX = (Math.random() - 0.5) * 0.06;
        const jitterY = (Math.random() - 0.5) * 0.06;
        const jitterZ = (Math.random() - 0.5) * 0.06;

        pool.positions[i3] = _prevEmitWorldPos.x + moveDx * lerpFactor + jitterX;
        pool.positions[i3 + 1] = _prevEmitWorldPos.y + moveDy * lerpFactor + jitterY;
        pool.positions[i3 + 2] = _prevEmitWorldPos.z + moveDz * lerpFactor + jitterZ;

        // Radial 3D burst velocity + slight inheritance of cursor motion
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 0.45 + Math.random() * 0.95;

        pool.velocities[i3] =
          Math.sin(phi) * Math.cos(theta) * speed + moveDx * 3.2;
        pool.velocities[i3 + 1] =
          Math.sin(phi) * Math.sin(theta) * speed + moveDy * 3.2 + 0.15;
        pool.velocities[i3 + 2] =
          Math.cos(phi) * speed * 0.55 + moveDz * 2.0;

        pool.ages[idx] = 0;
        pool.lifetimes[idx] = 0.55 + Math.random() * 0.45;

        // Pick color from MobiFone palette (mostly blue/cyan/navy, 12% red spark)
        const paletteColor =
          Math.random() < 0.12
            ? BURST_PALETTE[4]
            : BURST_PALETTE[idx % 4];
        pool.baseColors[i3] = paletteColor.r;
        pool.baseColors[i3 + 1] = paletteColor.g;
        pool.baseColors[i3 + 2] = paletteColor.b;

        pool.colors[i3] = paletteColor.r;
        pool.colors[i3 + 1] = paletteColor.g;
        pool.colors[i3 + 2] = paletteColor.b;
      }

      _prevEmitWorldPos.copy(_emitWorldPos);
    }

    // 2. Simulate active burst particles & fade out smoothly
    let activeCount = 0;
    for (let i = 0; i < MAX_CURSOR_PARTICLES; i++) {
      const age = pool.ages[i];
      const life = pool.lifetimes[i];
      if (age < life) {
        const nextAge = age + dt;
        pool.ages[i] = nextAge;
        const i3 = i * 3;

        if (nextAge >= life) {
          // Park expired particle off-screen
          pool.positions[i3 + 2] = 9999;
        } else {
          // Apply gentle air drag & update position
          pool.velocities[i3] *= 0.95;
          pool.velocities[i3 + 1] = pool.velocities[i3 + 1] * 0.95 + 0.12 * dt;
          pool.velocities[i3 + 2] *= 0.95;

          pool.positions[i3] += pool.velocities[i3] * dt;
          pool.positions[i3 + 1] += pool.velocities[i3 + 1] * dt;
          pool.positions[i3 + 2] += pool.velocities[i3 + 2] * dt;

          // Smoothly fade color into the bright background as particle ages
          const lifeRatio = nextAge / life;
          const fade = Math.pow(lifeRatio, 1.4);
          _tempBurstColor.setRGB(
            pool.baseColors[i3],
            pool.baseColors[i3 + 1],
            pool.baseColors[i3 + 2]
          );
          _tempBurstColor.lerp(_fadeBgColor, fade);

          pool.colors[i3] = _tempBurstColor.r;
          pool.colors[i3 + 1] = _tempBurstColor.g;
          pool.colors[i3 + 2] = _tempBurstColor.b;

          if (lifeRatio < 0.72 && activeCount < 48) {
            pool.activeIndices[activeCount] = i;
            activeCount++;
          }
        }
      }
    }

    // 3. Connect nearby fresh burst particles with subtle telecom spark filaments
    let lineCount = 0;
    for (let a = 0; a < activeCount && lineCount < MAX_CURSOR_LINES; a++) {
      const idxA = pool.activeIndices[a] * 3;
      const ax = pool.positions[idxA];
      const ay = pool.positions[idxA + 1];
      const az = pool.positions[idxA + 2];

      for (let b = a + 1; b < activeCount && lineCount < MAX_CURSOR_LINES; b++) {
        const idxB = pool.activeIndices[b] * 3;
        const dx = ax - pool.positions[idxB];
        const dy = ay - pool.positions[idxB + 1];
        const dz = az - pool.positions[idxB + 2];
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < 0.14) {
          const lOffset = lineCount * 6;
          pool.linePositions[lOffset] = ax;
          pool.linePositions[lOffset + 1] = ay;
          pool.linePositions[lOffset + 2] = az;
          pool.linePositions[lOffset + 3] = pool.positions[idxB];
          pool.linePositions[lOffset + 4] = pool.positions[idxB + 1];
          pool.linePositions[lOffset + 5] = pool.positions[idxB + 2];
          lineCount++;
        }
      }
    }

    // Zero out unused line segments
    for (let l = lineCount; l < MAX_CURSOR_LINES; l++) {
      const lOffset = l * 6;
      pool.linePositions[lOffset] = 0;
      pool.linePositions[lOffset + 1] = 0;
      pool.linePositions[lOffset + 2] = 9999;
      pool.linePositions[lOffset + 3] = 0;
      pool.linePositions[lOffset + 4] = 0;
      pool.linePositions[lOffset + 5] = 9999;
    }

    if (pointsRef.current) {
      const posAttr = pointsRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const colAttr = pointsRef.current.geometry.attributes
        .color as THREE.BufferAttribute;
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }

    if (linesRef.current) {
      const linePosAttr = linesRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      linePosAttr.needsUpdate = true;
    }
  });

  if (isMobile || prefersReducedMotion || !cursorEffectEnabled) return null;

  return (
    <group>
      <points ref={pointsRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[pool.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[pool.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.095}
          vertexColors
          map={dotTexture}
          transparent
          opacity={0.92}
          alphaTest={0.05}
          depthWrite={false}
          blending={THREE.NormalBlending}
          sizeAttenuation
        />
      </points>

      <lineSegments ref={linesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[pool.linePositions, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#0B5CD5"
          transparent
          opacity={0.36}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}

// ============================================================================
// MASTER SCENE & CAMERA SPLINE CONTROLLER
// ============================================================================
function MasterBackgroundWorld({
  isMobile,
  prefersReducedMotion,
  cursorEffectEnabled,
  scrollRef,
  mouseRef,
}: {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  cursorEffectEnabled: boolean;
  scrollRef: React.MutableRefObject<{ progress: number }>;
  mouseRef: React.MutableRefObject<MouseState>;
}) {
  const { camera, scene, invalidate } = useThree();
  const worldTiltRef = useRef<THREE.Group>(null);
  const dotTexture = useMemo(() => createCrispDotTexture(), []);

  useEffect(() => {
    return () => {
      dotTexture.dispose();
    };
  }, [dotTexture]);

  // Ensure a crisp static frame is rendered when switching into reduced-motion 'demand' mode
  useEffect(() => {
    invalidate();
  }, [prefersReducedMotion, invalidate]);

  // Camera position spline curve & lookAt target spline curve through all 5 zones
  const { camCurve, lookCurve } = useMemo(() => {
    const camPts = [
      new THREE.Vector3(0, 0, 6.2),         // 0.00: Hero (Globe)
      new THREE.Vector3(0.3, -7.5, 3.8),    // 0.22: Smart Cloud (Server Blocks)
      new THREE.Vector3(-0.3, -15.2, 2.8),  // 0.40: Categories (Connected Mesh)
      new THREE.Vector3(-1.3, -23.2, 1.4),  // 0.54: Pillar 01 Cluster
      new THREE.Vector3(1.3, -26.4, 1.4),   // 0.64: Pillar 02 Cluster
      new THREE.Vector3(-1.3, -29.6, 1.4),  // 0.74: Pillar 03 Cluster
      new THREE.Vector3(1.3, -32.8, 1.4),   // 0.84: Pillar 04 Cluster
      new THREE.Vector3(0, -39.5, 3.2),     // 1.00: CTA (Converging Core)
    ];

    const lookPts = [
      new THREE.Vector3(0, 0, 0),            // Hero
      new THREE.Vector3(0, -7.5, -2.4),      // Smart Cloud
      new THREE.Vector3(0, -15.2, -3.5),     // Categories
      new THREE.Vector3(-2.1, -23.2, -4.2),  // Pillar 01
      new THREE.Vector3(2.1, -26.4, -4.2),   // Pillar 02
      new THREE.Vector3(-2.1, -29.6, -4.2),  // Pillar 03
      new THREE.Vector3(2.1, -32.8, -4.2),   // Pillar 04
      new THREE.Vector3(0, -39.5, -3.2),     // CTA
    ];

    return {
      camCurve: new THREE.CatmullRomCurve3(camPts),
      lookCurve: new THREE.CatmullRomCurve3(lookPts),
    };
  }, []);

  const smoothedLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(() => {
    if (prefersReducedMotion) return;

    const rawProgress = THREE.MathUtils.clamp(scrollRef.current.progress, 0, 1);
    const shapedProgress = shapeScrollProgressForPillars(rawProgress);

    camCurve.getPointAt(shapedProgress, _camPos);
    lookCurve.getPointAt(shapedProgress, _lookPos);

    camera.position.lerp(_camPos, 0.08);
    smoothedLookAt.current.lerp(_lookPos, 0.08);
    camera.lookAt(smoothedLookAt.current);

    // Subtle mouse tilt on the entire world (max 3 degrees = ~0.05236 radians)
    if (worldTiltRef.current && !isMobile) {
      const maxTiltRad = THREE.MathUtils.degToRad(3);
      const targetRotX = mouseRef.current.y * maxTiltRad;
      const targetRotY = mouseRef.current.x * maxTiltRad;
      worldTiltRef.current.rotation.x = THREE.MathUtils.lerp(
        worldTiltRef.current.rotation.x,
        targetRotX,
        0.06
      );
      worldTiltRef.current.rotation.y = THREE.MathUtils.lerp(
        worldTiltRef.current.rotation.y,
        targetRotY,
        0.06
      );
    }

    // Dynamically shift scene fog color by section (Bright at Hero -> Light Navy at 4 Pillars -> Soft Blue at CTA)
    if (scene.fog && scene.fog instanceof THREE.Fog) {
      if (rawProgress < 0.35) {
        _targetFogColor.copy(_colorWhiteBlue).lerp(_colorSkyWash, rawProgress / 0.35);
      } else if (rawProgress < 0.84) {
        // 4 Pillars zone: transition to light navy-blue atmosphere
        const pillarBlend = Math.sin(((rawProgress - 0.35) / 0.49) * Math.PI);
        _targetFogColor.copy(_colorSkyWash).lerp(_colorLightNavy, pillarBlend);
      } else {
        _targetFogColor.copy(_colorCtaBlue);
      }
      scene.fog.color.lerp(_targetFogColor, 0.06);
    }
  });

  return (
    <>
      <group ref={worldTiltRef}>
        <HeroGlobeZone
          isMobile={isMobile}
          reducedMotion={prefersReducedMotion}
          dotTexture={dotTexture}
        />
        <SmartCloudWireframeZone reducedMotion={prefersReducedMotion} />
        <CategoryNetworkMeshZone
          dotTexture={dotTexture}
          reducedMotion={prefersReducedMotion}
        />
        <FourPillarsClustersZone
          dotTexture={dotTexture}
          reducedMotion={prefersReducedMotion}
        />
        <CTAConvergenceZone
          dotTexture={dotTexture}
          reducedMotion={prefersReducedMotion}
          scrollRef={scrollRef}
        />
        <FloatingGlassBlocks reducedMotion={prefersReducedMotion} />
        <ParallaxParticleLayers
          isMobile={isMobile}
          reducedMotion={prefersReducedMotion}
          dotTexture={dotTexture}
          scrollRef={scrollRef}
        />
      </group>

      {/* Interactive 3D Cursor Particle Burst in Camera World Space */}
      <CursorParticleBurst
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
        cursorEffectEnabled={cursorEffectEnabled}
        dotTexture={dotTexture}
        mouseRef={mouseRef}
      />
    </>
  );
}

export function BackgroundSceneFallback() {
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#FFFFFF] via-[#F0F7FF] to-[#EAF3FF]"
      aria-hidden="true"
    />
  );
}

export default function BackgroundScene3D({
  cursorEffectEnabled: propCursorEffectEnabled,
  isHomePage = false,
}: {
  cursorEffectEnabled?: boolean;
  isHomePage?: boolean;
}) {
  const {
    effectiveReducedMotion,
    effectiveCursorEffectEnabled,
  } = useMotionPreference();

  const resolvedCursorEnabled =
    propCursorEffectEnabled !== undefined
      ? propCursorEffectEnabled && !effectiveReducedMotion
      : effectiveCursorEffectEnabled;

  const [webglSupported, setWebglSupported] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);

  const backdropRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef({ progress: 0 });
  const mouseRef = useRef<MouseState>({ x: 0, y: 0, moveTick: 0 });
  const reducedMotionRef = useRef(effectiveReducedMotion);

  useEffect(() => {
    reducedMotionRef.current = effectiveReducedMotion;
  }, [effectiveReducedMotion]);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
      if (!gl) {
        setWebglSupported(false);
      }
    } catch {
      setWebglSupported(false);
    }

    const mqMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)');

    const updateDeviceFlags = () => {
      setIsMobile(mqMobile.matches);
    };
    updateDeviceFlags();

    mqMobile.addEventListener('change', updateDeviceFlags);

    const handleVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleMouseMove = (e: MouseEvent) => {
      if (mqMobile.matches || reducedMotionRef.current) return;
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouseRef.current.x = x;
      mouseRef.current.y = y;
      mouseRef.current.moveTick += 1;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Bind scroll progress via GSAP ScrollTrigger (scrub: 1, synced with Lenis)
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      onUpdate: (self) => {
        scrollRef.current.progress = self.progress;

        // Dynamically shift backdrop tint by section:
        // Bright white/light-blue at Hero (0..0.38) -> Soft light navy-blue at 4 Pillars (0.48..0.84) -> Ice blue at CTA
        if (backdropRef.current) {
          const p = self.progress;
          const pillarIntensity =
            p > 0.42 && p < 0.88
              ? Math.sin(((p - 0.42) / 0.46) * Math.PI)
              : 0;
          backdropRef.current.style.opacity = String(
            THREE.MathUtils.clamp(pillarIntensity * 0.92, 0, 0.92)
          );
        }
      },
    });

    const resizeObserver = new ResizeObserver(() => {
      ScrollTrigger.refresh();
    });
    resizeObserver.observe(document.body);

    return () => {
      resizeObserver.disconnect();
      trigger.kill();
      mqMobile.removeEventListener('change', updateDeviceFlags);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  if (!webglSupported) {
    return <BackgroundSceneFallback />;
  }

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Base Bright Hero Gradient (#FFFFFF to #EAF3FF) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FFFFFF] via-[#F2F8FF] to-[#EAF3FF]" />

      {/* Dynamic Section Atmosphere Layer: Soft Light-Navy Wash in the 4 Pillars Section */}
      <div
        ref={backdropRef}
        className="absolute inset-0 transition-opacity duration-300 opacity-0 bg-gradient-to-b from-[#DCE9FA] via-[#C6DAF4] to-[#DAE8FA]"
      />

      <div
        className={`absolute -inset-4 pointer-events-none ${
          isHomePage && isTabVisible && !effectiveReducedMotion ? 'animate-globe-float' : ''
        }`}
      >
        <Canvas
          dpr={[1, 1.5]}
          frameloop={isTabVisible && !effectiveReducedMotion ? 'always' : 'demand'}
          camera={{ position: [0, 0, 6.2], fov: 44, near: 0.1, far: 45 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          style={{
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          {/* White-Blue / Light-Navy Depth Fog */}
          <fog attach="fog" args={['#F2F8FF', 6, 22]} />

          <ambientLight intensity={1.15} />
          <directionalLight position={[5, 8, 6]} intensity={1.4} color="#FFFFFF" />
          <directionalLight position={[-5, -4, 4]} intensity={0.65} color="#0B5CD5" />

          <MasterBackgroundWorld
            isMobile={isMobile}
            prefersReducedMotion={effectiveReducedMotion}
            cursorEffectEnabled={resolvedCursorEnabled}
            scrollRef={scrollRef}
            mouseRef={mouseRef}
          />
        </Canvas>
      </div>
    </div>
  );
}
