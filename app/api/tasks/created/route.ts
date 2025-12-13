import { NextRequest, NextResponse } from "next/server";

// GET /api/tasks/created - Get tasks created by me
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization");
    if (!token) {
      return NextResponse.json(
        { error: "No authorization token" },
        { status: 401 }
      );
    }

    const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/tasks/created`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: token,
      },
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
    console.error("Get created tasks error:", error);
    return NextResponse.json(
      { error: "Failed to fetch created tasks" },
      { status: 500 }
    );
  }
}
