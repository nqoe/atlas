import mammoth from "mammoth"
import path from "path"
import fs from "fs"
import OpenAI from "openai"

// Initialize Grok API (via OpenAI SDK)
// Note: Ensure GROK_API_KEY is set in your .env.local file
const openai = new OpenAI({
  apiKey: process.env.GROK_API_KEY || "",
  baseURL: "https://api.x.ai/v1",
})

interface ParsedCityData {
  neighborhoods: any[]
  organizations: any[]
  cityCoordinates: {
    lat: number
    lng: number
  }
  stats: {
    totalOrganizations: number
    churchCount: number
    nonprofitCount: number
    neighborhoodCount: number
    zipCodeCount: number
    strategicOpportunitiesCount: number
    highPriorityCount: number
    serviceGapsCount: number
  }
  insights: {
    id: string
    type: "opportunity" | "challenge" | "strength" | "gap"
    title: string
    description: string
    location: string
    priority: "urgent" | "high" | "medium" | "low"
  }[]
  featuredOrganizations: {
    name: string
    type: string
    neighborhood: string
    strength: string
    gap: string
  }[]
  demographics: {
    // Radial chart needs richer data: multiple metrics per category
    raceDistribution: { 
      name: string; 
      value: number; 
      povertyRate: number; // Correlated metric
      accessIndex: number; // Correlated metric (0-100)
    }[]
    ageDistribution: { name: string; value: number }[]
  }
  programTaxonomy: { 
    name: string
    children: { 
      name: string
      value?: number
      children?: { name: string; value: number }[] // 3 levels deep
    }[]
  }[] 
}

/**
 * Extracts text from a .docx file
 */
export async function extractTextFromDocx(filePath: string): Promise<string> {
  try {
    const buffer = fs.readFileSync(filePath)
    const result = await mammoth.extractRawText({ buffer })
    return result.value
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error)
    throw new Error(`Failed to read document: ${filePath}`)
  }
}

/**
 * Analyzes text using Grok to generate structured city data
 */
export async function analyzeCityData(text: string, cityName: string): Promise<ParsedCityData> {
  const prompt = `
    You are a data analyst for a city intelligence platform. 
    Analyze the following document content about ${cityName} and extract structured data for complex visualizations.
    
    Return ONLY a valid JSON object with the following structure (no markdown formatting):
    {
      "cityCoordinates": { "lat": number, "lng": number },
      "stats": {
        "totalOrganizations": number,
        "churchCount": number,
        "nonprofitCount": number,
        "neighborhoodCount": number,
        "zipCodeCount": number,
        "strategicOpportunitiesCount": number,
        "highPriorityCount": number,
        "serviceGapsCount": number
      },
      "demographics": {
        "ageDistribution": [
          { "name": "0-18", "value": number },
          { "name": "19-35", "value": number },
          { "name": "36-50", "value": number },
          { "name": "51-65", "value": number },
          { "name": "65+", "value": number }
        ],
        "raceDistribution": [
          { 
            "name": "White", 
            "value": number, // Population percentage
            "povertyRate": number, // Estimated poverty percentage for this group
            "accessIndex": number // Estimated access to services (0-100)
          },
          { "name": "Black", "value": number, "povertyRate": number, "accessIndex": number },
          { "name": "Hispanic", "value": number, "povertyRate": number, "accessIndex": number },
          { "name": "Asian", "value": number, "povertyRate": number, "accessIndex": number },
          { "name": "Other", "value": number, "povertyRate": number, "accessIndex": number }
        ]
      },
      "programTaxonomy": [
        {
          "name": "Category Name (e.g. Social Services)",
          "children": [
             { 
               "name": "Sub-category (e.g. Food Security)", 
               "children": [
                 { "name": "Food Pantries", "value": number },
                 { "name": "Community Gardens", "value": number }
               ]
             },
             {
               "name": "Sub-category (e.g. Housing)",
               "children": [
                 { "name": "Shelters", "value": number },
                 { "name": "Affordable Housing", "value": number }
               ]
             }
          ]
        }
      ],
      "insights": [
        {
          "id": "string (kebab-case-id)",
          "type": "opportunity" | "challenge" | "strength" | "gap",
          "title": "string",
          "description": "string",
          "location": "string (neighborhood name)",
          "priority": "urgent" | "high" | "medium" | "low"
        }
      ],
      "featuredOrganizations": [
         {
          "name": "Organization Name",
          "type": "Church" | "Nonprofit",
          "neighborhood": "string",
          "strength": "string (short description)",
          "gap": "string (short description)"
         }
      ],
      "neighborhoods": [
        {
          "name": "Neighborhood Name",
          "lat": number, // approximate central latitude
          "lng": number, // approximate central longitude
          "poverty": number, // percentage (0-100)
          "churches": number, // count
          "nonprofits": number, // count
          "housing": number, // housing cost index (0-100, relative to city avg)
          "income": number, // median income
          "education": number // education index (0-100)
        }
      ],
      "organizations": [
        {
          "name": "Organization Name",
          "type": "church" | "nonprofit",
          "lat": number,
          "lng": number,
          "neighborhood": "Neighborhood Name",
          "focus": ["Topic 1", "Topic 2"]
        }
      ]
    }

    If specific coordinates aren't in the text, estimate them based on the real-world location of the neighborhood or organization in ${cityName}.
    If specific metrics (poverty, income, etc.) aren't explicitly stated, infer reasonable estimates based on the context or typical demographics for that area description.
    
    For the "programTaxonomy", create a rich 3-level hierarchy. Group broad sectors (Health, Education, Social Services) -> Specific Areas (Mental Health, K-12) -> Specific Programs (Counseling, After-school).
    For "raceDistribution", estimate correlated metrics like "povertyRate" and "accessIndex" based on the socioeconomic context described in the documents.
    
    Document Content:
    ${text.substring(0, 100000)} // Truncate to avoid token limits if necessary
  `

  try {
    const completion = await openai.chat.completions.create({
      model: "grok-2-latest",
      messages: [
        { role: "system", content: "You are a helpful data analyst assistant that outputs raw JSON." },
        { role: "user", content: prompt },
      ],
    })

    const content = completion.choices[0].message.content || "{}"
    
    // Clean up potential markdown code blocks
    const jsonString = content.replace(/```json\n?|\n?```/g, "").trim()
    
    return JSON.parse(jsonString)
  } catch (error) {
    console.error("Error calling Grok API:", error)
    throw new Error("Failed to analyze city data")
  }
}

