import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Building2,
  Lightbulb,
  TrendingUp,
  AlertCircle,
  CheckCircle,
} from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

// Mock data - in production this would come from your database
const insightsData = {
  "partnership-opportunity": {
    type: "opportunity",
    icon: "Lightbulb",
    title: "Partnership Opportunity",
    description: "Three food banks operating within 2 miles with no coordination - opportunity for network connection",
    location: "East Louisville",
    priority: "high",
    fullAnalysis:
      "Our analysis revealed three separate food bank operations within a 2-mile radius of each other, all serving overlapping communities but with no formal coordination mechanism. This presents a significant opportunity for network-driven collaboration that could reduce operational redundancy, expand service hours, and better serve the community through coordinated outreach.",
    impact: "High - Could serve 2,000+ additional families through better coordination",
    timeline: "6-8 weeks to establish initial coordination meetings",
    stakeholders: ["Eastside Community Food Bank", "New Hope Pantry", "Grace Methodist Food Ministry"],
    nextSteps: [
      "Convene initial stakeholder meeting with all three organizations",
      "Conduct joint needs assessment of the East Louisville community",
      "Develop shared calendar to coordinate distribution times",
      "Explore shared procurement to reduce costs",
    ],
    relatedOrgs: [
      { name: "Eastside Community Food Bank", role: "Primary stakeholder", capacity: "Serves 200 families/week" },
      { name: "New Hope Pantry", role: "Primary stakeholder", capacity: "Serves 150 families/week" },
      { name: "Grace Methodist Food Ministry", role: "Primary stakeholder", capacity: "Serves 100 families/week" },
    ],
    demographics: {
      population: "~12,000 residents",
      poverty_rate: "32%",
      food_insecurity: "28% of households",
    },
  },
  "digital-presence-gap": {
    type: "challenge",
    icon: "AlertCircle",
    title: "Digital Presence Gap",
    description: "Movement Church's website is currently inaccessible, severely hampering digital outreach",
    location: "Downtown",
    priority: "urgent",
    fullAnalysis:
      "Movement Church's website has been offline for approximately 3 weeks, creating a critical gap in their ability to communicate with both existing members and potential visitors. This is particularly concerning given their strong community engagement and the fact that 78% of new visitors research churches online before visiting in person.",
    impact: "Urgent - Losing 15-20 potential visitors per week, hindering member communication",
    timeline: "Immediate action required - can be resolved within 1-2 weeks",
    stakeholders: ["Movement Church Leadership", "Church Communications Team"],
    nextSteps: [
      "Connect with church leadership to understand technical issues",
      "Offer network resources for rapid website restoration",
      "Develop interim communication strategy using social media",
      "Establish long-term digital presence strategy",
    ],
    relatedOrgs: [{ name: "Movement Church", role: "Affected organization", capacity: "400+ member congregation" }],
    demographics: {
      population: "Downtown catchment ~8,000 residents",
      age_demo: "Younger demographic (median age 34)",
      digital_adoption: "High internet usage (92% connected)",
    },
  },
  "community-resilience": {
    type: "strength",
    icon: "TrendingUp",
    title: "Community Resilience",
    description:
      "Movement Church demonstrated remarkable resilience during tornado response, continuing to serve despite building damage",
    location: "Germantown",
    priority: "medium",
    fullAnalysis:
      "Following the March 2024 tornado that caused significant damage to their facility, Movement Church pivoted immediately to serve as a community relief center. Despite losing power and having structural damage, they coordinated emergency shelter, meal distribution, and resource coordination for over 500 families in the first week alone.",
    impact: "High community impact - Model for disaster resilience and rapid response",
    timeline: "Ongoing strength to leverage and replicate",
    stakeholders: ["Movement Church", "Germantown Neighborhood Association", "Emergency Services"],
    nextSteps: [
      "Document response protocols and best practices",
      "Share learnings with other network churches",
      "Establish formal disaster response network",
      "Connect with city emergency management for future coordination",
    ],
    relatedOrgs: [
      { name: "Movement Church", role: "Lead organization", capacity: "Served 500+ families during crisis" },
      { name: "Germantown Neighborhood Association", role: "Partner", capacity: "Coordination support" },
    ],
    demographics: {
      population: "Germantown ~15,000 residents",
      housing: "Mix of historic homes and new development",
      vulnerability: "Moderate disaster vulnerability",
    },
  },
  "visibility-challenge": {
    type: "gap",
    icon: "Users",
    title: "Visibility Challenge",
    description:
      "Redeemer PCA is functionally invisible in their neighborhood despite having a strong internal community",
    location: "Highlands",
    priority: "high",
    fullAnalysis:
      "Redeemer PCA has cultivated a strong, family-oriented internal culture with 250+ active members, yet maintains virtually no public presence in the Highlands neighborhood. They have no external signage, no community-facing programs, and limited online presence. Neighboring residents are largely unaware of the church's existence despite its 15-year presence in the area.",
    impact: "Medium - Missing opportunities to serve neighborhood and grow community connection",
    timeline: "3-6 months to develop and implement visibility strategy",
    stakeholders: ["Redeemer PCA Leadership", "Highlands Neighborhood Association"],
    nextSteps: [
      "Conduct assessment of church's vision for community engagement",
      "Develop outreach strategy aligned with church values and capacity",
      "Explore low-barrier community connection opportunities (coffee hours, neighborhood events)",
      "Improve external signage and digital presence",
    ],
    relatedOrgs: [{ name: "Redeemer PCA", role: "Focus organization", capacity: "250+ member congregation" }],
    demographics: {
      population: "Highlands ~11,000 residents",
      character: "Historic neighborhood, walkable, high civic engagement",
      opportunity: "Strong interest in community connection",
    },
  },
}

