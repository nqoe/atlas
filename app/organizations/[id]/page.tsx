import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeft,
  MapPin,
  Users,
  Calendar,
  Globe,
  Mail,
  Phone,
  TrendingUp,
  AlertCircle,
  Target,
  Heart,
  Building,
  Network,
} from "lucide-react"
import Link from "next/link"
import { processCityDocuments } from "@/lib/city-data-processor"

export default async function OrganizationPage(props: { 
  params: Promise<{ id: string }>
  searchParams: Promise<{ city?: string }> 
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { id } = params
  const city = searchParams.city || "louisville"

  let org: any = null

  try {
    const cityData = await processCityDocuments(city)
    // Match by slugifying the name
    if (cityData.featuredOrganizations) {
      org = cityData.featuredOrganizations.find(
        (o: any) => o.name.toLowerCase().replace(/\s+/g, "-") === id
      )
    }
  } catch (error) {
    console.error(`Error fetching organization data for city ${city}:`, error)
  }

  if (!org) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">Organization not found</h1>
          <p className="text-muted-foreground">Could not find organization details in {city}</p>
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

  // Fill in missing details with defaults since our simplified LLM schema doesn't cover everything
  const fullOrg = {
    ...org,
    address: org.neighborhood + ", " + city.charAt(0).toUpperCase() + city.slice(1),
    founded: "Unknown",
    size: "Unknown size",
    website: "example.org",
    email: "contact@example.org",
    phone: "(555) 123-4567",
    description: `${org.name} is a key player in the ${org.neighborhood} neighborhood. They are recognized for their ${org.strength.toLowerCase()} but face challenges with ${org.gap.toLowerCase()}.`,
    programs: [
      { name: "Community Outreach", participants: "Active", impact: "Medium" },
      { name: "Neighborhood Support", participants: "Growing", impact: "High" }
    ],
    demographics: {
      primaryService: "Local residents",
      ageGroups: "All ages",
      geographicReach: org.neighborhood
    },
    connections: [
      { org: "Local Network", type: "Member", strength: "Medium" }
    ],
    opportunities: [
      "Strengthen community partnerships",
      "Expand program reach",
      `Address gap in ${org.gap.toLowerCase()}`
    ],
    insights: [
      { type: "strength", text: org.strength },
      { type: "challenge", text: org.gap }
    ]
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <Link href="/">
            <Button variant="ghost" className="gap-2 -ml-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>

          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-semibold text-foreground">{fullOrg.name}</h1>
                  <Badge variant="secondary">{fullOrg.type}</Badge>
                </div>
                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{fullOrg.neighborhood}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">Est. {fullOrg.founded}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">{fullOrg.size}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Mail className="w-4 h-4" />
                  Contact
                </Button>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Network className="w-4 h-4" />
                  Connect
                </Button>
              </div>
            </div>

            <p className="text-muted-foreground leading-relaxed max-w-4xl">{fullOrg.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Key Insights */}
            <Card className="p-6 border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">Strategic Assessment</h2>
              <div className="space-y-4">
                {fullOrg.insights.map((insight: any, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        insight.type === "strength"
                          ? "bg-primary/10 text-primary"
                          : insight.type === "challenge"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-accent/10 text-accent"
                      }`}
                    >
                      {insight.type === "strength" ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : insight.type === "challenge" ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        <Target className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground mb-1 capitalize">{insight.type}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{insight.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Programs */}
            <Card className="p-6 border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">Programs & Services</h2>
              <div className="space-y-4">
                {fullOrg.programs.map((program: any, i: number) => (
                  <div key={i}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-medium text-foreground">{program.name}</h3>
                        <p className="text-sm text-muted-foreground">{program.participants}</p>
                      </div>
                      <Badge
                        variant={
                          program.impact === "High" ? "default" : program.impact === "Medium" ? "secondary" : "outline"
                        }
                        className="text-xs"
                      >
                        {program.impact} Impact
                      </Badge>
                    </div>
                    {i < fullOrg.programs.length - 1 && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            </Card>

            {/* Demographics */}
            <Card className="p-6 border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">Demographics & Reach</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Primary Service Population</p>
                  <p className="text-sm text-foreground">{fullOrg.demographics.primaryService}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Age Groups Served</p>
                  <p className="text-sm text-foreground">{fullOrg.demographics.ageGroups}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Geographic Reach</p>
                  <p className="text-sm text-foreground">{fullOrg.demographics.geographicReach}</p>
                </div>
              </div>
            </Card>

            {/* Connection Opportunities */}
            <Card className="p-6 border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">Strategic Opportunities</h2>
              <div className="space-y-3">
                {fullOrg.opportunities.map((opportunity: string, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Heart className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <p className="text-sm text-foreground leading-relaxed flex-1">{opportunity}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Info */}
            <Card className="p-5 border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground">{fullOrg.address}</p>
                </div>
                <div className="flex gap-3">
                  <Globe className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <a href={`https://${fullOrg.website}`} className="text-sm text-primary hover:underline">
                    {fullOrg.website}
                  </a>
                </div>
                <div className="flex gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <a href={`mailto:${fullOrg.email}`} className="text-sm text-primary hover:underline">
                    {fullOrg.email}
                  </a>
                </div>
                <div className="flex gap-3">
                  <Phone className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <a href={`tel:${fullOrg.phone}`} className="text-sm text-foreground">
                    {fullOrg.phone}
                  </a>
                </div>
              </div>
            </Card>

            {/* Current Connections */}
            <Card className="p-5 border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4">Network Connections</h3>
              <div className="space-y-3">
                {fullOrg.connections.map((connection: any, i: number) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-foreground">{connection.org}</p>
                      <Badge
                        variant={
                          connection.strength === "Strong"
                            ? "default"
                            : connection.strength === "Medium"
                              ? "secondary"
                              : "outline"
                        }
                        className="text-xs"
                      >
                        {connection.strength}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{connection.type}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Quick Stats */}
            <Card className="p-5 border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4">At a Glance</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Strength</span>
                  <Building className="w-4 h-4 text-primary" />
                </div>
                <p className="text-sm text-foreground leading-relaxed">{fullOrg.strength}</p>
                <Separator className="my-3" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Growth Area</span>
                  <AlertCircle className="w-4 h-4 text-accent" />
                </div>
                <p className="text-sm text-foreground leading-relaxed">{fullOrg.gap}</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
