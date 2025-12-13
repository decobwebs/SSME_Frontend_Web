import { NextRequest, NextResponse } from "next/server";

// POST /api/tasks/[id]/rate - Rate a completed task
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = request.headers.get("authorization");
    if (!token) {
      return NextResponse.json(
        { error: "No authorization token" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/tasks/${id}/rate`;
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return NextResponse.json(
        { error: "Request timeout - server took too long to respond" },
        { status: 504 }
      );
    }
    console.error("Rate task error:", error);
    return NextResponse.json({ error: "Failed to rate task" }, { status: 500 });
  }
}
