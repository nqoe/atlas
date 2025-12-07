"use client"

import { ZoomableMap } from "@/components/charts/zoomable-map"
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Layers,
  Search,
  X,
  Loader2,
  Home,
  Building2,
  DollarSign,
  GraduationCap,
  Church,
  HeartHandshake
} from "lucide-react"
import { toast } from "sonner"

const defaultNeighborhoods = [
  { name: "Downtown", lat: 38.2527, lng: -85.7585, poverty: 28 },
  { name: "Highlands", lat: 38.2345, lng: -85.7212, poverty: 12 },
  { name: "Germantown", lat: 38.2256, lng: -85.7398, poverty: 18 },
]

const defaultOrgs = [
  { name: "Movement Church", type: "church", lat: 38.2256, lng: -85.7398 },
  { name: "Redeemer PCA", type: "church", lat: 38.2345, lng: -85.7212 },
  { name: "Forest Baptist", type: "church", lat: 38.1889, lng: -85.6767 },
]

const defaultCoords = {
  lat: 38.25,
  lng: -85.75,
}

const layers = [
  { id: "poverty", name: "Poverty Heatmap", icon: DollarSign, color: "from-orange-500 to-red-500" },
  { id: "housing", name: "Housing Cost", icon: Home, color: "from-blue-500 to-indigo-500" },
  { id: "income", name: "Median Income", icon: DollarSign, color: "from-green-500 to-emerald-500" },
  { id: "education", name: "Education Level", icon: GraduationCap, color: "from-purple-500 to-violet-500" },
  { id: "churches", name: "Churches", icon: Church, color: "from-blue-400 to-cyan-400" },
  { id: "nonprofits", name: "Nonprofits", icon: HeartHandshake, color: "from-green-400 to-emerald-400" },
]

interface MapViewProps {
  activeCity?: string
  onCityChange?: (city: string) => void
}

export function MapView({ activeCity = "louisville", onCityChange }: MapViewProps) {
  const [activeLayers, setActiveLayers] = useState<string[]>(["poverty", "churches"])
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // Data state
  const [isLoading, setIsLoading] = useState(false)
  const [neighborhoods, setNeighborhoods] = useState<any[]>(defaultNeighborhoods)
  const [organizations, setOrganizations] = useState<any[]>(defaultOrgs)
  const [cityCoords, setCityCoords] = useState(defaultCoords)

  // Fetch city data when active city changes
  useEffect(() => {
    async function fetchCityData() {
      // No fallback for Louisville anymore - treat it like any other dynamic city
      setIsLoading(true)
      try {
        const response = await fetch(`/api/city-data/${activeCity}`)
        if (!response.ok) throw new Error("Failed to fetch city data")
        
        const data = await response.json()
        setNeighborhoods(data.neighborhoods || [])
        setOrganizations(data.organizations || [])
        if (data.cityCoordinates) {
          setCityCoords(data.cityCoordinates)
        }
        toast.success(`Loaded map data for ${activeCity}`)
      } catch (error) {
        console.error("Error loading city data:", error)
        toast.error("Failed to load city data from documents")
        
        // Use fallback data only on error
        setNeighborhoods(defaultNeighborhoods)
        setOrganizations(defaultOrgs)
        setCityCoords(defaultCoords)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCityData()
  }, [activeCity])

  const toggleLayer = (layerId: string) => {
    setActiveLayers((prev) => (prev.includes(layerId) ? prev.filter((id) => id !== layerId) : [...prev, layerId]))
  }

  const handleMarkerClick = (item: any) => {
    setSelectedMetric(selectedMetric === item.name ? null : item.name)
  }

  return (
    <div className="flex h-[calc(100vh-73px)]">
      {/* Map Area */}
      <div className="flex-1 relative bg-background overflow-hidden">
        <ZoomableMap
          neighborhoods={neighborhoods}
          organizations={organizations}
          cityCoordinates={cityCoords}
            activeLayers={activeLayers}
            onMarkerClick={handleMarkerClick}
        />

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/50 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm font-medium text-foreground">Analyzing city documents...</p>
            </div>
          </div>
        )}

        {/* City Switcher & Search */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-10 flex gap-2 justify-center">
          <div className="relative flex-1">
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

        {/* Legend */}
        <div className="absolute bottom-6 left-6 bg-card/95 backdrop-blur border border-border rounded-lg p-4 space-y-2 pointer-events-none">
          <p className="text-xs font-medium text-foreground">Legend</p>
          <div className="space-y-1.5">
            {activeLayers.includes("churches") && (
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-muted-foreground">Churches</span>
              </div>
            )}
            {activeLayers.includes("nonprofits") && (
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full bg-green-500" />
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
                        className={`w-8 h-8 rounded-lg bg-linear-to-br ${layer.color} flex items-center justify-center`}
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
                        className={`w-8 h-8 rounded-lg bg-linear-to-br ${layer.color} flex items-center justify-center`}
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
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              {activeCity.charAt(0).toUpperCase() + activeCity.slice(1)} Overview
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">{neighborhoods.length}</p>
                <p className="text-xs text-muted-foreground">Neighborhoods</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">{organizations.length}</p>
                <p className="text-xs text-muted-foreground">Organizations</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">
                  {organizations.filter((o) => o.type === "church").length}
                </p>
                <p className="text-xs text-muted-foreground">Churches</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-foreground">
                  {organizations.filter((o) => o.type === "nonprofit").length}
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
