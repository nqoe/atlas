"use client"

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

// Mock data - in production this would come from your database
const organizationData: Record<string, any> = {
  "movement-church": {
    name: "Movement Church",
    type: "Church",
    neighborhood: "Germantown",
    address: "1234 Story Ave, Louisville, KY 40206",
    founded: "2015",
    size: "250-500 members",
    website: "currentlydown.com",
    email: "contact@movementchurch.org",
    phone: "(502) 555-0123",
    strength: "Crisis response & community engagement",
    gap: "Digital presence needs immediate attention",
    description:
      "Movement Church has established itself as a pillar of crisis response in the Germantown neighborhood. Despite facing significant challenges including tornado damage to their facility, they've maintained consistent community service and demonstrated remarkable organizational resilience.",
    programs: [
      { name: "Emergency Food Distribution", participants: "150+ families/month", impact: "High" },
      { name: "Youth Mentorship", participants: "45 youth", impact: "High" },
      { name: "Community Meals", participants: "200+ weekly", impact: "Medium" },
      { name: "Job Training", participants: "20 participants", impact: "Growing" },
    ],
    demographics: {
      primaryService: "Mixed income families, crisis intervention",
      ageGroups: "All ages, strong youth focus",
      geographicReach: "Germantown + 2 adjacent neighborhoods",
    },
    connections: [
      { org: "Louisville Food Bank", type: "Supply Partnership", strength: "Strong" },
      { org: "JCPS Schools", type: "Youth Program Collaboration", strength: "Medium" },
      { org: "St. Matthews Area Ministries", type: "Referral Network", strength: "Developing" },
    ],
    opportunities: [
      "Website reconstruction urgently needed for visibility and volunteer recruitment",
      "Strong crisis response capacity could be formalized into neighborhood-wide emergency network",
      "Youth program has capacity to expand with additional volunteer support",
    ],
    insights: [
      {
        type: "strength",
        text: "Demonstrated resilience during tornado response - continued serving despite building damage",
      },
      {
        type: "challenge",
        text: "Website currently inaccessible, severely hampering digital outreach and volunteer recruitment",
      },
      {
        type: "opportunity",
        text: "Geographic proximity to 3 food banks suggests coordination opportunity",
      },
    ],
  },
  "redeemer-pca": {
    name: "Redeemer PCA",
    type: "Church",
    neighborhood: "Highlands",
    address: "5678 Bardstown Rd, Louisville, KY 40204",
    founded: "1998",
    size: "100-250 members",
    website: "redeemerpca.org",
    email: "info@redeemerpca.org",
    phone: "(502) 555-0456",
    strength: "Strong internal family culture",
    gap: "No external visibility or outreach programs",
    description:
      "Redeemer PCA has cultivated a strong internal community with deep relational bonds among members. However, the congregation is functionally invisible in the Highlands neighborhood, with minimal external presence or community engagement despite being located in a high-traffic area.",
    programs: [
      { name: "Sunday Worship", participants: "150 weekly", impact: "Internal" },
      { name: "Small Groups", participants: "80 members", impact: "Internal" },
      { name: "Prayer Ministry", participants: "25 volunteers", impact: "Internal" },
    ],
    demographics: {
      primaryService: "Middle-class families and young professionals",
      ageGroups: "Primarily 25-55 with children",
      geographicReach: "Highlands area only",
    },
    connections: [{ org: "Highlands Neighborhood Association", type: "Minimal Contact", strength: "Weak" }],
    opportunities: [
      "Prime location in Highlands offers visibility opportunity with strategic community engagement",
      "Strong internal culture could support launching neighborhood service initiatives",
      "Young professional demographic has skills/capacity for outreach program development",
    ],
    insights: [
      {
        type: "strength",
        text: "Strong internal family culture and relational health among congregation",
      },
      {
        type: "challenge",
        text: "Functionally invisible in neighborhood despite high-traffic location",
      },
      {
        type: "gap",
        text: "No community-facing programs or neighborhood presence",
      },
    ],
  },
  "forest-baptist": {
    name: "Forest Baptist Church",
    type: "Church",
    neighborhood: "Newburg",
    address: "9012 Newburg Rd, Louisville, KY 40272",
    founded: "1956",
    size: "50-100 members",
    website: "forestbaptist.org",
    email: "office@forestbaptist.org",
    phone: "(502) 555-0789",
    strength: "67 years of consistent neighborhood engagement",
    gap: "Limited documentation of impact",
    description:
      "Forest Baptist Church represents multi-generational neighborhood commitment in Newburg. With 67 years of continuous presence, they've maintained steady community relationships and service despite declining attendance. Their story represents deep institutional knowledge but limited capacity for documentation and strategic growth.",
    programs: [
      { name: "Sunday School", participants: "30 adults", impact: "Medium" },
      { name: "Food Pantry", participants: "40 families/month", impact: "High" },
      { name: "Senior Lunch Program", participants: "25 seniors weekly", impact: "High" },
      { name: "Community Garden", participants: "15 volunteers", impact: "Growing" },
    ],
    demographics: {
      primaryService: "Seniors and long-term Newburg residents",
      ageGroups: "Primarily 55+, serving all ages",
      geographicReach: "Newburg neighborhood, deep roots",
    },
    connections: [
      { org: "Newburg Community Center", type: "Facility Sharing", strength: "Strong" },
      { org: "Meals on Wheels", type: "Service Partnership", strength: "Medium" },
      { org: "Community Gardens Coalition", type: "Resource Network", strength: "Growing" },
    ],
    opportunities: [
      "67 years of neighborhood knowledge could be captured through oral history project",
      "Consistent senior ministry could be model for other aging neighborhoods",
      "Food pantry partnership opportunity with regional distribution network",
    ],
    insights: [
      {
        type: "strength",
        text: "67 years of continuous neighborhood presence and institutional knowledge",
      },
      {
        type: "challenge",
        text: "Declining attendance but maintaining service commitment",
      },
      {
        type: "gap",
        text: "Limited documentation of decades of impact and community relationships",
      },
    ],
  },
}

