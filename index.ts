import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const responseSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    destination: { type: "string" },
    summary: { type: "string" },
    days: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          day: { type: "integer" },
          title: { type: "string" },
          activities: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                name: { type: "string" },
                description: { type: "string" },
                category: { type: "string" },
                estimated_cost_eur: { type: "integer" },
              },
              required: ["name", "description", "category", "estimated_cost_eur"],
            },
          },
          day_total_eur: { type: "integer" },
        },
        required: ["day", "title", "activities", "day_total_eur"],
      },
    },
    total_estimate_eur: { type: "integer" },
    tips: { type: "array", items: { type: "string" } },
  },
  required: ["destination", "summary", "days", "total_estimate_eur", "tips"],
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return jsonResponse({ error: "Méthode non autorisée." }, 405);

  const authorization = request.headers.get("Authorization");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const openAiKey = Deno.env.get("OPENAI_API_KEY");
  const model = Deno.env.get("OPENAI_MODEL");
  if (!authorization || !supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ error: "Connecte-toi à Travelio pour préparer un itinéraire." }, 401);
  }
  if (!openAiKey || !model) {
    return jsonResponse({ error: "Le service IA n’est pas encore configuré. Consulte le README." }, 503);
  }

  const token = authorization.replace(/^Bearer\s+/i, "");
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !userData.user) return jsonResponse({ error: "Session expirée. Reconnecte-toi." }, 401);

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "La demande de voyage est invalide." }, 400);
  }
  const destination = typeof payload.destination === "string" ? payload.destination.trim().slice(0, 120) : "";
  const days = Number(payload.days);
  const budget = Number(payload.budget);
  const interests = Array.isArray(payload.interests)
    ? payload.interests.filter((value): value is string => typeof value === "string").slice(0, 8).map((value) => value.slice(0, 60))
    : [];
  if (!destination || !Number.isInteger(days) || days < 1 || days > 30 || !Number.isInteger(budget) || budget < 100 || budget > 100000) {
    return jsonResponse({ error: "Vérifie la destination, la durée et le budget." }, 400);
  }

  const userInput = JSON.stringify({ destination, duration_days: days, total_budget_eur: budget, interests });
  try {
    const aiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${openAiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        tools: [{ type: "web_search" }],
        input: [
          {
            role: "developer",
            content: "Tu es un conseiller de voyage francophone. Propose un itinéraire concret, équilibré et adapté au budget total fourni. Utilise la recherche web pour vérifier les idées d'activités et éviter les lieux définitivement fermés. Réponds en français. Prévois exactement le nombre de jours demandé et 2 à 4 activités par jour. Estime les coûts réalistes en euros, précise quand une estimation est incertaine, et garde le total dans le budget. N'invente pas de réservation, de disponibilité, d'horaire précis ni de prix garanti. Le budget inclut les activités, repas et déplacements locaux, hors transport international et hébergement sauf si l'utilisateur le demande.",
          },
          { role: "user", content: userInput },
        ],
        text: { format: { type: "json_schema", name: "travel_plan", strict: true, schema: responseSchema } },
      }),
    });

    const result = await aiResponse.json();
    if (!aiResponse.ok) {
      console.error("OpenAI Responses API error", aiResponse.status, result?.error?.type || "unknown");
      return jsonResponse({ error: "L’assistant n’a pas pu générer le voyage. Réessaie dans un instant." }, 502);
    }
    const outputText = (result.output || [])
      .filter((item: { type?: string }) => item.type === "message")
      .flatMap((item: { content?: Array<{ type?: string; text?: string }> }) => item.content || [])
      .filter((item: { type?: string; text?: string }) => item.type === "output_text" && item.text)
      .map((item: { text: string }) => item.text)
      .join("\n");
    if (!outputText) return jsonResponse({ error: "L’assistant n’a pas renvoyé d’itinéraire. Réessaie." }, 502);
    const itinerary = JSON.parse(outputText);
    return jsonResponse({ itinerary });
  } catch (error) {
    console.error("Travel plan generation failed", error instanceof Error ? error.message : "unknown");
    return jsonResponse({ error: "Impossible de joindre l’assistant pour le moment." }, 502);
  }
});
