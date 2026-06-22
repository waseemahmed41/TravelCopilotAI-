"use client";

import React, { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";

interface Destination {
  name: string;
  lat: number;
  lon: number;
  color: string;
  info: string;
}

const DESTINATIONS: Destination[] = [
  { name: "New York", lat: 40.7128, lon: -74.0060, color: "#06b6d4", info: "New York, USA" },
  { name: "Switzerland", lat: 46.8182, lon: 8.2275, color: "#3b82f6", info: "Switzerland, Europe" },
  { name: "Paris", lat: 48.8566, lon: 2.3522, color: "#ec4899", info: "Paris, France" },
  { name: "Cairo", lat: 30.0444, lon: 31.2357, color: "#eab308", info: "Cairo, Egypt" },
  { name: "Dubai", lat: 25.2048, lon: 55.2708, color: "#f59e0b", info: "Dubai, UAE" },
  { name: "India", lat: 28.6139, lon: 77.2090, color: "#f97316", info: "New Delhi, India" },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503, color: "#a855f7", info: "Tokyo, Japan" },
  { name: "Bali", lat: -8.4095, lon: 115.1889, color: "#10b981", info: "Bali, Indonesia" },
  { name: "Sydney", lat: -33.8688, lon: 151.2093, color: "#f43f5e", info: "Sydney, Australia" }
];

const GLOBE_RADIUS = 2;

// Convert Lat/Lon to 3D Cartesian coordinates
function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

// Inner component for Globe logic and rotation
const EarthGlobe: React.FC = () => {
  const globeRef = useRef<THREE.Group>(null);
  const [hoveredDest, setHoveredDest] = useState<string | null>(null);

  // Load the earth texture map
  const earthTexture = useTexture("/earth.jpg");

  // Slow auto-rotation
  useFrame((state, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.05;
    }
  });

  // Create flight paths between consecutive destinations
  const flightPaths: THREE.Vector3[][] = [];
  for (let i = 0; i < DESTINATIONS.length; i++) {
    const start = DESTINATIONS[i];
    const end = DESTINATIONS[(i + 1) % DESTINATIONS.length];
    const startPos = latLonToVector3(start.lat, start.lon, GLOBE_RADIUS);
    const endPos = latLonToVector3(end.lat, end.lon, GLOBE_RADIUS);

    // Calculate control point for arch height
    const midPoint = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
    const distance = startPos.distanceTo(endPos);
    const midHeightFactor = 1 + (distance * 0.25);
    midPoint.normalize().multiplyScalar(GLOBE_RADIUS * midHeightFactor);

    // Create curve points
    const curve = new THREE.QuadraticBezierCurve3(startPos, midPoint, endPos);
    flightPaths.push(curve.getPoints(30));
  }

  return (
    <group ref={globeRef}>
      {/* Earth sphere base */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial
          map={earthTexture}
          roughness={0.7}
          metalness={0.15}
        />
      </mesh>

      {/* Grid overlay for futuristic wireframe aesthetic */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.005, 32, 32]} />
        <meshStandardMaterial
          color="#3b82f6"
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>

      {/* Flight paths */}
      {flightPaths.map((points, idx) => (
        <line key={`flight-${idx}`}>
          <bufferGeometry attach="geometry">
            <float32BufferAttribute
              attach="attributes-position"
              args={[new Float32Array(points.flatMap(p => [p.x, p.y, p.z])), 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial attach="material" color="#60a5fa" linewidth={1.5} opacity={0.4} transparent />
        </line>
      ))}

      {/* Floating markers */}
      {DESTINATIONS.map((dest, idx) => {
        const pos = latLonToVector3(dest.lat, dest.lon, GLOBE_RADIUS);
        return (
          <group key={`dest-${idx}`} position={pos}>
            {/* Glowing outer marker ring */}
            <mesh>
              <ringGeometry args={[0.04, 0.08, 16]} />
              <meshBasicMaterial color={dest.color} side={THREE.DoubleSide} transparent opacity={0.6} />
            </mesh>

            {/* Inner pin point */}
            <mesh>
              <sphereGeometry args={[0.03, 16, 16]} />
              <meshBasicMaterial color={dest.color} />
            </mesh>

            {/* Pulsing ring effect */}
            <mesh scale={[1.2, 1.2, 1.2]}>
              <ringGeometry args={[0.05, 0.1, 16]} />
              <meshBasicMaterial color={dest.color} side={THREE.DoubleSide} transparent opacity={0.2} />
            </mesh>

            {/* Floating label tag */}
            <Html distanceFactor={6} position={[0, 0.15, 0]} center>
              <div
                className="px-2 py-1 text-[9px] md:text-[10px] font-semibold text-white rounded-md shadow-lg select-none whitespace-nowrap cursor-pointer transition-all duration-300 transform hover:scale-115 flex items-center gap-1 border border-slate-700 bg-slate-900/90 backdrop-blur-sm"
                onMouseEnter={() => setHoveredDest(dest.name)}
                onMouseLeave={() => setHoveredDest(null)}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: dest.color }}></span>
                {dest.name}
                {hoveredDest === dest.name && (
                  <span className="text-[8px] text-slate-400 font-normal ml-1">({dest.info})</span>
                )}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

export const Globe: React.FC = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-slate-950 rounded-2xl border border-slate-800/80">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-t-purple-600 border-r-transparent border-slate-800 rounded-full animate-spin"></div>
          <span className="text-sm text-slate-500 font-medium animate-pulse">Initializing 3D Universe...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[400px] relative bg-slate-950 rounded-2xl overflow-hidden border border-slate-800/60 shadow-2xl">
      <Canvas camera={{ position: [0, 0, 4.5], fov: 60 }} shadows>
        <ambientLight intensity={0.8} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0.5} fade speed={1} />
        <Suspense fallback={null}>
          <EarthGlobe />
        </Suspense>
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>
      {/* Little instructions label overlay */}
      <div className="absolute bottom-3 right-3 bg-slate-900/60 backdrop-blur-md px-2 py-1 rounded-md text-[10px] text-slate-400 select-none border border-slate-800/80 pointer-events-none">
        Drag to rotate globe
      </div>
    </div>
  );
};

export default Globe;
