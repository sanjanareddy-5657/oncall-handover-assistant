"""Load realistic past incidents into the agent's memory.

Usage (backend must be running on port 8000):
    python seed.py
"""
import json
import time
import urllib.request

API = "http://localhost:8000/incidents"

# (title, details, status, severity, engineer)
INCIDENTS = [
    ("Payment API 504 timeouts", "Checkout failing with 504s. DB connection pool exhausted after a traffic spike. Pool size raised from 20 to 50.", "resolved", "high", "Ravi"),
    ("Redis cache latency", "Redis p99 latency 900ms. Evicting keys too aggressively; maxmemory policy changed to allkeys-lru and memory increased.", "resolved", "medium", "Priya"),
    ("Login errors after v2.3 deploy", "Users cannot log in after v2.3 release. Auth service config missing new JWT secret in prod. Rollback started.", "ongoing", "critical", "Arjun"),
    ("Search latency 4s", "Elasticsearch queries slow. Index fragmentation suspected; full reindex scheduled for tonight 2am.", "monitoring", "medium", "Meena"),
    ("Payment API 504 timeouts (again)", "Same checkout 504 errors as last week. DB connection pool exhausted again, this time from a leaking connection in the refunds service. Hotfix pending review.", "ongoing", "high", "Ravi"),
    ("Email notifications delayed", "Order confirmation emails delayed 30+ min. SMTP provider rate limiting us. Switched to backup provider temporarily.", "resolved", "low", "Priya"),
    ("Mobile app crash on Android 14", "Crash on startup for 8 percent of Android users. Null pointer in push-token registration. Fix in review, release planned tomorrow.", "ongoing", "high", "Arjun"),
    ("Disk 92 percent on log server", "Log server disk almost full. Old logs not rotated since cron job failed. Cleaned 200GB, cron fixed, alert threshold added.", "resolved", "medium", "Meena"),
    ("Kafka consumer lag growing", "Order events consumer lag at 2M messages. Consumer pods crash-looping on OOM. Memory limit raised, lag draining slowly.", "monitoring", "high", "Ravi"),
    ("SSL certificate expiring in 3 days", "api.example.com cert expires in 3 days. Auto-renew failed because DNS challenge token was rotated. Manual renewal pending.", "ongoing", "high", "Priya"),
    ("Redis cache latency (again)", "Redis latency back to 800ms. Same eviction pattern as last time; this time caused by a new feature storing large session objects. Needs payload size limit.", "ongoing", "medium", "Arjun"),
    ("Checkout page blank on Safari", "Checkout page renders blank in Safari 17. CSS grid bug in new component. Workaround deployed, proper fix pending.", "ongoing", "medium", "Meena"),
    ("Database replica lag 40s", "Read replica 40s behind primary during nightly batch job. Reports showing stale data. Batch job moved to off-peak window.", "resolved", "medium", "Ravi"),
    ("Webhook retries flooding partner", "Partner complained about duplicate webhooks. Retry logic missing idempotency key. Idempotency fix deployed, partner notified.", "resolved", "medium", "Priya"),
    ("CDN serving stale assets", "Users seeing old JS bundle after release. Cache invalidation step skipped in the pipeline. Manual purge done, pipeline step restored.", "resolved", "low", "Arjun"),
    ("Slow admin dashboard", "Admin dashboard takes 12s to load. Missing index on orders.created_at. Index creation scheduled in low-traffic window tonight.", "ongoing", "medium", "Meena"),
    ("Payment API 504 timeouts (third time)", "Checkout 504s third occurrence in 3 weeks. Root cause is DB connection pool exhaustion every time. Permanent fix proposed: add pool monitoring alert and connection timeout in all services.", "ongoing", "critical", "Ravi"),
    ("Auth service CPU 95 percent", "Auth service CPU saturated after bot traffic. Rate limiting enabled at gateway. Bot IP ranges blocked.", "resolved", "high", "Priya"),
    ("Failed nightly backup", "Nightly DB backup failed, storage bucket permission changed during IAM cleanup. Permission restored, backup rerun succeeded.", "resolved", "high", "Arjun"),
    ("Invoice PDFs missing logo", "Generated invoice PDFs missing company logo. Asset path changed in last deploy. Fix is small, waiting for next release.", "ongoing", "low", "Meena"),
    ("Kafka consumer lag (again)", "Consumer lag returned after traffic increase. Earlier memory fix was not enough; needs more partitions and consumers. Partition increase planned.", "ongoing", "high", "Ravi"),
    ("Feature flag service down", "Feature flag service unreachable for 6 minutes, apps fell back to defaults. Pod restart fixed it. Need health check and local cache fallback.", "resolved", "medium", "Priya"),
]

for i, (title, details, status, severity, engineer) in enumerate(INCIDENTS, 1):
    body = json.dumps({
        "title": title, "details": details, "status": status,
        "severity": severity, "engineer": engineer,
    }).encode()
    req = urllib.request.Request(
        API, data=body, headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as r:
        print(f"[{i}/{len(INCIDENTS)}] {r.status} {title}")
    time.sleep(0.5)

print("Done. Wait ~30 seconds before generating a handover so memory finishes processing.")
