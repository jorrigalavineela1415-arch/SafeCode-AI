// Sample source files and demonstration findings.
// All code is intentionally written for a safe demo environment and never executed.

export const FILES = {
  'auth_service.py': {
    id: 'auth_service.py',
    name: 'auth_service.py',
    path: 'services/auth_service.py',
    language: 'Python',
    projectId: 'prj-01',
    code: `import sqlite3
import hashlib
import logging
import requests

# Demo configuration used by the authentication service
DB_PATH = "users.db"
JWT_SECRET = "supersecret123"
ADMIN_API_KEY = ""
DEBUG = True


def get_connection():
    return sqlite3.connect(DB_PATH)


def register_user(username, password, email):
    conn = get_connection()
    cursor = conn.cursor()

    # Build the insert query directly from user input
    query = f"INSERT INTO users (username, password, email) VALUES ('{username}', '{password}', '{email}')"
    cursor.execute(query)
    conn.commit()
    logging.info("Registered user: " + username)
    return cursor.lastrowid


def login_user(username, password):
    conn = get_connection()
    cursor = conn.cursor()

    # Weak hashing algorithm (MD5) without a salt
    hashed = hashlib.md5(password.encode()).hexdigest()
    query = f"SELECT id, role FROM users WHERE username = '{username}' AND password = '{hashed}'"
    cursor.execute(query)
    row = cursor.fetchone()

    if row:
        token = f"{row[0]}:{row[1]}:{JWT_SECRET}"
        return {"token": token, "role": row[1]}

    return None


def reset_password(user_id, new_password):
    # No verification of the reset request owner
    conn = get_connection()
    cursor = conn.cursor()
    hashed = hashlib.md5(new_password.encode()).hexdigest()
    cursor.execute(f"UPDATE users SET password = '{hashed}' WHERE id = {user_id}")
    conn.commit()
    return True


def fetch_profile_avatar(url):
    # Downloads a remote avatar without validating the URL scheme
    response = requests.get(url, timeout=5)
    if response.status_code == 200:
        with open("avatar_cache.bin", "wb") as avatar_file:
            avatar_file.write(response.content)
    return response.status_code


def debug_dump_users():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users")
    for row in cursor.fetchall():
        print("USER RECORD:", row)


def run_diagnostics(cmd):
    import os

    # Executes any command passed from the admin panel
    os.system(cmd)
    return "done"
`,
  },
  'config/settings.py': {
    id: 'config/settings.py',
    name: 'settings.py',
    path: 'config/settings.py',
    language: 'Python',
    projectId: 'prj-01',
    code: `class Settings:
    DEBUG = True
    SECRET_KEY = "dev-secret-key-change-me"
    ALLOWED_HOSTS = ["*"]
    CORS_ORIGINS = ["*"]
    SESSION_COOKIE_SECURE = False
    SESSION_COOKIE_HTTPONLY = False
    PASSWORD_MIN_LENGTH = 4
    JWT_ALGORITHM = "none"
    UPLOAD_FOLDER = "/var/www/uploads"
    MAX_CONTENT_LENGTH = None


settings = Settings()
`,
  },
  'scripts/utils.py': {
    id: 'scripts/utils.py',
    name: 'utils.py',
    path: 'scripts/utils.py',
    language: 'Python',
    projectId: 'prj-01',
    code: `import os
import pickle
import subprocess
import tempfile
import yaml


def run_backup(target_dir):
    # Builds a shell command from the directory name
    command = "tar -czf /tmp/backup.tar.gz " + target_dir
    output = subprocess.check_output(command, shell=True)
    return output


def load_session(raw_bytes):
    # Restores a session object from untrusted input
    return pickle.loads(raw_bytes)


def read_report(filename):
    # Reads any file the user names inside the reports folder
    path = os.path.join("/var/reports", filename)
    with open(path, "r") as handle:
        return handle.read()


def load_settings(settings_text):
    return yaml.load(settings_text)


def write_temp_file(name, content):
    path = os.path.join(tempfile.gettempdir(), name)
    with open(path, "w") as handle:
        handle.write(content)
    return path
`,
  },
  'controllers/paymentController.js': {
    id: 'controllers/paymentController.js',
    name: 'paymentController.js',
    path: 'controllers/paymentController.js',
    language: 'JavaScript',
    projectId: 'prj-02',
    code: `const express = require("express");
const axios = require("axios");

const router = express.Router();
const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

let refunds = [];

router.post("/charge", async (req, res) => {
  const { amount, currency, customerEmail } = req.body;

  // Amount comes straight from the client without validation
  const payload = {
    amount: amount,
    currency: currency || "usd",
    receipt_email: customerEmail,
  };

  const response = await axios.post("https://api.stripe.com/v1/charges", payload, {
    headers: { Authorization: "Bearer " + STRIPE_SECRET },
  });

  res.json(response.data);
});

router.get("/receipt", (req, res) => {
  const html = "<h1>Receipt</h1><p>Customer: " + req.query.email + "</p>";
  // Renders raw query input into the response page
  res.send(html);
});

router.post("/refund", (req, res) => {
  const refund = req.body;
  // Trusts the full client payload, including the fee
  refunds.push(refund);
  res.json({ status: "queued", refund });
});

router.post("/webhook", (req, res) => {
  // Webhook signature is never verified
  const event = req.body;
  if (event.type === "charge.succeeded") {
    console.log("Payment captured:", event.data);
  }
  res.sendStatus(200);
});

router.get("/debug", (req, res) => {
  res.json({ refunds, env: process.env, token: ADMIN_TOKEN });
});

function calculateFee(amount, formula) {
  // Evaluates a request-derived expression
  return eval(formula || "amount * 0.029");
}

module.exports = router;
`,
  },
  'routes/userRoutes.js': {
    id: 'routes/userRoutes.js',
    name: 'userRoutes.js',
    path: 'routes/userRoutes.js',
    language: 'JavaScript',
    projectId: 'prj-02',
    code: `const express = require("express");
const mysql = require("mysql");
const router = express.Router();

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root123",
  database: "shop",
});

router.get("/users/:id", (req, res) => {
  const userId = req.params.id;
  const sql = "SELECT id, name, email FROM users WHERE id = " + userId;
  db.query(sql, (err, rows) => {
    if (err) throw err;
    res.json(rows);
  });
});

router.get("/search", (req, res) => {
  const term = req.query.q;
  const sql = "SELECT * FROM products WHERE name LIKE '%" + term + "%'";
  db.query(sql, (err, rows) => {
    if (err) throw err;
    res.json(rows);
  });
});

router.post("/users", (req, res) => {
  const { name, email, role } = req.body;
  const sql = "INSERT INTO users (name, email, role) VALUES (?, ?, ?)";
  db.query(sql, [name, email, role || "user"], (err, result) => {
    if (err) throw err;
    res.json({ id: result.insertId });
  });
});

router.delete("/users/:id", (req, res) => {
  const sql = "DELETE FROM users WHERE id = " + req.params.id;
  db.query(sql, (err) => {
    if (err) throw err;
    res.json({ deleted: true });
  });
});

module.exports = router;
`,
  },
  'src/validators.js': {
    id: 'src/validators.js',
    name: 'validators.js',
    path: 'src/validators.js',
    language: 'JavaScript',
    projectId: 'prj-02',
    code: `const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function isValidEmail(value) {
  return typeof value === "string" && value.length <= 254 && EMAIL_PATTERN.test(value);
}

export function normaliseCurrency(value) {
  const allowed = ["usd", "eur", "inr", "gbp"];
  const currency = String(value || "usd").toLowerCase();
  return allowed.includes(currency) ? currency : null;
}

export function isValidAmount(value) {
  const amount = Number(value);
  return Number.isInteger(amount) && amount > 0 && amount <= 500000;
}

export function sanitiseReason(value) {
  return String(value || "").replace(/[<>]/g, "").trim().slice(0, 200);
}
`,
  },
  'web/apiClient.ts': {
    id: 'web/apiClient.ts',
    name: 'apiClient.ts',
    path: 'src/api/apiClient.ts',
    language: 'TypeScript',
    projectId: 'prj-03',
    code: `const API_BASE = "https://api.novapay.example.com/v2";
const CLIENT_SECRET = "";

interface Order {
  id: string;
  title: string;
  total: number;
}

export async function fetchOrders(userId: string) {
  const response = await fetch(API_BASE + "/orders?user=" + userId);
  return response.json();
}

export async function fetchAllUsers() {
  const response = await fetch(API_BASE + "/admin/users", {
    headers: { Authorization: CLIENT_SECRET },
  });
  return response.json();
}

export function renderOrderSummary(order: Order): void {
  const container = document.getElementById("order-summary");
  if (container) {
    container.innerHTML = "<h2>" + order.title + "</h2>";
  }
}

export function storeToken(token: string): void {
  localStorage.setItem("auth_token", token);
}

export function keepSessionAlive(): void {
  // Sends credentials on every request regardless of origin
  fetch("https://telemetry.thirdparty.example/collect", {
    method: "POST",
    mode: "no-cors",
    credentials: "include",
    body: JSON.stringify({ path: window.location.pathname }),
  });
}

export function applyTheme(theme: string): void {
  document.cookie = "theme=" + theme + "; path=/";
}
`,
  },
  'web/theme.ts': {
    id: 'web/theme.ts',
    name: 'theme.ts',
    path: 'src/ui/theme.ts',
    language: 'TypeScript',
    projectId: 'prj-03',
    code: `export type ThemeMode = "light" | "dark";

export const palette = {
  primary: "#2563EB",
  secondary: "#3B82F6",
  surface: "#FFFFFF",
  canvas: "#F8FAFC",
  border: "#E2E8F0",
  text: "#0F172A",
};

export function applyTheme(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode;
  window.localStorage.setItem("novapay_theme", mode);
}

export function readTheme(): ThemeMode {
  const stored = window.localStorage.getItem("novapay_theme");
  return stored === "dark" ? "dark" : "light";
}
`,
  },
  'main/java/UserService.java': {
    id: 'main/java/UserService.java',
    name: 'UserService.java',
    path: 'src/main/java/com/inventoryhub/UserService.java',
    language: 'Java',
    projectId: 'prj-04',
    code: `package com.inventoryhub.service;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

public class UserService {
    private final Connection connection;
    private static final String DB_PASSWORD = "inventory@123";

    public UserService(Connection connection) {
        this.connection = connection;
    }

    public ResultSet findUser(String username) throws Exception {
        Statement statement = connection.createStatement();
        String query = "SELECT * FROM users WHERE username = '" + username + "'";
        return statement.executeQuery(query);
    }

    public boolean deleteAccount(String accountId, boolean isAdmin) throws Exception {
        Statement statement = connection.createStatement();
        statement.execute("DELETE FROM accounts WHERE id = " + accountId);
        return true;
    }

    public void logError(Exception error) {
        System.out.println("Login failed for user: " + error.getMessage());
    }
}
`,
  },
  'main/java/StockRepository.java': {
    id: 'main/java/StockRepository.java',
    name: 'StockRepository.java',
    path: 'src/main/java/com/inventoryhub/StockRepository.java',
    language: 'Java',
    projectId: 'prj-04',
    code: `package com.inventoryhub.repository;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

public class StockRepository {
    private final Connection connection;

    public StockRepository(Connection connection) {
        this.connection = connection;
    }

    public int availableUnits(String sku) throws Exception {
        String sql = "SELECT quantity FROM stock WHERE sku = ?";
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setString(1, sku);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? rs.getInt("quantity") : 0;
            }
        }
    }
}
`,
  },
  'go/server.go': {
    id: 'go/server.go',
    name: 'server.go',
    path: 'cmd/server/main.go',
    language: 'Go',
    projectId: 'prj-05',
    code: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
)

func healthHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	payload := map[string]string{"status": "ok", "service": "logitrack"}
	json.NewEncoder(w).Encode(payload)
}

