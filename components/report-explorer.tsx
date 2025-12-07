"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, TrendingUp, Users, MapPin, AlertCircle, Lightbulb, ChevronRight, Sparkles, Loader2, Home, PieChart, X } from "lucide-react"
import { ChatInterface } from "@/components/chat-interface"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { BubbleChart } from "@/components/charts/bubble-chart"
import { ZoomableSunburst } from "@/components/charts/zoomable-sunburst"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'

// Default static data for fallback
const defaultInsights = [
  {
    id: "partnership-opportunity",
    type: "opportunity",
    icon: Lightbulb,
    title: "Partnership Opportunity",
    description: "Three food banks operating within 2 miles with no coordination - opportunity for network connection",
    location: "East Louisville",
    priority: "high",
  },
  {
    id: "digital-presence-gap",
    type: "challenge",
    icon: AlertCircle,
    title: "Digital Presence Gap",
    description: "Movement Church's website is currently inaccessible, severely hampering digital outreach",
    location: "Downtown",
    priority: "urgent",
  },
  {
    id: "community-resilience",
    type: "strength",
    icon: TrendingUp,
    title: "Community Resilience",
    description:
      "Movement Church demonstrated remarkable resilience during tornado response, continuing to serve despite building damage",
    location: "Germantown",
    priority: "medium",
  },
  {
    id: "visibility-challenge",
    type: "gap",
    icon: Users,
    title: "Visibility Challenge",
    description:
      "Redeemer PCA is functionally invisible in their neighborhood despite having a strong internal community",
    location: "Highlands",
    priority: "high",
  },
]

const defaultOrgs = [
  {
    name: "Movement Church",
    type: "Church",
    neighborhood: "Germantown",
    strength: "Crisis response & community engagement",
    gap: "Digital presence needs immediate attention",
  },
  {
    name: "Redeemer PCA",
    type: "Church",
    neighborhood: "Highlands",
    strength: "Strong internal family culture",
    gap: "No external visibility or outreach programs",
  },
  {
    name: "Forest Baptist",
    type: "Church",
    neighborhood: "Newburg",
    strength: "67 years of consistent neighborhood engagement",
    gap: "Limited documentation of impact",
  },
]

