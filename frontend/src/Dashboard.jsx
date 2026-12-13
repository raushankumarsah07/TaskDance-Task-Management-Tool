import { useEffect, useMemo, useState } from "react";
import { getTasks, addTask, updateTask, deleteTask } from "./api.js";
import Dance from "./Dance.jsx";

const NEXT = { todo: "doing", doing: "done", done: "todo" };
const LABEL = { todo: "To do", doing: "In progress", done: "Completed" };
const EMPTY_FORM = { title: "", notes: "", priority: "medium", dueDate: "" };
const parseDueDate = (value) => new Date(`${value.slice(0, 10)}T00:00:00`);

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    circle: <><circle cx="12" cy="12" r="8.5" /><path d="M8.5 12h7" /></>,
    play: <><circle cx="12" cy="12" r="8.5" /><path d="m10 8.5 5 3.5-5 3.5z" /></>,
    check: <><circle cx="12" cy="12" r="8.5" /><path d="m8.5 12 2.2 2.2 4.8-4.8" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
    edit: <><path d="m14 5 5 5M4 20l4.3-.9L19 8.4 15.6 5 4.9 15.7 4 20Z" /></>,
    trash: <><path d="M4 7h16M10 11v5M14 11v5M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function formatDueDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(parseDueDate(value));
}

function getDueState(value, status) {
  if (!value || status === "done") return "";
  const due = parseDueDate(value);
  const today = new Date();
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  if (due < today) return "overdue";
  if (due.getTime() === today.getTime()) return "today";
  return "";
}

