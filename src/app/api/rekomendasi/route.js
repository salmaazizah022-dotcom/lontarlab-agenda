
export async function POST(request) {
  try {
    const { query } = await request.json();

    if (!query || !query.trim()) {
      return Response.json(
        { message: "Topik pencarian belum diisi." },
        { status: 400 }
      );
    }

    const apiKey = process.env.TAVILY_API_KEY;

    if (!apiKey) {
      return Response.json(
        { message: "API Key Tavily belum ditemukan." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://api.tavily.com/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          query: query.trim(),
          search_depth: "basic",
          topic: "general",
          max_results: 5,
          include_answer: false,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { message: data.detail || "Pencarian gagal." },
        { status: response.status }
      );
    }

    return Response.json({
      results: data.results || [],
    });
  } catch (error) {
    console.error("Error pencarian:", error);

    return Response.json(
      { message: "Terjadi kesalahan saat mencari materi." },
      { status: 500 }
    );
  }
}
