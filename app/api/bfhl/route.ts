import { NextRequest, NextResponse } from "next/server";
import { processData } from "../../../lib/processor";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!Array.isArray(body.data)) {
      return NextResponse.json(
        { error: "data must be array" },
        { status: 400 }
      );
    }

    const result = processData(body.data);

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }
}

export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
