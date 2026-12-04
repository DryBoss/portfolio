import { NextResponse, type NextRequest } from "next/server";
import { apiError, CACHE_HEADERS } from "@/lib/api";
import { getRawProjectDetail } from "@/lib/data";

/**
 * Accepts a URL slug ("game-of-life") or the project name itself, in any case
 * ("Game Of Life"). Matching ignores case and punctuation, so every link the
 * old exact-name lookup handled still resolves.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  try {
    const { name } = await params;
    const project = await getRawProjectDetail(name);

    if (!project) {
      return NextResponse.json({ message: "Project not found" }, { status: 404 });
    }
    return NextResponse.json(project, { headers: CACHE_HEADERS });
  } catch (error) {
    return apiError(error);
  }
}
