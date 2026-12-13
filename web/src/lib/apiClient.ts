import { z } from "zod";

/**
 * Appels à l'API Python pour toute écriture portant une règle métier.
 * Le jeton de session Supabase de l'utilisateur est transmis : l'API vérifie elle-même ses droits.
 */

const apiErrorSchema = z.object({ code: z.string(), message: z.string() });

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function callApi<T>(
  path: string,
  options: { method?: "GET" | "POST" | "PATCH"; body?: unknown; accessToken: string; schema: z.ZodType<T> },
): Promise<T> {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) {
    throw new Error("API_BASE_URL est obligatoire");
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${options.accessToken}` },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(payload);
    throw new ApiError(
      response.status,
      parsed.success ? parsed.data.code : "erreur_inconnue",
      parsed.success ? parsed.data.message : "Erreur de l'API",
    );
  }
  return options.schema.parse(payload);
}
