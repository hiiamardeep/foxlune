export async function request<T>(url: string, method = "GET", data?: object): Promise<T> {
  const response = await fetch(url, {
    method,
    cache: "no-store",
    ...(data ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {}),
  });
  if (response.status === 401) window.location.replace("/login");
  if (response.status === 204) return undefined as T;
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || "Request failed. Please try again.");
  return result;
}
