"use client"

import React, { useRef, useEffect } from "react"
import * as d3 from "d3"

interface DataItem {
  name: string
  value: number      // Radius (e.g. Population %)
  xMetric: number    // X-axis (e.g. Poverty Rate)
  yMetric: number    // Y-axis (e.g. Access Index)
}

interface BubbleChartProps {
  data: DataItem[]
  width?: number
  height?: number
  xLabel?: string
  yLabel?: string
}

export function BubbleChart({ 
  data, 
  width = 600, 
  height = 400,
  xLabel = "Poverty Rate (%)",
  yLabel = "Service Access Index (0-100)"
}: BubbleChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || !data || data.length === 0) return

    // Clear previous render
    d3.select(svgRef.current).selectAll("*").remove()

    const margin = { top: 20, right: 30, bottom: 40, left: 40 }
    
    // Use responsive dimensions if width/height are not fixed in parent, but here we use props
    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height])
      .style("font", "10px sans-serif")

    // X Scale (Poverty)
    const x = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.xMetric) || 100])
      .nice()
      .range([margin.left, width - margin.right])

    // Y Scale (Access)
    const y = d3.scaleLinear()
      .domain([0, 100]) // Access Index is typically 0-100
      .nice()
      .range([height - margin.bottom, margin.top])

    // Radius Scale (Population)
    const radius = d3.scaleSqrt()
      .domain([0, d3.max(data, d => d.value) || 100])
      .range([4, 40])

    // Color Scale
    const color = d3.scaleOrdinal(d3.schemeTableau10)
      .domain(data.map(d => d.name))

    // Grid
    const xAxis = (g: any) => g
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(width / 80))
      .call((g: any) => g.select(".domain").remove())
      .call((g: any) => g.append("text")
        .attr("x", width - margin.right)
        .attr("y", -4)
        .attr("fill", "currentColor")
        .attr("font-weight", "bold")
        .attr("text-anchor", "end")
        .text(xLabel))

    const yAxis = (g: any) => g
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y))
      .call((g: any) => g.select(".domain").remove())
      .call((g: any) => g.append("text")
        .attr("x", 4)
        .attr("y", margin.top)
        .attr("dy", "0.32em")
        .attr("fill", "currentColor")
        .attr("font-weight", "bold")
        .attr("text-anchor", "start")
        .text(yLabel))

    const grid = (g: any) => g
      .attr("stroke", "currentColor")
      .attr("stroke-opacity", 0.1)
      .call((g: any) => g.append("g")
        .selectAll("line")
        .data(x.ticks())
        .join("line")
          .attr("x1", (d: any) => 0.5 + x(d))
          .attr("x2", (d: any) => 0.5 + x(d))
          .attr("y1", margin.top)
          .attr("y2", height - margin.bottom))
      .call((g: any) => g.append("g")
        .selectAll("line")
        .data(y.ticks())
        .join("line")
          .attr("y1", (d: any) => 0.5 + y(d))
          .attr("y2", (d: any) => 0.5 + y(d))
          .attr("x1", margin.left)
          .attr("x2", width - margin.right))

    svg.append("g").call(grid)
    svg.append("g").call(xAxis)
    svg.append("g").call(yAxis)

    // Add bubbles
    const dot = svg.append("g")
      .attr("stroke", "currentColor")
      .attr("stroke-opacity", 0.7)
      .attr("fill-opacity", 0.7)
      .selectAll("circle")
      .data(data.sort((a, b) => b.value - a.value))
      .join("circle")
        .attr("cx", d => x(d.xMetric))
        .attr("cy", d => y(d.yMetric))
        .attr("r", d => radius(d.value))
        .attr("fill", d => color(d.name) as string)

    // Add labels/tooltips
    dot.append("title")
      .text(d => `${d.name}\n${xLabel}: ${d.xMetric.toFixed(1)}\n${yLabel}: ${d.yMetric.toFixed(1)}\nPopulation: ${d.value.toFixed(1)}%`)

    // Add Legend (top right)
    const legend = svg.append("g")
      .attr("transform", `translate(${width - margin.right}, ${margin.top})`)
      .attr("text-anchor", "end")
      .attr("font-family", "sans-serif")
      .attr("font-size", 10)
      .selectAll("g")
      .data(data.map(d => d.name))
      .join("g")
      .attr("transform", (d, i) => `translate(0,${i * 20})`)

    legend.append("rect")
      .attr("x", -19)
      .attr("width", 19)
      .attr("height", 19)
      .attr("fill", (d) => color(d) as string)

    legend.append("text")
      .attr("x", -24)
      .attr("y", 9.5)
      .attr("dy", "0.32em")
      .text(d => d)
      .attr("fill", "currentColor")

  }, [data, width, height, xLabel, yLabel])

  return <svg ref={svgRef} className="w-full h-full text-foreground" />
}
