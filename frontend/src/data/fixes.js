// Remediation library used by demo findings.
// Each finding references a fix by id so suggestions stay consistent across pages.

export const FIXES = {
  hardcodedSecretPy: {
    title: 'Move credentials to environment variables',
    summary:
      'Read secrets from the environment or a secrets manager, remove them from source control and rotate every exposed key.',
    language: 'python',
    code: `import os

# Read secrets at runtime; never commit them to source control.
JWT_SECRET = os.environ["JWT_SECRET"]
STRIPE_SECRET = os.environ["STRIPE_SECRET_KEY"]

if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET is not configured")`,
  },
  hardcodedSecretJs: {
    title: 'Move credentials to environment variables',
    summary:
      'Load credentials from process.env (or a vault) on the server only, and rotate the leaked values immediately.',
    language: 'javascript',
    code: `const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY;
if (!STRIPE_SECRET) {
  throw new Error("STRIPE_SECRET_KEY is not configured");
}

const response = await axios.post(url, payload, {
  headers: { Authorization: "Bearer " + STRIPE_SECRET },
});`,
  },
  hardcodedSecretJava: {
    title: 'Externalise the database password',
    summary:
      'Inject secrets through environment variables or a vault instead of compile-time constants, then rotate the password.',
    language: 'java',
    code: `private static final String DB_PASSWORD = System.getenv("DB_PASSWORD");

public UserService(Connection connection) {
    this.connection = connection;
}`,
  },
  sqlInjectionPython: {
    title: 'Use parameterized queries',
    summary:
      'Pass user input as query parameters so the database always treats it as data, never as SQL code.',
    language: 'python',
    code: `# Registration
query = "INSERT INTO users (username, password, email) VALUES (?, ?, ?)"
cursor.execute(query, (username, hashed_password, email))

# Login
query = "SELECT id, role FROM users WHERE username = ? AND password = ?"
cursor.execute(query, (username, hashed))
row = cursor.fetchone()`,
  },
  sqlInjectionJs: {
    title: 'Use parameterized queries',
    summary:
      'Replace string concatenation with placeholders and pass values as a separate array.',
    language: 'javascript',
    code: `const sql = "SELECT id, name, email FROM users WHERE id = ?";
db.query(sql, [userId], (err, rows) => {
  if (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
  res.json(rows);
});`,
  },
  sqlInjectionJava: {
    title: 'Use PreparedStatement with bound parameters',
    summary:
      'Bind each value through PreparedStatement. Never concatenate request data into SQL text.',
    language: 'java',
    code: `PreparedStatement stmt = connection.prepareStatement(
    "SELECT * FROM users WHERE username = ?");
stmt.setString(1, username);
try (ResultSet rs = stmt.executeQuery()) {
    return mapUsers(rs);
}`,
  },
  commandInjectionPython: {
    title: 'Avoid the shell — pass arguments as a list',
    summary:
      'Use shell=False with an argument list, and validate values against an allowlist before execution.',
    language: 'python',
    code: `import subprocess

subprocess.run(
    ["tar", "-czf", "/tmp/backup.tar.gz", target_dir],
    shell=False,
    check=True,
    timeout=300,
)`,
  },
  commandInjectionNode: {
    title: 'Use execFile with an argument array',
    summary:
      'Never build a shell string from request data. Use execFile/spawn with fixed binaries and validated arguments.',
    language: 'javascript',
    code: `const { execFile } = require("child_process");

const ALLOWED_POD = /^[a-z0-9-]{1,40}$/;
if (!ALLOWED_POD.test(pod)) {
  return res.status(400).json({ error: "Invalid pod name" });
}

execFile("kubectl", ["logs", "-f", pod], { timeout: 10000 }, callback);`,
  },
  avoidShellPython: {
    title: 'Replace os.system with a safe API or allowlist',
    summary:
      'Do not hand request input to a shell. Call the native API, or map fixed keys to fixed commands and use shell=False.',
    language: 'python',
    code: `import shutil

# Prefer native APIs over spawning a shell.
total, used, free = shutil.disk_usage("/")
return {"total": total, "used": used, "free": free}`,
  },
  codeInjectionEval: {
    title: 'Remove eval — map inputs to trusted logic',
    summary:
      'eval executes arbitrary code. Replace it with an allowlist of strategies or a safe expression parser.',
    language: 'javascript',
    code: `function calculateFee(amount, plan) {
  const strategies = {
    standard: () => amount * 0.029,
    flat: () => 2.5,
  };
  const strategy = strategies[plan] || strategies.standard;
  return strategy();
}`,
  },
  xssHtml: {
    title: 'Escape output or render with a safe template engine',
    summary:
      'Encode untrusted values before placing them in HTML, or use auto-escaping templates / textContent.',
    language: 'javascript',
    code: `const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));

const html = "<h1>Receipt</h1><p>Customer: " + escapeHtml(req.query.email) + "</p>";
res.send(html);`,
  },
  xssDom: {
    title: 'Use textContent instead of innerHTML',
    summary:
      'Assign untrusted data with textContent so the browser never parses it as markup. Sanitise if HTML is truly required.',
    language: 'typescript',
    code: `export function renderOrderSummary(order: Order): void {
  const container = document.getElementById("order-summary");
  if (!container) return;
  container.textContent = order.title;
}`,
  },
  weakHash: {
    title: 'Use an adaptive password hash (bcrypt / argon2)',
    summary:
      'MD5 and SHA-1 are fast and unsalted. Store passwords with bcrypt, scrypt or argon2id and a per-user salt.',
    language: 'python',
    code: `import bcrypt

# On registration
hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()

# On login
if not bcrypt.checkpw(password.encode(), stored_hash.encode()):
    return None`,
  },
  brokenAuthz: {
    title: 'Enforce authorization on the server',
    summary:
      'Check the caller’s role and ownership on every sensitive endpoint before performing the action.',
    language: 'python',
    code: `@app.route("/loans/<int:loan_id>/approve", methods=["POST"])
@login_required
@require_role("loan_officer")
def approve_loan(loan_id):
    # Role check runs before any state change.
    loan = get_loan_or_404(loan_id)
    loan.approve()
    return jsonify({"approved": True})`,
  },
  idor: {
    title: 'Scope lookups to the authenticated user',
    summary:
      'Derive the user identity from the session, not from request parameters, and verify object ownership.',
    language: 'python',
    code: `@app.route("/loans/<int:loan_id>")
@login_required
def get_loan(loan_id):
    # user_id comes from the verified session, not the query string.
    loan = query(
        "SELECT * FROM loans WHERE id = ? AND user_id = ?",
        (loan_id, current_user.id),
    )
    if loan is None:
        abort(404)
    return jsonify(loan)`,
  },
  ssrf: {
    title: 'Allowlist destinations before fetching remote URLs',
    summary:
      'Validate scheme and hostname against an allowlist and block private IP ranges before server-side requests.',
    language: 'python',
    code: `from urllib.parse import urlparse

ALLOWED_HOSTS = {"cdn.example.com", "avatars.example.com"}

def fetch_profile_avatar(url):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
        raise ValueError("URL not allowed")
    return requests.get(url, timeout=5)`,
  },
  insecureConfig: {
    title: 'Use secure, environment-driven configuration',
    summary:
      'Ship secure defaults, read environment-specific values from the environment and never allow permissive production flags.',
    language: 'python',
    code: `import os

class Settings:
    DEBUG = os.environ.get("DEBUG", "false").lower() == "true"
    SECRET_KEY = os.environ["SECRET_KEY"]
    ALLOWED_HOSTS = ["app.example.com"]
    CORS_ORIGINS = ["https://app.example.com"]
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    PASSWORD_MIN_LENGTH = 12`,
  },
  jwtNone: {
    title: 'Never accept the "none" JWT algorithm',
    summary:
      'Pin a strong signing algorithm and verify tokens with an explicit allowlist.',
    language: 'python',
    code: `JWT_ALGORITHM = "RS256"

# Verification rejects any token that is not signed with the expected key.
payload = jwt.decode(token, PUBLIC_KEY, algorithms=["RS256"])`,
  },
  debugEndpoint: {
    title: 'Remove or protect debug endpoints',
    summary:
      'Delete diagnostic routes from production builds. If they are unavoidable, require admin auth and return minimal data.',
    language: 'javascript',
    code: `// Debug routes should not exist in production.
// If one is truly needed, gate it and never return env or raw records.
router.get("/internal/health", requireRole("admin"), (req, res) => {
  res.json({ status: "ok", version: process.env.APP_VERSION });
});`,
  },
  sensitiveExposure: {
    title: 'Keep sensitive data out of responses and logs',
    summary:
      'Return only the fields the client needs and log correlation ids instead of secrets, tokens or personal data.',
    language: 'python',
    code: `import logging

logger = logging.getLogger(__name__)

def debug_dump_users(request_id):
    # Log metadata only - never raw rows, tokens or passwords.
    logger.info("User directory inspected", extra={"request_id": request_id})`,
  },
  logInjectionPy: {
    title: 'Sanitise and parameterise log messages',
    summary:
      'Strip line breaks from user-controlled values and pass them as logger arguments so log entries cannot be forged.',
    language: 'python',
    code: `safe_username = username.replace("\\n", "").replace("\\r", "")
logging.info("Registered user: %s", safe_username)`,
  },
  massAssignment: {
    title: 'Allowlist accepted fields',
    summary:
      'Pick only the fields a caller is allowed to set instead of persisting the raw request body.',
    language: 'javascript',
    code: `const ALLOWED_FIELDS = ["amount", "currency", "reason"];
const refund = Object.fromEntries(
  Object.entries(req.body).filter(([key]) => ALLOWED_FIELDS.includes(key))
);

if (!Number.isInteger(refund.amount) || refund.amount <= 0) {
  return res.status(400).json({ error: "Invalid refund amount" });
}`,
  },
  roleEscalation: {
    title: 'Derive privileged fields on the server',
    summary:
      'Never let a public signup choose its own role. Assign defaults on the server and require admin rights for elevation.',
    language: 'javascript',
    code: `const { name, email } = req.body;
const role = req.user?.role === "admin" && req.body.role ? req.body.role : "user";

const sql = "INSERT INTO users (name, email, role) VALUES (?, ?, ?)";
db.query(sql, [name, email, role], (err, result) => {
  if (err) return res.status(500).json({ error: "Database error" });
  res.json({ id: result.insertId });
});`,
  },
  pathTraversal: {
    title: 'Resolve and confine file paths',
    summary:
      'Resolve the absolute path, confirm it stays inside the base directory and reject traversal sequences.',
    language: 'python',
    code: `import os

BASE_DIR = os.path.realpath("/var/reports")

def read_report(filename):
    path = os.path.realpath(os.path.join(BASE_DIR, filename))
    if not path.startswith(BASE_DIR + os.sep):
        raise ValueError("Invalid file path")
    with open(path, "r") as handle:
        return handle.read()`,
  },
  insecureDeserialization: {
    title: 'Replace pickle with a safe format',
    summary:
      'Never unpickle untrusted bytes. Use JSON with schema validation, or signed tokens for session state.',
    language: 'python',
    code: `import json

def load_session(raw_text):
    data = json.loads(raw_text)  # JSON cannot execute code
    if not isinstance(data, dict):
        raise ValueError("Invalid session payload")
    return data`,
  },
  unsafeYaml: {
    title: 'Use yaml.safe_load',
    summary:
      'safe_load refuses arbitrary Python objects. Pair it with a schema check for configuration data.',
    language: 'python',
    code: `def load_settings(settings_text):
    data = yaml.safe_load(settings_text)
    if not isinstance(data, dict):
        raise ValueError("Invalid settings document")
    return data`,
  },
  predictableTemp: {
    title: 'Use NamedTemporaryFile for temporary files',
    summary:
      'Generate unpredictable names in a private directory and set restrictive permissions to avoid symlink attacks.',
    language: 'python',
    code: `import tempfile

with tempfile.NamedTemporaryFile(mode="w", suffix=".tmp", delete=False) as handle:
    handle.write(content)
    path = handle.name`,
  },
  tokenStorage: {
    title: 'Store session tokens in httpOnly cookies',
    summary:
      'Tokens in localStorage are readable by any XSS payload. Use Secure, HttpOnly, SameSite cookies set by the server.',
    language: 'typescript',
    code: `// Server responds with:
// Set-Cookie: session=<token>; HttpOnly; Secure; SameSite=Strict; Path=/

// Client calls the API with credentials instead of reading localStorage.
await fetch("/api/orders", { credentials: "include" });`,
  },
  thirdPartyLeak: {
    title: 'Do not send credentials to third parties',
    summary:
      'Remove analytics calls that include cookies, and restrict outbound requests to reviewed, first-party endpoints.',
    language: 'typescript',
    code: `// Send only non-sensitive, first-party telemetry without credentials.
fetch("/api/telemetry/pageview", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ path: window.location.pathname }),
});`,
  },
  insecureCookie: {
    title: 'Harden cookies with Secure and SameSite',
    summary:
      'Add Secure and SameSite attributes to every cookie you create, and avoid storing sensitive values in client cookies.',
    language: 'typescript',
    code: `document.cookie =
  "theme=" + encodeURIComponent(theme) + "; Secure; SameSite=Strict; Path=/";`,
  },
  openRedirect: {
    title: 'Allowlist redirect targets',
    summary:
      'Only redirect to relative paths inside the application. Reject absolute URLs and protocol-relative paths.',
    language: 'typescript',
    code: `export function loginRedirect(next: string): void {
  const safe = next.startsWith("/") && !next.startsWith("//");
  window.location.href = safe ? next : "/dashboard";
}`,
  },
  jwtVerify: {
    title: 'Always verify JWT signatures',
    summary:
      'Decoding a token is not verification. Validate the signature, expiry and allowed algorithms on the server.',
    language: 'typescript',
    code: `import jwt from "jsonwebtoken";

export function verifySession(token: string) {
  return jwt.verify(token, process.env.JWT_PUBLIC_KEY!, {
    algorithms: ["RS256"],
  });
}`,
  },
  noSqlInjection: {
    title: 'Coerce and validate query values',
    summary:
      'Reject objects in query filters. Cast scalars explicitly and validate shape before querying the database.',
    language: 'javascript',
    code: `exports.getStudent = async (req, res) => {
  const rollNo = String(req.query.rollNo || "");
  if (!/^[A-Z0-9]{4,20}$/.test(rollNo)) {
    return res.status(400).json({ error: "Invalid roll number" });
  }
  const student = await db.collection("students").findOne({ rollNo });
  res.json(student);
};`,
  },
  plaintextPassword: {
    title: 'Compare hashed passwords, never plaintext',
    summary:
      'Store only salted hashes and verify them with a constant-time comparison. Never query by raw password.',
    language: 'javascript',
    code: `const user = await db.collection("users").findOne({ email });
const ok = user && (await bcrypt.compare(password, user.passwordHash));
if (!ok) return res.status(401).send("Invalid credentials");
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });`,
  },
  cleartextSmtp: {
    title: 'Encrypt mail transport with STARTTLS',
    summary:
      'Upgrade plaintext SMTP connections with STARTTLS or implicit TLS and read the password from the environment.',
    language: 'python',
    code: `import os, smtplib, ssl

with smtplib.SMTP("smtp.medicare.example", 587) as server:
    server.starttls(context=ssl.create_default_context())
    server.login("reports@medicare.example", os.environ["SMTP_PASSWORD"])
    server.sendmail("reports@medicare.example", email, content)`,
  },
  webhookSignature: {
    title: 'Verify webhook signatures',
    summary:
      'Reject events whose signature does not match the shared secret, and process only after verification.',
    language: 'javascript',
    code: `router.post("/webhook", express.raw({ type: "application/json" }), (req, res) => {
  const signature = req.headers["stripe-signature"];
  const event = stripe.webhooks.constructEvent(
    req.body,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  );
  // Only verified events reach business logic.
  res.sendStatus(200);
});`,
  },
  resourceLeakJava: {
    title: 'Close JDBC resources with try-with-resources',
    summary:
      'Statements and result sets must be closed deterministically to avoid connection pool exhaustion.',
    language: 'java',
    code: `try (PreparedStatement stmt = connection.prepareStatement(sql)) {
    stmt.setString(1, username);
    try (ResultSet rs = stmt.executeQuery()) {
        return mapUsers(rs);
    }
}`,
  },
  errorLeak: {
    title: 'Return generic errors and log details server-side',
    summary:
      'Do not send stack traces or database messages to clients. Log the error and return a stable error envelope.',
    language: 'javascript',
    code: `db.query(sql, [req.params.id], (err, rows) => {
  if (err) {
    console.error("Patient lookup failed", err);
    return res.status(500).json({ error: "Internal server error" });
  }
  res.json(rows);
});`,
  },
  unvalidatedInput: {
    title: 'Validate and normalise request input',
    summary:
      'Check type, range and format on the server before using request values in business logic.',
    language: 'javascript',
    code: `const amount = Number(req.body.amount);
const currency = String(req.body.currency || "usd").toLowerCase();

if (!Number.isInteger(amount) || amount <= 0 || amount > 500000) {
  return res.status(400).json({ error: "Invalid amount" });
}
if (!["usd", "eur", "inr"].includes(currency)) {
  return res.status(400).json({ error: "Unsupported currency" });
}`,
  },
};
