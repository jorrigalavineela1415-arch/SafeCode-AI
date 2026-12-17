// Simulated AI Assistant engine.
// Every response is generated locally from scripted, context-aware templates.
// No external model or API is connected in this prototype. When a real API is
// configured later, replace getAssistantReply() with the API-backed service.

import { RECURRING_PATTERNS } from '../data/memories';

const line = (...parts) => parts.join('\n');

const topPatternsText = () =>
  RECURRING_PATTERNS.slice(0, 5)
    .map((p) => {
      const trend = p.trend === 'up' ? 'up ' + p.change : p.trend === 'down' ? 'down ' + p.change : 'flat';
      return '- **' + p.title + '** — ' + p.occurrences + ' occurrences · ' + p.projects.length + ' projects · trending ' + trend;
    })
    .join('\n');

function greetingReply() {
  return line(
    "Hello! I'm the SafeCode AI Assistant running in **demo mode** with scripted, context-aware responses.",
    '',
    'I can help you with the sample workspace:',
    '- Explain a file or function from the demo projects',
    '- Trace why a vulnerability occurred and what fixed it before',
    '- Recall previous mistakes, accepted fixes and recurring patterns',
    '- Suggest a hardened implementation for auth_service.py',
    '',
    'Try asking **Explain this code** or **Have I made this mistake before?**'
  );
}

function explainCodeReply() {
  return line(
    "Here's what **auth_service.py** (AuthShield API) does, based on the demo file context:",
    '',
    '**Purpose** — user registration, login, password reset, avatar caching and admin diagnostics.',
    '',
    '**Walkthrough**',
    '- `register_user()` inserts a new row, but builds the INSERT with an f-string → SQL injection.',
    '- `login_user()` hashes the password with unsalted MD5 and checks it through another f-string query → authentication bypass.',
    '- `reset_password()` updates any `user_id` without verifying who asked → broken access control.',
    '- `fetch_profile_avatar()` downloads any URL the caller supplies → server-side request forgery.',
    '- `run_diagnostics()` passes a string to `os.system()` → command injection.',
    '',
    '**Highest-risk path**',
    '```python',
    "query = f\"SELECT id, role FROM users WHERE username = '{username}' AND password = '{hashed}'\"",
    '```',
    "An input such as `admin' --` comments out the password predicate and returns the admin row.",
    '',
    '**Memory context** — Hindsight recalled 6 memories for this file, including the parameterized-query fix accepted in ShopFront Web (MEM-201).'
  );
}

function whyVulnerabilityReply() {
  return line(
    '**Root cause: string-built SQL in `login_user()`**',
    '',
    "1. The query is assembled with an f-string, so the username is treated as SQL syntax, not data.",
    "2. A crafted username such as `admin' --` comments out the password predicate, so the query returns the admin row and login succeeds.",
    '3. `register_user()` two functions earlier repeats the same pattern, so this is a coding habit rather than a one-off typo.',
    '',
    '**Why it keeps happening** — Hindsight pattern PAT-01, *SQL injection via concatenated or formatted queries*: 7 occurrences across 4 projects. MEM-202 records that this exact function was already flagged once before (RV-1031).',
    '',
    '**Fix that worked before (MEM-201, MEM-212)**',
    '```python',
    'query = "SELECT id, role FROM users WHERE username = ? AND password = ?"',
    'cursor.execute(query, (username, hashed))',
    'row = cursor.fetchone()',
    '```',
    '',
    '**Related findings:** FND-1003 (registration) and FND-1004 (login), both critical. Resolve them together with the same pattern.'
  );
}

function historyReply() {
  return line(
    'Yes — Hindsight found **3 earlier occurrences** of this mistake in your demo workspace:',
    '',
    '- **auth_service.py · login_user()** — flagged in RV-1031 and again in RV-1048 · MEM-202 · confidence 94%',
    '- **ShopFront Web · userRoutes.js** — SQL built with string concatenation · parameterized-query fix accepted · MEM-201',
    '- **HRMS Suite · EmployeeDao.java** — SQL injection recurrence #7, one finding already resolved',
    '',
    '**Pattern detected** — *SQL injection via concatenated or formatted queries*: 7 occurrences, 4 projects, trending **up 17%** (PAT-01).',
    '',
    '**What changed the outcome last time**',
    '```javascript',
    'db.query("SELECT id, name, email FROM users WHERE id = ?", [userId], callback);',
    '```',
    'ShopFront accepted the parameterized-query fix and it has held for 4 reviews. The same approach is recommended here.'
  );
}

