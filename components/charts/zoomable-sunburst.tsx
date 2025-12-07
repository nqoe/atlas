"use client"

import React, { useRef, useEffect } from "react"
import * as d3 from "d3"

interface DataNode {
  name: string
  value?: number
  children?: DataNode[]
}

interface ZoomableSunburstProps {
  data: DataNode
  width?: number
  height?: number
}

export function ZoomableSunburst({ data, width = 600, height = 600 }: ZoomableSunburstProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || !data) return

    // Clear previous render
    d3.select(svgRef.current).selectAll("*").remove()

    const radius = width / 6

    // Create the color scale
    const color = d3.scaleOrdinal(d3.quantize(d3.interpolateRainbow, data.children?.length || 1 + 1))

    // Compute the layout
    const hierarchy = d3.hierarchy(data)
      .sum(d => d.value || 0)
      .sort((a, b) => (b.value || 0) - (a.value || 0))

    const root = d3.partition<DataNode>()
      .size([2 * Math.PI, hierarchy.height + 1])
      (hierarchy)

    root.each(d => {
        // @ts-ignore - generic type issue with d3 hierarchy and custom props
        d.current = d
    })

    const arc = d3.arc<d3.HierarchyRectangularNode<DataNode>>()
      .startAngle(d => d.x0)
      .endAngle(d => d.x1)
      .padAngle(d => Math.min((d.x1 - d.x0) / 2, 0.005))
      .padRadius(radius * 1.5)
      .innerRadius(d => d.y0 * radius)
      .outerRadius(d => Math.max(d.y0 * radius, d.y1 * radius - 1))

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [-width / 2, -height / 2, width, height])
      .style("font", "10px sans-serif")

    // Append the arcs
    const path = svg.append("g")
      .selectAll("path")
      .data(root.descendants().slice(1))
      .join("path")
      .attr("fill", d => {
        while (d.depth > 1 && d.parent) d = d.parent
        return color(d.data.name)
      })
      .attr("fill-opacity", d => arcVisible(d.current) ? (d.children ? 0.6 : 0.4) : 0)
      .attr("pointer-events", d => arcVisible(d.current) ? "auto" : "none")
      .attr("d", d => arc(d.current))

    // Add tooltips
    path.append("title")
      .text(d => `${d.ancestors().map(d => d.data.name).reverse().join("/")}\n${d.value?.toLocaleString()}`)

    // Add labels
    const label = svg.append("g")
      .attr("pointer-events", "none")
      .attr("text-anchor", "middle")
      .style("user-select", "none")
      .selectAll("text")
      .data(root.descendants().slice(1))
      .join("text")
      .attr("dy", "0.35em")
      .attr("fill-opacity", d => +labelVisible(d.current))
      .attr("transform", d => labelTransform(d.current))
      .text(d => d.data.name)
      // Add contrasting color for text based on background could be done here, defaulting to standard text color
      .style("fill", "currentColor")

    // Add click handler for zooming
    const parent = svg.append("circle")
      .datum(root)
      .attr("r", radius)
      .attr("fill", "none")
      .attr("pointer-events", "all")
      .on("click", clicked)
    
    // Allow clicking on the paths to zoom in
    path.filter(d => Boolean(d.children))
        .style("cursor", "pointer")
        .on("click", clicked)

    function clicked(event: any, p: any) {
      parent.datum(p.parent || root)

      root.each(d => {
          // @ts-ignore
          d.target = {
            x0: Math.max(0, Math.min(1, (d.x0 - p.x0) / (p.x1 - p.x0))) * 2 * Math.PI,
            x1: Math.max(0, Math.min(1, (d.x1 - p.x0) / (p.x1 - p.x0))) * 2 * Math.PI,
            y0: Math.max(0, d.y0 - p.depth),
            y1: Math.max(0, d.y1 - p.depth)
          }
      })

      const t = svg.transition().duration(750)

      path.transition(t)
        .tween("data", d => {
          // @ts-ignore
          const i = d3.interpolate(d.current, d.target)
          // @ts-ignore
          return t => d.current = i(t)
        })
        .attr("fill-opacity", d => arcVisible(d.target) ? (d.children ? 0.6 : 0.4) : 0)
        .attr("pointer-events", d => arcVisible(d.target) ? "auto" : "none")
        .attrTween("d", d => () => arc(d.current) || "")

      label.transition(t)
        .attr("fill-opacity", d => +labelVisible(d.target))
        .attrTween("transform", d => () => labelTransform(d.current))
    }

    function arcVisible(d: any) {
      return d.y1 <= 3 && d.y0 >= 1 && d.x1 > d.x0
    }

    function labelVisible(d: any) {
      return d.y1 <= 3 && d.y0 >= 1 && (d.y1 - d.y0) * (d.x1 - d.x0) > 0.03
    }

    function labelTransform(d: any) {
      const x = (d.x0 + d.x1) / 2 * 180 / Math.PI
      const y = (d.y0 + d.y1) / 2 * radius
      return `rotate(${x - 90}) translate(${y},0) rotate(${x < 180 ? 0 : 180})`
    }

  }, [data, width, height])

  return <svg ref={svgRef} className="w-full h-full text-foreground" />
}


