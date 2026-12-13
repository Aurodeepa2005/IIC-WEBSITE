/**
 * Centralized API client for the Idea Innovation Cell (IIC) backend.
 * This is the ONLY module in the frontend that communicates with the Express API.
 * All types match the Prisma schema defined in PROJECT_BRIEF.md.
 */

export interface Project {
  id: number;
  title: string;
  description: string;
  image_path: string;
  display_order: number;
}

export interface Event {
  id: number;
  title: string;
  image_path: string;
  description: string;
  display_order: number;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  image_path: string | null;
}

export type PatentStatus = "filed" | "granted";

export interface Patent {
  id: number;
  title: string;
  patent_number: string | null;
  status: PatentStatus | null;
  attribution: string | null;
  image_path: string | null;
  display_order: number;
}

export interface MediaCoverage {
  id: number;
  title: string;
  description: string;
  image_path: string;
  display_order: number;
}

export type MemberType = "coordinator" | "member";

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  member_type: MemberType;
  batch: string | null;
  image_path: string;
  linkedin_url: string | null;
  github_url: string | null;
  display_order: number;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface ContactMessageResponse {
  message: string;
}

/**
 * Custom error class thrown by API functions so UI ErrorState components
 * can present clean, user-friendly messages without exposing raw internals.
 */
export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Resolves the normalized backend base URL from NEXT_PUBLIC_API_URL.
 */
function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  return baseUrl.replace(/\/+$/, "");
}

/**
 * Core request helper wrapping fetch() with request-time execution ("no-store"),
 * JSON parsing, and safe error translation when the backend is unreachable or returns an error.
 */
async function requestApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${getApiBaseUrl()}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      cache: "no-store",
      headers: {
        ...(options?.body ? { "Content-Type": "application/json" } : {}),
        ...options?.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Unable to reach the IIC server right now. Please verify the backend service is running and try again."
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const serverMessage =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof (payload as { error?: unknown }).error === "string"
        ? (payload as { error: string }).error
        : null;

    if (response.status >= 500) {
      throw new ApiError(
        "The server encountered an unexpected issue while processing this request.",
        response.status
      );
    }

    throw new ApiError(
      serverMessage || `Request failed with status ${response.status}.`,
      response.status
    );
  }

  return payload as T;
}

/**
 * Fetches all projects ordered by display_order ascending, then id ascending.
 * Runs at request time on the server (cache: "no-store").
 */
export async function getProjects(): Promise<Project[]> {
  return requestApi<Project[]>("/api/projects");
}

/**
 * Fetches all events ordered by display_order ascending, then id ascending.
 * Runs at request time on the server (cache: "no-store").
 */
export async function getEvents(): Promise<Event[]> {
  return requestApi<Event[]>("/api/events");
}

/**
 * Fetches all achievements ordered by id ascending.
 * Runs at request time on the server (cache: "no-store").
 */
export async function getAchievements(): Promise<Achievement[]> {
  return requestApi<Achievement[]>("/api/achievements");
}

/**
 * Fetches all patents ordered by display_order ascending, then id ascending.
 * Runs at request time on the server (cache: "no-store").
 */
export async function getPatents(): Promise<Patent[]> {
  return requestApi<Patent[]>("/api/patents");
}

/**
 * Fetches all media coverage articles ordered by display_order ascending, then id ascending.
 * Runs at request time on the server (cache: "no-store").
 */
export async function getMediaCoverage(): Promise<MediaCoverage[]> {
  return requestApi<MediaCoverage[]>("/api/media-coverage");
}

/**
 * Fetches all team members as a flat list ordered by display_order ascending, then id ascending.
 * Runs at request time on the server (cache: "no-store").
 */
export async function getTeam(): Promise<TeamMember[]> {
  return requestApi<TeamMember[]>("/api/team");
}

/**
 * Submits a validated contact form message to POST /api/contact.
 * Throws ApiError containing validation or rate-limit messages on failure.
 */
export async function sendContactMessage(
  input: ContactMessageInput
): Promise<ContactMessageResponse> {
  return requestApi<ContactMessageResponse>("/api/contact", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