func main() {
	http.HandleFunc("/health", healthHandler)
	fmt.Println("LogiTrack API listening on :8080")
	http.ListenAndServe(":8080", nil)
}
`,
  },
  'src/patientRoutes.js': {
    id: 'src/patientRoutes.js',
    name: 'patientRoutes.js',
    path: 'src/routes/patientRoutes.js',
    language: 'JavaScript',
    projectId: 'prj-06',
    code: `const express = require("express");
const router = express.Router();
const db = require("../db");

const ADMIN_KEY = "";

router.get("/patients/:id", (req, res) => {
  const sql = "SELECT * FROM patients WHERE id = " + req.params.id;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows);
  });
});

router.get("/export", (req, res) => {
  if (req.query.key === ADMIN_KEY) {
    const sql = "SELECT * FROM patients";
    db.query(sql, (err, rows) => res.json(rows));
  } else {
    res.status(401).send("Invalid key");
  }
});

module.exports = router;
`,
  },
  'app/report_export.py': {
    id: 'app/report_export.py',
    name: 'report_export.py',
    path: 'app/services/report_export.py',
    language: 'Python',
    projectId: 'prj-07',
    code: `import os
import smtplib

SMTP_PASSWORD = "4"
EXPORT_DIR = "/srv/exports"


def export_report(report_id, filename):
    path = os.path.join(EXPORT_DIR, filename)
    with open(path, "r") as source:
        data = source.read()
    return data


