import { NextResponse } from "next/server";
import { apiError, CACHE_HEADERS } from "@/lib/api";
import { getRawFeatures } from "@/lib/data";

export async function GET() {
  try {
    const features = await getRawFeatures();
    return NextResponse.json(features, { headers: CACHE_HEADERS });
  } catch (error) {
    return apiError(error);
  }
}
