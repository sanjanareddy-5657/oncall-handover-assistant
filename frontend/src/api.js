const BASE = import.meta.env.VITE_API_URL;
const MOCK = import.meta.env.VITE_USE_MOCK === "true";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function logIncident(data) {
  if (MOCK) { await sleep(400); return { ok: true }; }
  return post("/incidents", data);
}

export async function getHandover(engineer) {
  if (MOCK) {
    await sleep(900);
    return {
      report:
        "## Handover Report\n\n**Ongoing**\n- Payment service failing intermittently (high)\n- DB slow on orders table (medium)\n\n**Resolved**\n- Deploy v2.3 rolled back\n\n**Next steps**\n- Check connection pool metrics\n- Confirm payment provider status",
    };
  }
  return post("/handover", { engineer });
}

export async function sendFeedback(feedback, report) {
  if (MOCK) { await sleep(300); return { ok: true }; }
  return post("/feedback", { feedback, report });
}