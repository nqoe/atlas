"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  TrendingUp,
  Users,
  MapPin,
  AlertCircle,
  Lightbulb,
  ArrowLeft,
  Filter,
  ChevronDown,
  Target,
  Activity,
} from "lucide-react"
import Link from "next/link"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const allInsights = [
  {
    type: "opportunity",
    icon: Lightbulb,
    title: "Partnership Opportunity",
    description: "Three food banks operating within 2 miles with no coordination - opportunity for network connection",
    location: "East Louisville",
    priority: "high",
    date: "2024-11-15",
  },
  {
    type: "challenge",
    icon: AlertCircle,
    title: "Digital Presence Gap",
    description: "Movement Church's website is currently inaccessible, severely hampering digital outreach",
    location: "Downtown",
    priority: "urgent",
    date: "2024-11-20",
  },
  {
    type: "strength",
    icon: TrendingUp,
    title: "Community Resilience",
    description:
      "Movement Church demonstrated remarkable resilience during tornado response, continuing to serve despite building damage",
    location: "Germantown",
    priority: "medium",
    date: "2024-11-10",
  },
  {
    type: "gap",
    icon: Users,
    title: "Visibility Challenge",
    description:
      "Redeemer PCA is functionally invisible in their neighborhood despite having a strong internal community",
    location: "Highlands",
    priority: "high",
    date: "2024-11-18",
  },
  {
    type: "opportunity",
    icon: Target,
    title: "Youth Program Coalition",
    description:
      "Five churches in Clifton area all running separate after-school programs - potential for shared resources and coordination",
    location: "Clifton",
    priority: "medium",
    date: "2024-11-12",
  },
  {
    type: "challenge",
    icon: AlertCircle,
    title: "Transportation Barrier",
    description:
      "Multiple nonprofits in West End reporting transportation as primary barrier to service access for residents",
    location: "West End",
    priority: "high",
    date: "2024-11-19",
  },
  {
    type: "strength",
    icon: Activity,
    title: "Collaborative Success",
    description:
      "Portland neighborhood organizations formed successful food distribution network serving 200+ families weekly",
    location: "Portland",
    priority: "low",
    date: "2024-11-08",
  },
  {
    type: "opportunity",
    icon: Lightbulb,
    title: "Mental Health Partnership",
    description:
      "Counseling center looking to expand into church partnerships - 8 churches expressed interest in mental health ministry",
    location: "St. Matthews",
    priority: "high",
    date: "2024-11-17",
  },
  {
    type: "gap",
    icon: Users,
    title: "Senior Services Gap",
    description:
      "Significant population of isolated seniors in Newburg with limited organization engagement or support systems",
    location: "Newburg",
    priority: "urgent",
    date: "2024-11-21",
  },
  {
    type: "strength",
    icon: TrendingUp,
    title: "Volunteer Mobilization",
    description:
      "Highlands churches demonstrated strong volunteer mobilization capacity during recent community clean-up",
    location: "Highlands",
    priority: "low",
    date: "2024-11-05",
  },
]

export default function InsightsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["opportunity", "challenge", "strength", "gap"])
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(["urgent", "high", "medium", "low"])

  const filteredInsights = allInsights.filter((insight) => {
    const matchesSearch =
      searchQuery === "" ||
      insight.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insight.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insight.location.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType = selectedTypes.includes(insight.type)
    const matchesPriority = selectedPriorities.includes(insight.priority)

    return matchesSearch && matchesType && matchesPriority
  })

  const typeLabels = {
    opportunity: "Opportunity",
    challenge: "Challenge",
    strength: "Strength",
    gap: "Gap",
  }

  const priorityLabels = {
    urgent: "Urgent",
    high: "High",
    medium: "Medium",
    low: "Low",
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Strategic Insights</h1>
            <p className="text-muted-foreground mt-2">
              All insights from the Louisville city network report - {filteredInsights.length} of {allInsights.length}{" "}
              shown
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search insights by title, description, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Filter className="w-4 h-4" />
                Type
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {Object.entries(typeLabels).map(([value, label]) => (
                <DropdownMenuCheckboxItem
                  key={value}
                  checked={selectedTypes.includes(value)}
                  onCheckedChange={(checked) => {
                    setSelectedTypes(checked ? [...selectedTypes, value] : selectedTypes.filter((t) => t !== value))
                  }}
                >
                  {label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Filter className="w-4 h-4" />
                Priority
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {Object.entries(priorityLabels).map(([value, label]) => (
                <DropdownMenuCheckboxItem
                  key={value}
                  checked={selectedPriorities.includes(value)}
                  onCheckedChange={(checked) => {
                    setSelectedPriorities(
                      checked ? [...selectedPriorities, value] : selectedPriorities.filter((p) => p !== value),
                    )
                  }}
                >
                  {label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInsights.map((insight, i) => (
            <Card key={i} className="p-5 border-border hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      insight.type === "opportunity"
                        ? "bg-accent/10 text-accent"
                        : insight.type === "challenge"
                          ? "bg-destructive/10 text-destructive"
                          : insight.type === "strength"
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <insight.icon className="w-5 h-5" />
                  </div>
                  <Badge variant={insight.priority === "urgent" ? "destructive" : "secondary"} className="text-xs">
                    {insight.priority}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {insight.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{insight.description}</p>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {insight.location}
                  </div>
                  <span>{new Date(insight.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredInsights.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No insights found matching your filters</p>
          </div>
        )}
      </div>
    </div>
  )
}
