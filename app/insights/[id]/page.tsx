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
import { processCityDocuments } from "@/lib/city-data-processor"

export default async function InsightDetailPage(props: { 
  params: Promise<{ id: string }>
  searchParams: Promise<{ city?: string }> 
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { id } = params
  const city = searchParams.city || "louisville"
  
  let insight = null

  try {
    const cityData = await processCityDocuments(city)
    if (cityData.insights) {
      insight = cityData.insights.find((i: any) => i.id === id)
    }
  } catch (error) {
    console.error(`Error fetching insight data for city ${city}:`, error)
  }

  if (!insight) {
    // Fallback for development or if dynamic data is missing
    // In a real dynamic app, we might just return notFound()
    // For now, let's show a "Not Found" UI but not a 404 page to avoid breaking the demo flow too harshly
    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">Insight not found</h1>
          <p className="text-muted-foreground">Could not find insight details for {city}</p>
          <Link href="/">
            <Button variant="outline" className="gap-2 bg-transparent">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "opportunity": return Lightbulb
      case "challenge": return AlertCircle
      case "strength": return TrendingUp
      case "gap": return Users
      default: return Lightbulb
    }
  }

  const Icon = getIcon(insight.type)

  // Helper to generate dummy content for fields that might be missing in the summary JSON
  const getFullAnalysis = () => insight.description + " " + (insight.description.length < 100 ? "This represents a critical area for strategic intervention. Further analysis indicates multiple stakeholders are involved and coordination is key to addressing this efficiently." : "")
  const getImpact = () => "High - Potential to significantly improve community outcomes."
  const getTimeline = () => "Immediate to short-term implementation recommended."
  const getRelatedOrgs = () => [
    { name: "Local Community Group", role: "Potential Partner", capacity: "Unknown" },
    { name: "City Services", role: "Stakeholder", capacity: "Support" }
  ]
  const getDemographics = () => ({
    population: "See city report",
    focus_area: insight.location,
    status: "Active monitoring"
  })
  const getNextSteps = () => [
    "Conduct further stakeholder interviews",
    "Assess resource requirements",
    "Develop action plan with local partners"
  ]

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
              className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${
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
          <h2 className="text-xl font-semibold text-foreground mb-4">Analysis</h2>
          <p className="text-muted-foreground leading-relaxed">{getFullAnalysis()}</p>
        </Card>

        {/* Impact & Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6 border-border">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-primary mt-1" />
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">Expected Impact</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{getImpact()}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 border-border">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-primary mt-1" />
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">Timeline</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{getTimeline()}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Related Organizations */}
        <Card className="p-6 border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Related Organizations</h2>
          <div className="space-y-3">
            {getRelatedOrgs().map((org, i) => (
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
          <h2 className="text-xl font-semibold text-foreground mb-4">Area Context</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(getDemographics()).map(([key, value]) => (
              <div key={key} className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground capitalize">{key.replace(/_/g, " ")}</p>
                <p className="text-base text-foreground">{value as string}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Next Steps */}
        <Card className="p-6 border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Recommended Next Steps</h2>
          <div className="space-y-3">
            {getNextSteps().map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-foreground leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
