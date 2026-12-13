const call = async (url, options = {}) => {
  let response;
  try {
    response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("Could not connect to TaskDance. Check that the backend and MongoDB are running.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error || "Request failed. Please try again.");
    error.status = response.status;
    throw error;
  }
  if (data === null) throw new Error("The server returned an invalid response.");
  return data;
};

export const getCurrentUser = async () => (await call("/api/auth/me")).user;
export const signUp = async (details) => (await call("/api/auth/signup", { method: "POST", body: JSON.stringify(details) })).user;
export const signIn = async (details) => (await call("/api/auth/login", { method: "POST", body: JSON.stringify(details) })).user;
export const signOut = () => call("/api/auth/logout", { method: "POST" });

export const getTasks = (q = "", status = "all") => call(`/api/tasks?q=${encodeURIComponent(q)}&status=${status}`);
export const addTask = (task) => call("/api/tasks", { method: "POST", body: JSON.stringify(task) });
export const updateTask = (id, task) => call(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(task) });
export const deleteTask = (id) => call(`/api/tasks/${id}`, { method: "DELETE" });