const defaultStats = {
  totalOrganizations: 847,
  churchCount: 523,
  nonprofitCount: 324,
  neighborhoodCount: 126,
  zipCodeCount: 26,
  strategicOpportunitiesCount: 23,
  highPriorityCount: 7,
  serviceGapsCount: 14,
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

interface ReportExplorerProps {
  activeCity?: string
  onCityChange?: (city: string) => void
}

export function ReportExplorer({ activeCity = "louisville", onCityChange }: ReportExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [showChat, setShowChat] = useState(false)
  const [chatInitialQuery, setChatInitialQuery] = useState<string | undefined>(undefined)
  const router = useRouter()

  // Data state
  const [isLoading, setIsLoading] = useState(false)
  const [stats, setStats] = useState(defaultStats)
  const [insights, setInsights] = useState(defaultInsights)
  const [organizations, setOrganizations] = useState(defaultOrgs)
  const [demographics, setDemographics] = useState<{ ageDistribution: any[], raceDistribution: any[] } | null>(null)
  const [programTaxonomy, setProgramTaxonomy] = useState<{ name: string; children: { name: string; value: number }[] }[] | null>(null)
  const [activeFilter, setActiveFilter] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCityData() {
      // No fallback for Louisville anymore - treat it like any other dynamic city
      setIsLoading(true)
      try {
        const response = await fetch(`/api/city-data/${activeCity}`)
        if (!response.ok) throw new Error("Failed to fetch city data")
        
        const data = await response.json()
        if (data.stats) setStats(data.stats)
        if (data.insights) {
           const mappedInsights = data.insights.map((insight: any) => ({
             ...insight,
             icon: getInsightIcon(insight.type)
           }))
           setInsights(mappedInsights)
        }
        if (data.featuredOrganizations) setOrganizations(data.featuredOrganizations)
        if (data.demographics) setDemographics(data.demographics)
        if (data.programTaxonomy) setProgramTaxonomy(data.programTaxonomy)
        
        toast.success(`Loaded report for ${activeCity}`)
      } catch (error) {
        console.error("Error loading city report:", error)
        toast.error("Failed to load city report. Using fallback data.")
        // Keep displaying the default/fallback data instead of breaking
        setStats(defaultStats)
        setInsights(defaultInsights)
        setOrganizations(defaultOrgs)
        setDemographics(null)
        setProgramTaxonomy(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCityData()
  }, [activeCity])

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "opportunity": return Lightbulb
      case "challenge": return AlertCircle
      case "strength": return TrendingUp
      case "gap": return Users
      default: return Lightbulb
    }
  }

  const handleOrgClick = (orgName: string) => {
    const slug = orgName.toLowerCase().replace(/\s+/g, "-")
    router.push(`/organizations/${slug}?city=${activeCity}`)
  }

  const handleInsightClick = (insightId: string) => {
    router.push(`/insights/${insightId}?city=${activeCity}`)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      // If the query looks like a question or is long, send it to AI
      if (searchQuery.includes('?') || searchQuery.length > 20 || 
          searchQuery.toLowerCase().startsWith('who') || 
          searchQuery.toLowerCase().startsWith('what') || 
          searchQuery.toLowerCase().startsWith('where') ||
          searchQuery.toLowerCase().startsWith('how')) {
        setChatInitialQuery(searchQuery)
        setShowChat(true)
        setSearchQuery("") // Clear search query after sending to chat
      }
    }
  }

  // Filter logic
  const filteredInsights = insights.filter(insight => {
    const matchesSearch = insight.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insight.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insight.location.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (activeFilter && activeFilter !== 'all') {
      return matchesSearch && insight.type === activeFilter
    }
    return matchesSearch
  })

  const filteredOrgs = organizations.filter(org =>
    org.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.neighborhood.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.type.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const scrollToSection = (id: string, filter?: string) => {
    if (filter) setActiveFilter(filter)
    else setActiveFilter(null)
    
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <div className="flex h-[calc(100vh-73px)] relative">
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-foreground">Analyzing city documents...</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          {/* Search & AI Assistant */}
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search insights, organizations, or ask a question..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  className="pl-10 h-12 text-base"
                />
              </div>
              <Button size="lg" onClick={() => { setShowChat(!showChat); setChatInitialQuery(undefined) }} className="gap-2 px-6">
                <Sparkles className="w-4 h-4" />
                Ask AI
              </Button>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card 
              className="p-5 border-border hover:border-primary/50 transition-colors cursor-pointer group"
              onClick={() => scrollToSection('organizations')}
            >
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground group-hover:text-primary transition-colors">Total Organizations</p>
                <p className="text-3xl font-semibold text-foreground">{stats.totalOrganizations}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.churchCount} churches, {stats.nonprofitCount} nonprofits
                </p>
              </div>
            </Card>
            <Card 
              className="p-5 border-border hover:border-primary/50 transition-colors cursor-pointer group"
              onClick={() => scrollToSection('demographics')}
            >
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground group-hover:text-primary transition-colors">Neighborhoods</p>
                <p className="text-3xl font-semibold text-foreground">{stats.neighborhoodCount}</p>
                <p className="text-xs text-muted-foreground">Across {stats.zipCodeCount} zip codes</p>
              </div>
            </Card>
            <Card 
              className="p-5 border-border hover:border-primary/50 transition-colors cursor-pointer group"
              onClick={() => scrollToSection('insights', 'opportunity')}
            >
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground group-hover:text-primary transition-colors">Strategic Opportunities</p>
                <p className="text-3xl font-semibold text-accent">{stats.strategicOpportunitiesCount}</p>
                <p className="text-xs text-muted-foreground">{stats.highPriorityCount} high priority</p>
              </div>
            </Card>
            <Card 
              className="p-5 border-border hover:border-primary/50 transition-colors cursor-pointer group"
              onClick={() => scrollToSection('insights', 'gap')}
            >
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground group-hover:text-primary transition-colors">Service Gaps</p>
                <p className="text-3xl font-semibold text-destructive">{stats.serviceGapsCount}</p>
                <p className="text-xs text-muted-foreground">Requiring attention</p>
              </div>
            </Card>
          </div>

          {/* Charts Section */}
          {(demographics || programTaxonomy) && !searchQuery && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="demographics">
              {/* Demographics Chart - Now Bubble Chart */}
              {demographics && (
                <Card className="p-6 border-border">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Demographics & Access
                  </h3>
                  <div className="h-64 w-full flex items-center justify-center">
                    <BubbleChart 
                      data={demographics.raceDistribution.map(d => ({
                        name: d.name,
                        value: d.value,
                        xMetric: (d as any).povertyRate || Math.random() * 30,
                        yMetric: (d as any).accessIndex || Math.random() * 100,
                      }))}
                      xLabel="Poverty Rate (%)"
                      yLabel="Service Access Index"
                    />
                  </div>
                </Card>
              )}

              {/* Program Taxonomy Chart */}
              {programTaxonomy && (
                <Card className="p-6 border-border">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-primary" />
                    Service Focus Areas
                  </h3>
                  <div className="h-64 w-full">
                    <ZoomableSunburst 
                      data={{
                        name: "Services",
                        children: programTaxonomy
                      }}
                    />
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Strategic Insights */}
          <div className="space-y-4" id="insights">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-foreground">Strategic Insights</h2>
                {activeFilter && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 px-2 text-xs gap-1"
                    onClick={() => setActiveFilter(null)}
                  >
                    Filtering by {activeFilter}
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>
              <Link href="/insights">
                <Button variant="ghost" size="sm" className="gap-1">
                  View all
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            {filteredInsights.length === 0 && searchQuery ? (
               <p className="text-muted-foreground text-sm italic">No insights found matching "{searchQuery}". Try asking AI.</p>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredInsights.map((insight, i) => (
                <Card
                  key={i}
                  className="p-5 border-border hover:border-primary/50 transition-colors cursor-pointer group"
                  onClick={() => handleInsightClick(insight.id)}
                >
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
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      {insight.location}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            )}
          </div>

          {/* Organizations */}
          <div className="space-y-4" id="organizations">
            <h2 className="text-xl font-semibold text-foreground">Featured Organizations</h2>
             {filteredOrgs.length === 0 && searchQuery ? (
               <p className="text-muted-foreground text-sm italic">No organizations found matching "{searchQuery}". Try asking AI.</p>
            ) : (
            <div className="space-y-3">
              {filteredOrgs.map((org, i) => (
                <Card
                  key={i}
                  className="p-5 border-border hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => handleOrgClick(org.name)}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-foreground">{org.name}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {org.type}
                        </Badge>
                        <span className="text-sm text-muted-foreground">· {org.neighborhood}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Strength</p>
                          <p className="text-sm text-foreground">{org.strength}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Gap</p>
                          <p className="text-sm text-foreground">{org.gap}</p>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground mt-1" />
                  </div>
                </Card>
              ))}
            </div>
            )}
          </div>
        </div>
      </div>

      {/* Chat Sidebar */}
      {showChat && (
        <div className="w-[420px] border-l border-border bg-card">
          <ChatInterface 
            onClose={() => { setShowChat(false); setChatInitialQuery(undefined) }} 
            activeCity={activeCity} 
            initialQuery={chatInitialQuery}
          />
        </div>
      )}
    </div>
  )
}