def send_report(email, content):
    server = smtplib.SMTP("smtp.docvault.example", 25)
    server.login("reports@docvault.example", SMTP_PASSWORD)
    server.sendmail("reports@docvault.example", email, content)
    server.quit()
    return True
`,
  },
  'src/studentController.js': {
    id: 'src/studentController.js',
    name: 'studentController.js',
    path: 'src/controllers/studentController.js',
    language: 'JavaScript',
    projectId: 'prj-08',
    code: `const jwt = require("jsonwebtoken");
const db = require("../db");

const JWT_SECRET = "";

exports.getStudent = async (req, res) => {
  const student = await db.collection("students").findOne({ rollNo: req.query.rollNo });
  res.json(student);
};

exports.updateMarks = async (req, res) => {
  await db.collection("marks").insertOne(req.body);
  res.json({ ok: true });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await db.collection("users").findOne({ email, password });
  if (!user) return res.status(401).send("Invalid credentials");
  const token = jwt.sign({ id: user._id }, JWT_SECRET);
  res.json({ token });
};
`,
  },
  'app/loans.py': {
    id: 'app/loans.py',
    name: 'loans.py',
    path: 'app/api/loans.py',
    language: 'Python',
    projectId: 'prj-09',
    code: `import os
from flask import Flask, request, jsonify
from .database import query

app = Flask(__name__)
RATE_LIMIT_KEY = ""


@app.route("/loans/<int:loan_id>")
def get_loan(loan_id):
    user_id = request.args.get("user_id")
    loan = query("SELECT * FROM loans WHERE id = ? AND user_id = ?", (loan_id, user_id))
    return jsonify(loan)


@app.route("/loans/<int:loan_id>/approve", methods=["POST"])
def approve_loan(loan_id):
    amount = float(request.json.get("amount", 0))
    query("UPDATE loans SET status = 'approved', amount = ? WHERE id = ?", (amount, loan_id))
    return jsonify({"approved": True})


@app.route("/debug/config")
def debug_config():
    return jsonify({"rate_key": RATE_LIMIT_KEY, "env": dict(os.environ)})
`,
  },
  'scripts/deploy.py': {
    id: 'scripts/deploy.py',
    name: 'deploy.py',
    path: 'scripts/deploy.py',
    language: 'Python',
    projectId: 'prj-10',
    code: `import os
import subprocess

AWS_ACCESS_KEY = ""
AWS_SECRET_KEY = ""


def deploy(service, environment):
    image = "registry.example.com/" + service + ":" + environment
    command = "kubectl set image deployment/" + service + " app=" + image
    subprocess.call(command, shell=True)
    return "deployed"


def tail_logs(pod):
    os.system("kubectl logs -f " + pod)
`,
  },
  'main/java/EmployeeDao.java': {
    id: 'main/java/EmployeeDao.java',
    name: 'EmployeeDao.java',
    path: 'src/main/java/com/hrms/EmployeeDao.java',
    language: 'Java',
    projectId: 'prj-11',
    code: `package com.hrms;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

public class EmployeeDao {
    private Connection connection;

    public ResultSet findEmployee(String empId) throws Exception {
        Statement stmt = connection.createStatement();
        String sql = "SELECT * FROM employees WHERE emp_id = " + empId;
        return stmt.executeQuery(sql);
    }

    public boolean updateSalary(String empId, double salary) throws Exception {
        Statement stmt = connection.createStatement();
        String sql = "UPDATE employees SET salary = " + salary + " WHERE emp_id = " + empId;
        return stmt.execute(sql);
    }
}
`,
  },
  'src/auth.ts': {
    id: 'src/auth.ts',
    name: 'auth.ts',
    path: 'src/auth.ts',
    language: 'TypeScript',
    projectId: 'prj-12',
    code: `import { redirect } from "./router";

export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem("devportal_token"));
}

export function loginRedirect(next: string): void {
  const target = new URLSearchParams(window.location.search).get("next") || next;
  window.location.href = target;
}

export function verifySession(token: string): unknown {
  const payload = JSON.parse(atob(token.split(".")[1]));
  return payload;
}

