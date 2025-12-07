"use client"

import { useState } from "react"
import { ReportExplorer } from "@/components/report-explorer"
import { MapView } from "@/components/map-view"
import { NetworkView } from "@/components/network-view"
import { Globe3D } from "@/components/charts/globe-3d"
import { Button } from "@/components/ui/button"
import { LayoutGrid, Map, Globe, Share2, MapPin } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function Home() {
  const [activeView, setActiveView] = useState<"explorer" | "map" | "globe" | "network">("explorer")
  const [activeCity, setActiveCity] = useState("louisville")

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card z-10 relative">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-semibold text-lg">A</span>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">Atlas</h1>
                <p className="text-xs text-muted-foreground">Network Intelligence</p>
              </div>
            </div>

            {/* Global City Selector */}
            <div className="flex-1 flex justify-center">
              <div className="w-48">
                <Select value={activeCity} onValueChange={setActiveCity}>
                  <SelectTrigger className="h-9 bg-muted/50 border-border">
                    <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="Select City" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="louisville">Louisville, KY</SelectItem>
                    <SelectItem value="hendersonville">Hendersonville, TN</SelectItem>
                    <SelectItem value="virginia">Richmond, VA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-lg border border-border">
            <Button
              variant={activeView === "explorer" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveView("explorer")}
              className="gap-2 h-8 px-3"
            >
              <LayoutGrid className="w-4 h-4" />
              Explorer
            </Button>
            <Button
              variant={activeView === "map" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveView("map")}
              className="gap-2 h-8 px-3"
            >
              <Map className="w-4 h-4" />
              Map
            </Button>
            <Button
              variant={activeView === "network" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveView("network")}
              className="gap-2 h-8 px-3"
            >
              <Share2 className="w-4 h-4" />
              Network
            </Button>
            <Button
              variant={activeView === "globe" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveView("globe")}
              className="gap-2 h-8 px-3"
            >
              <Globe className="w-4 h-4" />
              Globe
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        {activeView === "explorer" && (
          <ReportExplorer activeCity={activeCity} onCityChange={setActiveCity} />
        )}
        
        {activeView === "map" && (
          <MapView activeCity={activeCity} onCityChange={setActiveCity} />
        )}

        {activeView === "network" && (
          <NetworkView activeCity={activeCity} onCityChange={setActiveCity} />
        )}

        {activeView === "globe" && (
          <div className="w-full h-[calc(100vh-73px)] bg-slate-950">
             <Globe3D 
                activeCity={activeCity} 
                onCitySelect={(city) => {
                    setActiveCity(city)
                    // Optional: Switch to map or explorer on selection?
                    // setActiveView("explorer") 
                }} 
             />
             <div className="absolute top-6 left-6 z-10 bg-black/50 backdrop-blur p-4 rounded-lg border border-white/10 text-white max-w-sm">
                <h2 className="text-xl font-bold mb-2">Global Context</h2>
                <p className="text-sm text-gray-300">
                    Explore the geographic distribution of our network cities. 
                    Click a node to select the active city for analysis.
                </p>
             </div>
          </div>
        )}
      </main>
    </div>
  )
}
