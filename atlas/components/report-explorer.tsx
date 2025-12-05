"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, TrendingUp, Users, MapPin, AlertCircle, Lightbulb, ChevronRight, Sparkles } from "lucide-react"
import { ChatInterface } from "@/components/chat-interface"
import Link from "next/link"
import { useRouter } from "next/navigation"

const insights = [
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

const organizations = [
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

export function ReportExplorer() {
  const [searchQuery, setSearchQuery] = useState("")
  const [showChat, setShowChat] = useState(false)
  const router = useRouter()

  const handleOrgClick = (orgName: string) => {
    const slug = orgName.toLowerCase().replace(/\s+/g, "-")
    router.push(`/organizations/${slug}`)
  }

  const handleInsightClick = (insightId: string) => {
    router.push(`/insights/${insightId}`)
  }

  return (
    <div className="flex h-[calc(100vh-73px)]">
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
                  className="pl-10 h-12 text-base"
                />
              </div>
              <Button size="lg" onClick={() => setShowChat(!showChat)} className="gap-2 px-6">
                <Sparkles className="w-4 h-4" />
                Ask AI
              </Button>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-5 border-border">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Organizations</p>
                <p className="text-3xl font-semibold text-foreground">847</p>
                <p className="text-xs text-muted-foreground">523 churches, 324 nonprofits</p>
              </div>
            </Card>
            <Card className="p-5 border-border">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Neighborhoods</p>
                <p className="text-3xl font-semibold text-foreground">126</p>
                <p className="text-xs text-muted-foreground">Across 26 zip codes</p>
              </div>
            </Card>
            <Card className="p-5 border-border">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Strategic Opportunities</p>
                <p className="text-3xl font-semibold text-accent">23</p>
                <p className="text-xs text-muted-foreground">7 high priority</p>
              </div>
            </Card>
            <Card className="p-5 border-border">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Service Gaps</p>
                <p className="text-3xl font-semibold text-destructive">14</p>
                <p className="text-xs text-muted-foreground">Requiring attention</p>
              </div>
            </Card>
          </div>

          {/* Strategic Insights */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Strategic Insights</h2>
              <Link href="/insights">
                <Button variant="ghost" size="sm" className="gap-1">
                  View all
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((insight, i) => (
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
          </div>

          {/* Organizations */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Featured Organizations</h2>
            <div className="space-y-3">
              {organizations.map((org, i) => (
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
          </div>
        </div>
      </div>

      {/* Chat Sidebar */}
      {showChat && (
        <div className="w-[420px] border-l border-border bg-card">
          <ChatInterface onClose={() => setShowChat(false)} />
        </div>
      )}
    </div>
  )
}
