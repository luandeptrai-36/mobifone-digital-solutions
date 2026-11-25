import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, Sparkles, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { useMotionPreference } from '../../context/MotionContext';

function createDotSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
    gradient.addColorStop(0.8, 'rgba(255, 255, 255, 0.35)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function generateFibonacciSpherePoints(count: number, radius: number) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phi = Math.PI * (3 - Math.sqrt(5));

  const colorPrimary = new THREE.Color('#0B5CD5'); // MobiFone Blue
  const colorNavy = new THREE.Color('#0A1F44');    // Deep Navy
  const colorRoyal = new THREE.Color('#1D4ED8');   // Royal Blue

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = phi * i;

    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;

    const jitter = 0.985 + ((i * 19) % 100) * 0.0003;
    positions[i * 3] = x * radius * jitter;
    positions[i * 3 + 1] = y * radius * jitter;
    positions[i * 3 + 2] = z * radius * jitter;

    const mixRatio = (y + 1) / 2;
    const c = colorPrimary.clone().lerp(colorNavy, mixRatio * 0.65);
    if (i % 6 === 0) {
      c.lerp(colorRoyal, 0.6);
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  return { positions, colors };
}

interface ArcData {
  points: THREE.Vector3[];
  curve: THREE.QuadraticBezierCurve3;
  speed: number;
  offset: number;
  color: string;
}

function generateNetworkArcs(arcCount: number, radius: number): ArcData[] {
  const arcs: ArcData[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < arcCount; i++) {
    const t1 = i / arcCount;
    const inc1 = Math.acos(1 - 2 * t1);
    const az1 = (2 * Math.PI * i) / goldenRatio;

    const t2 = ((i * 7 + 3) % arcCount) / arcCount;
    const inc2 = Math.acos(1 - 2 * t2);
    const az2 = (2 * Math.PI * ((i * 7 + 3) % arcCount)) / goldenRatio;

    const start = new THREE.Vector3().setFromSphericalCoords(radius, inc1, az1);
    const end = new THREE.Vector3().setFromSphericalCoords(radius, inc2, az2);

    const mid = start.clone().add(end).multiplyScalar(0.5);
    const distance = start.distanceTo(end);
    mid.normalize().multiplyScalar(radius + distance * 0.34);

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const points = curve.getPoints(36);

    arcs.push({
      points,
      curve,
      speed: 0.22 + (i % 5) * 0.06,
      offset: (i * 0.37) % 1,
      color: i % 3 === 0 ? '#0A1F44' : i % 2 === 0 ? '#0B5CD5' : '#0284C7',
    });
  }

  return arcs;
}

function TelecomGlobe({
  isMobile,
  prefersReducedMotion,
  mousePos,
}: {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const globeSpinRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const pointCount = isMobile ? 520 : 1150;
  const arcCount = isMobile ? 10 : 20;
  const globeRadius = 2.25;

  const dotTexture = useMemo(() => createDotSpriteTexture(), []);
  const { positions, colors } = useMemo(
    () => generateFibonacciSpherePoints(pointCount, globeRadius),
    [pointCount, globeRadius]
  );
  const arcs = useMemo(
    () => generateNetworkArcs(arcCount, globeRadius),
    [arcCount, globeRadius]
  );

  useEffect(() => {
    return () => {
      dotTexture.dispose();
    };
  }, [dotTexture]);

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;

    if (globeSpinRef.current) {
      globeSpinRef.current.rotation.y += delta * 0.14;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.08;
    }

    if (rootGroupRef.current && !isMobile) {
      const targetX = mousePos.current.y * 0.22;
      const targetY = mousePos.current.x * 0.28;
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        targetX,
        0.05
      );
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetY,
        0.05
      );
    }

    const elapsed = state.clock.getElapsedTime();
    arcs.forEach((arc, idx) => {
      const mesh = pulseRefs.current[idx];
      if (mesh) {
        const t = (elapsed * arc.speed + arc.offset) % 1;
        arc.curve.getPoint(t, mesh.position);
      }
    });
  });

  return (
    <group ref={rootGroupRef} position={[isMobile ? 0 : 0.45, 0, 0]}>
      <group ref={globeSpinRef} rotation={[0.2, -0.4, 0.08]}>
        {/* Soft translucent inner core for depth on light background */}
        <Sphere args={[globeRadius * 0.96, 32, 32]}>
          <meshBasicMaterial
            color="#E2EEFF"
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </Sphere>

        {/* Subtle wireframe latitude/longitude grid */}
        <Sphere args={[globeRadius * 0.985, 24, 24]}>
          <meshBasicMaterial
            color="#0B5CD5"
            wireframe
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </Sphere>

        {/* Blue & Navy Dot Matrix Globe Surface */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[colors, 3]}
            />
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

        {/* Telecom Network Arcs & Data Packets */}
        {arcs.map((arc, idx) => (
          <group key={idx}>
            <Line
              points={arc.points}
              color={arc.color}
              lineWidth={isMobile ? 1.15 : 1.45}
              transparent
              opacity={0.48}
            />
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.044, 12, 12]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? '#0B5CD5' : '#0A1F44'}
              />
            </mesh>
          </group>
        ))}

        {/* Orbital Telecom Rings */}
        <mesh ref={outerRingRef} rotation={[Math.PI / 2.2, 0.25, 0]}>
          <torusGeometry args={[globeRadius * 1.24, 0.007, 16, 120]} />
          <meshBasicMaterial
            color="#0B5CD5"
            transparent
            opacity={0.32}
          />
        </mesh>

        <mesh rotation={[Math.PI / 3.1, -0.45, 0.2]}>
          <torusGeometry args={[globeRadius * 1.38, 0.005, 16, 100]} />
          <meshBasicMaterial
            color="#0A1F44"
            transparent
            opacity={0.18}
          />
        </mesh>
      </group>

      {/* Subtle Floating Blue Particles */}
      <Sparkles
        count={isMobile ? 25 : 65}
        scale={7.2}
        size={isMobile ? 1.4 : 2.0}
        speed={prefersReducedMotion ? 0 : 0.25}
        opacity={0.45}
        color="#0B5CD5"
      />
    </group>
  );
}

