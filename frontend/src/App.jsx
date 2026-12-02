import { useEffect, useState } from "react";
import { getTasks, addTask, updateTask, deleteTask } from "./api.js";
import Dance from "./Dance.jsx";

const NEXT = { todo: "doing", doing: "done", done: "todo" };
const LABEL = { todo: "To do", doing: "In progress", done: "Done" };
const empty = { title: "", notes: "", priority: "medium", dueDate: "" };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = () => getTasks(q, status).then(setTasks).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [q, status]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) return setError("Give your task a title.");
    try {
      editId ? await updateTask(editId, form) : await addTask(form);
      setForm(empty); setEditId(null); load();
    } catch (err) { setError(err.message); }
  };
  const edit = (t) => { setEditId(t._id); setForm({ title: t.title, notes: t.notes, priority: t.priority, dueDate: t.dueDate?.slice(0, 10) || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const cycle = (t) => updateTask(t._id, { status: NEXT[t.status] }).then(load);
  const remove = (t) => deleteTask(t._id).then(load);

  const done = tasks.filter((t) => t.status === "done").length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const overdue = (t) => t.dueDate && t.status !== "done" && new Date(t.dueDate) < new Date();

  return (
    <main>
      <h1><Dance text="Task Dance" mode="always" /></h1>
      <p className="sub">Hover over any word. Finish a task and watch it fall.</p>

      <div className="bar" title={`${pct}% done`}><i style={{ width: pct + "%" }} /></div>
      <p className="count">{done} of {tasks.length} done</p>

      <form onSubmit={submit} className="card">
        <input placeholder="What needs doing?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={80} />
        <input placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <div className="row">
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option>
          </select>
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <button className="main">{editId ? "Save changes" : "Add task"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
        </div>
        {error && <p className="err">{error}</p>}
      </form>

      <div className="row filters">
        <input placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} />
        {["all", "todo", "doing", "done"].map((s) => (
          <button key={s} className={status === s ? "on" : ""} onClick={() => setStatus(s)}>{s === "all" ? "All" : LABEL[s]}</button>
        ))}
      </div>

      {tasks.length === 0 && <p className="empty">No tasks here. Add one above to get started.</p>}
      <ul>
        {tasks.map((t) => (
          <li key={t._id} className={`task p-${t.priority} s-${t.status}`}>
            <button className="state" onClick={() => cycle(t)} title="Click to change status">{LABEL[t.status]}</button>
            <div className="body">
              <h3><Dance text={t.title} fallen={t.status === "done"} /></h3>
              {t.notes && <p>{t.notes}</p>}
              <small>{t.priority} priority{t.dueDate && ` · due ${t.dueDate.slice(0, 10)}`}{overdue(t) && <b className="late"> · overdue</b>}</small>
            </div>
            <div className="acts"><button onClick={() => edit(t)}>Edit</button><button onClick={() => remove(t)}>Delete</button></div>
          </li>
        ))}
      </ul>
    </main>
  );
}
