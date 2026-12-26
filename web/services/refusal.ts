import type * as bg from "@bgord/ui";

const explained = ["movement.name.is.unique.for.plan.section", "movement.exercise.is.unique"] as const;

export class Refusal {
  // Turns a refused response into a mutation error that carries the backend reason
  static async guard(request: Promise<Response>) {
    const response = await request;

    if (response.ok) return response;

    const { message } = await response.json();
    throw new Error(message);
  }

  static explain(error: unknown, fallback: bg.TranslationsKeyType): bg.TranslationsKeyType {
    return explained.find((reason) => error instanceof Error && error.message === reason) ?? fallback;
  }
}