export function HeroSceneFallback() {
  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden pointer-events-none animate-globe-float"
      aria-hidden="true"
    >
      <div className="w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full bg-gradient-to-tr from-[#0B5CD5]/15 via-[#38BDF8]/10 to-transparent blur-2xl border border-[#0B5CD5]/20 flex items-center justify-center">
        <div className="w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] rounded-full border border-dashed border-[#0B5CD5]/30 animate-spin [animation-duration:40s]" />
      </div>
    </div>
  );
}

export default function HeroScene3D() {
  const { effectiveReducedMotion } = useMotionPreference();
  const [webglSupported, setWebglSupported] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const mousePos = useRef({ x: 0, y: 0 });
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

    const updateFlags = () => {
      setIsMobile(mqMobile.matches);
    };
    updateFlags();

    mqMobile.addEventListener('change', updateFlags);

    const handleMouseMove = (e: MouseEvent) => {
      if (mqMobile.matches || reducedMotionRef.current) return;
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mousePos.current = { x, y };
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      mqMobile.removeEventListener('change', updateFlags);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  if (!webglSupported) {
    return <HeroSceneFallback />;
  }

  return (
    <div
      className={`relative w-full h-full pointer-events-none select-none ${
        effectiveReducedMotion ? '' : 'animate-globe-float'
      }`}
      aria-hidden="true"
    >
      {/* Soft radial blue glow behind the 3D globe */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] rounded-full bg-[radial-gradient(circle,rgba(11,92,213,0.14)_0%,rgba(234,243,255,0.4)_50%,transparent_72%)] blur-2xl" />
      </div>

      <Canvas
        dpr={[1, 2]}
        frameloop={effectiveReducedMotion ? 'demand' : 'always'}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ pointerEvents: 'none' }}
      >
        <ambientLight intensity={1.0} />
        <TelecomGlobe
          isMobile={isMobile}
          prefersReducedMotion={effectiveReducedMotion}
          mousePos={mousePos}
        />
      </Canvas>
    </div>
  );
}
