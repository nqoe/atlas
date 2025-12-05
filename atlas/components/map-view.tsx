"use client"

import { useState, useRef } from "react"
import { Canvas, useFrame, useLoader } from "@react-three/fiber"
import { OrbitControls, Html, Stars } from "@react-three/drei"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Layers,
  Search,
  Church,
  Users,
  TrendingDown,
  X,
  Home,
  DollarSign,
  GraduationCap,
  RotateCcw,
} from "lucide-react"
import * as THREE from "three"
import { TextureLoader } from "three"

const EARTH_TEXTURE_URL = "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
const EARTH_BUMP_URL = "https://unpkg.com/three-globe/example/img/earth-topology.png"

const layers = [
  {
    id: "poverty",
    name: "Poverty Rate",
    icon: TrendingDown,
    enabled: true,
    color: "from-orange-500 to-red-500",
    threeColor: "#ef4444",
  },
  {
    id: "churches",
    name: "Churches",
    icon: Church,
    enabled: true,
    color: "from-blue-500 to-indigo-500",
    threeColor: "#3b82f6",
  },
  {
    id: "nonprofits",
    name: "Nonprofits",
    icon: Users,
    enabled: false,
    color: "from-green-500 to-emerald-500",
    threeColor: "#22c55e",
  },
  {
    id: "housing",
    name: "Housing Cost",
    icon: Home,
    enabled: false,
    color: "from-purple-500 to-pink-500",
    threeColor: "#a855f7",
  },
  {
    id: "income",
    name: "Income Level",
    icon: DollarSign,
    enabled: false,
    color: "from-yellow-500 to-amber-500",
    threeColor: "#eab308",
  },
  {
    id: "education",
    name: "Education",
    icon: GraduationCap,
    enabled: false,
    color: "from-cyan-500 to-blue-500",
    threeColor: "#06b6d4",
  },
]

// Louisville neighborhoods with real coordinates
const neighborhoodData = [
  {
    name: "Germantown",
    lat: 38.2527,
    lng: -85.7585,
    poverty: 28,
    churches: 4,
    nonprofits: 2,
    housing: 65,
    income: 38000,
    education: 72,
  },
  {
    name: "Highlands",
    lat: 38.2417,
    lng: -85.7293,
    poverty: 12,
    churches: 6,
    nonprofits: 5,
    housing: 82,
    income: 62000,
    education: 89,
  },
  {
    name: "Portland",
    lat: 38.2728,
    lng: -85.7885,
    poverty: 42,
    churches: 8,
    nonprofits: 3,
    housing: 45,
    income: 24000,
    education: 58,
  },
  {
    name: "Smoketown",
    lat: 38.2385,
    lng: -85.7352,
    poverty: 45,
    churches: 12,
    nonprofits: 4,
    housing: 38,
    income: 21000,
    education: 52,
  },
  {
    name: "West End",
    lat: 38.2451,
    lng: -85.8012,
    poverty: 52,
    churches: 15,
    nonprofits: 6,
    housing: 32,
    income: 18000,
    education: 48,
  },
  {
    name: "St. Matthews",
    lat: 38.2534,
    lng: -85.6558,
    poverty: 8,
    churches: 5,
    nonprofits: 4,
    housing: 88,
    income: 78000,
    education: 92,
  },
  {
    name: "Shawnee",
    lat: 38.2215,
    lng: -85.8124,
    poverty: 38,
    churches: 10,
    nonprofits: 5,
    housing: 42,
    income: 26000,
    education: 55,
  },
  {
    name: "Butchertown",
    lat: 38.2628,
    lng: -85.7312,
    poverty: 18,
    churches: 3,
    nonprofits: 2,
    housing: 72,
    income: 52000,
    education: 78,
  },
]

