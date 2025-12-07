"use client"

import React, { useRef, useEffect, useState } from "react"
import * as d3 from "d3"
import * as topojson from "topojson-client"

interface ZoomableMapProps {
  neighborhoods: any[]
  organizations: any[]
  cityCoordinates: { lat: number; lng: number }
  activeLayers: string[]
  onMarkerClick: (item: any) => void
}

export function ZoomableMap({
  neighborhoods,
  organizations,
  cityCoordinates,
  activeLayers,
  onMarkerClick
}: ZoomableMapProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [geoData, setGeoData] = useState<any>(null)

  // Fetch US TopoJSON data
  useEffect(() => {
    fetch("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json")
      .then(response => response.json())
      .then(data => {
        setGeoData(data)
      })
  }, [])

  useEffect(() => {
    if (!svgRef.current || !geoData) return

    const width = 960
    const height = 600

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height])
      .style("width", "100%")
      .style("height", "100%")
      // Set base styles for interaction
      .on("click", reset)

    // Clear previous render
    svg.selectAll("*").remove()

    const projection = d3.geoAlbersUsa()
      .scale(1300)
      .translate([width / 2, height / 2])

    const path = d3.geoPath().projection(projection)

    const g = svg.append("g")

    const states = topojson.feature(geoData, geoData.objects.states) as any
    const mesh = topojson.mesh(geoData, geoData.objects.states, (a: any, b: any) => a !== b)

    // Draw states
    g.append("g")
      .attr("fill", "#444")
      .attr("cursor", "pointer")
      .selectAll("path")
      .data(states.features)
      .join("path")
        .on("click", clicked)
        .attr("d", path as any)
      .append("title")
        .text((d: any) => d.properties.name)

    // Draw borders
    g.append("path")
      .attr("fill", "none")
      .attr("stroke", "white")
      .attr("stroke-linejoin", "round")
      .attr("d", path(mesh as any))

    // Add markers
    const markersGroup = g.append("g")
    
    if (activeLayers.includes("churches") || activeLayers.includes("nonprofits")) {
        markersGroup.selectAll("circle")
        .data(organizations)
        .join("circle")
        .attr("cx", (d: any) => {
            const coords = projection([d.lng, d.lat])
            return coords ? coords[0] : -9999
        })
        .attr("cy", (d: any) => {
            const coords = projection([d.lng, d.lat])
            return coords ? coords[1] : -9999
        })
        .attr("r", 2) // Smaller base radius
        .attr("fill", (d: any) => d.type === "Church" || d.type === "church" ? "#3b82f6" : "#22c55e")
        .attr("stroke", "#fff")
        .attr("stroke-width", 0.5)
        .style("display", (d: any) => {
            const type = d.type.toLowerCase()
            if (type === "church" && !activeLayers.includes("churches")) return "none"
            if (type === "nonprofit" && !activeLayers.includes("nonprofits")) return "none"
            return "block"
        })
        .on("click", (event, d) => {
            event.stopPropagation()
            onMarkerClick(d)
        })
        .append("title")
        .text((d: any) => d.name)
    }

    const zoom = d3.zoom()
      .scaleExtent([1, 40])
      .on("zoom", zoomed) as any

    svg.call(zoom)

    // Initial Zoom to City logic
    if (cityCoordinates) {
       const cityPoint: [number, number] = [cityCoordinates.lng, cityCoordinates.lat]
       const containingState = states.features.find((f: any) => d3.geoContains(f, cityPoint))
       
       if (containingState) {
           // Animate to the state initially
           // Use a slight delay to allow render
           setTimeout(() => {
               const [[x0, y0], [x1, y1]] = path.bounds(containingState)
               svg.transition().duration(1500).call(
                zoom.transform as any,
                d3.zoomIdentity
                  .translate(width / 2, height / 2)
                  .scale(Math.min(8, 0.9 / Math.max((x1 - x0) / width, (y1 - y0) / height)))
                  .translate(-(x0 + x1) / 2, -(y0 + y1) / 2)
              )
           }, 500)
       }
    }

    function reset() {
      svg.transition().duration(750).call(
        zoom.transform,
        d3.zoomIdentity,
        d3.zoomTransform(svg.node()!).invert([width / 2, height / 2])
      )
    }

    function clicked(event: any, d: any) {
      const [[x0, y0], [x1, y1]] = path.bounds(d)
      event.stopPropagation()
      svg.transition().duration(750).call(
        zoom.transform,
        d3.zoomIdentity
          .translate(width / 2, height / 2)
          .scale(Math.min(8, 0.9 / Math.max((x1 - x0) / width, (y1 - y0) / height)))
          .translate(-(x0 + x1) / 2, -(y0 + y1) / 2)
      )
    }

    function zoomed(event: any) {
      const { transform } = event
      g.attr("transform", transform)
      g.attr("stroke-width", 1 / transform.k)
      // Scale markers inverse to zoom so they remain visible but don't cover everything
      // Use a logarithmic scale or clamp to avoid too small/large
      markersGroup.selectAll("circle").attr("r", 3 / Math.sqrt(transform.k))
    }

  }, [geoData, cityCoordinates, organizations, activeLayers])

  return <svg ref={svgRef} className="w-full h-full bg-background text-foreground" />
}
