const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const res = await fetch(`${BACKEND_URL}/graphql`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        const data = await res.json();
        return Response.json(data);
    } catch (e) {
        return Response.json(
            { errors: [{ message: String(e) }] },
            { status: 500 }
        );
    }
}
