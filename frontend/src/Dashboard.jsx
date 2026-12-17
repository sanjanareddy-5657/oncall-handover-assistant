import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { logIncident, getHandover, sendFeedback } from "./api";

const DEMO_INCIDENTS = [
    { title: "Orders DB slow queries", severity: "high", details: "p95 latency 4s on orders table. Suspect missing index after migration." },
    { title: "Payment gateway timeouts", severity: "high", details: "5% of checkouts failing with 504. Provider status page shows degraded." },
    { title: "Deploy v2.3 rolled back", severity: "medium", details: "Memory leak in checkout service. Rolled back to v2.2, root cause pending." },
];

const FEEDBACK = [
    { key: "useful", label: "Useful", icon: "👍", cls: "good" },
    { key: "not_needed", label: "Not needed", icon: "🚫", cls: "bad" },
    { key: "need_more_detail", label: "Need more detail", icon: "🔍", cls: "more" },
];

export default function Dashboard({ user, onLogout }) {
    const [form, setForm] = useState({ engineer: user.name, title: "", severity: "high", details: "" });

    const storeKey = `shiftsync_incidents_${user.email || user.name}`;
    const [incidents, setIncidents] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(storeKey)) || [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(storeKey, JSON.stringify(incidents));
        } catch {
            /* ignore */
        }
    }, [incidents, storeKey]);

    const [report, setReport] = useState("");
    const [loading, setLoading] = useState(false);
    const [feedbackSent, setFeedbackSent] = useState("");
    const [toast, setToast] = useState(null);
    const [copied, setCopied] = useState(false);

    const notify = (type, msg) => {
        setToast({ type, msg });
        setTimeout(() => setToast(null), 3000);
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await logIncident(form);
            setIncidents((prev) => [{ ...form, id: Date.now() }, ...prev]);
            setForm({ ...form, title: "", details: "" });
            notify("success", "Incident saved to memory");
        } catch {
            notify("error", "Failed to save incident");
        }
    };

    const loadDemo = async () => {
        if (!form.engineer) return notify("error", "Enter your name first");
        try {
            const added = [];
            for (const inc of DEMO_INCIDENTS) {
                const item = { ...inc, engineer: form.engineer };
                await logIncident(item);
                added.push({ ...item, id: Date.now() + Math.random() });
            }
            setIncidents((prev) => [...added.reverse(), ...prev]);
            notify("success", `Loaded ${DEMO_INCIDENTS.length} demo incidents`);
        } catch {
            notify("error", "Demo load failed");
        }
    };

    const handleGenerate = async () => {
        setLoading(true);
        setFeedbackSent("");
        setReport("");
        try {
            const data = await getHandover(form.engineer);
            setReport(data.report);
        } catch {
            notify("error", "Could not generate report. Is the backend running?");
        }
        setLoading(false);
    };

    const handleFeedback = async (type) => {
        try {
            await sendFeedback(type, report);
            setFeedbackSent(type);
            notify("success", "Feedback saved. The next report will adapt.");
        } catch {
            notify("error", "Feedback failed to send");
        }
    };

    const copyReport = async () => {
        await navigator.clipboard.writeText(report);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="app">
            <header className="navbar">
                <div className="brand">
                    <span className="logo">🔄</span>
                    <div>
                        <h1>Shift<span className="accent">Sync</span> AI</h1>
                        <p>Seamless on-call handovers, powered by memory</p>
                    </div>
                </div>
                <div className="nav-right">
                    <span className="pill"><span className="dot" /> Agent memory active</span>
                    <div className="user-chip">
                        {user.picture ? (
                            <img className="avatar" src={user.picture} alt="" referrerPolicy="no-referrer" />
                        ) : (
                            <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
                        )}
                        <span className="uname">{user.name}</span>
                        <button className="btn tiny nav-ghost" onClick={onLogout}>Log out</button>
                    </div>
                </div>
            </header>

            <main className="grid">
                <div className="col">
                    <section className="card">
                        <div className="card-head">
                            <span className="step">1</span>
                            <h2>Log an incident</h2>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <label>Engineer
                                <input name="engineer" placeholder="e.g. John Doe" value={form.engineer} onChange={handleChange} required />
                            </label>
                            <label>Incident title
                                <input name="title" placeholder="e.g. Payment gateway timeouts" value={form.title} onChange={handleChange} required />
                            </label>
                            <label>Severity
                                <select name="severity" value={form.severity} onChange={handleChange}>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </label>
                            <label>Details
                                <textarea name="details" rows={3} placeholder="What happened? What have you tried?" value={form.details} onChange={handleChange} />
                            </label>
                            <div className="row">
                                <button type="submit" className="btn primary">Save incident</button>
                                <button type="button" className="btn ghost" onClick={loadDemo}>Load demo incidents</button>
                            </div>
                        </form>
                    </section>

                    <section className="card">
                        <div className="card-head">
                            <h2>Logged incidents</h2>
                            {incidents.length > 0 && (
                                <button className="btn tiny ghost" onClick={() => setIncidents([])}>Clear all</button>
                            )}
                            <span className="count">{incidents.length}</span>
                        </div>
                        {incidents.length === 0 ? (
                            <p className="empty">No incidents logged yet.</p>
                        ) : (
                            <ul className="incident-list">
                                {incidents.map((i) => (
                                    <li key={i.id}>
                                        <div>
                                            <strong>{i.title}</strong>
                                            <small>{i.engineer}</small>
                                        </div>
                                        <span className={`badge ${i.severity}`}>{i.severity}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                <div className="col">
                    <section className="card">
                        <div className="card-head">
                            <span className="step">2</span>
                            <h2>Handover report</h2>
                            {report && (
                                <button className="btn tiny ghost" onClick={copyReport}>
                                    {copied ? "Copied ✓" : "Copy"}
                                </button>
                            )}
                        </div>

                        <button className="btn primary wide" onClick={handleGenerate} disabled={loading}>
                            {loading ? "Generating..." : "Generate Handover"}
                        </button>

                        {loading && (
                            <div className="skeletons">
                                <div className="skeleton w60" />
                                <div className="skeleton" />
                                <div className="skeleton w80" />
                                <div className="skeleton w40" />
                            </div>
                        )}

                        {!loading && !report && (
                            <p className="empty">Your handover report will appear here.</p>
                        )}

                        {report && !loading && (
                            <div className="report">
                                <ReactMarkdown>{report}</ReactMarkdown>
                            </div>
                        )}
                    </section>

                    {report && !loading && (
                        <section className="card">
                            <div className="card-head">
                                <span className="step">3</span>
                                <h2>Was this report helpful?</h2>
                            </div>
                            <div className="row">
                                {FEEDBACK.map((f) => (
                                    <button
                                        key={f.key}
                                        className={`btn fb ${f.cls} ${feedbackSent === f.key ? "selected" : ""}`}
                                        onClick={() => handleFeedback(f.key)}
                                    >
                                        {f.icon} {f.label}
                                    </button>
                                ))}
                            </div>
                            <p className="hint">Your feedback is stored in memory and shapes the next report.</p>
                        </section>
                    )}
                </div>
            </main>

            {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
        </div>
    );
}