function fixesWorkedReply() {
  return line(
    'These remediations were accepted and held in your demo workspace:',
    '',
    '**1. Parameterized queries — ShopFront Web (MEM-201)**',
    '```javascript',
    'db.query("SELECT id FROM users WHERE id = ?", [userId], callback);',
    '```',
    'Held for 4 consecutive reviews.',
    '',
    '**2. Argument list with shell=False — AuthShield scripts/utils.py (MEM-205)**',
    '```python',
    'subprocess.run(["tar", "-czf", "/tmp/backup.tar.gz", target_dir], shell=False, check=True)',
    '```',
    'Resolved in RV-1035.',
    '',
    '**3. textContent instead of innerHTML — NovaPay Dashboard (MEM-208)**',
    '```typescript',
    'container.textContent = order.title;',
    '```',
    '',
    '**4. STARTTLS for outbound SMTP — DocVault Service (MEM-215)**',
    '```python',
    'server.starttls(context=ssl.create_default_context())',
    '```',
    '',
    '**5. PreparedStatement + try-with-resources — InventoryHub Core (MEM-212)**',
    'The Java reference implementation your team has already reused twice.',
    '',
    '**Why these worked:** each fix removes the dangerous sink instead of filtering input, which is why re-scans stayed clean.'
  );
}

function betterImplementationReply() {
  return line(
    "Here's a hardened rewrite of the registration and login flow in **auth_service.py**, using only approaches that previously worked in this workspace:",
    '',
    '```python',
    'import os',
    'import sqlite3',
    'import bcrypt',
    '',
    'DB_PATH = "users.db"',
    'JWT_SECRET = os.environ["JWT_SECRET"]  # never hardcode secrets',
    '',
    'def register_user(username, password, email):',
    '    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()',
    '    with sqlite3.connect(DB_PATH) as conn:',
    '        cursor = conn.execute(',
    '            "INSERT INTO users (username, password, email) VALUES (?, ?, ?)",',
    '            (username, hashed, email),',
    '        )',
    '        return cursor.lastrowid',
    '',
    'def login_user(username, password):',
    '    with sqlite3.connect(DB_PATH) as conn:',
    '        row = conn.execute(',
    '            "SELECT id, role, password FROM users WHERE username = ?",',
    '            (username,),',
    '        ).fetchone()',
    '    if row and bcrypt.checkpw(password.encode(), row[2].encode()):',
    '        return {"token": issue_token(row[0], row[1]), "role": row[1]}',
    '    return None',
    '```',
    '',
    '**What this fixes**',
    '- Parameterized queries remove both SQL injection findings (proven in MEM-201 and MEM-212).',
    '- bcrypt replaces unsalted MD5 for password storage, matching the fix retained from NovaPay Dashboard.',
    '- Secrets come from the environment, consistent with your workspace preference MEM-204.',
    '',
    '**Still to handle in this file**',
    '- `reset_password()` needs ownership verification or a signed reset token.',
    '- `fetch_profile_avatar()` needs a host allowlist before fetching remote URLs.'
  );
}

function jwtReply() {
  return line(
    '**JWT verification is disabled by configuration in this workspace.**',
    '',
    'Two related findings:',
    '- `config/settings.py` sets `JWT_ALGORITHM = "none"` (FND-1013, critical) — unsigned tokens are accepted.',
    '- `DevPortal src/auth.ts` decodes the payload with `atob` without checking the signature (FND-1072, critical).',
    '',
    '**Fix that already worked in NovaPay Dashboard**',
    '```python',
    'JWT_ALGORITHM = "RS256"',
    'payload = jwt.decode(token, PUBLIC_KEY, algorithms=["RS256"])',
    '```',
    'Pin the algorithm on both signing and verification. Never allow a client-supplied algorithm header.'
  );
}

function secretReply() {
  return line(
    '**Hardcoded secrets are your most frequent recurring mistake** — 9 occurrences across 5 projects (PAT-02), though trending down 10%.',
    '',
    'Examples recalled from memory:',
    '- `auth_service.py` → `JWT_SECRET` and `ADMIN_API_KEY` hardcoded (MEM-202 links the wider pattern).',
    '- `scripts/deploy.py` → AWS access key pair in the deployment script (MEM-214).',
    '- `report_export.py` → SMTP password re-introduced after being rotated (MEM-213, regression).',
    '',
    '**Preferred remediation (MEM-204)**',
    '```python',
    'import os',
    '',
    'JWT_SECRET = os.environ["JWT_SECRET"]',
    'STRIPE_SECRET = os.environ["STRIPE_SECRET_KEY"]',
    '```',
    'Then rotate every key that was ever committed — removing the line is not enough.'
  );
}