/**
 * Process all documents for a specific city
 */
export async function processCityDocuments(citySlug: string): Promise<ParsedCityData> {
  const dataDir = path.join(process.cwd(), "data", citySlug)
  const cacheFile = path.join(dataDir, "data.json")
  
  // 1. Check for cached data.json
  if (fs.existsSync(cacheFile)) {
    try {
      const cachedData = fs.readFileSync(cacheFile, "utf-8")
      const parsed = JSON.parse(cachedData)
      
      // Check if it has the rich 3-level hierarchy
      // The old structure was 2 levels or 1 level
      // We check: programTaxonomy[0].children[0].children exists
      const isRich = parsed.programTaxonomy && 
                     parsed.programTaxonomy.length > 0 && 
                     parsed.programTaxonomy[0].children &&
                     parsed.programTaxonomy[0].children[0] &&
                     parsed.programTaxonomy[0].children[0].children

      if (isRich) {
        return parsed
      }
      // If cache is stale (simple structure), re-process
      console.log("Cache is stale (simple structure), re-processing for rich data...")
    } catch (error) {
      console.error(`Error reading cache file for ${citySlug}:`, error)
      // Fall through to processing
    }
  }

  if (!fs.existsSync(dataDir)) {
    throw new Error(`Data directory not found for city: ${citySlug}`)
  }

  const files = fs.readdirSync(dataDir).filter(file => file.endsWith(".docx"))
  
  if (files.length === 0) {
    console.warn(`No .docx files found for ${citySlug}, returning default/empty data`)
    return {
      cityCoordinates: { lat: 0, lng: 0 },
      stats: {
        totalOrganizations: 0,
        churchCount: 0,
        nonprofitCount: 0,
        neighborhoodCount: 0,
        zipCodeCount: 0,
        strategicOpportunitiesCount: 0,
        highPriorityCount: 0,
        serviceGapsCount: 0
      },
      demographics: { ageDistribution: [], raceDistribution: [] },
      programTaxonomy: [],
      insights: [],
      featuredOrganizations: [],
      neighborhoods: [],
      organizations: []
    }
  }

  let combinedText = ""
  for (const file of files) {
    const text = await extractTextFromDocx(path.join(dataDir, file))
    combinedText += `\n--- Document: ${file} ---\n${text}\n`
  }

  const data = await analyzeCityData(combinedText, citySlug)

  // 2. Save to cache
  try {
    fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2))
  } catch (error) {
    console.error(`Error saving cache file for ${citySlug}:`, error)
  }

  return data
}