const organizationData = [
  {
    name: "Movement Church",
    type: "church" as const,
    lat: 38.2527,
    lng: -85.7585,
    neighborhood: "Germantown",
    focus: ["Youth", "Community Development"],
  },
  {
    name: "Louisville Urban League",
    type: "nonprofit" as const,
    lat: 38.2385,
    lng: -85.7352,
    neighborhood: "Smoketown",
    focus: ["Education", "Workforce"],
  },
  {
    name: "Sojourn Church",
    type: "church" as const,
    lat: 38.2417,
    lng: -85.7293,
    neighborhood: "Highlands",
    focus: ["Family", "Discipleship"],
  },
  {
    name: "Dare to Care",
    type: "nonprofit" as const,
    lat: 38.2451,
    lng: -85.8012,
    neighborhood: "West End",
    focus: ["Food Security", "Hunger Relief"],
  },
  {
    name: "Portland Promise Center",
    type: "nonprofit" as const,
    lat: 38.2728,
    lng: -85.7885,
    neighborhood: "Portland",
    focus: ["Youth", "Education"],
  },
  {
    name: "Southeast Christian",
    type: "church" as const,
    lat: 38.2534,
    lng: -85.6558,
    neighborhood: "St. Matthews",
    focus: ["Global Missions", "Community"],
  },
]

function latLngToPosition(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)

  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)

  return [x, y, z]
}

