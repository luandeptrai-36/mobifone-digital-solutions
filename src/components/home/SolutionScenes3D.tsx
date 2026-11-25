import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useMotionPreference } from '../../context/MotionContext';

export type SolutionSceneType = 'cloud' | 'ai' | 'office' | 'security';

/**
 * Shared IntersectionObserver Viewport Canvas Wrapper:
 * - Each solution uses its own isolated <Canvas>
 * - Only mounts and renders the WebGL Canvas when the container is visible in the viewport
 * - Connects to the global MotionPreferenceContext to respect or override OS motion preference
 */
export const SolutionViewportCanvas: React.FC<{
  sceneType: SolutionSceneType;
  className?: string;
}> = ({ sceneType, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  const { effectiveReducedMotion } = useMotionPreference();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      {
        root: null,
        rootMargin: '80px 0px',
        threshold: 0.05,
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Subtle radial ambient glow behind the 3D miniature */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(11,92,213,0.12)_0%,rgba(234,243,255,0.35)_60%,transparent_100%)]" />

      {isInView && (
        <Canvas
          dpr={[1, 1.5]}
          frameloop={effectiveReducedMotion ? 'demand' : 'always'}
          camera={{ position: [0, 0.2, 4.4], fov: 38 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          style={{ pointerEvents: 'none' }}
        >
          <ambientLight intensity={1.15} />
          <directionalLight position={[4, 6, 5]} intensity={1.6} color="#FFFFFF" />
          <directionalLight position={[-4, -3, 3]} intensity={0.75} color="#38BDF8" />

          {sceneType === 'cloud' && (
            <SmartCloudNodesScene reducedMotion={effectiveReducedMotion} />
          )}
          {sceneType === 'ai' && (
            <AIVoiceEnergyOrbScene reducedMotion={effectiveReducedMotion} />
          )}
          {sceneType === 'security' && (
            <SOCCyberShieldRadarScene reducedMotion={effectiveReducedMotion} />
          )}
          {sceneType === 'office' && (
            <DigitalOfficeFrostedCardsScene reducedMotion={effectiveReducedMotion} />
          )}
        </Canvas>
      )}
    </div>
  );
};

// ============================================================================
// 1. SMART CLOUD: Floating Server Blocks + Data Beams Running Between Blocks
// ============================================================================
interface ServerNodeConfig {
  position: [number, number, number];
  phase: number;
  scale: number;
}

const SERVER_NODES: ServerNodeConfig[] = [
  { position: [-1.25, 0.32, 0.1], phase: 0, scale: 0.95 },
  { position: [1.25, 0.28, -0.1], phase: 2.1, scale: 0.95 },
  { position: [0, -0.52, 0.35], phase: 4.2, scale: 1.05 },
];

const SmartCloudNodesScene: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const rootRef = useRef<THREE.Group>(null);
  const blockRefs = useRef<(THREE.Group | null)[]>([]);
  const packetRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Precompute curved data pathways between the 3 floating server blocks
  const dataBeams = useMemo(() => {
    const pairs = [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 2],
    ];

    return pairs.map(([fromIdx, toIdx], i) => {
      const start = new THREE.Vector3(...SERVER_NODES[fromIdx].position);
      const end = new THREE.Vector3(...SERVER_NODES[toIdx].position);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += i % 2 === 0 ? 0.42 : -0.28;
      mid.z += i % 2 === 0 ? 0.25 : -0.2;

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const points = curve.getPoints(24);
      return {
        curve,
        points,
        speed: 0.55 + i * 0.14,
        offset: i * 0.25,
        color: i % 2 === 0 ? '#0B5CD5' : '#0284C7',
      };
    });
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (rootRef.current) {
      rootRef.current.rotation.y = Math.sin(t * 0.35) * 0.18;
    }

    SERVER_NODES.forEach((node, idx) => {
      const grp = blockRefs.current[idx];
      if (grp) {
        grp.position.y = node.position[1] + Math.sin(t * 1.6 + node.phase) * 0.11;
        grp.rotation.y = Math.sin(t * 0.7 + node.phase) * 0.12;
        grp.rotation.z = Math.cos(t * 0.6 + node.phase) * 0.04;
      }
    });

    dataBeams.forEach((beam, idx) => {
      const pkt = packetRefs.current[idx];
      if (pkt) {
        const progress = (t * beam.speed + beam.offset) % 1;
        beam.curve.getPoint(progress, pkt.position);
      }
    });
  });

  return (
    <group ref={rootRef}>
      {/* 3 Floating Server Rack Modules (each composed of 3 stacked blade tiers + LED strips) */}
      {SERVER_NODES.map((node, idx) => (
        <group
          key={idx}
          ref={(el) => {
            blockRefs.current[idx] = el;
          }}
          position={node.position}
          scale={node.scale}
        >
          {[-0.26, 0, 0.26].map((yOffset, bladeIdx) => (
            <group key={bladeIdx} position={[0, yOffset, 0]}>
              {/* Main Server Blade Chassis */}
              <RoundedBox args={[0.92, 0.19, 0.62]} radius={0.04} smoothness={2}>
                <meshStandardMaterial
                  color={bladeIdx === 1 ? '#0B5CD5' : '#0A1F44'}
                  metalness={0.35}
                  roughness={0.28}
                />
              </RoundedBox>

              {/* Glowing Front Telemetry Strip */}
              <mesh position={[-0.18, 0, 0.315]}>
                <boxGeometry args={[0.36, 0.04, 0.015]} />
                <meshBasicMaterial color="#38BDF8" />
              </mesh>

              {/* Status LEDs */}
              <mesh position={[0.26, 0, 0.315]}>
                <sphereGeometry args={[0.024, 8, 8]} />
                <meshBasicMaterial color="#10B981" />
              </mesh>
              <mesh position={[0.35, 0, 0.315]}>
                <sphereGeometry args={[0.024, 8, 8]} />
                <meshBasicMaterial color={idx === 2 && bladeIdx === 0 ? '#ED1B24' : '#38BDF8'} />
              </mesh>
            </group>
          ))}

          {/* Base Platform Glow Ring under each Server Block */}
          <mesh position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.46, 24]} />
            <meshBasicMaterial
              color="#0B5CD5"
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Fiber-Optic Data Beams & Running Data Pulses */}
      {dataBeams.map((beam, idx) => (
        <group key={idx}>
          <Line
            points={beam.points}
            color={beam.color}
            lineWidth={1.6}
            transparent
            opacity={0.45}
          />
          <mesh
            ref={(el) => {
              packetRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#0B5CD5' : '#00A3FF'} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ============================================================================
// 2. AI VOICEBOT: Energy Sphere Undulating with Simulated Acoustic Waves
// ============================================================================
const AIVoiceEnergyOrbScene: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const wireMeshRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.05, 3);
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(posAttr.array.length);
    base.set(posAttr.array);
    return { geometry: geo, basePositions: base };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const count = posAttr.count;

    // Simulated multi-band voice envelope
    const voiceEnvelope = 0.65 + 0.35 * Math.sin(t * 3.2) * Math.cos(t * 1.7);

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const bx = basePositions[ix];
      const by = basePositions[ix + 1];
      const bz = basePositions[ix + 2];

      const wave1 = Math.sin(bx * 3.8 + t * 4.2) * Math.cos(by * 3.8 + t * 3.4);
      const wave2 = Math.sin(bz * 5.0 - t * 5.1) * 0.5;
      const displacement = 1 + (wave1 * 0.12 + wave2 * 0.07) * voiceEnvelope;

      arr[ix] = bx * displacement;
      arr[ix + 1] = by * displacement;
      arr[ix + 2] = bz * displacement;
    }

    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.28;
      groupRef.current.rotation.x = Math.sin(t * 0.5) * 0.15;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.45;
      const s1 = 1 + Math.sin(t * 4) * 0.05 * voiceEnvelope;
      ring1Ref.current.scale.set(s1, s1, 1);
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.35;
      const s2 = 1 + Math.cos(t * 3.5) * 0.06 * voiceEnvelope;
      ring2Ref.current.scale.set(s2, s2, 1);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Inner High-Contrast Navy Core */}
      <mesh>
        <sphereGeometry args={[0.72, 24, 24]} />
        <meshStandardMaterial
          color="#0A1F44"
          roughness={0.25}
          metalness={0.4}
        />
      </mesh>

      {/* Undulating Acoustic Energy Surface */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          color="#0B5CD5"
          emissive="#0284C7"
          emissiveIntensity={0.28}
          roughness={0.2}
          metalness={0.3}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Crisp Acoustic Geodesic Wireframe Overlay */}
      <mesh ref={wireMeshRef} geometry={geometry} scale={1.015}>
        <meshBasicMaterial
          color="#0A1F44"
          wireframe
          transparent
          opacity={0.28}
        />
      </mesh>

      {/* Concentric Acoustic Harmonic Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[1.42, 0.014, 12, 64]} />
        <meshBasicMaterial color="#0B5CD5" transparent opacity={0.5} />
      </mesh>

      <mesh ref={ring2Ref} rotation={[Math.PI / 3.2, -0.35, 0.4]}>
        <torusGeometry args={[1.62, 0.01, 12, 64]} />
        <meshBasicMaterial color="#ED1B24" transparent opacity={0.42} />
      </mesh>
    </group>
  );
};

// ============================================================================
// 3. SOC CYBERSECURITY: 3D Shield with Scanning Radar Ring
// ============================================================================
const SOCCyberShieldRadarScene: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const shieldGroupRef = useRef<THREE.Group>(null);
  const radarSweepRef = useRef<THREE.Group>(null);

  const { outerShieldGeo, innerShieldGeo } = useMemo(() => {
    const createShieldShape = (s: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.95 * s);
      shape.lineTo(0.78 * s, 0.68 * s);
      shape.quadraticCurveTo(0.78 * s, -0.22 * s, 0, -0.98 * s);
      shape.quadraticCurveTo(-0.78 * s, -0.22 * s, -0.78 * s, 0.68 * s);
      shape.closePath();
      return shape;
    };

    const outer = new THREE.ExtrudeGeometry(createShieldShape(1), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    outer.center();

    const inner = new THREE.ExtrudeGeometry(createShieldShape(0.76), {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    inner.center();

    return { outerShieldGeo: outer, innerShieldGeo: inner };
  }, []);

  useEffect(() => {
    return () => {
      outerShieldGeo.dispose();
      innerShieldGeo.dispose();
    };
  }, [outerShieldGeo, innerShieldGeo]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (shieldGroupRef.current) {
      shieldGroupRef.current.position.y = Math.sin(t * 1.5) * 0.08;
      shieldGroupRef.current.rotation.y = Math.sin(t * 0.7) * 0.26;
    }

    if (radarSweepRef.current) {
      radarSweepRef.current.rotation.z = -t * 1.85;
    }
  });

  return (
    <group>
      {/* 3D Crest Shield */}
      <group ref={shieldGroupRef} position={[0, 0.08, 0]}>
        {/* Outer Armored Shield Frame */}
        <mesh geometry={outerShieldGeo}>
          <meshStandardMaterial
            color="#0A1F44"
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>

        {/* Inner MobiFone Blue Core Shield */}
        <mesh geometry={innerShieldGeo} position={[0, 0, 0.03]}>
          <meshStandardMaterial
            color="#0B5CD5"
            emissive="#0B5CD5"
            emissiveIntensity={0.2}
            metalness={0.35}
            roughness={0.22}
          />
        </mesh>

        {/* Center Security Check Emblem Pillar */}
        <mesh position={[0, 0.02, 0.15]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color="#38BDF8"
            metalness={0.2}
            roughness={0.15}
          />
        </mesh>
      </group>

      {/* Tilted Scanning Radar Rings */}
      <group position={[0, -0.15, 0]} rotation={[Math.PI / 2.5, 0, 0]}>
        {/* Outer & Inner Radar Perimeter Rings */}
        <mesh>
          <ringGeometry args={[1.42, 1.47, 48]} />
          <meshBasicMaterial
            color="#0B5CD5"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh>
          <ringGeometry args={[1.02, 1.05, 48]} />
          <meshBasicMaterial
            color="#0A1F44"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Rotating Radar Sweep Wedge */}
        <group ref={radarSweepRef}>
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[1.42, 28, 0, Math.PI / 2.8]} />
            <meshBasicMaterial
              color="#0B5CD5"
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <circleGeometry args={[1.42, 16, 0, 0.06]} />
            <meshBasicMaterial
              color="#0284C7"
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Verified Threat Telemetry Nodes on Radar Ring */}
        {[
          { pos: [1.15, 0.55, 0.02], color: '#10B981' },
          { pos: [-0.95, 0.78, 0.02], color: '#0B5CD5' },
          { pos: [0.35, -1.18, 0.02], color: '#ED1B24' },
        ].map((blip, i) => (
          <mesh key={i} position={blip.pos as [number, number, number]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshBasicMaterial color={blip.color} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ============================================================================
// 4. DIGITAL OFFICE: Floating & Gently Rotating Frosted-Glass Document Cards
// ============================================================================
interface DocCardConfig {
  position: [number, number, number];
  rotation: [number, number, number];
  phase: number;
  accentColor: string;
  scale: number;
}

const DOC_CARDS: DocCardConfig[] = [
  {
    position: [-0.85, 0.12, -0.25],
    rotation: [0.08, 0.28, -0.08],
    phase: 0,
    accentColor: '#0A1F44',
    scale: 0.92,
  },
  {
    position: [0.85, -0.08, -0.15],
    rotation: [0.06, -0.28, 0.07],
    phase: 2.1,
    accentColor: '#0284C7',
    scale: 0.92,
  },
  {
    position: [0, 0.04, 0.42],
    rotation: [-0.04, 0.05, 0],
    phase: 4.2,
    accentColor: '#0B5CD5',
    scale: 1.05,
  },
];

const DigitalOfficeFrostedCardsScene: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const cardRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    DOC_CARDS.forEach((cfg, idx) => {
      const grp = cardRefs.current[idx];
      if (grp) {
        grp.position.y = cfg.position[1] + Math.sin(t * 1.35 + cfg.phase) * 0.1;
        grp.rotation.y = cfg.rotation[1] + Math.sin(t * 0.8 + cfg.phase) * 0.14;
        grp.rotation.x = cfg.rotation[0] + Math.cos(t * 0.7 + cfg.phase) * 0.06;
      }
    });
  });

  return (
    <group>
      {DOC_CARDS.map((card, idx) => (
        <group
          key={idx}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          position={card.position}
          rotation={card.rotation}
          scale={card.scale}
        >
          {/* Frosted Glass Document Sheet */}
          <RoundedBox args={[1.18, 1.55, 0.06]} radius={0.06} smoothness={2}>
            <meshPhysicalMaterial
              color="#F4F9FF"
              roughness={0.18}
              metalness={0.08}
              clearcoat={0.8}
              transparent
              opacity={0.88}
            />
          </RoundedBox>

          {/* Thin Navy/Blue Frame Highlight */}
          <RoundedBox args={[1.21, 1.58, 0.04]} radius={0.06} smoothness={2}>
            <meshBasicMaterial
              color={card.accentColor}
              wireframe
              transparent
              opacity={0.22}
            />
          </RoundedBox>

          {/* Document Header Bar */}
          <mesh position={[-0.14, 0.52, 0.04]}>
            <boxGeometry args={[0.62, 0.1, 0.02]} />
            <meshBasicMaterial color={card.accentColor} />
          </mesh>

          {/* Document Text Line Bars */}
          {[0.26, 0.08, -0.1, -0.26].map((yPos, lineIdx) => (
            <mesh
              key={lineIdx}
              position={[lineIdx === 3 ? -0.15 : 0, yPos, 0.04]}
            >
              <boxGeometry
                args={[lineIdx === 3 ? 0.58 : 0.88, 0.055, 0.015]}
              />
              <meshBasicMaterial
                color="#475569"
                transparent
                opacity={lineIdx === 0 ? 0.65 : 0.38}
              />
            </mesh>
          ))}

          {/* Digital Signature Stamp / CeCA Verified Seal */}
          <group position={[0.28, -0.5, 0.045]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.025, 24]} />
              <meshBasicMaterial color={idx === 2 ? '#ED1B24' : '#10B981'} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <ringGeometry args={[0.11, 0.14, 24]} />
              <meshBasicMaterial color="#FFFFFF" side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

// ============================================================================
// 5. CATEGORY FLOATING 3D ICONS (Cloud, File, Shield) AROUND CATEGORY SECTION
// ============================================================================
const CATEGORY_ICON_ANCHORS: {
  type: 'cloud' | 'file' | 'shield';
  pos: [number, number, number];
  scale: number;
  phase: number;
}[] = [
  { type: 'cloud', pos: [-3.35, 0.62, 0.1], scale: 0.92, phase: 0.2 },
  { type: 'file', pos: [-0.25, -0.78, -0.15], scale: 0.85, phase: 1.7 },
  { type: 'shield', pos: [3.35, -0.58, 0.15], scale: 0.92, phase: 4.8 },
];

const CategoryIcons3DScene: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const iconRefs = useRef<(THREE.Group | null)[]>([]);

  const linkPoints = useMemo(() => {
    return CATEGORY_ICON_ANCHORS.map((item) => new THREE.Vector3(...item.pos));
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    CATEGORY_ICON_ANCHORS.forEach((item, idx) => {
      const grp = iconRefs.current[idx];
      if (grp) {
        grp.position.y = item.pos[1] + Math.sin(t * 1.35 + item.phase) * 0.18;
        grp.position.x = item.pos[0] + Math.cos(t * 0.8 + item.phase) * 0.07;
        grp.rotation.y = Math.sin(t * 0.7 + item.phase) * 0.45;
        grp.rotation.x = Math.cos(t * 0.55 + item.phase) * 0.16;
        grp.rotation.z = Math.sin(t * 0.45 + item.phase) * 0.08;
      }
    });
  });

  return (
    <group>
      {/* Subtle Connecting Path Across the Category 3D Icons */}
      <Line
        points={linkPoints}
        color="#0B5CD5"
        lineWidth={1.2}
        transparent
        opacity={0.28}
      />

      {CATEGORY_ICON_ANCHORS.map((item, idx) => (
        <group
          key={item.type}
          ref={(el) => {
            iconRefs.current[idx] = el;
          }}
          position={item.pos}
          scale={item.scale}
        >
          {item.type === 'cloud' && (
            <group>
              <RoundedBox args={[0.82, 0.28, 0.36]} position={[0, -0.1, 0]} radius={0.12} smoothness={2}>
                <meshPhysicalMaterial
                  color="#CFE5FF"
                  roughness={0.14}
                  metalness={0.08}
                  clearcoat={0.9}
                  transparent
                  opacity={0.78}
                />
              </RoundedBox>
              <mesh position={[-0.04, 0.08, 0]}>
                <sphereGeometry args={[0.28, 16, 16]} />
                <meshPhysicalMaterial
                  color="#DCEBFF"
                  roughness={0.14}
                  metalness={0.08}
                  clearcoat={0.9}
                  transparent
                  opacity={0.82}
                />
              </mesh>
              <mesh position={[-0.26, -0.02, 0.02]}>
                <sphereGeometry args={[0.21, 14, 14]} />
                <meshPhysicalMaterial color="#B8D8FF" roughness={0.18} transparent opacity={0.76} />
              </mesh>
              <mesh position={[0.24, -0.03, 0.02]}>
                <sphereGeometry args={[0.19, 14, 14]} />
                <meshPhysicalMaterial color="#B8D8FF" roughness={0.18} transparent opacity={0.76} />
              </mesh>
              <mesh position={[-0.04, 0.08, 0]}>
                <sphereGeometry args={[0.31, 10, 10]} />
                <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.42} />
              </mesh>
              <mesh rotation={[Math.PI / 2.3, 0.25, 0]}>
                <torusGeometry args={[0.56, 0.012, 8, 40]} />
                <meshBasicMaterial color="#0B5CD5" transparent opacity={0.55} />
              </mesh>
            </group>
          )}

          {item.type === 'file' && (
            <group>
              <RoundedBox args={[0.58, 0.76, 0.08]} radius={0.05} smoothness={2}>
                <meshPhysicalMaterial
                  color="#D6E8FF"
                  roughness={0.14}
                  metalness={0.06}
                  clearcoat={0.9}
                  transparent
                  opacity={0.76}
                />
              </RoundedBox>
              <mesh>
                <boxGeometry args={[0.59, 0.77, 0.085]} />
                <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.44} />
              </mesh>
              <mesh position={[-0.05, 0.21, 0.046]}>
                <boxGeometry args={[0.28, 0.04, 0.015]} />
                <meshBasicMaterial color="#0A1F44" transparent opacity={0.78} />
              </mesh>
              <mesh position={[0, 0.08, 0.046]}>
                <boxGeometry args={[0.38, 0.032, 0.015]} />
                <meshBasicMaterial color="#0B5CD5" transparent opacity={0.68} />
              </mesh>
              <mesh position={[0, -0.04, 0.046]}>
                <boxGeometry args={[0.38, 0.032, 0.015]} />
                <meshBasicMaterial color="#0B5CD5" transparent opacity={0.58} />
              </mesh>
              <mesh position={[0.14, -0.22, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.022, 18]} />
                <meshBasicMaterial color="#0B5CD5" transparent opacity={0.85} />
              </mesh>
            </group>
          )}

          {item.type === 'shield' && (
            <group>
              <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.92, 1, 1.12]}>
                <cylinderGeometry args={[0.42, 0.42, 0.1, 6]} />
                <meshPhysicalMaterial
                  color="#C7E0FF"
                  roughness={0.16}
                  metalness={0.12}
                  clearcoat={0.9}
                  transparent
                  opacity={0.76}
                />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.95, 1.02, 1.15]}>
                <cylinderGeometry args={[0.43, 0.43, 0.11, 6]} />
                <meshBasicMaterial color="#0A1F44" wireframe transparent opacity={0.48} />
              </mesh>
              <mesh position={[0, 0, 0.08]}>
                <octahedronGeometry args={[0.19, 0]} />
                <meshBasicMaterial color="#0B5CD5" wireframe transparent opacity={0.78} />
              </mesh>
              <mesh rotation={[0.5, 0.3, 0]}>
                <torusGeometry args={[0.55, 0.012, 8, 40]} />
                <meshBasicMaterial color="#0284C7" transparent opacity={0.55} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
};

export const CategoryFloatingIconsBackdrop: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  const { effectiveReducedMotion } = useMotionPreference();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      {
        root: null,
        rootMargin: '120px 0px',
        threshold: 0.02,
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {isInView && (
        <Canvas
          dpr={[1, 1.5]}
          frameloop={effectiveReducedMotion ? 'demand' : 'always'}
          camera={{ position: [0, 0, 4.6], fov: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          style={{ pointerEvents: 'none' }}
        >
          <ambientLight intensity={1.2} />
          <directionalLight position={[4, 6, 5]} intensity={1.5} color="#FFFFFF" />
          <directionalLight position={[-4, -3, 3]} intensity={0.7} color="#0B5CD5" />
          <CategoryIcons3DScene reducedMotion={effectiveReducedMotion} />
        </Canvas>
      )}
    </div>
  );
};

