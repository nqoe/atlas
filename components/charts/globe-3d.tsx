"use client"

import React, { useRef, useMemo, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Stars, Html } from "@react-three/drei"
import * as THREE from "three"
import { cn } from "@/lib/utils"

interface City {
  name: string
  lat: number
  lng: number
  description?: string
}

interface Globe3DProps {
  cities?: City[]
  activeCity?: string
  onCitySelect?: (city: string) => void
}

const DEFAULT_CITIES: City[] = [
  { name: "louisville", lat: 38.2527, lng: -85.7585, description: "Louisville, KY" },
  { name: "hendersonville", lat: 36.3048, lng: -86.6200, description: "Hendersonville, TN" },
  { name: "richmond", lat: 37.5407, lng: -77.4360, description: "Richmond, VA" },
]

function latLngToVector3(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)
  return new THREE.Vector3(x, y, z)
}

const CityMarker = ({ 
  city, 
  radius, 
  isActive, 
  onClick 
}: { 
  city: City
  radius: number
  isActive: boolean
  onClick: () => void 
}) => {
  const position = useMemo(() => latLngToVector3(city.lat, city.lng, radius), [city, radius])
  const [hovered, setHovered] = useState(false)

  return (
    <group position={position}>
      <mesh 
        onClick={(e) => { e.stopPropagation(); onClick() }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[isActive ? 0.08 : 0.05, 16, 16]} />
        <meshStandardMaterial 
          color={isActive ? "#3b82f6" : hovered ? "#60a5fa" : "#ffffff"} 
          emissive={isActive ? "#3b82f6" : "#000000"}
          emissiveIntensity={isActive ? 2 : 0}
        />
      </mesh>
      {(hovered || isActive) && (
        <Html distanceFactor={10}>
          <div className={cn(
            "px-2 py-1 rounded text-xs whitespace-nowrap transition-all",
            isActive ? "bg-primary text-primary-foreground font-bold" : "bg-black/80 text-white"
          )}>
            {city.name.charAt(0).toUpperCase() + city.name.slice(1)}
          </div>
        </Html>
      )}
    </group>
  )
}

const Globe = ({ cities = DEFAULT_CITIES, activeCity, onCitySelect }: Globe3DProps) => {
  const globeRef = useRef<THREE.Mesh>(null)
  const radius = 2

  useFrame((state) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += 0.001
    }
  })

  // Target rotation logic could go here to auto-rotate to active city

  return (
    <group>
      {/* Base Globe Sphere */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhysicalMaterial 
          color="#1e1e2e" // Dark blue-ish gray
          roughness={0.7}
          metalness={0.1}
          transparent
          opacity={0.9}
        />
      </mesh>
      
      {/* Wireframe overlay for "tech" look */}
      <mesh>
        <sphereGeometry args={[radius + 0.01, 32, 32]} />
        <meshBasicMaterial 
          color="#3b82f6" 
          wireframe 
          transparent 
          opacity={0.1} 
        />
      </mesh>

      {/* City Markers */}
      <group rotation={[0, 0, 0]}> 
        {/* Note: We need to apply the same rotation as the globe if we want them to stick, 
            OR we put them INSIDE the globe mesh group. 
            However, latLngToVector3 gives absolute positions on the sphere surface.
            If the sphere rotates, the markers should rotate with it.
            So markers should be children of the rotating mesh OR we rotate the group.
        */}
         {/* Actually, let's put markers in a group that rotates with the globe or just let the camera move.
             For a rotating globe, markers need to be children of the rotating object.
         */}
      </group>
    </group>
  )
}

// Fixed Globe with Markers that rotates
const RotatingGlobe = ({ cities = DEFAULT_CITIES, activeCity, onCitySelect }: Globe3DProps) => {
  const groupRef = useRef<THREE.Group>(null)
  const radius = 2

  useFrame(() => {
    if (groupRef.current) {
        // Slow auto-rotation
       groupRef.current.rotation.y += 0.0005
    }
  })

  return (
    <group ref={groupRef}>
       <mesh>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhysicalMaterial 
          color="#0f172a" 
          roughness={0.6}
          metalness={0.2}
        />
      </mesh>
       <mesh>
        <sphereGeometry args={[radius + 0.02, 24, 24]} />
        <meshBasicMaterial 
          color="#1e293b" 
          wireframe 
          transparent 
          opacity={0.3} 
        />
      </mesh>
      
      {cities.map((city) => (
        <CityMarker 
          key={city.name} 
          city={city} 
          radius={radius} 
          isActive={activeCity === city.name}
          onClick={() => onCitySelect && onCitySelect(city.name)}
        />
      ))}
    </group>
  )
}

export function Globe3D(props: Globe3DProps) {
  return (
    <div className="w-full h-full min-h-[400px] bg-slate-950 relative rounded-lg overflow-hidden">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <RotatingGlobe {...props} />
        <OrbitControls enableZoom={true} minDistance={3} maxDistance={10} autoRotate={false} />
      </Canvas>
      <div className="absolute bottom-4 left-4 text-white/50 text-xs">
        Click a city node to explore
      </div>
    </div>
  )
}