// Neighborhood marker component
function NeighborhoodMarker({
  neighborhood,
  activeLayers,
  isSelected,
  onClick,
}: {
  neighborhood: (typeof neighborhoodData)[0]
  activeLayers: string[]
  isSelected: boolean
  onClick: () => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const position = latLngToPosition(neighborhood.lat, neighborhood.lng, 2.05)

  // Determine marker properties based on active layers
  const getMarkerProps = () => {
    if (activeLayers.includes("poverty")) {
      const intensity = neighborhood.poverty / 60
      return {
        color: intensity > 0.5 ? "#ef4444" : intensity > 0.3 ? "#f97316" : "#22c55e",
        scale: 0.03 + intensity * 0.04,
      }
    }
    if (activeLayers.includes("housing")) {
      const intensity = 1 - neighborhood.housing / 100
      return {
        color: intensity > 0.5 ? "#a855f7" : "#c084fc",
        scale: 0.03 + intensity * 0.04,
      }
    }
    if (activeLayers.includes("income")) {
      const intensity = 1 - neighborhood.income / 80000
      return {
        color: intensity > 0.5 ? "#eab308" : "#fde047",
        scale: 0.03 + intensity * 0.04,
      }
    }
    if (activeLayers.includes("education")) {
      const intensity = 1 - neighborhood.education / 100
      return {
        color: intensity > 0.5 ? "#06b6d4" : "#67e8f9",
        scale: 0.03 + intensity * 0.04,
      }
    }
    return { color: "#888888", scale: 0.03 }
  }

  const { color, scale } = getMarkerProps()

  useFrame((state) => {
    if (meshRef.current) {
      const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.2 + 1
      meshRef.current.scale.setScalar(isSelected ? scale * 1.5 * pulse : scale)
    }
  })

  const showMarker =
    activeLayers.includes("poverty") ||
    activeLayers.includes("housing") ||
    activeLayers.includes("income") ||
    activeLayers.includes("education")

  if (!showMarker) return null

  return (
    <group position={position}>
      <mesh ref={meshRef} onClick={onClick}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
      {isSelected && (
        <Html distanceFactor={8} center>
          <div className="bg-card border border-border rounded-lg p-3 shadow-xl min-w-48 -translate-y-16">
            <h4 className="font-semibold text-foreground text-sm">{neighborhood.name}</h4>
            <div className="mt-2 space-y-1 text-xs text-muted-foreground">
              <p>Poverty Rate: {neighborhood.poverty}%</p>
              <p>Median Income: ${neighborhood.income.toLocaleString()}</p>
              <p>Churches: {neighborhood.churches}</p>
              <p>Nonprofits: {neighborhood.nonprofits}</p>
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

// Organization marker component
function OrganizationMarker({
  org,
  activeLayers,
  isSelected,
  onClick,
}: {
  org: (typeof organizationData)[0]
  activeLayers: string[]
  isSelected: boolean
  onClick: () => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const position = latLngToPosition(org.lat, org.lng, 2.08)

  const showChurches = activeLayers.includes("churches") && org.type === "church"
  const showNonprofits = activeLayers.includes("nonprofits") && org.type === "nonprofit"

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5
      const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.1 + 1
      if (isSelected) {
        meshRef.current.scale.setScalar(pulse * 1.3)
      }
    }
  })

  if (!showChurches && !showNonprofits) return null

  const color = org.type === "church" ? "#3b82f6" : "#22c55e"

  return (
    <group position={position}>
      <mesh ref={meshRef} onClick={onClick} rotation={[Math.PI / 4, 0, Math.PI / 4]}>
        <octahedronGeometry args={[0.04, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      {isSelected && (
        <Html distanceFactor={8} center>
          <div className="bg-card border border-border rounded-lg p-3 shadow-xl min-w-48 -translate-y-16">
            <div className="flex items-center gap-2">
              {org.type === "church" ? (
                <Church className="w-4 h-4 text-blue-500" />
              ) : (
                <Users className="w-4 h-4 text-green-500" />
              )}
              <h4 className="font-semibold text-foreground text-sm">{org.name}</h4>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{org.neighborhood}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {org.focus.map((f) => (
                <Badge key={f} variant="secondary" className="text-xs">
                  {f}
                </Badge>
              ))}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

function Earth({
  neighborhoods,
  organizations,
  activeLayers,
  selectedMetric,
  onMarkerClick,
  autoRotate,
}: {
  neighborhoods: typeof neighborhoodData
  organizations: typeof organizationData
  activeLayers: string[]
  selectedMetric: string
  onMarkerClick: (item: (typeof neighborhoodData)[0] | (typeof organizationData)[0]) => void
  autoRotate: boolean
}) {
  const earthRef = useRef<THREE.Mesh>(null)
  const atmosphereRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)

  const [earthTexture, bumpTexture] = useLoader(TextureLoader, [EARTH_TEXTURE_URL, EARTH_BUMP_URL])

  useFrame(() => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += 0.001
    }
  })

  return (
    <group ref={groupRef}>
      {/* Earth sphere with realistic texture */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshPhongMaterial
          map={earthTexture}
          bumpMap={bumpTexture}
          bumpScale={0.05}
          specular={new THREE.Color(0x333333)}
          shininess={5}
        />
      </mesh>

      <mesh ref={atmosphereRef}>
        <sphereGeometry args={[2.15, 64, 64]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          uniforms={{
            glowColor: { value: new THREE.Color(0x88c0d0) },
          }}
          vertexShader={`
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec3 vNormal;
            uniform vec3 glowColor;
            void main() {
              float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
              gl_FragColor = vec4(glowColor, intensity * 0.4);
            }
          `}
        />
      </mesh>

      {/* Neighborhood markers */}
      {neighborhoods.map((neighborhood) => (
        <NeighborhoodMarker
          key={neighborhood.name}
          neighborhood={neighborhood}
          activeLayers={activeLayers}
          isSelected={selectedMetric === neighborhood.name}
          onClick={() => onMarkerClick(neighborhood)}
        />
      ))}

      {/* Organization markers */}
      {organizations.map((org) => (
        <OrganizationMarker
          key={org.name}
          org={org}
          activeLayers={activeLayers}
          isSelected={selectedMetric === org.name}
          onClick={() => onMarkerClick(org)}
        />
      ))}
    </group>
  )
}

export function MapView() {
  const [activeLayers, setActiveLayers] = useState<string[]>(["poverty", "churches"])
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const louisvilleLat = 38.25
  const louisvilleLng = -85.75
  const phi = (90 - louisvilleLat) * (Math.PI / 180)
  const theta = (louisvilleLng + 180) * (Math.PI / 180)
  const camRadius = 6
  const camX = -(camRadius * Math.sin(phi) * Math.cos(theta))
  const camZ = camRadius * Math.sin(phi) * Math.sin(theta)
  const camY = camRadius * Math.cos(phi)

  const toggleLayer = (layerId: string) => {
    setActiveLayers((prev) => (prev.includes(layerId) ? prev.filter((id) => id !== layerId) : [...prev, layerId]))
  }

  const handleMarkerClick = (item: (typeof neighborhoodData)[0] | (typeof organizationData)[0]) => {
    setSelectedMetric(selectedMetric === item.name ? null : item.name)
  }

  return (
    <div className="flex h-[calc(100vh-73px)]">
      {/* 3D Globe Area */}
      <div className="flex-1 relative bg-background">
        <Canvas camera={{ position: [camX, camY, camZ], fov: 45, near: 0.1, far: 1000 }}>
          <ambientLight intensity={0.3} />
          <directionalLight position={[5, 3, 5]} intensity={1.5} color="#fffaf0" castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.2} color="#4a90a4" />

          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

          <Earth
            neighborhoods={neighborhoodData}
            organizations={organizationData}
            activeLayers={activeLayers}
            selectedMetric={selectedMetric}
            onMarkerClick={handleMarkerClick}
            autoRotate={autoRotate}
          />

          <OrbitControls
            enablePan={false}
            minDistance={3}
            maxDistance={15}
            rotateSpeed={0.5}
            zoomSpeed={0.8}
            onStart={() => setAutoRotate(false)}
          />
        </Canvas>

        {/* Search */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-96 z-10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search neighborhoods or organizations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card/95 backdrop-blur border-border"
            />
            {selectedMetric && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                onClick={() => setSelectedMetric("")}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="absolute bottom-6 right-6 gap-2 bg-card/95 backdrop-blur"
          onClick={() => setAutoRotate(true)}
        >
          <RotateCcw className="w-4 h-4" />
          Reset View
        </Button>

        {/* Legend */}
        <div className="absolute bottom-6 left-6 bg-card/95 backdrop-blur border border-border rounded-lg p-4 space-y-2">
          <p className="text-xs font-medium text-foreground">Legend</p>
          <div className="space-y-1.5">
            {activeLayers.includes("poverty") && (
              <>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-muted-foreground">Low Poverty (&lt;20%)</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full bg-orange-500" />
                  <span className="text-muted-foreground">Medium (20-40%)</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-muted-foreground">High Poverty (&gt;40%)</span>
                </div>
              </>
            )}
            {activeLayers.includes("churches") && (
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rotate-45 bg-blue-500" />
                <span className="text-muted-foreground">Churches</span>
              </div>
            )}
            {activeLayers.includes("nonprofits") && (
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rotate-45 bg-green-500" />
                <span className="text-muted-foreground">Nonprofits</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar - Layer Controls */}
      <div className="w-80 border-l border-border bg-card p-6 overflow-y-auto">
        <div className="flex items-center gap-2 mb-6">
          <Layers className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Map Layers</h2>
        </div>

        <div className="space-y-6">
          {/* Demographics Section */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Demographics</h3>
            <div className="space-y-2">
              {layers
                .filter((l) => ["poverty", "housing", "income", "education"].includes(l.id))
                .map((layer) => (
                  <Card
                    key={layer.id}
                    className={`p-3 cursor-pointer transition-all ${
                      activeLayers.includes(layer.id)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => toggleLayer(layer.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg bg-gradient-to-br ${layer.color} flex items-center justify-center`}
                      >
                        <layer.icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-foreground">{layer.name}</span>
                      {activeLayers.includes(layer.id) && <div className="ml-auto w-2 h-2 rounded-full bg-primary" />}
                    </div>
                  </Card>
                ))}
            </div>
          </div>

          {/* Organizations Section */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Organizations</h3>
            <div className="space-y-2">
              {layers
                .filter((l) => ["churches", "nonprofits"].includes(l.id))
                .map((layer) => (
                  <Card
                    key={layer.id}
                    className={`p-3 cursor-pointer transition-all ${
                      activeLayers.includes(layer.id)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => toggleLayer(layer.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg bg-gradient-to-br ${layer.color} flex items-center justify-center`}
                      >
                        <layer.icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-foreground">{layer.name}</span>
                      {activeLayers.includes(layer.id) && <div className="ml-auto w-2 h-2 rounded-full bg-primary" />}
                    </div>
                  </Card>
                ))}
            </div>
          </div>

          {/* Stats Summary */}
          <div className="pt-4 border-t border-border">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">Louisville Overview</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">{neighborhoodData.length}</p>
                <p className="text-xs text-muted-foreground">Neighborhoods</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">{organizationData.length}</p>
                <p className="text-xs text-muted-foreground">Organizations</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">
                  {organizationData.filter((o) => o.type === "church").length}
                </p>
                <p className="text-xs text-muted-foreground">Churches</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">
                  {organizationData.filter((o) => o.type === "nonprofit").length}
                </p>
                <p className="text-xs text-muted-foreground">Nonprofits</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
