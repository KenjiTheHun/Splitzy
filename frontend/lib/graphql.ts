const API_URL = "/api/graphql";

export async function graphql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables }),
    });
    const json = await res.json();
    if (json.errors) throw new Error(json.errors[0]?.message || "GraphQL error");
    if (json.data == null) {
        const msg = json.errors?.[0]?.message || JSON.stringify(json);
        throw new Error(msg);
    }
    return json.data;
}
