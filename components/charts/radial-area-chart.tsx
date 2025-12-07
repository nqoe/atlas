"use client"

import React, { useRef, useEffect } from "react"
import * as d3 from "d3"

interface DataItem {
  name: string
  value: number
}

interface RadialAreaChartProps {
  data: DataItem[]
  width?: number
  height?: number
  margin?: { top: number; right: number; bottom: number; left: number }
  innerRadius?: number
  outerRadius?: number
}

export function RadialAreaChart({ 
  data, 
  width = 600, 
  height = 600,
  margin = { top: 10, right: 10, bottom: 10, left: 10 },
  innerRadius = 0,
  outerRadius
}: RadialAreaChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || !data || data.length === 0) return

    // Clear previous render
    d3.select(svgRef.current).selectAll("*").remove()

    const calculatedOuterRadius = outerRadius || Math.min(width, height) / 2 - Math.max(margin.top, margin.right, margin.bottom, margin.left)
    
    const x = d3.scaleBand()
      .domain(data.map(d => d.name))
      .range([0, 2 * Math.PI])
      .align(0)

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.value) || 0])
      .range([innerRadius, calculatedOuterRadius])

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [-width / 2, -height / 2, width, height])
      .style("font", "10px sans-serif")
      .style("width", "100%")
      .style("height", "auto")

    // Add areas
    const area = d3.areaRadial<DataItem>()
      .curve(d3.curveLinearClosed)
      .angle(d => (x(d.name) || 0) + x.bandwidth() / 2) // Center the point in the band
      .innerRadius(innerRadius)
      .outerRadius(d => y(d.value))

    svg.append("path")
      .datum(data)
      .attr("fill", "currentColor")
      .attr("fill-opacity", 0.2)
      .attr("stroke", "currentColor")
      .attr("stroke-width", 1.5)
      .attr("d", area)

    // Add axes (concentric circles)
    const yAxis = (g: d3.Selection<SVGGElement, unknown, null, undefined>) => g
      .attr("text-anchor", "middle")
      .call(g => g.append("text")
        .attr("y", -y(y.ticks(5).pop() || 0))
        .attr("dy", "-1em")
        .text("Count")
        .style("fill", "currentColor"))
      .call(g => g.selectAll("g")
        .data(y.ticks(5).slice(1))
        .join("g")
        .attr("fill", "none")
        .call(g => g.append("circle")
          .attr("stroke", "currentColor")
          .attr("stroke-opacity", 0.1)
          .attr("r", y))
        .call(g => g.append("text")
          .attr("y", d => -y(d))
          .attr("dy", "0.35em")
          .attr("stroke", "#fff")
          .attr("stroke-width", 5)
          .text(y.tickFormat(5, "s"))
          .clone(true)
          .attr("fill", "currentColor")
          .attr("stroke", "none")))

    svg.append("g")
      .call(yAxis)

    // Add labels
    svg.append("g")
      .selectAll("g")
      .data(data)
      .join("g")
      .attr("text-anchor", d => ((x(d.name) || 0) + x.bandwidth() / 2 + Math.PI) % (2 * Math.PI) < Math.PI ? "end" : "start")
      .attr("transform", d => `
        rotate(${((x(d.name) || 0) + x.bandwidth() / 2) * 180 / Math.PI - 90})
        translate(${calculatedOuterRadius + 10},0)
        rotate(${((x(d.name) || 0) + x.bandwidth() / 2 + Math.PI) % (2 * Math.PI) < Math.PI ? 180 : 0})
      `)
      .call(g => g.append("text")
        .text(d => d.name)
        .style("font-size", "12px")
        .attr("fill", "currentColor")
        .attr("alignment-baseline", "middle"))
    
    // Add value dots/tooltips on hover
    svg.append("g")
        .selectAll("circle")
        .data(data)
        .join("circle")
        .attr("transform", d => `
            rotate(${((x(d.name) || 0) + x.bandwidth() / 2) * 180 / Math.PI - 90})
            translate(${y(d.value)},0)
        `)
        .attr("r", 4)
        .attr("fill", "currentColor")
        .append("title")
        .text(d => `${d.name}: ${d.value}`)

  }, [data, width, height, margin, innerRadius, outerRadius])

  return <svg ref={svgRef} className="w-full h-full text-primary" />
}