export default function Dashboard({ user, onSignOut, onUnauthorized, sessionError }) {
  const [allTasks, setAllTasks] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState(EMPTY_FORM);
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reportError = (requestError) => {
    if (requestError.status === 401) onUnauthorized();
    else setError(requestError.message);
  };

  const load = async () => {
    try {
      setAllTasks(await getTasks());
      setError("");
    } catch (e) {
      reportError(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const tasks = useMemo(() => {
    const query = q.trim().toLowerCase();
    return allTasks.filter((task) => {
      const matchesStatus = status === "all" || task.status === status;
      const matchesQuery = !query || `${task.title} ${task.notes || ""}`.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [allTasks, q, status]);

  const counts = useMemo(() => ({
    all: allTasks.length,
    todo: allTasks.filter((task) => task.status === "todo").length,
    doing: allTasks.filter((task) => task.status === "doing").length,
    done: allTasks.filter((task) => task.status === "done").length,
  }), [allTasks]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const dueSoon = allTasks.filter((task) => {
    if (!task.dueDate || task.status === "done") return false;
    const due = parseDueDate(task.dueDate);
    return due >= today && due <= nextWeek;
  }).length;
  const overdue = allTasks.filter((task) => getDueState(task.dueDate, task.status) === "overdue").length;
  const progress = counts.all ? Math.round((counts.done / counts.all) * 100) : 0;
  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  const openNewTask = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setFormOpen(false);
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!form.title.trim()) {
      setError("Give your task a title.");
      return;
    }
    try {
      if (editId) await updateTask(editId, form);
      else await addTask(form);
      closeForm();
      await load();
    } catch (e) {
      reportError(e);
    }
  };

  const edit = (task) => {
    setEditId(task._id);
    setForm({ title: task.title, notes: task.notes || "", priority: task.priority, dueDate: task.dueDate?.slice(0, 10) || "" });
    setError("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeStatus = async (task) => {
    try {
      await updateTask(task._id, { status: NEXT[task.status] });
      await load();
    } catch (e) {
      reportError(e);
    }
  };

  const remove = async (task) => {
    try {
      await deleteTask(task._id);
      await load();
    } catch (e) {
      reportError(e);
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setStatus("all"); }}>
          <span className="brand-mark"><Icon name="spark" size={21} /></span>
          <span>task<span className="brand-accent">dance</span></span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Task views">
          {[
            { id: "all", label: "Overview", icon: "grid" },
            { id: "todo", label: "To do", icon: "circle" },
            { id: "doing", label: "In progress", icon: "play" },
            { id: "done", label: "Completed", icon: "check" },
          ].map((item) => (
            <button key={item.id} className={`nav-item ${status === item.id ? "active" : ""}`} onClick={() => setStatus(item.id)}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
              <span className="nav-count">{counts[item.id]}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-icon"><Icon name="spark" size={17} /></span>
            <strong>Little by little.</strong>
            <p>Every task finished is a step forward.</p>
            <div className="mini-progress"><i style={{ width: `${progress}%` }} /></div>
            <small>{progress}% of your tasks complete</small>
          </div>
          <div className="sidebar-footer"><span className="online-dot" /> Your personal workspace</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{status === "all" ? "Overview" : LABEL[status]}</strong></div>
          <div className="topbar-right">
            <span className="date-label"><Icon name="calendar" size={16} />{dateLabel}</span>
            <span className="user-name">{user.name}</span>
            <button className="sign-out-button" onClick={onSignOut}>Sign out</button>
            <span className="avatar" aria-label={`Signed in as ${user.name}`}>{user.name.slice(0, 1).toUpperCase()}</span>
          </div>
        </header>

        {sessionError && <p className="error-message session-error" role="alert">{sessionError}</p>}

        <section className="welcome-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR DAY, YOUR PACE</div>
            <h1>Make room for<br /><span>what matters.</span></h1>
            <p className="welcome-copy">A little progress adds up. Here’s where your focus is today.</p>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="art-sun" />
            <div className="art-card art-card-back"><span>✦</span></div>
            <div className="art-card art-card-front"><span className="art-check"><Icon name="check" size={22} /></span><span className="art-lines"><i /><i /><i /></span></div>
            <span className="art-spark art-spark-one">✳</span>
            <span className="art-spark art-spark-two">✦</span>
          </div>
        </section>

        <section className="stats-grid" aria-label="Task summary">
          <article className="stat-card stat-total">
            <div className="stat-top"><span className="stat-icon"><Icon name="grid" /></span><span className="stat-caption">ALL TIME</span></div>
            <strong className="stat-number">{counts.all}</strong>
            <span className="stat-label">Total tasks</span>
            <span className="stat-decoration">✳</span>
          </article>
          <article className="stat-card stat-active">
            <div className="stat-top"><span className="stat-icon"><Icon name="play" /></span><span className="stat-caption">IN MOTION</span></div>
            <strong className="stat-number">{counts.doing}</strong>
            <span className="stat-label">In progress</span>
            <span className="stat-decoration">↗</span>
          </article>
          <article className="stat-card stat-upcoming">
            <div className="stat-top"><span className="stat-icon"><Icon name="calendar" /></span><span className="stat-caption">NEXT 7 DAYS</span></div>
            <strong className="stat-number">{dueSoon}</strong>
            <span className="stat-label">Coming up{overdue > 0 && <span className="overdue-inline"> · {overdue} overdue</span>}</span>
            <span className="stat-decoration">◷</span>
          </article>
          <article className="stat-card stat-complete">
            <div className="stat-top"><span className="stat-icon"><Icon name="check" /></span><span className="stat-caption">NICE WORK</span></div>
            <strong className="stat-number">{counts.done}</strong>
            <span className="stat-label">Completed</span>
            <span className="stat-decoration">✦</span>
          </article>
        </section>

        <section className="progress-panel">
          <div className="progress-copy">
            <span className="progress-kicker">YOUR MOMENTUM</span>
            <strong>{progress}% <span>of all tasks complete</span></strong>
          </div>
          <div className="progress-track" role="progressbar" aria-label="Tasks completed" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
            <span style={{ width: `${progress}%` }} />
          </div>
          <span className="progress-count">{counts.done} of {counts.all}</span>
        </section>

        <section className="tasks-section">
          <div className="section-heading">
            <div>
              <div className="section-overline">KEEP THE MOMENTUM</div>
              <h2>{status === "all" ? "Your tasks" : LABEL[status]} <span className="heading-count">{tasks.length}</span></h2>
            </div>
            <button className="create-button" onClick={openNewTask}><Icon name="plus" size={17} /> New task</button>
          </div>

          {formOpen && (
            <form className="task-form" onSubmit={submit}>
              <div className="form-heading">
                <div><span className="form-icon"><Icon name={editId ? "edit" : "plus"} size={18} /></span><strong>{editId ? "Edit task" : "A fresh start"}</strong></div>
                <button type="button" className="icon-button" aria-label="Close form" onClick={closeForm}><Icon name="close" /></button>
              </div>
              <label className="field-label" htmlFor="task-title">Task name</label>
              <input id="task-title" className="title-input" placeholder="What would you like to get done?" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={80} autoFocus />
              <label className="field-label" htmlFor="task-notes">A few details <span>OPTIONAL</span></label>
              <textarea id="task-notes" placeholder="Add a note or some context..." value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows="2" />
              <div className="form-bottom">
                <label className="select-wrap"><span>Priority</span><select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
                <label className="select-wrap"><span>Due date</span><input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
                <div className="form-actions"><button type="button" className="cancel-button" onClick={closeForm}>Cancel</button><button className="create-button form-submit" type="submit">{editId ? "Save changes" : "Add task"}<Icon name="arrow" size={16} /></button></div>
              </div>
              {error && <p className="error-message" role="alert">{error}</p>}
            </form>
          )}

          <div className="task-tools">
            <div className="search-box"><Icon name="search" size={18} /><input aria-label="Search tasks" placeholder="Search your tasks..." value={q} onChange={(event) => setQ(event.target.value)} /></div>
            <div className="filter-pills" aria-label="Filter tasks">
              {["all", "todo", "doing", "done"].map((item) => (
                <button key={item} className={`filter-pill ${status === item ? "selected" : ""}`} onClick={() => setStatus(item)}>{item === "all" ? "Everything" : LABEL[item]}</button>
              ))}
            </div>
          </div>

          {error && !formOpen && <p className="error-message page-error" role="alert">{error}</p>}
          {loading ? (
            <div className="loading-state"><span className="loading-spinner" /> Loading your tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon"><Icon name={q || status !== "all" ? "search" : "spark"} size={24} /></span>
              <h3>{allTasks.length === 0 ? "Your next big thing starts here." : "Nothing on this list just yet."}</h3>
              <p>{allTasks.length === 0 ? "Capture a task and give your day a little direction." : "Try another filter or search, or add a new task."}</p>
              {allTasks.length === 0 && <button className="create-button" onClick={openNewTask}><Icon name="plus" size={17} /> Create your first task</button>}
            </div>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => {
                const dueState = getDueState(task.dueDate, task.status);
                return (
                  <li key={task._id} className={`task-item ${task.status === "done" ? "is-done" : ""}`}>
                    <button className={`task-check ${task.status === "done" ? "checked" : ""}`} aria-label={`Move ${task.title} to ${LABEL[NEXT[task.status]]}`} onClick={() => changeStatus(task)}>
                      {task.status === "done" ? <Icon name="check" size={16} /> : <span />}
                    </button>
                    <div className="task-main">
                      <h3><Dance text={task.title} fallen={task.status === "done"} /></h3>
                      {task.notes && <p className="task-notes">{task.notes}</p>}
                      <div className="task-meta">
                        <span className={`priority-tag priority-${task.priority}`}><i />{task.priority} priority</span>
                        {task.dueDate && <span className={`due-tag ${dueState ? `due-${dueState}` : ""}`}><Icon name="calendar" size={14} />{dueState === "overdue" ? "Overdue · " : dueState === "today" ? "Today · " : ""}{formatDueDate(task.dueDate)}</span>}
                      </div>
                    </div>
                    <button className={`status-tag status-${task.status}`} onClick={() => changeStatus(task)} title="Click to move to the next status">{LABEL[task.status]}<Icon name="arrow" size={13} /></button>
                    <div className="task-actions">
                      <button className="icon-button" aria-label={`Edit ${task.title}`} onClick={() => edit(task)}><Icon name="edit" size={16} /></button>
                      <button className="icon-button delete-action" aria-label={`Delete ${task.title}`} onClick={() => remove(task)}><Icon name="trash" size={16} /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <footer className="list-footer"><span><span className="footer-dot" /> All caught up at your own pace.</span><span>{tasks.length} {tasks.length === 1 ? "task" : "tasks"} shown</span></footer>
        </section>
      </main>
    </div>
  );
}
