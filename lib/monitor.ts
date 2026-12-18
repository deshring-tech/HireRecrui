// Error alerting. Without this, a failure in production exists only in a Vercel log
// nobody reads — so the first you hear of it is a recruiter giving up.
//
// Two optional sinks, both off unless configured:
//   ALERT_WEBHOOK_URL — any JSON endpoint; a Slack or Discord webhook works as-is.
//   SENTRY_DSN        — posts a minimal event to Sentry's ingest API.
//
// Fire-and-forget by design: reporting a problem must never cause one. Every failure
// here is swallowed after a log line.

const TIMEOUT_MS = 2000;

type Context = Record<string, unknown>;

function postJSON(url: string, body: unknown, headers: Record<string, string> = {}): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
    cache: "no-store",
    signal: controller.signal,
  }).finally(() => clearTimeout(timer));
}

// Slack and Discord both render a top-level "text"/"content" field, so one payload
// covers the common cases while still carrying the structured detail.
async function sendWebhook(url: string, where: string, err: Error, context: Context): Promise<void> {
  const summary = `🚨 HireFlow error in ${where}: ${err.message}`;
  await postJSON(url, {
    text: summary,
    content: summary,
    where,
    message: err.message,
    stack: err.stack?.split("\n").slice(0, 6).join("\n"),
    context,
    at: new Date().toISOString(),
    environment: process.env.VERCEL_ENV || "development",
  });
}

// Sentry's envelope format: three newline-delimited JSON objects.
async function sendSentry(dsn: string, where: string, err: Error, context: Context): Promise<void> {
  // https://<publicKey>@<host>/<projectId>
  const parsed = new URL(dsn);
  const projectId = parsed.pathname.replace(/^\//, "");
  const publicKey = parsed.username;
  if (!projectId || !publicKey) throw new Error("malformed SENTRY_DSN");

  const eventId = crypto.randomUUID().replace(/-/g, "");
  const sentAt = new Date().toISOString();

  const envelope =
    JSON.stringify({ event_id: eventId, sent_at: sentAt }) +
    "\n" +
    JSON.stringify({ type: "event" }) +
    "\n" +
    JSON.stringify({
      event_id: eventId,
      timestamp: sentAt,
      platform: "node",
      level: "error",
      logger: where,
      environment: process.env.VERCEL_ENV || "development",
      exception: { values: [{ type: err.name || "Error", value: err.message }] },
      extra: { ...context, stack: err.stack },
    });

  await postJSON(
    `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/?sentry_key=${publicKey}&sentry_version=7`,
    envelope,
    { "content-type": "application/x-sentry-envelope" }
  );
}

// Always logs; alerts only if a sink is configured. Safe to await or ignore.
export async function reportError(where: string, error: unknown, context: Context = {}): Promise<void> {
  const err = error instanceof Error ? error : new Error(String(error));
  console.error(`[${where}]`, err.stack || err.message, Object.keys(context).length ? context : "");

  const webhook = process.env.ALERT_WEBHOOK_URL;
  const dsn = process.env.SENTRY_DSN;

  await Promise.all([
    webhook ? sendWebhook(webhook, where, err, context) : null,
    dsn ? sendSentry(dsn, where, err, context) : null,
  ].map((p) => Promise.resolve(p).catch((e) => console.error("[monitor] alert failed:", (e as Error).message))));
}
