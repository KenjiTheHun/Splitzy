import { NextRequest } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ receiptId: string }> }
) {
  try {
    const { receiptId } = await params;
    const formData = await request.formData();

    const res = await fetch(`${BACKEND_URL}/api/receipts/${receiptId}/scan`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      return Response.json(
        { error: "Failed to upload receipt" },
        { status: res.status }
      );
    }

    return new Response(null, { status: 202 });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}
