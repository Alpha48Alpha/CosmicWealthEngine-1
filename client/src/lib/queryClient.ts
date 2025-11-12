import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    // Handle 401 specifically for redirects
    if (res.status === 401) {
      // Redirect to login page
      window.location.href = "/";
      throw new Error("Authentication required");
    }
    
    // Try to get error message from response
    let errorMessage = res.statusText;
    try {
      const errorJson = await res.json();
      errorMessage = errorJson.error || errorJson.message || errorMessage;
    } catch {
      // If response is not JSON, try text
      try {
        errorMessage = await res.text() || errorMessage;
      } catch {
        // Use default status text if all else fails
      }
    }
    
    throw new Error(`${res.status}: ${errorMessage}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include", // CRITICAL: Include cookies in requests
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include", // CRITICAL: Include cookies in requests
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

// Default query function with improved error handling
const defaultQueryFn: QueryFunction = async ({ queryKey }) => {
  const url = queryKey.join("/") as string;
  const response = await fetch(url, {
    credentials: "include", // CRITICAL: Include cookies
  });
  
  if (!response.ok) {
    if (response.status === 401) {
      // For 401, return null on user/me endpoints, otherwise redirect
      if (url.includes("/api/user/me")) {
        return null;
      }
      // Redirect to login on 401 for other endpoints
      window.location.href = "/";
      throw new Error("Authentication required");
    }
    
    let errorMessage = response.statusText;
    try {
      const error = await response.json();
      errorMessage = error.error || error.message || errorMessage;
    } catch {
      // If response is not JSON, use status text
    }
    
    throw new Error(errorMessage || `Request failed: ${response.statusText}`);
  }
  
  return response.json();
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: defaultQueryFn, // Use our improved default query function
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
