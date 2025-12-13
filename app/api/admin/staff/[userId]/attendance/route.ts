import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await context.params;
    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");

    console.log(
      "Attendance request for user:",
      userId,
      "month:",
      month,
      "year:",
      year
    );

    const token = request.headers.get("Authorization");
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Build query parameters - only add if they exist and are not 'undefined' string
    const queryParams = new URLSearchParams();
    if (month && month !== "undefined") queryParams.append("month", month);
    if (year && year !== "undefined") queryParams.append("year", year);

    const queryString = queryParams.toString();
    const url = `${
      process.env.NEXT_PUBLIC_API_BASE_URL
    }/admin/staff/${userId}/attendance${queryString ? `?${queryString}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`Staff ${userId} attendance error:`, {
        status: response.status,
        data,
        url,
      });
      return NextResponse.json(
        {
          error:
            data.detail || data.message || "Failed to fetch staff attendance",
          details: data,
        },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching staff attendance:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