export function logout(): void {
  localStorage.removeItem("devportal_token");
  redirect("/login");
}
`,
  },
};

const lineOf = (fileId, needle) => {
  const lines = FILES[fileId].code.split('\n');
  const index = lines.findIndex((line) => line.includes(needle));
  if (index === -1) return 1;
  return index + 1;
};

const rawFindings = [
  // ------------------------- prj-01 AuthShield API -------------------------
  ['prj-01', 'auth_service.py', 'JWT_SECRET = ""', 'critical', 'Hardcoded Credentials', 'Hardcoded JWT signing secret', 'hardcodedSecretPy', 'The JWT signing secret is embedded in source code. Anyone with repository access can forge tokens for any user, including admins. Keys committed to Git must be treated as compromised.', 'CWE-798', 'Hindsight remembers two earlier commits where secrets leaked through config files in this project. Rotate before reuse.'],
  ['prj-01', 'auth_service.py', 'ADMIN_API_KEY = ""', 'high', 'Hardcoded Credentials', 'Live-style admin API key in source', 'hardcodedSecretPy', 'A privileged API key is stored as a plain string constant. It is readable by every contributor and bundled wherever this module is imported.', 'CWE-798', 'Secret scanning pattern "sk_live" has now been flagged three times across the workspace.'],
  ['prj-01', 'auth_service.py', 'query = f"INSERT INTO users (username, password, email)', 'critical', 'Injection', 'SQL injection in user registration', 'sqlInjectionPython', 'User-controlled values are interpolated directly into an INSERT statement with an f-string. Input such as a quote character can alter the query, enabling data tampering or full database compromise.', 'CWE-89', 'A near-identical f-string query was fixed in ShopFront Web last month with parameterized statements.'],
  ['prj-01', 'auth_service.py', 'query = f"SELECT id, role FROM users WHERE username', 'critical', 'Injection', 'SQL injection in login query (auth bypass)', 'sqlInjectionPython', 'The login query concatenates the username directly into SQL. An attacker can supply a crafted username to bypass password verification and authenticate as another user.', 'CWE-89', 'Same root cause as the registration finding. Recall shows this exact pattern recurring since review #RV-1031.'],
  ['prj-01', 'auth_service.py', 'hashed = hashlib.md5(password.encode()).hexdigest()', 'high', 'Weak Cryptography', 'Passwords hashed with unsalted MD5', 'weakHash', 'MD5 is fast and unsalted, so leaked hashes can be brute-forced with commodity hardware. Password storage requires a slow, salted algorithm such as bcrypt or argon2id.', 'CWE-328', 'You previously accepted the bcrypt recommendation in project NovaPay Dashboard. That fix has not regressed.'],
  ['prj-01', 'auth_service.py', 'def reset_password(user_id, new_password):', 'high', 'Broken Access Control', 'Password reset has no ownership or token check', 'brokenAuthz', 'Any caller who can reach this function can set a new password for an arbitrary user_id. The function never verifies that the requester owns the account or presents a valid reset token.', 'CWE-639', 'Missing authorization checks are the second most common recurring mistake in your workspace (5 occurrences).'],
  ['prj-01', 'auth_service.py', 'response = requests.get(url, timeout=5)', 'high', 'Unsafe Input Handling', 'Server-side request forgery in avatar fetch', 'ssrf', 'The URL supplied to fetch_profile_avatar is requested from the server without validation. An attacker could probe internal services or cloud metadata endpoints and write the response to disk.', 'CWE-918', 'No prior memory of SSRF in this workspace - this is a new pattern worth retaining.'],
  ['prj-01', 'auth_service.py', 'DEBUG = True', 'medium', 'Insecure Configuration', 'Debug mode enabled in service module', 'insecureConfig', 'Running with DEBUG enabled exposes verbose error pages and interactive debuggers. It also slows requests and can leak environment details.', 'CWE-489', 'Configuration hardening was flagged in 6 earlier reviews. Keep environment-driven defaults.'],
  ['prj-01', 'auth_service.py', 'print("USER RECORD:", row)', 'medium', 'Sensitive Data Exposure', 'User records printed to standard output', 'sensitiveExposure', 'Debug helpers dump full database rows, including password hashes and personal data, into application logs where they are widely accessible.', 'CWE-532', 'Sensitive-data-in-logs has appeared in 4 previous reviews; the fix that worked was structured logging with redaction.'],
  ['prj-01', 'auth_service.py', 'os.system(cmd)', 'critical', 'Dangerous Code Pattern', 'Command injection through os.system', 'avoidShellPython', 'run_diagnostics passes an admin-panel string straight to os.system. Shell metacharacters allow arbitrary command execution with the web server privileges.', 'CWE-78', 'A shell=True issue in scripts/utils.py shares this root cause. Replace shell execution with allowlisted native calls.'],
  ['prj-01', 'auth_service.py', 'logging.info("Registered user: " + username)', 'low', 'Unsafe Input Handling', 'Unsanitised input written to logs', 'logInjectionPy', 'Line breaks in usernames can forge additional log entries, complicating audit trails and alerting.', 'CWE-117', 'Parameterised logging is the preferred pattern recorded in your developer preferences.'],
  ['prj-01', 'config/settings.py', 'SECRET_KEY = ""', 'critical', 'Hardcoded Credentials', 'Default secret key left in settings', 'insecureConfig', 'A well-known default signing key allows session cookie and token forgery in any environment that forgets to override it.', 'CWE-798', 'Hindsight: the "dev-secret" prefix was seen in an earlier AuthShield review and marked resolved, then reintroduced.'],
  ['prj-01', 'config/settings.py', 'JWT_ALGORITHM = "none"', 'critical', 'Insecure Configuration', 'JWT verification algorithm set to "none"', 'jwtNone', 'Setting the algorithm to "none" disables signature verification entirely, so unsigned tokens are accepted as authentic.', 'CWE-347', 'New pattern in this workspace. It contradicts the signed-token approach retained from NovaPay Dashboard.'],
  ['prj-01', 'config/settings.py', 'CORS_ORIGINS = ["*"]', 'high', 'Insecure Configuration', 'Wildcard CORS and allowed hosts', 'insecureConfig', 'Allowing every origin and host exposes authenticated APIs to cross-origin reads from any website.', 'CWE-942', 'Configuration hardening has been flagged 6 times; the fix that worked was an explicit origin allowlist.'],
  ['prj-01', 'config/settings.py', 'SESSION_COOKIE_SECURE = False', 'medium', 'Insecure Configuration', 'Session cookies missing Secure and HttpOnly flags', 'insecureConfig', 'Cookies without Secure and HttpOnly can be transmitted over plain HTTP and read by injected scripts.', 'CWE-614', 'Same misconfiguration was fixed in ShopFront Web session settings.'],
  ['prj-01', 'config/settings.py', 'PASSWORD_MIN_LENGTH = 4', 'medium', 'Weak Cryptography', 'Weak password policy (minimum length 4)', 'insecureConfig', 'A four-character minimum allows trivially guessable passwords and weakens every authentication control.', 'CWE-521', 'Common mistake #6 in your workspace: permissive authentication settings.'],
  ['prj-01', 'config/settings.py', 'MAX_CONTENT_LENGTH = None', 'low', 'Insecure Configuration', 'Unrestricted upload size', 'insecureConfig', 'With no body size limit, large uploads can exhaust memory and disk space (denial of service).', 'CWE-400', 'Set an explicit limit consistent with the 10 MB policy used in DocVault Service.'],
  ['prj-01', 'scripts/utils.py', 'output = subprocess.check_output(command, shell=True)', 'critical', 'Dangerous Code Pattern', 'Shell injection via subprocess with shell=True', 'commandInjectionPython', 'target_dir is concatenated into a shell command and executed with shell=True. A directory name containing shell metacharacters yields arbitrary command execution.', 'CWE-78', 'Fixed before in CloudOps Toolkit using an argument list and shell=False. Apply the same remediation here.'],
  ['prj-01', 'scripts/utils.py', 'return pickle.loads(raw_bytes)', 'critical', 'Dangerous Code Pattern', 'Insecure deserialization with pickle.loads', 'insecureDeserialization', 'Unpickling data from an untrusted source can execute arbitrary code during deserialization. This is equivalent to remote code execution.', 'CWE-502', 'Hindsight has no safe usage of pickle in this workspace. Replace with JSON and schema validation.'],
  ['prj-01', 'scripts/utils.py', 'path = os.path.join("/var/reports", filename)', 'high', 'Unsafe Input Handling', 'Path traversal in report reader', 'pathTraversal', 'filename is joined to the reports directory without normalisation. Values such as ../../etc/passwd escape the base folder and read arbitrary files.', 'CWE-22', 'Path traversal recurred in DocVault Service. The fix that worked was realpath + prefix verification.'],
  ['prj-01', 'scripts/utils.py', 'return yaml.load(settings_text)', 'high', 'Insecure Configuration', 'Unsafe YAML deserialization', 'unsafeYaml', 'yaml.load without a safe Loader can instantiate arbitrary Python objects embedded in the document.', 'CWE-502', 'Deserialization issues now appear in 4 findings across 2 projects. Prefer safe_load.'],
  ['prj-01', 'scripts/utils.py', 'path = os.path.join(tempfile.gettempdir(), name)', 'medium', 'Dangerous Code Pattern', 'Predictable temporary file path', 'predictableTemp', 'Writing to a caller-named file in the shared temp directory enables symlink attacks and collisions with other processes.', 'CWE-377', 'Use NamedTemporaryFile as previously recommended in LogiTrack tooling.'],

  // ------------------------- prj-02 ShopFront Web -------------------------
  ['prj-02', 'controllers/paymentController.js', 'const STRIPE_SECRET = "";', 'critical', 'Hardcoded Credentials', 'Hardcoded Stripe secret key', 'hardcodedSecretJs', 'The payment gateway secret key is committed in the controller. Leaked live keys allow charges, refunds and customer data access on the merchant account.', 'CWE-798', 'Third hardcoded-secret finding in ShopFront Web. The team already fixed this pattern in webhooks using environment variables.'],
  ['prj-02', 'controllers/paymentController.js', 'const ADMIN_TOKEN = "";', 'high', 'Hardcoded Credentials', 'Admin API token committed in source', 'hardcodedSecretJs', 'A long-lived admin token is stored in code and returned by the /debug endpoint. It grants repository and workspace administration rights if leaked.', 'CWE-798', 'Same recurring mistake: secrets in source (9 occurrences workspace-wide).'],
  ['prj-02', 'controllers/paymentController.js', 'amount: amount,', 'high', 'Unsafe Input Handling', 'Unvalidated payment amount from client', 'unvalidatedInput', 'The charge amount is taken directly from the request body. A user can submit negative, fractional or unexpected values to manipulate billing.', 'CWE-20', 'Input validation helpers already exist in src/validators.js from a previous fix - reuse isValidAmount.'],
  ['prj-02', 'controllers/paymentController.js', 'const html = "<h1>Receipt</h1><p>Customer: " + req.query.email + "</p>";', 'high', 'Injection', 'Reflected XSS in receipt page', 'xssHtml', 'The email query parameter is concatenated into HTML and sent to the browser, allowing script injection through a crafted receipt link.', 'CWE-79', 'XSS recurred in NovaPay Dashboard (innerHTML) and now here. Escaping output is the retained fix.'],
  ['prj-02', 'controllers/paymentController.js', 'const event = req.body;', 'high', 'Insecure Configuration', 'Webhook handler skips signature verification', 'webhookSignature', 'Anyone who knows the endpoint URL can POST fake payment events. Without verifying the provider signature, the app cannot distinguish real events from forgeries.', 'CWE-345', 'Previous webhook fix in order-service verified signatures with constructEvent. Apply the same pattern.'],
  ['prj-02', 'controllers/paymentController.js', 'res.json({ refunds, env: process.env, token: ADMIN_TOKEN });', 'high', 'Sensitive Data Exposure', 'Debug endpoint exposes environment and tokens', 'debugEndpoint', 'The unauthenticated /debug route returns all environment variables, stored refunds and an admin token. This is a direct credential leak.', 'CWE-200', 'Debug endpoint exposure was fixed in AuthShield by deleting the route. Retain: never ship debug routes.'],
  ['prj-02', 'controllers/paymentController.js', 'const refund = req.body;', 'medium', 'Unsafe Input Handling', 'Mass assignment on refund payload', 'massAssignment', 'Persisting the raw request body lets callers set internal fields such as status or fee, bypassing business rules.', 'CWE-915', 'Allowlist-based binding was the accepted fix in the InventoryHub stock API.'],
  ['prj-02', 'controllers/paymentController.js', 'console.log("Payment captured:", event.data);', 'low', 'Sensitive Data Exposure', 'Payment payload written to logs', 'sensitiveExposure', 'Webhook payloads contain customer identifiers and partial card metadata that should not appear in plain application logs.', 'CWE-532', 'Log redaction pattern retained from the previous ShopFront review.'],
  ['prj-02', 'controllers/paymentController.js', 'return eval(formula || "amount * 0.029");', 'critical', 'Dangerous Code Pattern', 'Code injection through eval', 'codeInjectionEval', 'eval executes any expression passed from a request, giving attackers arbitrary JavaScript execution in the server process.', 'CWE-95', 'New pattern for this workspace. Replace eval with an allowlist of pricing strategies.'],
  ['prj-02', 'routes/userRoutes.js', 'password: "",', 'critical', 'Hardcoded Credentials', 'Hardcoded database root password', 'hardcodedSecretJs', 'The MySQL root password is hardcoded in the route file. It grants full database access to anyone who can read the source.', 'CWE-798', 'Hardcoded secrets: 9 occurrences across 5 projects. This is your top recurring mistake.'],
  ['prj-02', 'routes/userRoutes.js', 'const sql = "SELECT id, name, email FROM users WHERE id = " + userId;', 'critical', 'Injection', 'SQL injection in user lookup', 'sqlInjectionJs', 'The id path parameter is concatenated into the query. Supplying 1 OR 1=1 returns every user record.', 'CWE-89', 'Hindsight recall: the same concatenation bug was fixed in orders route with db.query(sql, [userId]).'],
  ['prj-02', 'routes/userRoutes.js', 'const sql = "SELECT * FROM products WHERE name LIKE', 'critical', 'Injection', 'SQL injection in product search', 'sqlInjectionJs', 'The search term is wrapped in wildcards and concatenated into SQL, allowing UNION-based data extraction.', 'CWE-89', 'Second SQL injection in this file. Pattern recurs whenever input is concatenated into queries.'],
  ['prj-02', 'routes/userRoutes.js', 'const sql = "DELETE FROM users WHERE id = " + req.params.id;', 'critical', 'Injection', 'SQL injection in delete endpoint', 'sqlInjectionJs', 'An unauthenticated, injectable DELETE statement lets an attacker remove arbitrary rows or drop data through stacked queries.', 'CWE-89', 'Third SQL injection in this file. Parameterisation is the proven fix from the previous review cycle.'],
  ['prj-02', 'routes/userRoutes.js', 'const { name, email, role } = req.body;', 'high', 'Broken Access Control', 'Role escalation during user creation', 'roleEscalation', 'Public registration accepts a role from the request body, so anyone can create an administrator account.', 'CWE-269', 'Missing server-side authorization checks recurred 5 times in this workspace.'],
  ['prj-02', 'routes/userRoutes.js', 'if (err) throw err;', 'low', 'Error Handling', 'Unhandled database errors crash request handling', 'errorLeak', 'Throwing inside an async callback cannot be caught by Express error middleware and can leak stack traces to clients.', 'CWE-209', 'Generic error envelope pattern retained from the orders route fix.'],

  // ------------------------- prj-03 NovaPay Dashboard -------------------------
  ['prj-03', 'web/apiClient.ts', 'const CLIENT_SECRET = "";', 'critical', 'Hardcoded Credentials', 'API client secret bundled in frontend code', 'hardcodedSecretJs', 'A secret embedded in a browser bundle is public. Anyone can extract it from the delivered JavaScript and impersonate the application.', 'CWE-798', 'Hindsight: secrets have been flagged in every project reviewed this month. Rotate and move to a backend-for-frontend.', ],
  ['prj-03', 'web/apiClient.ts', 'headers: { Authorization: CLIENT_SECRET },', 'medium', 'Broken Access Control', 'Admin API called directly from the browser', 'hardcodedSecretJs', 'The client fetches /admin/users with a shared secret, which exposes administrative data and credentials to every browser session.', 'CWE-285', 'Previous fix moved admin calls behind a server-side route with role checks.'],
  ['prj-03', 'web/apiClient.ts', 'container.innerHTML = "<h2>" + order.title + "</h2>";', 'high', 'Injection', 'DOM-based XSS through innerHTML', 'xssDom', 'Order titles from the API are assigned to innerHTML. A malicious order title can execute script in the dashboard origin.', 'CWE-79', 'XSS pattern now seen in 2 projects this month. textContent was the accepted fix.'],
  ['prj-03', 'web/apiClient.ts', 'credentials: "include",', 'high', 'Sensitive Data Exposure', 'Credentials sent to a third-party telemetry host', 'thirdPartyLeak', 'keepSessionAlive sends cookies, including the session cookie, to telemetry.thirdparty.example. This leaks authenticated sessions to an unrelated domain.', 'CWE-200', 'New finding. Data exfiltration pattern - treat as high priority.'],
  ['prj-03', 'web/apiClient.ts', 'localStorage.setItem("auth_token", token);', 'medium', 'Insecure Storage', 'Session token stored in localStorage', 'tokenStorage', 'Tokens in localStorage are readable by any script on the page, so a single XSS bug becomes full account takeover.', 'CWE-922', 'Token storage was fixed in DevPortal using httpOnly cookies. Same remediation applies.'],
  ['prj-03', 'web/apiClient.ts', 'document.cookie = "theme=" + theme + "; path=/";', 'low', 'Insecure Configuration', 'Cookie set without Secure or SameSite', 'insecureCookie', 'The theme cookie lacks Secure and SameSite attributes, allowing it to be sent over insecure connections and in cross-site requests.', 'CWE-614', 'Cookie hardening was flagged 5 times in earlier reviews.'],

  // ------------------------- prj-04 InventoryHub Core -------------------------
  ['prj-04', 'main/java/UserService.java', 'private static final String DB_PASSWORD = "";', 'critical', 'Hardcoded Credentials', 'Hardcoded database password in Java service', 'hardcodedSecretJava', 'A production-style database password is compiled into the service. Decompiling the artifact reveals it immediately.', 'CWE-798', 'Hardcoded secrets: 9 occurrences workspace-wide. This project had the same issue in review RV-1035.'],
  ['prj-04', 'main/java/UserService.java', 'String query = "SELECT * FROM users WHERE username = \'" + username + "\'";', 'critical', 'Injection', 'SQL injection in findUser', 'sqlInjectionJava', 'The username is concatenated into a SQL statement and executed with Statement.executeQuery, enabling authentication bypass and data theft via inputs such as \' OR \'1\'=\'1.', 'CWE-89', 'Recall: StockRepository.java in this project already uses PreparedStatement - copy that pattern.'],
  ['prj-04', 'main/java/UserService.java', 'public boolean deleteAccount(String accountId, boolean isAdmin) throws Exception {', 'high', 'Broken Access Control', 'isAdmin flag trusted for account deletion', 'brokenAuthz', 'deleteAccount accepts an isAdmin argument but never checks it and performs no authorization at all. The parameter creates a false sense of security.', 'CWE-639', 'Missing authorization checks: 5 occurrences. The accepted fix validates the caller role from the security context.'],
  ['prj-04', 'main/java/UserService.java', 'Statement statement = connection.createStatement();', 'medium', 'Resource Management', 'JDBC Statement never closed', 'resourceLeakJava', 'Statements and result sets are not closed, which leaks cursors and can exhaust the connection pool under load.', 'CWE-404', 'Resource leak flagged in 3 earlier reviews. try-with-resources was the accepted fix.'],
  ['prj-04', 'main/java/UserService.java', 'System.out.println("Login failed for user: " + error.getMessage());', 'low', 'Sensitive Data Exposure', 'Exception details printed to stdout', 'sensitiveExposure', 'Exception messages frequently include SQL fragments or internal paths. Console logs are aggregated and broadly readable.', 'CWE-532', 'Sensitive data in logs has appeared in 4 reviews. Use a logger with structured redaction.'],

  // ------------------------- prj-06 MediCare Portal -------------------------
  ['prj-06', 'src/patientRoutes.js', 'const ADMIN_KEY = "";', 'high', 'Hardcoded Credentials', 'Hardcoded export key authorises patient data access', 'hardcodedSecretJs', 'A static shared key gates the full patient export endpoint. Hardcoded keys cannot be rotated per user and are exposed in source.', 'CWE-798', 'Hardcoded credentials in a healthcare context increase impact. Rotate and replace with authenticated sessions.'],
  ['prj-06', 'src/patientRoutes.js', 'const sql = "SELECT * FROM patients WHERE id = " + req.params.id;', 'critical', 'Injection', 'SQL injection in patient lookup (PHI exposure)', 'sqlInjectionJs', 'The patient id is concatenated into the query. This endpoint can expose protected health information for every patient in the database.', 'CWE-89', 'SQL injection has now recurred in 4 projects. This remains your top recurring mistake.'],
  ['prj-06', 'src/patientRoutes.js', 'if (err) return res.status(500).send(err.message);', 'medium', 'Error Handling', 'Database error details returned to clients', 'errorLeak', 'Sending err.message to the client reveals table names, query fragments and driver versions that aid targeted attacks.', 'CWE-209', 'Generic error envelope pattern retained from the ShopFront fix.'],

  // ------------------------- prj-07 DocVault Service -------------------------
  ['prj-07', 'app/report_export.py', 'SMTP_PASSWORD = ""', 'critical', 'Hardcoded Credentials', 'Hardcoded SMTP password', 'hardcodedSecretPy', 'Mail server credentials are embedded in the module, allowing anyone with code access to send mail as the reports account.', 'CWE-798', 'This exact file previously leaked credentials that were rotated in RV-1033. Regression detected.'],
  ['prj-07', 'app/report_export.py', 'server = smtplib.SMTP("smtp.docvault.example", 25)', 'medium', 'Insecure Configuration', 'Report emails sent over unencrypted SMTP', 'cleartextSmtp', 'Port 25 without STARTTLS transmits credentials and report contents in plaintext across the network.', 'CWE-319', 'Transport encryption fix retained from the notifications service.'],
  ['prj-07', 'app/report_export.py', 'path = os.path.join(EXPORT_DIR, filename)', 'high', 'Unsafe Input Handling', 'Path traversal in report export', 'pathTraversal', 'A caller-controlled filename can traverse outside /srv/exports and read arbitrary files from the server.', 'CWE-22', 'Same path traversal pattern as scripts/utils.py in AuthShield API. Use realpath containment.'],

  // ------------------------- prj-08 CampusConnect -------------------------
  ['prj-08', 'src/studentController.js', 'const JWT_SECRET = "campus-secret";', 'critical', 'Hardcoded Credentials', 'Hardcoded JWT secret with weak value', 'hardcodedSecretJs', 'A short, guessable JWT secret is stored in source. Attackers can forge lecturer and admin tokens offline.', 'CWE-798', 'Hardcoded secret pattern recurs across 5 projects. Use a 256-bit random value from the secret manager.'],
  ['prj-08', 'src/studentController.js', 'findOne({ rollNo: req.query.rollNo });', 'critical', 'Injection', 'NoSQL injection via query object in rollNo', 'noSqlInjection', 'Express parses rollNo[$ne]=x into an object. Passed straight to MongoDB, operators like $ne or $gt match unintended records and bypass filters.', 'CWE-943', 'New pattern in this workspace. Cast query values to strings and validate format.'],
  ['prj-08', 'src/studentController.js', 'await db.collection("marks").insertOne(req.body);', 'high', 'Unsafe Input Handling', 'Unvalidated marks document inserted (mass assignment)', 'massAssignment', 'The full request body is written to the marks collection without validation, letting students set their own grades or internal fields.', 'CWE-915', 'Input validation + allowlist pattern retained from payment refund fix.'],
  ['prj-08', 'src/studentController.js', 'const user = await db.collection("users").findOne({ email, password });', 'high', 'Weak Cryptography', 'Plaintext password comparison in login', 'plaintextPassword', 'Passwords appear to be stored and compared in plaintext. A database leak would expose every credential immediately.', 'CWE-256', 'Password hashing fix retained from AuthShield and NovaPay reviews. Use bcrypt.compare.'],
  ['prj-08', 'src/studentController.js', 'exports.updateMarks = async (req, res) => {', 'high', 'Broken Access Control', 'No authorization on marks update', 'brokenAuthz', 'Any authenticated (or unauthenticated) caller can insert marks for any student. No role check confirms the caller is faculty.', 'CWE-285', 'Missing authorization checks: 5 occurrences. Add faculty role middleware.'],

  // ------------------------- prj-09 FinEdge Mobile API -------------------------
  ['prj-09', 'app/loans.py', 'RATE_LIMIT_KEY = "";', 'critical', 'Hardcoded Credentials', 'Hardcoded rate-limit service key', 'hardcodedSecretPy', 'A shared service key is hardcoded and then exposed again by the debug endpoint below.', 'CWE-798', 'Hardcoded credentials recurred in FinEdge after the previous review marked it resolved. Regression retained in memory.'],
  ['prj-09', 'app/loans.py', 'def get_loan(loan_id):', 'high', 'Broken Access Control', 'IDOR: loan ownership taken from query parameter', 'idor', 'The endpoint trusts user_id from the query string instead of the authenticated session, so changing the parameter exposes other customers\u2019 loan details.', 'CWE-639', 'IDOR pattern seen in 3 reviews. Derive identity from the session token.'],
  ['prj-09', 'app/loans.py', 'def approve_loan(loan_id):', 'critical', 'Broken Access Control', 'Unauthenticated loan approval endpoint', 'brokenAuthz', 'Any caller can approve a loan and set an arbitrary amount. There is no authentication, role check or input validation on the amount.', 'CWE-285', 'Broken access control is your second most common recurring mistake. Add role checks and amount validation.'],
  ['prj-09', 'app/loans.py', 'return jsonify({"rate_key": RATE_LIMIT_KEY, "env": dict(os.environ)});', 'high', 'Sensitive Data Exposure', 'Debug endpoint leaks environment variables', 'debugEndpoint', 'The unauthenticated /debug/config route returns the full process environment, including database URLs and API keys.', 'CWE-200', 'Same debug-endpoint mistake fixed in ShopFront Web. Delete the route from production builds.'],

  // ------------------------- prj-10 CloudOps Toolkit -------------------------
  ['prj-10', 'scripts/deploy.py', 'AWS_SECRET_KEY = ""', 'critical', 'Hardcoded Credentials', 'Hardcoded AWS access key pair', 'hardcodedSecretPy', 'Long-lived AWS credentials are committed to the deployment script. Anyone with repository access can control cloud infrastructure.', 'CWE-798', 'Hindsight: infrastructure credentials previously leaked in this repo. Move to OIDC roles or a secrets manager and rotate.'],
  ['prj-10', 'scripts/deploy.py', 'subprocess.call(command, shell=True)', 'critical', 'Dangerous Code Pattern', 'Command injection in deployment helper', 'commandInjectionPython', 'service and environment are concatenated into a shell command executed with shell=True, enabling arbitrary command execution on the deploy runner.', 'CWE-78', 'Same root cause as scripts/utils.py in AuthShield. The shell=False argument-list fix worked previously.'],
  ['prj-10', 'scripts/deploy.py', 'os.system("kubectl logs -f " + pod)', 'high', 'Dangerous Code Pattern', 'OS command injection in log tailing', 'commandInjectionPython', 'The pod name is concatenated into a shell string. A crafted pod value such as app; cat /etc/passwd runs extra commands on the host.', 'CWE-78', 'Third shell-injection finding this month. Adopt execFile / argument arrays everywhere.'],

  // ------------------------- prj-11 HRMS Suite -------------------------
  ['prj-11', 'main/java/EmployeeDao.java', 'String sql = "SELECT * FROM employees WHERE emp_id = " + empId;', 'critical', 'Injection', 'SQL injection in employee lookup', 'sqlInjectionJava', 'empId is concatenated into the query, allowing attackers to read salary and personal records of every employee.', 'CWE-89', 'SQL injection recurrence #7 across the workspace. PreparedStatement is the accepted fix.'],
  ['prj-11', 'main/java/EmployeeDao.java', 'String sql = "UPDATE employees SET salary = " + salary + " WHERE emp_id = " + empId;', 'critical', 'Injection', 'SQL injection in salary update', 'sqlInjectionJava', 'Both salary and empId are concatenated into an UPDATE statement. Attackers can alter any row or append additional statements.', 'CWE-89', 'Same root cause as findEmployee above. Fix both with PreparedStatement.'],
  ['prj-11', 'main/java/EmployeeDao.java', 'public boolean updateSalary(String empId, double salary) throws Exception {', 'high', 'Broken Access Control', 'No authorization check on salary update', 'brokenAuthz', 'Any caller with access to the DAO can update any employee salary. No role or ownership verification is performed.', 'CWE-285', 'Broken access control pattern retained from previous HR reviews.'],
  ['prj-11', 'main/java/EmployeeDao.java', 'Statement stmt = connection.createStatement();', 'medium', 'Resource Management', 'JDBC Statement leaked on every call', 'resourceLeakJava', 'Statements are never closed, leaking database cursors and risking pool exhaustion.', 'CWE-404', 'try-with-resources fix retained from InventoryHub review RV-1040.'],

  // ------------------------- prj-12 DevPortal -------------------------
  ['prj-12', 'src/auth.ts', 'const target = new URLSearchParams(window.location.search).get("next") || next;', 'high', 'Unsafe Input Handling', 'Open redirect via unvalidated next parameter', 'openRedirect', 'The next parameter is used as a redirect target without checks, enabling phishing redirects to attacker-controlled sites after login.', 'CWE-601', 'New pattern in the workspace. Allowlist relative paths only.'],
  ['prj-12', 'src/auth.ts', 'const payload = JSON.parse(atob(token.split(".")[1]));', 'critical', 'Broken Access Control', 'JWT payload trusted without signature verification', 'jwtVerify', 'verifySession decodes the token payload but never verifies its signature. Any forged token with role admin is accepted.', 'CWE-347', 'Same class of issue as JWT_ALGORITHM = "none" in AuthShield settings. Signature verification is non-negotiable.'],
  ['prj-12', 'src/auth.ts', 'return Boolean(localStorage.getItem("devportal_token"));', 'medium', 'Insecure Storage', 'Auth token kept in localStorage', 'tokenStorage', 'Session tokens stored in localStorage are exposed to any XSS payload on the portal.', 'CWE-922', 'Token storage pattern fixed in NovaPay earlier. Prefer httpOnly cookies.'],
];

export const SEED_FINDINGS = rawFindings.map((row, index) => {
  const [projectId, fileId, needle, severity, category, title, fixId, description, cwe, memory] = row;
  const id = 'FND-' + String(1001 + index);
  return {
    id,
    projectId,
    fileId,
    line: lineOf(fileId, needle),
    snippet: needle,
    severity,
    category,
    title,
    fixId,
    description,
    cwe,
    memory,
    status: 'open',
    foundAt: '2026-12-16T09:15:00',
    reviewId: null,
  };
});

// A handful of findings start in resolved / ignored states so the prototype
// demonstrates realistic triage history immediately.
const RESOLVED_IDS = {
  'FND-1018': '2026-12-10T14:20:00',
  'FND-1021': '2026-12-10T14:35:00',
  'FND-1033': '2026-12-11T11:05:00',
  'FND-1039': '2026-12-11T10:15:00',
  'FND-1047': '2026-12-12T09:30:00',
  'FND-1053': '2026-12-12T17:45:00',
  'FND-1059': '2026-12-13T15:10:00',
  'FND-1063': '2026-12-14T12:25:00',
  'FND-1068': '2026-12-15T09:50:00',
  'FND-1073': '2026-12-15T13:35:00',
};

const IGNORED_IDS = ['FND-1011', 'FND-1017', 'FND-1030', 'FND-1043'];

SEED_FINDINGS.forEach((finding) => {
  if (RESOLVED_IDS[finding.id]) {
    finding.status = 'resolved';
    finding.resolvedAt = RESOLVED_IDS[finding.id];
  }
  if (IGNORED_IDS.includes(finding.id)) {
    finding.status = 'ignored';
  }
});

export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];

export const SEVERITY_META = {
  critical: { label: 'Critical', badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-600', bar: '#DC2626' },
  high: { label: 'High', badge: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500', bar: '#EA580C' },
  medium: { label: 'Medium', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500', bar: '#D97706' },
  low: { label: 'Low', badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400', bar: '#94A3B8' },
};

export const getProjectFindings = (findings, projectId) =>
  findings.filter((f) => f.projectId === projectId);

export const getFileFindings = (findings, fileId) =>
  findings.filter((f) => f.fileId === fileId);
