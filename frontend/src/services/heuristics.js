// Lightweight demonstration rules applied to user-uploaded files in the browser.
// These are simple regular expressions used for the prototype experience only.
// They are NOT a replacement for Semgrep, Bandit or any real static analyser.

const fixFor = (language, pythonFix, jsFix, javaFix) => {
  if (language === 'Java' || language === 'Go') return javaFix || jsFix || pythonFix;
  if (language === 'JavaScript' || language === 'TypeScript') return jsFix || pythonFix;
  return pythonFix;
};

export const DEMO_RULES = [
  {
    id: 'hardcoded-secret',
    label: 'Secret assigned as a string literal',
    pattern: /\b\w*(?:password|passwd|secret|api_?key|token|access_key|secret_key)\w*\s*[:=]\s*["'][^"'{\n]{4,}["']/i,
    severity: 'critical',
    category: 'Hardcoded Credentials',
    title: 'Hardcoded credential in source',
    cwe: 'CWE-798',
    description:
      'A password, key or token is assigned as a string literal. Anyone with access to this file can reuse the credential.',
    fixId: (language) => fixFor(language, 'hardcodedSecretPy', 'hardcodedSecretJs', 'hardcodedSecretJava'),
  },
  {
    id: 'sql-fstring',
    label: 'SQL query built with an f-string or format call',
    pattern: /\b(?:query|sql)\s*=\s*(?:f"[^"\n]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"\n]*\{|f'[^'\n]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^'\n]*\{|["'][^"'\n]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"'\n]*["']\s*\.format\s*\()/i,
    severity: 'critical',
    category: 'Injection',
    title: 'SQL injection via formatted query string',
    cwe: 'CWE-89',
    description:
      'User-controlled values are interpolated into SQL text. A crafted value can change the query, bypass authentication or expose data.',
    fixId: () => 'sqlInjectionPython',
  },
  {
    id: 'sql-concat',
    label: 'SQL query concatenated with a variable',
    pattern: /\b(?:query|sql)\s*=\s*["'][^"']*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"']*["']\s*\+|\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^\n]*["']\s*\+\s*[A-Za-z_$]/i,
    severity: 'critical',
    category: 'Injection',
    title: 'SQL injection via string concatenation',
    cwe: 'CWE-89',
    description:
      'The query is assembled with string concatenation. Input containing quotes or SQL keywords is executed as part of the statement.',
    fixId: (language) => fixFor(language, 'sqlInjectionPython', 'sqlInjectionJs', 'sqlInjectionJava'),
  },
  {
    id: 'eval',
    label: 'Dynamic code evaluation',
    pattern: /\beval\s*\(|(?:^|[^.\w])exec\s*\(/,
    severity: 'critical',
    category: 'Dangerous Code Pattern',
    title: 'Dynamic code execution via eval/exec',
    cwe: 'CWE-95',
    description:
      'eval and exec run arbitrary code. If any part of the expression comes from a request, an attacker can execute their own logic.',
    fixId: () => 'codeInjectionEval',
  },
  {
    id: 'shell',
    label: 'Shell command execution',
    pattern: /\bos\.system\s*\(|shell\s*=\s*True/,
    severity: 'critical',
    category: 'Dangerous Code Pattern',
    title: 'Shell command execution with variable input',
    cwe: 'CWE-78',
    description:
      'Passing a command string to a shell allows metacharacters such as ; and && to run extra commands on the host.',
    fixId: (language) => fixFor(language, 'commandInjectionPython', 'commandInjectionNode'),
  },
  {
    id: 'pickle',
    label: 'Unsafe deserialization',
    pattern: /\bpickle\.loads?\s*\(/,
    severity: 'critical',
    category: 'Dangerous Code Pattern',
    title: 'Insecure deserialization with pickle',
    cwe: 'CWE-502',
    description:
      'Unpickling untrusted bytes can execute arbitrary code during deserialization. Treat any untrusted pickle input as remote code execution.',
    fixId: () => 'insecureDeserialization',
  },
  {
    id: 'jwt-none',
    label: 'JWT "none" algorithm accepted',
    pattern: /(?:algorithm|algorithms)["']?\s*[:=]\s*\[?\s*["']none["']/i,
    severity: 'critical',
    category: 'Insecure Configuration',
    title: 'JWT verification algorithm set to "none"',
    cwe: 'CWE-347',
    description: 'Accepting unsigned tokens lets anyone forge a token with any role or identity.',
    fixId: () => 'jwtNone',
  },
  {
    id: 'innerhtml',
    label: 'HTML sink assigned from a variable',
    pattern: /\.innerHTML\s*=|document\.write\s*\(/,
    severity: 'high',
    category: 'Injection',
    title: 'DOM XSS sink via innerHTML / document.write',
    cwe: 'CWE-79',
    description:
      'Writing untrusted values into innerHTML lets an attacker inject markup and script into the page.',
    fixId: () => 'xssDom',
  },
  {
    id: 'weak-hash',
    label: 'MD5 or SHA-1 usage',
    pattern: /\b(?:hashlib\.)?(?:md5|sha1)\s*\(/i,
    severity: 'high',
    category: 'Weak Cryptography',
    title: 'Weak hashing algorithm (MD5 / SHA-1)',
    cwe: 'CWE-328',
    description:
      'MD5 and SHA-1 are fast and unsuitable for passwords. Use bcrypt, scrypt or argon2id with a per-user salt.',
    fixId: () => 'weakHash',
  },
  {
    id: 'yaml-load',
    label: 'yaml.load without safe loader',
    pattern: /\byaml\.load\s*\(/,
    severity: 'high',
    category: 'Insecure Configuration',
    title: 'Unsafe YAML deserialization',
    cwe: 'CWE-502',
    description: 'yaml.load can instantiate arbitrary Python objects when given crafted documents.',
    fixId: () => 'unsafeYaml',
  },
  {
    id: 'verify-false',
    label: 'TLS verification disabled',
    pattern: /verify\s*=\s*False/,
    severity: 'high',
    category: 'Insecure Configuration',
    title: 'TLS certificate verification disabled',
    cwe: 'CWE-295',
    description: 'Disabling certificate checks makes outbound HTTPS requests vulnerable to interception.',
    fixId: () => 'insecureConfig',
  },
  {
    id: 'debug-true',
    label: 'Debug mode enabled',
    pattern: /\bDEBUG\s*=\s*True\b/,
    severity: 'medium',
    category: 'Insecure Configuration',
    title: 'Debug mode enabled in configuration',
    cwe: 'CWE-489',
    description: 'Debug mode exposes verbose errors and interactive debuggers in production environments.',
    fixId: () => 'insecureConfig',
  },
  {
    id: 'token-storage',
    label: 'Token stored in localStorage',
    pattern: /localStorage\.setItem\(\s*["'][^"']*(?:token|secret|password)/i,
    severity: 'medium',
    category: 'Insecure Storage',
    title: 'Sensitive token stored in localStorage',
    cwe: 'CWE-922',
    description: 'Tokens in localStorage are readable by any script on the origin, so one XSS bug becomes account takeover.',
    fixId: () => 'tokenStorage',
  },
  {
    id: 'sensitive-log',
    label: 'Sensitive value written to output',
    pattern: /console\.log\([^\n]*(?:password|token|secret)|(?:^|[^.\w])print\([^\n]*(?:password|token|secret)/i,
    severity: 'medium',
    category: 'Sensitive Data Exposure',
    title: 'Potentially sensitive value written to logs',
    cwe: 'CWE-532',
    description: 'Logs are widely readable and aggregated. Secrets or personal data written to logs can leak beyond the service.',
    fixId: () => 'sensitiveExposure',
  },
  {
    id: 'cors-wildcard',
    label: 'Wildcard CORS configuration',
    pattern: /Access-Control-Allow-Origin["']\s*,\s*["']\*["']|CORS_ORIGINS?\s*=\s*\[["']\*["']\]/,
    severity: 'high',
    category: 'Insecure Configuration',
    title: 'Wildcard CORS origin allowed',
    cwe: 'CWE-942',
    description: 'Allowing every origin lets any website read responses from authenticated APIs.',
    fixId: () => 'insecureConfig',
  },
];

export function scanCodeHeuristics(code, language, meta = {}) {
  const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
  const results = [];
  const stamp = Date.now().toString(36);

  lines.forEach((line, index) => {
    DEMO_RULES.forEach((rule) => {
      if (!rule.pattern.test(line)) return;
      const findingId = 'FND-UP-' + stamp + '-' + (index + 1) + '-' + rule.id;
      results.push({
        id: findingId,
        projectId: meta.projectId || null,
        fileId: meta.fileId || null,
        line: index + 1,
        snippet: line.trim().slice(0, 160),
        severity: rule.severity,
        category: rule.category,
        title: rule.title,
        fixId: rule.fixId(language),
        description: rule.description,
        cwe: rule.cwe,
        memory:
          'Uploaded file — no prior Hindsight memory yet. Resolving this finding will retain the fix for future demo reviews.',
        status: 'open',
        foundAt: new Date().toISOString(),
        demo: true,
        ruleLabel: rule.label,
      });
    });
  });

  return {
    findings: results,
    rulesEvaluated: DEMO_RULES.length,
    linesScanned: lines.length,
    simulated: true,
  };
}