function xssReply() {
  return line(
    '**XSS appeared in two projects this month**:',
    '',
    '- `paymentController.js` concatenates `req.query.email` into HTML (FND-1026, high).',
    '- `apiClient.ts` assigns `order.title` to `innerHTML` (FND-1040, high).',
    '',
    '**What worked before (MEM-208)**',
    '```typescript',
    'container.textContent = order.title;',
    '```',
    'For server-rendered HTML, escape with a tested encoder or use an auto-escaping template engine. Avoid sanitising by hand with regular expressions alone.'
  );
}

function helpReply() {
  return line(
    "I'm the SafeCode AI Assistant running in **demo mode** — responses are simulated locally and no external model is connected.",
    '',
    'Ask me to:',
    '- **Explain this code** — walkthrough of auth_service.py',
    '- **Why did this vulnerability occur?** — root cause with memory context',
    '- **Have I made this mistake before?** — Hindsight recall of earlier occurrences',
    '- **What fixes worked previously?** — accepted remediations from your workspace',
    '- **Explain my recurring mistakes** — patterns across 48 demo reviews',
    '- **Suggest a better implementation** — hardened rewrite with remediation code'
  );
}

function fallbackReply(context) {
  const openFindings = (context.findings || []).filter((f) => f.status === 'open');
  const openCritical = openFindings.filter((f) => f.severity === 'critical').length;
  return line(
    "I don't have a scripted demonstration answer for that exact question, but here's what I can tell from the demo workspace:",
    '',
    '- **' + (context.projects?.length || 12) + ' projects** and **' + (context.reviews?.length || 16) + ' recorded reviews** in the sample data',
    '- **' + openFindings.length + ' open findings**, of which **' + openCritical + ' are critical**',
    '- Top recurring mistake: **hardcoded secrets** — 9 occurrences across 5 projects',
    '',
    'Try one of the suggested questions below, or ask about `auth_service.py`, SQL injection, secrets, JWT or XSS.'
  );
}

export function getAssistantReply(question, context = {}) {
  const q = String(question || '').trim();

  if (!q) return helpReply();
  if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i.test(q)) return greetingReply();
  if (/(recurring|repeat(ed|ing)?\s+mistake|mistakes\s+across|my\s+mistakes|pattern)/i.test(q)) {
    return line(
      'Reflection across 48 demo reviews surfaces **8 recurring patterns** (15 recurring mistakes tracked). The top ones:',
      '',
      topPatternsText(),
      '',
      '**What stands out**',
      '- Injection flaws cluster within two lines of raw request input (MEM-219).',
      '- Three projects re-introduced secrets **after** they were marked resolved (MEM-213).',
      '',
      '**Recommended focus this sprint**',
      '1. Make parameterized queries a blocking review rule.',
      '2. Require an authorization check on every POST / PUT / DELETE route.',
      '3. Enable pre-commit secret scanning.'
    );
  }
  if (/(have i|did i|before|history|remember|hindsight|memory|recall|seen this)/i.test(q)) return historyReply();
  if (/(fix(es)?\s+(that\s+)?worked|worked\s+previously|previous(ly)?\s+fix|past\s+fix|remediation|what\s+fixed)/i.test(q)) {
    return fixesWorkedReply();
  }
  if (/(better\s+implementation|better\s+way|refactor|improve|secure\s+implementation|rewrite|harden|suggest\s+a\s+better)/i.test(q)) {
    return betterImplementationReply();
  }
  if (/\bjwt\b|algorithm.*none|unsigned token/i.test(q)) return jwtReply();
  if (/(hardcoded|secret|credential|api[\s_-]?key|password\s+in\s+source)/i.test(q)) return secretReply();
  if (/\bxss\b|innerhtml|cross[\s-]site\s+scripting/i.test(q)) return xssReply();
  if (/(explain (this|the) code|what does (this|the) code do|walk me through|explain (auth_service|paymentcontroller|userservice|utils\.py)|explain this file)/i.test(q)) {
    return explainCodeReply();
  }
  if (/(why|vulnerab|occur|root cause|cause|injection)/i.test(q)) return whyVulnerabilityReply();
  if (/(what can you do|help|capabilit|who are you|how do you work)/i.test(q)) return helpReply();
  return fallbackReply(context);
}

export function titleFromQuestion(question) {
  const clean = String(question || 'New conversation').replace(/\s+/g, ' ').trim();
  return clean.length > 46 ? clean.slice(0, 45).trimEnd() + '…' : clean;
}