export default async function InsightDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const insight = insightsData[id as keyof typeof insightsData]

  if (!insight) {
    notFound()
  }

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Lightbulb":
        return Lightbulb
      case "AlertCircle":
        return AlertCircle
      case "TrendingUp":
        return TrendingUp
      case "Users":
        return Users
      default:
        return Lightbulb
    }
  }

  const Icon = getIcon(insight.icon)

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {/* Title Section */}
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                insight.type === "opportunity"
                  ? "bg-accent/10 text-accent"
                  : insight.type === "challenge"
                    ? "bg-destructive/10 text-destructive"
                    : insight.type === "strength"
                      ? "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
              }`}
            >
              <Icon className="w-7 h-7" />
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-3xl font-semibold text-foreground text-balance">{insight.title}</h1>
                <Badge
                  variant={insight.priority === "urgent" ? "destructive" : "secondary"}
                  className="text-sm px-3 py-1"
                >
                  {insight.priority}
                </Badge>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed">{insight.description}</p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                {insight.location}
              </div>
            </div>
          </div>
        </div>

        {/* Full Analysis */}
        <Card className="p-6 border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Full Analysis</h2>
          <p className="text-muted-foreground leading-relaxed">{insight.fullAnalysis}</p>
        </Card>

        {/* Impact & Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6 border-border">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-primary mt-1" />
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">Expected Impact</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{insight.impact}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 border-border">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-primary mt-1" />
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">Timeline</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{insight.timeline}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Related Organizations */}
        <Card className="p-6 border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Related Organizations</h2>
          <div className="space-y-3">
            {insight.relatedOrgs.map((org, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-muted/30">
                <Building2 className="w-5 h-5 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">{org.name}</h3>
                    <Badge variant="outline" className="text-xs">
                      {org.role}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{org.capacity}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Demographics */}
        <Card className="p-6 border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Area Demographics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(insight.demographics).map(([key, value]) => (
              <div key={key} className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground capitalize">{key.replace(/_/g, " ")}</p>
                <p className="text-base text-foreground">{value}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Next Steps */}
        <Card className="p-6 border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Recommended Next Steps</h2>
          <div className="space-y-3">
            {insight.nextSteps.map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-foreground leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
