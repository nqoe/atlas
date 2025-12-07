import { NextRequest, NextResponse } from "next/server"
import { processCityDocuments } from "@/lib/city-data-processor"

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ city: string }> }
) {
  const params = await props.params;
  const city = params.city

  // Validate city (basic check)
  const validCities = ["louisville", "hendersonville", "virginia"]
  if (!validCities.includes(city)) {
    return NextResponse.json({ error: "Invalid city" }, { status: 400 })
  }

  try {
    // In a real production app, we might want to cache this result
    // or trigger the processing via a background job if files are large.
    // For this demo, we'll process on-demand.
    const data = await processCityDocuments(city)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching city data:", error)
    return NextResponse.json(
      { error: "Failed to fetch city data" },
      { status: 500 }
    )
  }
}

