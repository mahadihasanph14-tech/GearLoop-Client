const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  // Only set JSON content type when the body is not FormData
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  // Get Better Auth JWT token
  try {
    const tokenResponse = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (tokenResponse.ok) {
      const tokenData = await tokenResponse.json();

      if (tokenData?.token) {
        headers.set(
          "Authorization",
          `Bearer ${tokenData.token}`,
        );
      }
    }
  } catch (error) {
    console.warn("JWT token fetch failed:", error);
  }

  // Send request to Express backend
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`,
    );
  }

  return data as T;
}