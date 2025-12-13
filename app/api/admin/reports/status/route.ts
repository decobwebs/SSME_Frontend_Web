import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { error: "Authorization header is required" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const reportDate = searchParams.get("report_date");
    const statusFilter = searchParams.get("status_filter");

    if (!reportDate) {
      return NextResponse.json(
        { error: "report_date is required" },
        { status: 400 }
      );
    }

    let apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/reports/status?report_date=${reportDate}`;

    if (statusFilter) {
      apiUrl += `&status_filter=${statusFilter}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        console.error("API Error:", data);
        return NextResponse.json(
          { error: data.detail || "Failed to fetch report status" },
          { status: response.status }
        );
      }

      return NextResponse.json(data);
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      if (fetchError.name === "AbortError") {
        return NextResponse.json(
          {
            error:
              "Request timeout. The server may be starting up, please try again.",
          },
          { status: 504 }
        );
      }
      throw fetchError;
    }
  } catch (error: any) {
    console.error("Server error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
