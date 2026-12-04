import { NextResponse } from "next/server";
import { apiError, CACHE_HEADERS } from "@/lib/api";
import { getRawProjects } from "@/lib/data";

export async function GET() {
  try {
    const projects = await getRawProjects();
    return NextResponse.json(projects, { headers: CACHE_HEADERS });
  } catch (error) {
    return apiError(error);
  }
}