export default async function OrganizationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const org = organizationData[id]

  if (!org) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">Organization not found</h1>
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
                  <h1 className="text-3xl font-semibold text-foreground">{org.name}</h1>
                  <Badge variant="secondary">{org.type}</Badge>
                </div>
                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{org.neighborhood}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">Est. {org.founded}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">{org.size}</span>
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

            <p className="text-muted-foreground leading-relaxed max-w-4xl">{org.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Key Insights */}
            <Card className="p-6 border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">Strategic Assessment</h2>
              <div className="space-y-4">
                {org.insights.map((insight: any, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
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
                {org.programs.map((program: any, i: number) => (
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
                    {i < org.programs.length - 1 && <Separator className="mt-4" />}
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
                  <p className="text-sm text-foreground">{org.demographics.primaryService}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Age Groups Served</p>
                  <p className="text-sm text-foreground">{org.demographics.ageGroups}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Geographic Reach</p>
                  <p className="text-sm text-foreground">{org.demographics.geographicReach}</p>
                </div>
              </div>
            </Card>

            {/* Connection Opportunities */}
            <Card className="p-6 border-border">
              <h2 className="text-lg font-semibold text-foreground mb-4">Strategic Opportunities</h2>
              <div className="space-y-3">
                {org.opportunities.map((opportunity: string, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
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
                  <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground">{org.address}</p>
                </div>
                <div className="flex gap-3">
                  <Globe className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <a href={`https://${org.website}`} className="text-sm text-primary hover:underline">
                    {org.website}
                  </a>
                </div>
                <div className="flex gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <a href={`mailto:${org.email}`} className="text-sm text-primary hover:underline">
                    {org.email}
                  </a>
                </div>
                <div className="flex gap-3">
                  <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <a href={`tel:${org.phone}`} className="text-sm text-foreground">
                    {org.phone}
                  </a>
                </div>
              </div>
            </Card>

            {/* Current Connections */}
            <Card className="p-5 border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4">Network Connections</h3>
              <div className="space-y-3">
                {org.connections.map((connection: any, i: number) => (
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
                <p className="text-sm text-foreground leading-relaxed">{org.strength}</p>
                <Separator className="my-3" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Growth Area</span>
                  <AlertCircle className="w-4 h-4 text-accent" />
                </div>
                <p className="text-sm text-foreground leading-relaxed">{org.gap}</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
