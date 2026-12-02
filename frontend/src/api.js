// INTERFACE-to-backend layer: all HTTP calls live here
const call = async (url, opts) => {
  const r = await fetch("/api/tasks" + url, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!r.ok) throw new Error((await r.json()).error || "Request failed");
  return r.json();
};
export const getTasks = (q = "", status = "all") => call(`?q=${encodeURIComponent(q)}&status=${status}`);
export const addTask = (t) => call("", { method: "POST", body: JSON.stringify(t) });
export const updateTask = (id, t) => call("/" + id, { method: "PUT", body: JSON.stringify(t) });
export const deleteTask = (id) => call("/" + id, { method: "DELETE" });
