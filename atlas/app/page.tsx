"use client"

import { useState } from "react"
import { ReportExplorer } from "@/components/report-explorer"
import { MapView } from "@/components/map-view"
import { Button } from "@/components/ui/button"
import { LayoutGrid, Map } from "lucide-react"

export default function Home() {
  const [activeView, setActiveView] = useState<"explorer" | "map">("explorer")

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-semibold text-lg">A</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">Atlas</h1>
              <p className="text-xs text-muted-foreground">Louisville Network Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={activeView === "explorer" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveView("explorer")}
              className="gap-2"
            >
              <LayoutGrid className="w-4 h-4" />
              Explorer
            </Button>
            <Button
              variant={activeView === "map" ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveView("map")}
              className="gap-2"
            >
              <Map className="w-4 h-4" />
              Map View
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{activeView === "explorer" ? <ReportExplorer /> : <MapView />}</main>
    </div>
  )
}
