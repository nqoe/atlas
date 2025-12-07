"use client"

import React, { useRef, useMemo, useEffect, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Text, Html, Stars } from "@react-three/drei"
import * as THREE from "three"
import * as d3 from "d3"

interface Node {
  id: string
  group: number
  name: string
  val: number
}

interface Link {
  source: string | Node
  target: string | Node
  value: number
}

interface Network3DProps {
  data: {
    nodes: Node[]
    links: Link[]
  }
}

const NetworkGraph = ({ data }: Network3DProps) => {
  const [nodes, setNodes] = useState<Node[]>([])
  const [links, setLinks] = useState<Link[]>([])
  
  // Create force simulation
  useEffect(() => {
    const nodesCopy = data.nodes.map(d => ({ ...d })) as any[]
    const linksCopy = data.links.map(d => ({ ...d })) as any[]

    const simulation = d3.forceSimulation(nodesCopy)
      .force("link", d3.forceLink(linksCopy).id((d: any) => d.id).distance(50))
      .force("charge", d3.forceManyBody().strength(-300)) // Increased repulsion
      .force("center", d3.forceCenter(0, 0))
      .force("collide", d3.forceCollide(5)) // Prevent overlap
    
    simulation.on("tick", () => {
      setNodes([...nodesCopy])
      setLinks([...linksCopy])
    })

    return () => simulation.stop()
  }, [data])

  return (
    <group>
      {/* Links */}
      {links.map((link: any, i) => {
        if (!link.source.x || !link.target.x) return null
        
        const scale = 0.05
        const start = new THREE.Vector3(link.source.x * scale, link.source.y * scale, 0)
        const end = new THREE.Vector3(link.target.x * scale, link.target.y * scale, 0)
        
        const points = [start, end]
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)
        
        return (
            <line key={i} geometry={lineGeometry}>
                <lineBasicMaterial attach="material" color="#ffffff" opacity={0.15} transparent />
            </line>
        )
      })}

      {/* Nodes */}
      {nodes.map((node: any, i) => {
        const scale = 0.05
        const color = node.group === 1 ? "#3b82f6" : node.group === 2 ? "#22c55e" : "#eab308"
        
        return (
          <group key={i} position={[node.x * scale, node.y * scale, 0]}>
            <mesh 
                onPointerOver={() => document.body.style.cursor = 'pointer'}
                onPointerOut={() => document.body.style.cursor = 'auto'}
            >
              <sphereGeometry args={[node.val ? node.val * 0.015 : 0.1, 16, 16]} />
              <meshStandardMaterial 
                color={color}
                emissive={color}
                emissiveIntensity={0.5}
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>
            <Html distanceFactor={15} zIndexRange={[100, 0]}>
              <div className="text-[10px] text-white/90 whitespace-nowrap bg-black/60 px-2 py-0.5 rounded-full border border-white/10 select-none backdrop-blur-sm transform -translate-x-1/2 -translate-y-[150%] hover:scale-110 transition-transform">
                {node.name}
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

export function Network3D({ data }: Network3DProps) {
  return (
    <div className="w-full h-full min-h-[400px] bg-slate-950 rounded-lg overflow-hidden relative">
      <Canvas camera={{ position: [0, 0, 30], fov: 50 }}>
        <color attach="background" args={['#020617']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#3b82f6" />
        
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
        
        <NetworkGraph data={data} />
        
        <OrbitControls 
            enableZoom={true} 
            enablePan={true} 
            autoRotate={true}
            autoRotateSpeed={0.5}
            minDistance={5}
            maxDistance={100}
        />
      </Canvas>
      
      {/* HUD Elements */}
       <div className="absolute bottom-4 right-4 flex gap-2">
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
                <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
                <span className="text-[10px] text-white/80 font-medium uppercase tracking-wider">Neighborhoods</span>
            </div>
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                <span className="text-[10px] text-white/80 font-medium uppercase tracking-wider">Organizations</span>
            </div>
             <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
                <div className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.6)]" />
                <span className="text-[10px] text-white/80 font-medium uppercase tracking-wider">Focus Areas</span>
            </div>
      </div>
    </div>
  )
}
