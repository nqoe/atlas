"use client"

import { useState, useEffect } from "react"
import { Network3D } from "@/components/charts/network-3d"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Share2 } from "lucide-react"
import { toast } from "sonner"

interface NetworkViewProps {
  activeCity: string
  onCityChange?: (city: string) => void
}

export function NetworkView({ activeCity }: NetworkViewProps) {
  const [data, setData] = useState<{ nodes: any[], links: any[] } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    async function fetchCityData() {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/city-data/${activeCity}`)
        if (!response.ok) throw new Error("Failed to fetch city data")
        
        const rawData = await response.json()
        const orgs = rawData.organizations || []
        const neighborhoods = rawData.neighborhoods || []

        // Process data into nodes and links
        const nodes: any[] = []
        const links: any[] = []
        
        // 1. Add Neighborhood Nodes (Group 1)
        neighborhoods.forEach((n: any) => {
          nodes.push({
            id: `n-${n.name}`,
            name: n.name,
            group: 1,
            val: 20 // Size
          })
        })

        // 2. Add Organization Nodes (Group 2)
        orgs.forEach((o: any) => {
          nodes.push({
            id: `o-${o.name}`,
            name: o.name,
            group: 2,
            val: 10
          })

          // Link Org to Neighborhood
          if (o.neighborhood) {
             links.push({
                source: `o-${o.name}`,
                target: `n-${o.neighborhood}`,
                value: 1
             })
          }
        })

        // 3. Add Focus/Category Nodes (Group 3) - Optional, if we want richer graph
        // Extract all unique focus areas
        const focusAreas = new Set<string>()
        orgs.forEach((o: any) => {
            if (o.focus && Array.isArray(o.focus)) {
                o.focus.forEach((f: string) => focusAreas.add(f))
            }
        })

        focusAreas.forEach(f => {
             nodes.push({
                id: `f-${f}`,
                name: f,
                group: 3,
                val: 5
             })
        })

        // Link Org to Focus Areas
        orgs.forEach((o: any) => {
            if (o.focus && Array.isArray(o.focus)) {
                o.focus.forEach((f: string) => {
                    links.push({
                        source: `o-${o.name}`,
                        target: `f-${f}`,
                        value: 0.5
                    })
                })
            }
        })

        setData({ nodes, links })
      } catch (error) {
        console.error("Error loading network data:", error)
        toast.error("Failed to load network data")
      } finally {
        setIsLoading(false)
      }
    }

    fetchCityData()
  }, [activeCity])

  return (
    <div className="flex h-[calc(100vh-73px)] relative bg-slate-950">
      <div className="flex-1 relative">
        {isLoading ? (
             <div className="absolute inset-0 z-50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
        ) : data ? (
            <Network3D data={data} />
        ) : null}
      </div>
      
      {/* Overlay Legend/Controls */}
      <div className="absolute top-6 left-6 w-64 space-y-4 pointer-events-none">
        <Card className="p-4 bg-black/50 backdrop-blur border-white/10 pointer-events-auto">
            <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                <Share2 className="w-4 h-4" />
                Network Analysis
            </h3>
            <p className="text-xs text-white/70 mb-4">
                Visualizing relationships between organizations, neighborhoods, and focus areas.
            </p>
            <div className="space-y-2 text-xs text-white/80">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span>Neighborhoods</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span>Organizations</span>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-slate-500" />
                    <span>Focus Areas</span>
                </div>
            </div>
        </Card>
      </div>
    </div>
  )
}

