export default function Landing({ onSignIn, onSignUp }) {
    const features = [
        { icon: "🧠", title: "Remembers every incident", text: "Updates, fixes and context are stored in agent memory, so nothing is lost when a shift ends." },
        { icon: "📋", title: "Instant handover reports", text: "One click turns the shift's history into a clear report for the next engineer." },
        { icon: "📈", title: "Learns from feedback", text: "Mark a report as useful or needs more detail, and the next one adapts to you." },
    ];

    return (
        <div className="landing">
            <nav className="l-nav">
                <div className="brand">
                    <span className="logo">🔄</span>
                    <h1>Shift<span className="accent">Sync</span> AI</h1>
                </div>
                <div className="row">
                    <button className="btn nav-ghost" onClick={onSignIn}>Sign in</button>
                    <button className="btn light" onClick={onSignUp}>Sign up</button>
                </div>
            </nav>

            <section className="hero">
                <span className="tag">AI-powered on-call handovers</span>
                <h2>Never lose incident context at shift change.</h2>
                <p>
                    ShiftSync AI remembers every ongoing incident and writes a clear handover
                    report for the next engineer, and it gets better with every piece of feedback.
                </p>
                <div className="row center">
                    <button className="btn light big" onClick={onSignUp}>Get started free</button>
                    <button className="btn outline big" onClick={onSignIn}>Sign in</button>
                </div>
            </section>

            <section className="features">
                {features.map((f) => (
                    <div className="feature" key={f.title}>
                        <span className="f-icon">{f.icon}</span>
                        <h3>{f.title}</h3>
                        <p>{f.text}</p>
                    </div>
                ))}
            </section>

            <footer className="l-foot">© 2026 ShiftSync AI</footer>
        </div>
    );
}