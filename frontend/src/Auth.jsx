import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
const GoogleIcon = ({ size = 20 }) => (
    <svg viewBox="0 0 48 48" width={size} height={size}>
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.3 5.7c4.3-4 6.8-9.9 6.8-17.2z" />
        <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.6 2.2-8.6 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
);

const GitHubIcon = ({ size = 20 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="#111827">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
);

const LinkedInIcon = ({ size = 20 }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="#0A66C2">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
);

const ACCOUNTS_KEY = "shiftsync_google_accounts";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function loadAccounts() {
    try {
        return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || [];
    } catch {
        return [];
    }
}

function saveAccount(acc) {
    try {
        const rest = loadAccounts().filter((a) => a.email !== acc.email);
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([acc, ...rest]));
    } catch {
        /* ignore */
    }
}

const PROVIDERS = [
    { key: "google", label: "Continue with Gmail", Icon: GoogleIcon },
    { key: "github", label: "Continue with GitHub", Icon: GitHubIcon },
    { key: "linkedin", label: "Continue with LinkedIn", Icon: LinkedInIcon },
];

const CONSENT = {
    github: {
        title: "GitHub",
        Icon: GitHubIcon,
        scopes: ["Read your public profile (name, username, avatar)", "Read your email address"],
    },
    linkedin: {
        title: "LinkedIn",
        Icon: LinkedInIcon,
        scopes: ["Read your basic profile (name, photo, headline)", "Read your email address"],
    },
};

/* ---------- Google account chooser ---------- */
function GoogleChooser({ busy, onPick }) {
    const [accounts] = useState(loadAccounts);
    const [showForm, setShowForm] = useState(accounts.length === 0);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    const valid = name.trim() && /^\S+@\S+\.\S+$/.test(email.trim());

    const submit = (e) => {
        e.preventDefault();
        if (!valid) return;
        const acc = { name: name.trim(), email: email.trim().toLowerCase() };
        saveAccount(acc);
        onPick(acc);
    };

    return (
        <>
            <div className="auth-brand">
                <GoogleIcon size={32} />
                <h2>Choose an account</h2>
                <p>to continue to ShiftSync AI</p>
            </div>

            {!showForm && (
                <div className="acct-list">
                    {accounts.map((a) => (
                        <button key={a.email} className="acct" disabled={busy} onClick={() => onPick(a)}>
                            <span className="acct-avatar">{a.name.charAt(0).toUpperCase()}</span>
                            <span>
                                <strong>{a.name}</strong>
                                <small>{a.email}</small>
                            </span>
                        </button>
                    ))}
                    <button className="acct other" disabled={busy} onClick={() => setShowForm(true)}>
                        <span className="acct-avatar">+</span>
                        <span><strong>Use another account</strong></span>
                    </button>
                </div>
            )}

            {showForm && (
                <form onSubmit={submit}>
                    <label>Full name
                        <input placeholder="e.g. John Doe" value={name} onChange={(e) => setName(e.target.value)} />
                    </label>
                    <label>Gmail address
                        <input type="email" placeholder="e.g. john.doe@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </label>
                    <button type="submit" className="btn primary wide" disabled={!valid || busy}>
                        {busy ? "Signing you in..." : "Next"}
                    </button>
                    {accounts.length > 0 && (
                        <button type="button" className="link center-link" onClick={() => setShowForm(false)}>
                            Choose a saved account
                        </button>
                    )}
                </form>
            )}

            <div className="access">
                <strong>ShiftSync AI will get access to:</strong>
                <ul>
                    <li>Your name and profile picture</li>
                    <li>Your email address</li>
                </ul>
            </div>
        </>
    );
}

/* ---------- GitHub / LinkedIn permission screen ---------- */
function Consent({ provider, busy, onCancel, onAllow }) {
    const { title, Icon, scopes } = CONSENT[provider];
    const [name, setName] = useState("");

    return (
        <>
            <div className="auth-brand">
                <Icon size={34} />
                <h2>Authorize ShiftSync AI</h2>
                <p><strong>ShiftSync AI</strong> wants to access your {title} account</p>
            </div>

            <label className="auth-label">Your name
                <input placeholder="e.g. John Doe" value={name} onChange={(e) => setName(e.target.value)} />
            </label>

            <div className="access">
                <strong>This will allow ShiftSync AI to:</strong>
                <ul className="scopes">
                    {scopes.map((s) => (
                        <li key={s}>✓ {s}</li>
                    ))}
                </ul>
                <small>It will not post or change anything on your behalf.</small>
            </div>

            <div className="row split consent-actions">
                <button className="btn ghost" onClick={onCancel} disabled={busy}>Cancel</button>
                <button
                    className="btn primary"
                    disabled={!name.trim() || busy}
                    onClick={() => onAllow({ name: name.trim() })}
                >
                    {busy ? "Authorizing..." : "Authorize"}
                </button>
            </div>
        </>
    );
}

/* ---------- Main auth page ---------- */
export default function Auth({ mode, setMode, onBack, onLogin }) {
    const [step, setStep] = useState("providers");
    const [provider, setProvider] = useState(null);
    const [busy, setBusy] = useState(false);
    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setBusy(true);
            try {
                const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const info = await res.json();
                onLogin({
                    name: info.name,
                    email: info.email,
                    picture: info.picture,
                    provider: "google",
                });
            } catch {
                setBusy(false);
                alert("Google sign-in failed. Please try again.");
            }
        },
        onError: () => alert("Google sign-in was cancelled or failed."),
    });
    const isSignup = mode === "signup";

    const finish = async (user) => {
        setBusy(true);
        await wait(800);
        onLogin({ ...user, provider });
    };
    const choose = (key) => {
        setProvider(key);
        if (key === "google") {
            googleLogin();
        } else {
            setStep("consent");
        }
    };

    const goBack = () => {
        if (step === "providers") onBack();
        else setStep("providers");
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <button className="back" onClick={goBack} disabled={busy}>← Back</button>

                {step === "providers" && (
                    <>
                        <div className="auth-brand">
                            <span className="logo dark">🔄</span>
                            <h2>{isSignup ? "Create your account" : "Welcome back"}</h2>
                            <p>{isSignup ? "Join ShiftSync AI to start smarter handovers." : "Sign in to continue to ShiftSync AI."}</p>
                        </div>

                        <div className="providers">
                            {PROVIDERS.map(({ key, label, Icon }) => (
                                <button key={key} className="provider" onClick={() => choose(key)}>
                                    <Icon />
                                    <span>{label}</span>
                                </button>
                            ))}
                        </div>

                        <p className="switch">
                            {isSignup ? "Already have an account?" : "New to ShiftSync AI?"}{" "}
                            <button className="link" onClick={() => setMode(isSignup ? "signin" : "signup")}>
                                {isSignup ? "Sign in" : "Sign up"}
                            </button>
                        </p>
                    </>
                )}

                {step === "google" && <GoogleChooser busy={busy} onPick={finish} />}

                {step === "consent" && (
                    <Consent
                        provider={provider}
                        busy={busy}
                        onCancel={() => setStep("providers")}
                        onAllow={finish}
                    />
                )}
            </div>
        </div>
    );
}