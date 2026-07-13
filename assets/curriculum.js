/*
 * Sentinel — Source-Code Security Academy
 * curriculum.js — THE SINGLE SOURCE OF TRUTH.
 *
 * Every page (dashboard, handbook, sidebar, map, search, progress) derives from
 * this object. To add a lesson: add an entry to the right module below, then
 * create lessons/<slug>.html following docs/CONTENT-SPEC.md. Nothing else to wire.
 *
 * Works in the browser (window.CURRICULUM) and in Node (module.exports) so the
 * tools/ scripts can consume the same data.
 *
 * Lesson shape:
 *   { slug, title, minutes, difficulty, objectives[], summary, keywords[],
 *     cwe[], owasp[], tools[], related[] }
 *   difficulty: "intro" | "core" | "advanced"
 *   related:    slugs of other lessons (may be cross-domain)
 */
(function (root) {
  "use strict";

  const CURRICULUM = {
    brand: "Sentinel",
    tagline: "Source-Code Security Academy",
    subtitle: "GitHub, source-code security & vulnerability — a handbook and course",
    version: "1.0.0",

    // A short, opinionated reading order through the whole course.
    corePath: [
      "attacker-mindset", "trust-boundaries", "cve-cwe-cvss", "testing-landscape",
      "sql-injection", "xss", "access-control", "ssrf", "weak-crypto",
      "secret-scanning", "actions-injection", "dependency-confusion",
      "scoping", "taint-mapping", "hunting-patterns", "semgrep",
      "prompt-injection", "excessive-agency"
    ],

    domains: [
      /* ─────────────────────────── D0 · FOUNDATIONS ─────────────────────────── */
      {
        id: "foundations", n: 0, color: "#5b9dff",
        title: "Foundations",
        subtitle: "The security mindset, vocabulary, and process every reviewer needs first.",
        modules: [
          {
            id: "threat-modeling", title: "Threat Modeling & Mindset",
            lessons: [
              { slug: "attacker-mindset", title: "The Attacker Mindset & Security Properties", minutes: 12, difficulty: "intro",
                objectives: ["Think in terms of attacker goals, not features", "Define confidentiality, integrity, availability", "Separate authentication, authorization, and accounting"],
                summary: "How attackers reason about software and the core properties (CIA, AAA) that source-code security tries to protect.",
                keywords: ["CIA triad", "AAA", "attacker mindset", "security property", "abuse case"],
                cwe: [], owasp: [], tools: [], related: ["trust-boundaries", "stride-threat-modeling", "security-principles"] },
              { slug: "trust-boundaries", title: "Trust Boundaries, Attack Surface & Sources → Sinks", minutes: 14, difficulty: "intro",
                objectives: ["Identify trust boundaries in a codebase", "Enumerate the attack surface and entry points", "Trace tainted data from source to sink"],
                summary: "The single most useful lens in code review: where untrusted data enters, where it does damage, and the boundary in between.",
                keywords: ["trust boundary", "attack surface", "entry point", "source", "sink", "taint", "untrusted input"],
                cwe: ["CWE-20"], owasp: [], tools: [], related: ["attacker-mindset", "taint-mapping", "hunting-patterns"] },
              { slug: "stride-threat-modeling", title: "Threat Modeling with STRIDE & Data-Flow Diagrams", minutes: 16, difficulty: "core",
                objectives: ["Build a data-flow diagram of a system", "Apply STRIDE to each element", "Turn threats into concrete review questions"],
                summary: "A repeatable way to predict where the bugs will be before you read a line of code, using STRIDE over a data-flow diagram.",
                keywords: ["STRIDE", "threat model", "data-flow diagram", "DFD", "spoofing", "tampering", "repudiation"],
                cwe: [], owasp: [], tools: ["OWASP Threat Dragon"], related: ["trust-boundaries", "scoping", "security-principles"] },
              { slug: "security-principles", title: "Defense in Depth, Least Privilege & Secure Defaults", minutes: 12, difficulty: "intro",
                objectives: ["Apply defense in depth and fail-safe defaults", "Recognize least-privilege violations in code", "Judge whether a control is a real boundary"],
                summary: "The design principles that separate resilient code from code that fails open — and how to spot their absence in review.",
                keywords: ["defense in depth", "least privilege", "fail-safe defaults", "secure by default", "complete mediation"],
                cwe: ["CWE-272", "CWE-1188"], owasp: ["A04:2021"], tools: [], related: ["attacker-mindset", "access-control"] }
            ]
          },
          {
            id: "vuln-ecosystem", title: "The Vulnerability Ecosystem",
            lessons: [
              { slug: "cve-cwe-cvss", title: "Reading CVE, CWE & CVSS (3.1 and 4.0)", minutes: 14, difficulty: "intro",
                objectives: ["Distinguish a CVE from a CWE from a CVSS score", "Read a CVSS vector by hand", "Know what CVSS deliberately ignores"],
                summary: "The shared vocabulary of vulnerabilities: unique IDs (CVE), weakness classes (CWE), and severity scoring (CVSS) — with their limits.",
                keywords: ["CVE", "CWE", "CVSS", "severity", "vector string", "base score"],
                cwe: [], owasp: [], tools: ["NVD"], related: ["epss-kev-advisories", "owasp-standards"] },
              { slug: "epss-kev-advisories", title: "Prioritizing with EPSS, KEV & Advisories", minutes: 11, difficulty: "core",
                objectives: ["Use EPSS to estimate exploitation likelihood", "Check CISA KEV for known-exploited bugs", "Combine severity with real-world signal"],
                summary: "Severity alone does not tell you what to fix first; EPSS, the KEV catalog, and advisories add the exploitation reality.",
                keywords: ["EPSS", "KEV", "CISA", "exploit prediction", "advisory", "prioritization"],
                cwe: [], owasp: [], tools: ["EPSS", "CISA KEV"], related: ["cve-cwe-cvss", "sca", "triage"] },
              { slug: "owasp-standards", title: "OWASP Top 10, API Top 10, ASVS & CWE Top 25", minutes: 13, difficulty: "intro",
                objectives: ["Map the major security standards to each other", "Use ASVS as a requirements checklist", "Know when to reach for which list"],
                summary: "A field guide to the standards that structure the rest of this course, and how they overlap.",
                keywords: ["OWASP Top 10", "API Top 10", "ASVS", "CWE Top 25", "SAMM", "standard"],
                cwe: [], owasp: [], tools: [], related: ["cve-cwe-cvss", "standards-map", "checklist-library"] },
              { slug: "disclosure", title: "Coordinated Disclosure, Bug Bounties & GHSA", minutes: 11, difficulty: "intro",
                objectives: ["Follow a coordinated disclosure timeline", "Understand embargo and CVE assignment", "Use GitHub Security Advisories responsibly"],
                summary: "What to do when you find a real vulnerability — the ethics and mechanics of getting it fixed without causing harm.",
                keywords: ["coordinated disclosure", "responsible disclosure", "bug bounty", "GHSA", "embargo", "CNA"],
                cwe: [], owasp: [], tools: ["GitHub Security Advisories"], related: ["security-advisories", "writing-findings"] }
            ]
          },
          {
            id: "secure-sdlc", title: "Secure SDLC",
            lessons: [
              { slug: "shift-left", title: "Shift-Left & Security Gates in the SDLC", minutes: 11, difficulty: "intro",
                objectives: ["Place security controls across the SDLC", "Design pragmatic CI security gates", "Balance friction against coverage"],
                summary: "Why finding bugs earlier is cheaper, and how to build gates that catch them without grinding delivery to a halt.",
                keywords: ["shift left", "SDLC", "security gate", "SSDLC", "CI", "pipeline"],
                cwe: [], owasp: [], tools: [], related: ["testing-landscape", "pr-review", "github-token"] },
              { slug: "testing-landscape", title: "SAST vs DAST vs IAST vs SCA vs Secret Scanning vs Fuzzing", minutes: 15, difficulty: "core",
                objectives: ["Explain what each analysis technique can and cannot find", "Choose the right tool for a given risk", "Combine techniques for coverage"],
                summary: "A map of the automated-analysis landscape so you know which class of tool catches which class of bug.",
                keywords: ["SAST", "DAST", "IAST", "SCA", "secret scanning", "fuzzing", "static analysis"],
                cwe: [], owasp: [], tools: ["Semgrep", "CodeQL", "OWASP ZAP"], related: ["shift-left", "semgrep", "sca", "triage"] }
            ]
          }
        ]
      },

      /* ─────────────────────── D1 · VULNERABILITY CATALOG ───────────────────── */
      {
        id: "catalog", n: 1, color: "#f2545b",
        title: "The Vulnerability Catalog",
        subtitle: "The core handbook: every major weakness class, how it looks in code, and how to kill it.",
        modules: [
          {
            id: "injection", title: "Injection",
            lessons: [
              { slug: "sql-injection", title: "SQL & NoSQL Injection", minutes: 18, difficulty: "core",
                objectives: ["Explain why string-built queries are dangerous", "Spot injection across SQL and NoSQL drivers", "Fix with parameterization and allow-lists"],
                summary: "The archetypal injection: untrusted input reaching a query interpreter, and the parameterization that stops it.",
                keywords: ["SQL injection", "SQLi", "NoSQL injection", "parameterized query", "prepared statement", "ORM"],
                cwe: ["CWE-89"], owasp: ["A03:2021"], tools: ["sqlmap", "Semgrep"], related: ["command-injection", "taint-mapping", "hunting-patterns"] },
              { slug: "command-injection", title: "OS Command & Argument Injection", minutes: 15, difficulty: "core",
                objectives: ["Identify shell-invoking APIs", "Distinguish command from argument injection", "Fix by avoiding the shell and validating arguments"],
                summary: "When user input reaches a shell, small mistakes become remote code execution; here is how to see it and stop it.",
                keywords: ["command injection", "argument injection", "shell", "exec", "RCE", "spawn"],
                cwe: ["CWE-78", "CWE-88"], owasp: ["A03:2021"], tools: ["Semgrep"], related: ["sql-injection", "ssti", "c-memory-review"] },
              { slug: "ssti", title: "Server-Side Template Injection (SSTI)", minutes: 14, difficulty: "core",
                objectives: ["Recognize template engines that evaluate expressions", "Understand the path from SSTI to RCE", "Separate data from template safely"],
                summary: "Rendering user input as a template hands the attacker the template language — often a straight line to code execution.",
                keywords: ["SSTI", "template injection", "Jinja2", "Twig", "expression language", "sandbox escape"],
                cwe: ["CWE-1336", "CWE-94"], owasp: ["A03:2021"], tools: ["tplmap"], related: ["command-injection", "xss", "deserialization"] },
              { slug: "other-injection", title: "LDAP, XPath, Header & Log Injection", minutes: 13, difficulty: "core",
                objectives: ["Generalize the injection pattern beyond SQL", "Spot LDAP/XPath/CRLF/log-forging sinks", "Apply context-correct encoding"],
                summary: "The injection family is bigger than SQL; the same source→sink discipline finds LDAP, XPath, CRLF, and log-forging bugs.",
                keywords: ["LDAP injection", "XPath injection", "CRLF", "header injection", "log injection", "log forging"],
                cwe: ["CWE-90", "CWE-643", "CWE-93", "CWE-117"], owasp: ["A03:2021"], tools: ["Semgrep"], related: ["sql-injection", "trust-boundaries"] }
            ]
          },
          {
            id: "browser-trust", title: "Cross-Site & Browser Trust",
            lessons: [
              { slug: "xss", title: "Cross-Site Scripting: Reflected, Stored, DOM & mXSS", minutes: 18, difficulty: "core",
                objectives: ["Distinguish the XSS variants", "Trace sinks in server and browser code", "Fix with contextual output encoding and CSP"],
                summary: "Injecting script into someone else's page — the most pervasive web bug — across its reflected, stored, DOM, and mutation forms.",
                keywords: ["XSS", "cross-site scripting", "DOM XSS", "stored XSS", "output encoding", "innerHTML", "sanitization"],
                cwe: ["CWE-79"], owasp: ["A03:2021"], tools: ["DOMPurify", "Semgrep"], related: ["clickjacking-csp", "cors", "ssr-prototype-pollution"] },
              { slug: "csrf", title: "CSRF & SameSite Cookies", minutes: 13, difficulty: "core",
                objectives: ["Explain the confused-deputy nature of CSRF", "Evaluate token and SameSite defenses", "Spot state-changing GETs and missing tokens"],
                summary: "Riding a logged-in user's credentials to perform actions they never intended, and the tokens and cookie attributes that prevent it.",
                keywords: ["CSRF", "XSRF", "SameSite", "anti-CSRF token", "confused deputy", "state-changing request"],
                cwe: ["CWE-352"], owasp: ["A01:2021"], tools: [], related: ["xss", "cors", "broken-auth"] },
              { slug: "cors", title: "CORS Misconfiguration", minutes: 12, difficulty: "core",
                objectives: ["Read an Access-Control-Allow-Origin policy", "Spot origin-reflection and credential leaks", "Configure CORS to deny by default"],
                summary: "Cross-origin sharing is a deliberate hole in the same-origin policy; misconfigured, it leaks authenticated data across sites.",
                keywords: ["CORS", "same-origin policy", "Access-Control-Allow-Origin", "origin reflection", "credentials"],
                cwe: ["CWE-942", "CWE-346"], owasp: ["A05:2021"], tools: [], related: ["xss", "csrf", "api-top-10"] },
              { slug: "clickjacking-csp", title: "Clickjacking & Content Security Policy", minutes: 12, difficulty: "core",
                objectives: ["Explain framing-based UI redress attacks", "Write a useful CSP without breaking the app", "Use frame-ancestors and related headers"],
                summary: "Two defensive headers that matter: framing protection against clickjacking, and CSP as defense-in-depth against injection.",
                keywords: ["clickjacking", "UI redress", "CSP", "Content-Security-Policy", "frame-ancestors", "X-Frame-Options"],
                cwe: ["CWE-1021"], owasp: ["A05:2021"], tools: ["CSP Evaluator"], related: ["xss", "cors"] }
            ]
          },
          {
            id: "access-identity", title: "Access & Identity",
            lessons: [
              { slug: "broken-auth", title: "Broken Authentication & Session Management", minutes: 17, difficulty: "core",
                objectives: ["Review credential handling and session lifecycle", "Spot fixation, weak reset, and MFA gaps", "Apply modern authentication guidance"],
                summary: "Everything around proving who a user is: credential storage, session tokens, fixation, and account recovery.",
                keywords: ["authentication", "session management", "session fixation", "MFA", "password reset", "credential stuffing"],
                cwe: ["CWE-287", "CWE-384", "CWE-613"], owasp: ["A07:2021"], tools: [], related: ["access-control", "jwt", "password-storage"] },
              { slug: "access-control", title: "Broken Access Control, IDOR & Privilege Escalation", minutes: 18, difficulty: "core",
                objectives: ["Distinguish authentication from authorization", "Find IDOR and missing function-level checks", "Design authorization that fails closed"],
                summary: "The #1 web risk: users reaching data and actions that should be off-limits, from IDOR to vertical privilege escalation.",
                keywords: ["broken access control", "IDOR", "authorization", "privilege escalation", "BOLA", "insecure direct object reference"],
                cwe: ["CWE-284", "CWE-639", "CWE-862"], owasp: ["A01:2021"], tools: [], related: ["broken-auth", "api-top-10", "reviewing-authz"] },
              { slug: "jwt", title: "JSON Web Token (JWT) Pitfalls", minutes: 14, difficulty: "core",
                objectives: ["Read a JWT and its signature", "Spot alg-confusion, none, and weak-key bugs", "Validate tokens the right way"],
                summary: "Stateless tokens are easy to misuse: algorithm confusion, the none algorithm, weak keys, and missing claim checks.",
                keywords: ["JWT", "JWS", "alg confusion", "none algorithm", "signature verification", "claims", "kid"],
                cwe: ["CWE-347", "CWE-345"], owasp: ["A02:2021"], tools: ["jwt_tool"], related: ["broken-auth", "weak-crypto", "key-management"] },
              { slug: "ssrf", title: "Server-Side Request Forgery (SSRF)", minutes: 16, difficulty: "core",
                objectives: ["Explain why server-side fetches are dangerous", "Spot URL parameters that reach outbound requests", "Defend cloud metadata and internal services"],
                summary: "Making the server fetch a URL the attacker controls — a pivot into cloud metadata and the internal network.",
                keywords: ["SSRF", "server-side request forgery", "metadata endpoint", "URL fetch", "allow-list", "internal network"],
                cwe: ["CWE-918"], owasp: ["A10:2021"], tools: ["Semgrep"], related: ["webhooks-ssrf", "access-control", "microservice-trust"] }
            ]
          },
          {
            id: "data-crypto", title: "Data & Crypto Failures",
            lessons: [
              { slug: "weak-crypto", title: "Weak Cryptography & Insecure Modes", minutes: 16, difficulty: "core",
                objectives: ["Recognize broken algorithms and ECB mode", "Choose authenticated encryption", "Spot home-grown crypto"],
                summary: "The common cryptographic own-goals: broken primitives, ECB penguins, unauthenticated encryption, and roll-your-own schemes.",
                keywords: ["cryptographic failure", "ECB", "AES-GCM", "authenticated encryption", "MD5", "weak cipher"],
                cwe: ["CWE-327", "CWE-326"], owasp: ["A02:2021"], tools: [], related: ["key-management", "password-storage", "protocol-misuse"] },
              { slug: "key-management", title: "Key Management, Nonce & IV Reuse", minutes: 15, difficulty: "advanced",
                objectives: ["Review key generation, storage, and rotation", "Explain why nonce/IV reuse is catastrophic", "Separate key material from code"],
                summary: "Crypto fails at the seams: how keys are generated, stored, rotated, and how a reused nonce collapses confidentiality.",
                keywords: ["key management", "nonce reuse", "IV reuse", "KMS", "key rotation", "HSM"],
                cwe: ["CWE-323", "CWE-320"], owasp: ["A02:2021"], tools: [], related: ["weak-crypto", "secrets-exposure", "pipeline-secrets"] },
              { slug: "password-storage", title: "Password Storage & Hashing", minutes: 13, difficulty: "core",
                objectives: ["Choose a modern password hash", "Explain salting and work factors", "Spot fast hashes and plaintext storage"],
                summary: "How to store what users type: slow, salted, memory-hard hashing — and the fast-hash mistakes that leak everyone at once.",
                keywords: ["password hashing", "bcrypt", "argon2", "scrypt", "salt", "pepper", "work factor"],
                cwe: ["CWE-916", "CWE-759"], owasp: ["A02:2021"], tools: [], related: ["weak-crypto", "broken-auth"] },
              { slug: "secrets-exposure", title: "Secrets in Code & Sensitive-Data Exposure", minutes: 14, difficulty: "core",
                objectives: ["Find hardcoded secrets and tokens", "Reason about data-at-rest and in-transit exposure", "Move secrets out of the repo"],
                summary: "Credentials committed to history, secrets in logs, and PII where it should not be — the quiet, common failures.",
                keywords: ["hardcoded secret", "sensitive data exposure", "PII", "secret in git history", "data at rest", "TLS"],
                cwe: ["CWE-798", "CWE-312", "CWE-200"], owasp: ["A02:2021"], tools: ["gitleaks", "trufflehog"], related: ["secret-scanning", "sca-secret-tools", "pipeline-secrets"] }
            ]
          },
          {
            id: "unsafe-processing", title: "Unsafe Processing",
            lessons: [
              { slug: "deserialization", title: "Insecure Deserialization", minutes: 16, difficulty: "advanced",
                objectives: ["Explain how deserialization becomes code execution", "Spot dangerous formats and gadget chains", "Choose safe, schema-bound formats"],
                summary: "Reconstructing objects from untrusted bytes can execute attacker-chosen code; here is the mechanism and the safe alternatives.",
                keywords: ["insecure deserialization", "gadget chain", "pickle", "Java serialization", "ObjectInputStream", "YAML"],
                cwe: ["CWE-502"], owasp: ["A08:2021"], tools: ["ysoserial"], related: ["ssti", "xxe", "command-injection"] },
              { slug: "xxe", title: "XML External Entity (XXE) Injection", minutes: 13, difficulty: "core",
                objectives: ["Explain external entities and DTDs", "Spot XXE in parser configuration", "Disable entity resolution safely"],
                summary: "XML parsers that resolve external entities can read files and reach internal services; the fix is a parser flag away.",
                keywords: ["XXE", "XML external entity", "DTD", "entity expansion", "billion laughs", "SAX", "DocumentBuilder"],
                cwe: ["CWE-611", "CWE-776"], owasp: ["A05:2021"], tools: [], related: ["deserialization", "ssrf", "path-traversal"] },
              { slug: "path-traversal", title: "Path Traversal, File Upload & LFI/RFI", minutes: 15, difficulty: "core",
                objectives: ["Spot user input reaching filesystem paths", "Defend uploads and downloads", "Canonicalize and confine to a base directory"],
                summary: "When filenames come from users: directory traversal, unrestricted uploads, and local/remote file inclusion.",
                keywords: ["path traversal", "directory traversal", "LFI", "RFI", "file upload", "canonicalization", "zip slip"],
                cwe: ["CWE-22", "CWE-434", "CWE-98"], owasp: ["A01:2021"], tools: ["Semgrep"], related: ["ssrf", "xxe", "command-injection"] }
            ]
          },
          {
            id: "timing-memory", title: "Timing & Memory",
            lessons: [
              { slug: "race-conditions", title: "Race Conditions & TOCTOU", minutes: 15, difficulty: "advanced",
                objectives: ["Identify time-of-check/time-of-use gaps", "Spot non-atomic check-then-act in code", "Fix with locks, atomics, and constraints"],
                summary: "When correctness depends on nothing changing between two moments — and an attacker makes it change.",
                keywords: ["race condition", "TOCTOU", "concurrency", "atomicity", "check-then-act", "double spend"],
                cwe: ["CWE-362", "CWE-367"], owasp: [], tools: [], related: ["business-logic", "memory-safety"] },
              { slug: "memory-safety", title: "Memory Safety: Overflows, UAF & Integer Bugs", minutes: 18, difficulty: "advanced",
                objectives: ["Explain buffer overflow and use-after-free", "Connect integer bugs to memory corruption", "Review C/C++ for unsafe patterns"],
                summary: "The native-code bug classes that still drive the most severe CVEs: spatial and temporal memory errors.",
                keywords: ["buffer overflow", "use-after-free", "UAF", "integer overflow", "memory corruption", "out-of-bounds"],
                cwe: ["CWE-787", "CWE-416", "CWE-190", "CWE-125"], owasp: [], tools: ["AddressSanitizer", "Valgrind"], related: ["c-memory-review", "integer-format-bugs", "integer-overflow-algo"] },
              { slug: "request-smuggling", title: "HTTP Request Smuggling & Desync", minutes: 14, difficulty: "advanced",
                objectives: ["Explain CL.TE and TE.CL desync", "See how front-end/back-end disagreement is abused", "Reason about defenses at the edge"],
                summary: "When two servers parse the same request differently, an attacker can smuggle a second request past the front door.",
                keywords: ["request smuggling", "HTTP desync", "CL.TE", "TE.CL", "Content-Length", "Transfer-Encoding"],
                cwe: ["CWE-444"], owasp: [], tools: ["Burp Suite"], related: ["microservice-trust", "api-top-10"] },
              { slug: "business-logic", title: "Business-Logic Flaws", minutes: 13, difficulty: "core",
                objectives: ["Recognize bugs that pass every scanner", "Model abuse of legitimate workflows", "Review invariants, limits, and state machines"],
                summary: "The vulnerabilities tools never find: valid requests in an invalid order, negative quantities, and broken invariants.",
                keywords: ["business logic", "workflow abuse", "invariant", "state machine", "negative quantity", "race to redeem"],
                cwe: ["CWE-840", "CWE-841"], owasp: [], tools: [], related: ["race-conditions", "access-control"] }
            ]
          }
        ]
      },

      /* ────────────────────── D2 · GITHUB PLATFORM SECURITY ─────────────────── */
      {
        id: "github", n: 2, color: "#a78bfa",
        title: "GitHub Platform Security",
        subtitle: "Hardening the platform your code lives in: repos, native security features, and CI/CD.",
        modules: [
          {
            id: "repo-hardening", title: "Repository & Org Hardening",
            lessons: [
              { slug: "branch-protection", title: "Branch Protection, Rulesets & Required Reviews", minutes: 12, difficulty: "intro",
                objectives: ["Configure branch protection and rulesets", "Require reviews and status checks", "Prevent force-push and history rewrite"],
                summary: "The repository controls that make 'merged to main' mean something: protected branches, rulesets, and required checks.",
                keywords: ["branch protection", "rulesets", "required reviews", "status checks", "force push", "linear history"],
                cwe: [], owasp: [], tools: ["GitHub"], related: ["codeowners-signing", "pr-review", "github-access-model"] },
              { slug: "codeowners-signing", title: "CODEOWNERS & Commit Signing / Verification", minutes: 11, difficulty: "core",
                objectives: ["Route reviews with CODEOWNERS", "Set up commit and tag signing", "Require verified commits"],
                summary: "Proving who wrote code and who must approve it: CODEOWNERS for review routing and signatures for authorship.",
                keywords: ["CODEOWNERS", "commit signing", "GPG", "sigstore", "verified commits", "tag signing"],
                cwe: [], owasp: [], tools: ["gitsign", "GPG"], related: ["branch-protection", "signing"] },
              { slug: "github-access-model", title: "Access Model: Fine-Grained PATs, Deploy Keys & SSH", minutes: 13, difficulty: "core",
                objectives: ["Choose between PAT types and GitHub Apps", "Scope deploy keys and SSH access", "Apply least privilege to automation"],
                summary: "Every token is a key to your code; how to hand out the narrowest one that works.",
                keywords: ["personal access token", "PAT", "fine-grained token", "deploy key", "GitHub App", "SSH key"],
                cwe: ["CWE-250"], owasp: [], tools: ["GitHub"], related: ["github-token", "org-security", "pipeline-secrets"] },
              { slug: "org-security", title: "Org & Enterprise: SSO, SCIM & IP Allowlists", minutes: 12, difficulty: "core",
                objectives: ["Enforce SSO and SCIM provisioning", "Use IP allowlists and 2FA requirements", "Reason about org-wide policy"],
                summary: "Scaling security beyond one repo: identity, provisioning, and network policy across an organization.",
                keywords: ["SSO", "SAML", "SCIM", "IP allowlist", "2FA enforcement", "organization policy"],
                cwe: [], owasp: [], tools: ["GitHub Enterprise"], related: ["github-access-model", "branch-protection"] }
            ]
          },
          {
            id: "github-native", title: "GitHub-Native Security Features",
            lessons: [
              { slug: "secret-scanning", title: "Secret Scanning & Push Protection", minutes: 12, difficulty: "intro",
                objectives: ["Enable secret scanning and push protection", "Handle a leaked-secret alert correctly", "Understand partner patterns and custom rules"],
                summary: "GitHub's first line against committed credentials — and why rotation, not deletion, is the real fix.",
                keywords: ["secret scanning", "push protection", "leaked credential", "secret rotation", "partner pattern"],
                cwe: ["CWE-798"], owasp: [], tools: ["GitHub Secret Scanning", "gitleaks"], related: ["secrets-exposure", "sca-secret-tools", "pipeline-secrets"] },
              { slug: "dependabot", title: "Dependabot: Alerts, Security & Version Updates", minutes: 12, difficulty: "intro",
                objectives: ["Read a Dependabot alert", "Configure security vs version updates", "Tune noise and grouping"],
                summary: "Automated dependency triage and patch PRs, and how to keep the signal useful instead of overwhelming.",
                keywords: ["Dependabot", "dependency alert", "security update", "version update", "dependabot.yml"],
                cwe: ["CWE-1104"], owasp: ["A06:2021"], tools: ["Dependabot"], related: ["sca", "transitive-deps", "dependency-confusion"] },
              { slug: "code-scanning-codeql", title: "Code Scanning with CodeQL & GHAS", minutes: 14, difficulty: "core",
                objectives: ["Set up code scanning in Actions", "Understand what CodeQL models", "Read and triage code-scanning alerts"],
                summary: "GitHub Advanced Security's SAST: how CodeQL treats code as data, and how to run it in your pipeline.",
                keywords: ["code scanning", "CodeQL", "GHAS", "SARIF", "static analysis", "default setup"],
                cwe: [], owasp: [], tools: ["CodeQL", "GHAS"], related: ["codeql", "testing-landscape", "triage"] },
              { slug: "security-advisories", title: "Security Advisories & Private Vulnerability Reporting", minutes: 10, difficulty: "core",
                objectives: ["Open a private vulnerability report", "Draft a GHSA and request a CVE", "Coordinate a fix and disclosure"],
                summary: "The maintainer side of disclosure: receiving reports privately and publishing advisories with fixes.",
                keywords: ["GHSA", "security advisory", "private vulnerability reporting", "CVE request", "maintainer"],
                cwe: [], owasp: [], tools: ["GitHub Security Advisories"], related: ["disclosure", "writing-findings"] }
            ]
          },
          {
            id: "actions-cicd", title: "GitHub Actions & CI/CD Security",
            lessons: [
              { slug: "actions-injection", title: "Script Injection in Actions via ${{ }}", minutes: 15, difficulty: "advanced",
                objectives: ["Explain how workflow expressions become shell", "Spot untrusted input in run steps", "Fix with env indirection and quoting"],
                summary: "The most common Actions bug: interpolating attacker-controlled titles or branches straight into a shell.",
                keywords: ["GitHub Actions", "script injection", "expression injection", "run step", "github.event", "untrusted input"],
                cwe: ["CWE-94", "CWE-78"], owasp: [], tools: ["actionlint", "zizmor"], related: ["pull-request-target", "github-token", "third-party-actions"] },
              { slug: "pull-request-target", title: "The pull_request_target Trap", minutes: 13, difficulty: "advanced",
                objectives: ["Explain why pull_request_target is privileged", "See how PR code exfiltrates secrets", "Choose safe workflow triggers"],
                summary: "A trigger that runs with write permissions and secrets against untrusted fork code — a recipe for compromise if you check out the PR.",
                keywords: ["pull_request_target", "workflow trigger", "fork PR", "secret exfiltration", "privileged workflow"],
                cwe: ["CWE-269"], owasp: [], tools: ["zizmor"], related: ["actions-injection", "github-token", "self-hosted-runners"] },
              { slug: "github-token", title: "GITHUB_TOKEN Least Privilege & Environments", minutes: 12, difficulty: "core",
                objectives: ["Set minimal permissions on GITHUB_TOKEN", "Use environments and required reviewers", "Scope secrets to jobs"],
                summary: "The automatic token is powerful by default; how to shrink it and gate deployments behind environments.",
                keywords: ["GITHUB_TOKEN", "permissions", "environments", "required reviewers", "least privilege", "OIDC"],
                cwe: ["CWE-250"], owasp: [], tools: ["GitHub Actions"], related: ["actions-injection", "third-party-actions", "github-access-model"] },
              { slug: "third-party-actions", title: "Third-Party Actions, SHA Pinning & OIDC", minutes: 13, difficulty: "core",
                objectives: ["Assess the risk of a marketplace action", "Pin actions by commit SHA", "Use OIDC instead of long-lived cloud keys"],
                summary: "Every `uses:` is code you run with your secrets; pin it by SHA and prefer OIDC federation over stored credentials.",
                keywords: ["third-party action", "SHA pinning", "supply chain", "OIDC", "marketplace", "tj-actions"],
                cwe: ["CWE-1357"], owasp: ["A06:2021"], tools: ["StepSecurity Harden-Runner"], related: ["actions-injection", "slsa-attestation", "signing"] },
              { slug: "self-hosted-runners", title: "Self-Hosted Runner & Artifact-Poisoning Risks", minutes: 12, difficulty: "advanced",
                objectives: ["Explain why public-repo self-hosted runners are dangerous", "Isolate and ephemeralize runners", "Prevent artifact and cache poisoning"],
                summary: "Self-hosted runners bring persistence and network reach an attacker would love; how to keep them ephemeral and isolated.",
                keywords: ["self-hosted runner", "ephemeral runner", "artifact poisoning", "cache poisoning", "runner isolation"],
                cwe: ["CWE-668"], owasp: [], tools: ["ARC"], related: ["pull-request-target", "third-party-actions", "pipeline-secrets"] }
            ]
          }
        ]
      },

      /* ─────────────────────── D3 · SOFTWARE SUPPLY CHAIN ───────────────────── */
      {
        id: "supply-chain", n: 3, color: "#f59e0b",
        title: "Software Supply-Chain Security",
        subtitle: "Trusting code you did not write: dependencies, provenance, and pipeline integrity.",
        modules: [
          {
            id: "dependency-risk", title: "Dependency Risk",
            lessons: [
              { slug: "dependency-confusion", title: "Dependency Confusion & Substitution", minutes: 13, difficulty: "core",
                objectives: ["Explain how internal names get hijacked publicly", "Spot mixed public/private resolution", "Lock registries and scopes"],
                summary: "When your build prefers a public package over your private one of the same name, an attacker ships the code.",
                keywords: ["dependency confusion", "namespace", "package substitution", "private registry", "scoped package"],
                cwe: ["CWE-427"], owasp: ["A06:2021"], tools: [], related: ["typosquatting", "transitive-deps", "sca"] },
              { slug: "typosquatting", title: "Typosquatting & Malicious Packages", minutes: 12, difficulty: "core",
                objectives: ["Recognize typosquat and brandjacking names", "Spot install-time code and obfuscation", "Vet a dependency before adding it"],
                summary: "Malicious look-alike packages and install scripts, and the habits that keep them out of your tree.",
                keywords: ["typosquatting", "malicious package", "install script", "postinstall", "brandjacking", "npm"],
                cwe: ["CWE-506"], owasp: ["A06:2021"], tools: ["Socket", "OSV-Scanner"], related: ["dependency-confusion", "sca", "frontend-supply-chain"] },
              { slug: "transitive-deps", title: "Transitive Dependencies, Lockfiles & Pinning", minutes: 12, difficulty: "core",
                objectives: ["Reason about the full dependency tree", "Use lockfiles and integrity hashes", "Decide when to pin or vendor"],
                summary: "Most of your code is transitive; lockfiles, integrity hashes, and pinning are how you control what actually ships.",
                keywords: ["transitive dependency", "lockfile", "integrity hash", "pinning", "vendoring", "dependency tree"],
                cwe: ["CWE-1104"], owasp: ["A06:2021"], tools: ["npm", "pip-tools"], related: ["dependabot", "sca", "sbom"] },
              { slug: "sca", title: "Software Composition Analysis & Vuln Databases", minutes: 13, difficulty: "core",
                objectives: ["Explain how SCA matches deps to advisories", "Compare OSV, GHSA, and NVD", "Handle false positives and reachability"],
                summary: "How SCA tools know your dependencies are vulnerable, the databases behind them, and why reachability matters.",
                keywords: ["SCA", "OSV", "GHSA", "NVD", "vulnerability database", "reachability", "software composition analysis"],
                cwe: [], owasp: ["A06:2021"], tools: ["OSV-Scanner", "Trivy", "Grype"], related: ["dependabot", "transitive-deps", "triage"] }
            ]
          },
          {
            id: "integrity-provenance", title: "Integrity & Provenance",
            lessons: [
              { slug: "sbom", title: "SBOM: SPDX & CycloneDX", minutes: 11, difficulty: "core",
                objectives: ["Explain what an SBOM records", "Compare SPDX and CycloneDX", "Generate and consume an SBOM"],
                summary: "A bill of materials for software: what is inside a build, in a format tools and auditors can act on.",
                keywords: ["SBOM", "SPDX", "CycloneDX", "bill of materials", "component inventory", "VEX"],
                cwe: [], owasp: [], tools: ["Syft", "cdxgen"], related: ["sca", "slsa-attestation", "standards-map"] },
              { slug: "slsa-attestation", title: "SLSA, Provenance & Build Attestation", minutes: 13, difficulty: "advanced",
                objectives: ["Explain SLSA levels and goals", "Understand build provenance", "Verify attestations in CI"],
                summary: "Proving how an artifact was built and by whom, so consumers can detect tampering in the pipeline.",
                keywords: ["SLSA", "provenance", "attestation", "build integrity", "in-toto", "supply chain levels"],
                cwe: [], owasp: [], tools: ["slsa-github-generator", "cosign"], related: ["signing", "sbom", "third-party-actions"] },
              { slug: "signing", title: "Artifact Signing with Sigstore/cosign & Reproducible Builds", minutes: 12, difficulty: "core",
                objectives: ["Sign and verify artifacts with cosign", "Explain keyless signing and transparency logs", "Reason about reproducible builds"],
                summary: "Cryptographically binding artifacts to their origin with Sigstore, and why reproducibility strengthens the claim.",
                keywords: ["Sigstore", "cosign", "keyless signing", "Rekor", "transparency log", "reproducible build"],
                cwe: [], owasp: [], tools: ["cosign", "Sigstore"], related: ["slsa-attestation", "codeowners-signing", "sbom"] },
              { slug: "pipeline-secrets", title: "Pipeline Secrets Management & Rotation", minutes: 12, difficulty: "core",
                objectives: ["Keep secrets out of logs and artifacts", "Prefer short-lived credentials and OIDC", "Design rotation and revocation"],
                summary: "Secrets are most exposed in CI; how to inject them narrowly, keep them short-lived, and rotate on compromise.",
                keywords: ["pipeline secrets", "secret rotation", "OIDC", "short-lived credentials", "secret manager", "masking"],
                cwe: ["CWE-522"], owasp: [], tools: ["HashiCorp Vault", "cloud OIDC"], related: ["secrets-exposure", "github-token", "self-hosted-runners"] }
            ]
          }
        ]
      },

      /* ─────────────────── D4 · SOURCE-CODE REVIEW METHODOLOGY ──────────────── */
      {
        id: "methodology", n: 4, color: "#34d399",
        title: "Source-Code Review Methodology",
        subtitle: "The practical spine: how to actually plan, run, tool, and report a security review.",
        modules: [
          {
            id: "planning-review", title: "Planning a Review",
            lessons: [
              { slug: "scoping", title: "Scoping & Threat-Model-First Reviews", minutes: 13, difficulty: "core",
                objectives: ["Scope a review to fit the time you have", "Start from a threat model, not the file tree", "Prioritize high-risk components"],
                summary: "How to aim a limited review at the code that matters most, driven by a threat model rather than reading top to bottom.",
                keywords: ["scoping", "review planning", "threat model", "prioritization", "high-risk component", "time-boxing"],
                cwe: [], owasp: [], tools: [], related: ["stride-threat-modeling", "taint-mapping", "reading-codebases"] },
              { slug: "taint-mapping", title: "Attack-Surface & Taint Mapping (Sources → Sinks)", minutes: 15, difficulty: "core",
                objectives: ["Enumerate sources of untrusted input", "Catalog dangerous sinks", "Trace data flow between them"],
                summary: "The core technique of code review made systematic: list the sources, list the sinks, and follow the data.",
                keywords: ["taint analysis", "source", "sink", "data flow", "attack surface", "entry point"],
                cwe: ["CWE-20"], owasp: [], tools: ["Semgrep", "CodeQL"], related: ["trust-boundaries", "hunting-patterns", "sql-injection"] },
              { slug: "reading-codebases", title: "Reading Unfamiliar Codebases Fast", minutes: 12, difficulty: "core",
                objectives: ["Find entry points and routing quickly", "Map auth and trust boundaries first", "Build a mental model before deep reading"],
                summary: "Practical moves for orienting in a codebase you have never seen, so review time goes to the risky parts.",
                keywords: ["code reading", "entry point", "routing", "orientation", "call graph", "onboarding"],
                cwe: [], owasp: [], tools: ["ripgrep", "ctags"], related: ["scoping", "taint-mapping", "hunting-patterns"] }
            ]
          },
          {
            id: "doing-review", title: "Doing the Review",
            lessons: [
              { slug: "hunting-patterns", title: "Grep/Semgrep-Driven Hunting & Dangerous-Function Inventories", minutes: 14, difficulty: "core",
                objectives: ["Build a dangerous-function inventory", "Use ripgrep and Semgrep to find sinks", "Turn patterns into repeatable queries"],
                summary: "Turning intuition into grep: the sink inventories and pattern searches that quickly surface candidate bugs.",
                keywords: ["grep", "ripgrep", "Semgrep", "dangerous functions", "sink inventory", "pattern matching"],
                cwe: [], owasp: [], tools: ["ripgrep", "Semgrep"], related: ["taint-mapping", "semgrep", "sql-injection"] },
              { slug: "reviewing-authz", title: "Reviewing Authentication, Authorization & Input Validation", minutes: 15, difficulty: "core",
                objectives: ["Audit authorization at every entry point", "Check validation at trust boundaries", "Find missing and inconsistent checks"],
                summary: "A focused method for the three areas that produce the most severe findings: authN, authZ, and input handling.",
                keywords: ["authorization review", "authentication review", "input validation", "access control", "consistency"],
                cwe: ["CWE-862", "CWE-306"], owasp: ["A01:2021"], tools: [], related: ["access-control", "broken-auth", "pr-review"] },
              { slug: "reviewing-crypto", title: "Reviewing Cryptography Use", minutes: 13, difficulty: "advanced",
                objectives: ["Inventory crypto usage in a codebase", "Spot misuse of primitives and modes", "Check key and randomness handling"],
                summary: "You do not need to be a cryptographer to catch the common misuses; here is a reviewer's checklist for crypto code.",
                keywords: ["crypto review", "primitive misuse", "randomness", "key handling", "constant time"],
                cwe: ["CWE-327"], owasp: ["A02:2021"], tools: ["Semgrep"], related: ["weak-crypto", "key-management", "constant-time"] },
              { slug: "pr-review", title: "Security-Focused PR & Diff Review", minutes: 12, difficulty: "core",
                objectives: ["Review a diff for security regressions", "Ask the right questions on a PR", "Know when a change needs deeper review"],
                summary: "Most code you review arrives as a pull request; how to catch the security-relevant changes in a diff.",
                keywords: ["pull request", "diff review", "code review", "regression", "security review", "reviewer checklist"],
                cwe: [], owasp: [], tools: ["GitHub"], related: ["branch-protection", "reviewing-authz", "writing-findings"] }
            ]
          },
          {
            id: "tooling-practice", title: "Tooling in Practice",
            lessons: [
              { slug: "semgrep", title: "Writing Semgrep Rules", minutes: 15, difficulty: "core",
                objectives: ["Read and write Semgrep patterns", "Use metavariables and taint mode", "Tune rules to cut false positives"],
                summary: "The most accessible custom SAST: writing Semgrep rules that encode your own dangerous patterns and taint flows.",
                keywords: ["Semgrep", "pattern", "metavariable", "taint mode", "custom rule", "SAST"],
                cwe: [], owasp: [], tools: ["Semgrep"], related: ["hunting-patterns", "codeql", "testing-landscape"] },
              { slug: "codeql", title: "Writing CodeQL Queries", minutes: 16, difficulty: "advanced",
                objectives: ["Explain CodeQL's code-as-data model", "Write a simple taint-tracking query", "Run queries against a database"],
                summary: "Querying code like a database: how CodeQL models programs and how to write a data-flow query.",
                keywords: ["CodeQL", "query", "data flow", "taint tracking", "AST", "code as data"],
                cwe: [], owasp: [], tools: ["CodeQL"], related: ["code-scanning-codeql", "semgrep", "taint-mapping"] },
              { slug: "sca-secret-tools", title: "Trivy, OSV-Scanner, gitleaks & trufflehog", minutes: 12, difficulty: "core",
                objectives: ["Run dependency and secret scanners", "Interpret and triage their output", "Wire them into CI usefully"],
                summary: "A working tour of the free scanners you will actually run: dependencies, containers, and secrets.",
                keywords: ["Trivy", "OSV-Scanner", "gitleaks", "trufflehog", "secret scanning", "container scanning"],
                cwe: [], owasp: [], tools: ["Trivy", "OSV-Scanner", "gitleaks", "trufflehog"], related: ["sca", "secret-scanning", "secrets-exposure"] },
              { slug: "triage", title: "When Tools Lie: Triage, False Positives & Prioritization", minutes: 12, difficulty: "core",
                objectives: ["Separate true from false positives", "Prioritize by exploitability and impact", "Suppress findings without hiding risk"],
                summary: "Every scanner floods you; the skill that makes them useful is disciplined triage and honest prioritization.",
                keywords: ["triage", "false positive", "prioritization", "exploitability", "suppression", "signal to noise"],
                cwe: [], owasp: [], tools: [], related: ["epss-kev-advisories", "sca", "writing-findings"] }
            ]
          },
          {
            id: "reporting", title: "Reporting & Remediation",
            lessons: [
              { slug: "writing-findings", title: "Writing Findings: Severity, Repro & Fixes", minutes: 12, difficulty: "core",
                objectives: ["Structure a clear, actionable finding", "Assign defensible severity", "Write reproductions and fix guidance"],
                summary: "A finding nobody can act on is wasted work; how to write reports that get bugs fixed.",
                keywords: ["finding", "vulnerability report", "severity", "reproduction", "remediation", "impact"],
                cwe: [], owasp: [], tools: [], related: ["cve-cwe-cvss", "triage", "remediation-tracking"] },
              { slug: "remediation-tracking", title: "Risk Acceptance, Tracking & Security Regression Tests", minutes: 11, difficulty: "core",
                objectives: ["Track findings to closure", "Document risk acceptance defensibly", "Add regression tests for fixed bugs"],
                summary: "Closing the loop: tracking remediation, accepting residual risk on purpose, and preventing regressions.",
                keywords: ["remediation", "risk acceptance", "regression test", "tracking", "SLA", "verification"],
                cwe: [], owasp: [], tools: [], related: ["writing-findings", "shift-left"] }
            ]
          }
        ]
      },

      /* ────────────────────────── D5 · WEB & API ────────────────────────────── */
      {
        id: "web-api", n: 5, color: "#22d3ee",
        title: "Web & API Applications",
        subtitle: "Domain deep dive: the risks specific to modern web front-ends, back-ends, and APIs.",
        modules: [
          {
            id: "web-deep-dive", title: "Web Application Deep Dive",
            lessons: [
              { slug: "web-auth-sessions", title: "Framework Authentication & Session Specifics", minutes: 14, difficulty: "core",
                objectives: ["Review framework session and cookie defaults", "Spot insecure cookie flags", "Audit auth middleware wiring"],
                summary: "How real frameworks handle sessions and where their defaults or your wiring leave gaps.",
                keywords: ["session cookie", "HttpOnly", "Secure flag", "auth middleware", "framework defaults", "CSRF token"],
                cwe: ["CWE-614", "CWE-1004"], owasp: ["A07:2021"], tools: [], related: ["broken-auth", "csrf", "jwt"] },
              { slug: "ssr-prototype-pollution", title: "SSR/Hydration Issues & Prototype Pollution", minutes: 14, difficulty: "advanced",
                objectives: ["Explain server-side rendering injection risks", "Understand prototype pollution and its gadgets", "Spot unsafe object merges"],
                summary: "Two modern JavaScript hazards: injection through SSR/hydration, and prototype pollution that mutates every object.",
                keywords: ["SSR", "hydration", "prototype pollution", "__proto__", "object merge", "gadget"],
                cwe: ["CWE-1321"], owasp: ["A03:2021"], tools: ["Semgrep"], related: ["xss", "frontend-supply-chain", "deserialization"] },
              { slug: "graphql", title: "GraphQL Security", minutes: 13, difficulty: "core",
                objectives: ["Spot authorization gaps in resolvers", "Defend against deep/batched query abuse", "Control introspection and error leakage"],
                summary: "GraphQL moves authorization into resolvers and opens new DoS surfaces; how to review a schema and its resolvers.",
                keywords: ["GraphQL", "resolver", "introspection", "query depth", "batching", "authorization"],
                cwe: ["CWE-770"], owasp: ["A01:2021"], tools: [], related: ["access-control", "api-top-10", "complexity-dos"] },
              { slug: "frontend-supply-chain", title: "Front-End Supply Chain & Client-Side Risk", minutes: 12, difficulty: "core",
                objectives: ["Assess third-party script risk", "Use SRI and CSP for defense", "Reason about client-side secrets"],
                summary: "Everything you ship to the browser is attackable and often third-party; SRI, CSP, and secret hygiene on the client.",
                keywords: ["subresource integrity", "SRI", "third-party script", "magecart", "client-side", "CDN"],
                cwe: ["CWE-829"], owasp: ["A08:2021"], tools: [], related: ["typosquatting", "clickjacking-csp", "xss"] }
            ]
          },
          {
            id: "api-services", title: "APIs & Services",
            lessons: [
              { slug: "api-top-10", title: "API Security: BOLA/BFLA, Mass Assignment & Rate Limiting", minutes: 15, difficulty: "core",
                objectives: ["Find object- and function-level authz gaps", "Spot mass assignment", "Enforce rate limits and resource caps"],
                summary: "The OWASP API Top 10 in practice: broken object/function authorization, mass assignment, and unbounded consumption.",
                keywords: ["API security", "BOLA", "BFLA", "mass assignment", "rate limiting", "OWASP API Top 10"],
                cwe: ["CWE-639", "CWE-915"], owasp: ["API1:2023", "API3:2023"], tools: [], related: ["access-control", "cors", "microservice-trust"] },
              { slug: "webhooks-ssrf", title: "Webhooks & Server-Side Fetch SSRF", minutes: 12, difficulty: "core",
                objectives: ["Secure inbound webhook verification", "Defend outbound webhook and fetch SSRF", "Validate and sign webhook payloads"],
                summary: "Webhooks are user-controlled URLs and payloads on both ends; verify inbound signatures and constrain outbound fetches.",
                keywords: ["webhook", "SSRF", "signature verification", "outbound fetch", "replay", "HMAC"],
                cwe: ["CWE-918"], owasp: ["A10:2021"], tools: [], related: ["ssrf", "api-top-10", "microservice-trust"] },
              { slug: "microservice-trust", title: "Microservice Trust, mTLS & Service-to-Service AuthZ", minutes: 13, difficulty: "advanced",
                objectives: ["Reject implicit network trust", "Apply mTLS and workload identity", "Authorize service-to-service calls"],
                summary: "The internal network is not a trust boundary; how services should authenticate and authorize each other.",
                keywords: ["microservice", "mTLS", "zero trust", "workload identity", "service mesh", "SPIFFE"],
                cwe: ["CWE-306"], owasp: [], tools: ["SPIFFE/SPIRE"], related: ["ssrf", "request-smuggling", "api-top-10"] }
            ]
          }
        ]
      },

      /* ──────────────────────────── D6 · MOBILE ─────────────────────────────── */
      {
        id: "mobile", n: 6, color: "#fb7185",
        title: "Mobile Applications",
        subtitle: "Domain deep dive: Android and iOS storage, IPC, transport, and reversing.",
        modules: [
          {
            id: "android", title: "Android",
            lessons: [
              { slug: "android-storage-ipc", title: "Insecure Storage & IPC/Intents", minutes: 15, difficulty: "core",
                objectives: ["Review on-device storage choices", "Audit exported components and intents", "Apply MASVS storage and IPC controls"],
                summary: "Where Android apps leak: world-readable storage and over-exposed components reachable by other apps.",
                keywords: ["Android", "insecure storage", "exported component", "intent", "IPC", "MASVS", "content provider"],
                cwe: ["CWE-926", "CWE-200"], owasp: ["M9", "M2"], tools: ["MobSF", "jadx"], related: ["android-webview-pinning", "android-reversing", "secrets-exposure"] },
              { slug: "android-webview-pinning", title: "WebView Risks & Certificate Pinning", minutes: 13, difficulty: "core",
                objectives: ["Spot dangerous WebView settings", "Review JavaScript bridges", "Assess transport security and pinning"],
                summary: "WebViews reintroduce web bugs into apps, and weak transport undoes the rest; how to review both.",
                keywords: ["WebView", "JavaScriptInterface", "addJavascriptInterface", "certificate pinning", "TLS", "network security config"],
                cwe: ["CWE-749", "CWE-295"], owasp: ["M5", "M4"], tools: ["MobSF", "Frida"], related: ["android-storage-ipc", "xss", "weak-crypto"] },
              { slug: "android-reversing", title: "Reversing Android Apps (jadx/apktool/Frida)", minutes: 14, difficulty: "advanced",
                objectives: ["Unpack and decompile an APK", "Find secrets and logic in bytecode", "Instrument a running app with Frida"],
                summary: "A practical intro to pulling an app apart: static decompilation and dynamic instrumentation to find what the code hides.",
                keywords: ["reversing", "jadx", "apktool", "Frida", "smali", "APK", "instrumentation"],
                cwe: ["CWE-656"], owasp: ["M7"], tools: ["jadx", "apktool", "Frida"], related: ["android-storage-ipc", "secrets-exposure"] }
            ]
          },
          {
            id: "ios", title: "iOS",
            lessons: [
              { slug: "ios-data-protection", title: "Keychain, Data Protection & ATS", minutes: 13, difficulty: "core",
                objectives: ["Choose correct Keychain accessibility", "Apply Data Protection classes", "Enforce App Transport Security"],
                summary: "iOS gives you strong storage and transport primitives; the bugs come from opting out of them.",
                keywords: ["iOS", "Keychain", "Data Protection", "ATS", "App Transport Security", "kSecAttrAccessible"],
                cwe: ["CWE-311", "CWE-312"], owasp: ["M9", "M5"], tools: ["MobSF"], related: ["ios-ipc-hardening", "weak-crypto", "secrets-exposure"] },
              { slug: "ios-ipc-hardening", title: "URL Schemes, IPC & Jailbreak Detection", minutes: 12, difficulty: "core",
                objectives: ["Review custom URL scheme handling", "Validate universal links and IPC", "Weigh jailbreak detection realistically"],
                summary: "Inter-app entry points on iOS and the limits of client-side defenses like jailbreak detection.",
                keywords: ["URL scheme", "universal link", "IPC", "jailbreak detection", "deep link", "iOS"],
                cwe: ["CWE-939"], owasp: ["M4", "M8"], tools: ["Frida"], related: ["ios-data-protection", "android-storage-ipc"] }
            ]
          }
        ]
      },

      /* ─────────────────────── D7 · DESKTOP & NATIVE ────────────────────────── */
      {
        id: "desktop", n: 7, color: "#818cf8",
        title: "Desktop & Native Applications",
        subtitle: "Domain deep dive: Electron, native memory safety, local privilege, and signing.",
        modules: [
          {
            id: "cross-platform-desktop", title: "Cross-Platform Desktop",
            lessons: [
              { slug: "electron-security", title: "Electron: nodeIntegration, contextIsolation, IPC & CSP", minutes: 15, difficulty: "core",
                objectives: ["Explain Electron's renderer/main trust model", "Set nodeIntegration and contextIsolation safely", "Review IPC and preload bridges"],
                summary: "Electron ships a browser with OS access; the security is all in how you isolate the renderer from Node.",
                keywords: ["Electron", "nodeIntegration", "contextIsolation", "preload", "IPC", "sandbox", "CSP"],
                cwe: ["CWE-829", "CWE-79"], owasp: [], tools: ["Electronegativity"], related: ["xss", "desktop-update-privilege", "dll-hijacking"] },
              { slug: "desktop-update-privilege", title: "Auto-Update Security & Local Privilege", minutes: 13, difficulty: "core",
                objectives: ["Secure the auto-update channel", "Verify update signatures", "Spot local privilege-escalation paths"],
                summary: "An insecure updater is remote code execution with a bow on it; how to review update integrity and local privilege.",
                keywords: ["auto-update", "update signature", "local privilege escalation", "TOCTOU", "installer", "service"],
                cwe: ["CWE-494", "CWE-269"], owasp: [], tools: [], related: ["signing", "race-conditions", "code-signing"] },
              { slug: "dll-hijacking", title: "DLL/Dylib Hijacking & Insecure Load Paths", minutes: 12, difficulty: "advanced",
                objectives: ["Explain search-order hijacking", "Spot insecure library load paths", "Harden loading and directory permissions"],
                summary: "When a program loads a library by name, whoever controls the search path controls the code.",
                keywords: ["DLL hijacking", "dylib hijacking", "search order", "LD_LIBRARY_PATH", "load path", "planting"],
                cwe: ["CWE-427"], owasp: [], tools: [], related: ["electron-security", "path-traversal", "dependency-confusion"] }
            ]
          },
          {
            id: "native-review", title: "Native Code Review",
            lessons: [
              { slug: "c-memory-review", title: "Reviewing C/C++ Memory Safety & Unsafe APIs", minutes: 16, difficulty: "advanced",
                objectives: ["Inventory unsafe C/C++ APIs", "Spot bounds and lifetime errors in review", "Recommend safer patterns and tooling"],
                summary: "A reviewer's approach to native code: the unsafe functions, the bounds and lifetime mistakes, and the sanitizers that catch them.",
                keywords: ["C", "C++", "memcpy", "strcpy", "bounds", "lifetime", "sanitizer", "memory safety"],
                cwe: ["CWE-120", "CWE-787", "CWE-416"], owasp: [], tools: ["AddressSanitizer", "clang-tidy"], related: ["memory-safety", "integer-format-bugs", "command-injection"] },
              { slug: "integer-format-bugs", title: "Integer Overflow & Format-String Bugs", minutes: 13, difficulty: "advanced",
                objectives: ["Spot integer overflow feeding allocations", "Recognize format-string vulnerabilities", "Apply safe arithmetic and formatting"],
                summary: "Two classic native bugs: arithmetic that wraps into undersized buffers, and user input used as a format string.",
                keywords: ["integer overflow", "format string", "printf", "signedness", "allocation size", "wraparound"],
                cwe: ["CWE-190", "CWE-134"], owasp: [], tools: ["UBSan"], related: ["memory-safety", "c-memory-review", "integer-overflow-algo"] },
              { slug: "code-signing", title: "Code Signing & Binary Integrity", minutes: 11, difficulty: "core",
                objectives: ["Explain platform code-signing models", "Verify signatures and notarization", "Reason about trust and revocation"],
                summary: "How desktop platforms decide a binary is trustworthy, and where signing helps and where it does not.",
                keywords: ["code signing", "notarization", "Authenticode", "binary integrity", "revocation", "trust"],
                cwe: ["CWE-347"], owasp: [], tools: [], related: ["signing", "desktop-update-privilege", "codeowners-signing"] }
            ]
          }
        ]
      },

      /* ───────────────────── D8 · HARDWARE & FIRMWARE ───────────────────────── */
      {
        id: "hardware", n: 8, color: "#f472b6",
        title: "Hardware, Firmware & Embedded",
        subtitle: "Domain deep dive: firmware extraction, secure boot, debug interfaces, and physical attacks.",
        modules: [
          {
            id: "firmware-embedded", title: "Firmware & Embedded",
            lessons: [
              { slug: "firmware-extraction", title: "Firmware Extraction & Entropy Analysis", minutes: 14, difficulty: "advanced",
                objectives: ["Obtain firmware images", "Use entropy to find encryption and packing", "Carve and analyze filesystems"],
                summary: "Getting inside a device's firmware: pulling the image, reading entropy, and carving out the interesting parts.",
                keywords: ["firmware", "binwalk", "entropy", "filesystem extraction", "squashfs", "flash dump"],
                cwe: ["CWE-1234"], owasp: [], tools: ["binwalk", "firmware-mod-kit"], related: ["debug-interfaces", "secure-boot", "secrets-exposure"] },
              { slug: "secure-boot", title: "The Secure-Boot Chain", minutes: 13, difficulty: "advanced",
                objectives: ["Explain a root-of-trust boot chain", "Spot verification gaps between stages", "Reason about rollback and key storage"],
                summary: "How a device proves each boot stage before running it, and the gaps that let unsigned code in.",
                keywords: ["secure boot", "root of trust", "chain of trust", "bootloader", "rollback protection", "verified boot"],
                cwe: ["CWE-1326"], owasp: [], tools: [], related: ["firmware-extraction", "code-signing", "fault-injection"] },
              { slug: "debug-interfaces", title: "Debug Interfaces (JTAG/UART/SWD) & Hardcoded Keys", minutes: 13, difficulty: "advanced",
                objectives: ["Identify exposed debug ports", "Explain the risk of open JTAG/UART", "Find hardcoded keys and backdoors"],
                summary: "Physical debug ports left enabled are a superhighway into a device; that plus hardcoded keys is the embedded story.",
                keywords: ["JTAG", "UART", "SWD", "debug interface", "hardcoded key", "backdoor", "console"],
                cwe: ["CWE-1191", "CWE-798"], owasp: [], tools: ["OpenOCD", "logic analyzer"], related: ["firmware-extraction", "secrets-exposure", "side-channels"] }
            ]
          },
          {
            id: "hardware-attack", title: "Hardware Attack Surface",
            lessons: [
              { slug: "side-channels", title: "Side Channels: Timing & Power", minutes: 14, difficulty: "advanced",
                objectives: ["Explain timing and power side channels", "Connect them to key recovery", "Recognize non-constant-time code"],
                summary: "Secrets leak through how long things take and how much power they draw, even when the logic is correct.",
                keywords: ["side channel", "timing attack", "power analysis", "DPA", "constant time", "key recovery"],
                cwe: ["CWE-208", "CWE-1300"], owasp: [], tools: ["ChipWhisperer"], related: ["constant-time", "fault-injection", "protocol-misuse"] },
              { slug: "fault-injection", title: "Fault Injection Basics", minutes: 12, difficulty: "advanced",
                objectives: ["Explain glitching and its goals", "See how faults bypass checks", "Reason about countermeasures"],
                summary: "Deliberately glitching a chip to skip a security check or corrupt a computation — the physical answer to 'if (authenticated)'.",
                keywords: ["fault injection", "glitching", "voltage glitch", "clock glitch", "check bypass", "countermeasure"],
                cwe: ["CWE-1247"], owasp: [], tools: ["ChipWhisperer"], related: ["side-channels", "secure-boot"] }
            ]
          }
        ]
      },

      /* ────────────────── D9 · ALGORITHMS & CRYPTOGRAPHY ────────────────────── */
      {
        id: "algorithms", n: 9, color: "#a3e635",
        title: "Algorithms & Cryptographic Implementations",
        subtitle: "Domain deep dive: crypto implementation review and algorithmic denial of service.",
        modules: [
          {
            id: "crypto-implementation", title: "Cryptographic Implementation Review",
            lessons: [
              { slug: "constant-time", title: "Constant-Time Code & Timing Side Channels", minutes: 14, difficulty: "advanced",
                objectives: ["Explain data-dependent timing leaks", "Spot early returns and branches on secrets", "Use constant-time comparisons"],
                summary: "Why `==` on a secret is a bug: data-dependent timing leaks and the constant-time patterns that fix them.",
                keywords: ["constant time", "timing side channel", "secret-dependent branch", "hmac compare", "early return"],
                cwe: ["CWE-208"], owasp: [], tools: [], related: ["side-channels", "reviewing-crypto", "jwt"] },
              { slug: "rng-weaknesses", title: "RNG/PRNG Weaknesses", minutes: 13, difficulty: "core",
                objectives: ["Distinguish secure from insecure randomness", "Spot predictable seeds and Math.random", "Choose CSPRNGs correctly"],
                summary: "Predictable randomness undermines tokens, keys, and nonces; how to tell a CSPRNG from a toy PRNG in code.",
                keywords: ["PRNG", "CSPRNG", "randomness", "predictable seed", "Math.random", "entropy", "nonce"],
                cwe: ["CWE-338", "CWE-330"], owasp: ["A02:2021"], tools: [], related: ["key-management", "constant-time", "broken-auth"] },
              { slug: "protocol-misuse", title: "Protocol Misuse: Padding Oracles & MAC-then-Encrypt", minutes: 15, difficulty: "advanced",
                objectives: ["Explain padding-oracle attacks", "Compare encrypt-then-MAC orderings", "Spot unauthenticated decryption"],
                summary: "Correct primitives, wrong composition: padding oracles and MAC ordering mistakes that break confidentiality.",
                keywords: ["padding oracle", "MAC-then-encrypt", "encrypt-then-MAC", "AEAD", "protocol", "CBC"],
                cwe: ["CWE-347", "CWE-696"], owasp: ["A02:2021"], tools: [], related: ["weak-crypto", "constant-time", "key-management"] }
            ]
          },
          {
            id: "algorithmic-security", title: "Algorithmic Security",
            lessons: [
              { slug: "redos", title: "ReDoS: Regular-Expression Denial of Service", minutes: 13, difficulty: "core",
                objectives: ["Explain catastrophic backtracking", "Spot vulnerable regex patterns", "Fix with safe regex or engines"],
                summary: "A single bad regex can hang a server on one crafted string; how catastrophic backtracking works and how to avoid it.",
                keywords: ["ReDoS", "catastrophic backtracking", "regular expression", "denial of service", "regex", "nested quantifier"],
                cwe: ["CWE-1333", "CWE-400"], owasp: [], tools: ["Semgrep"], related: ["complexity-dos", "other-injection"] },
              { slug: "complexity-dos", title: "Hash-Collision DoS, Zip Bombs & Resource Exhaustion", minutes: 13, difficulty: "core",
                objectives: ["Explain algorithmic-complexity attacks", "Spot unbounded resource consumption", "Add limits and safe defaults"],
                summary: "When inputs drive worst-case complexity: hash-flooding, decompression bombs, and missing resource caps.",
                keywords: ["algorithmic complexity", "hash collision", "hash flooding", "zip bomb", "resource exhaustion", "DoS"],
                cwe: ["CWE-407", "CWE-400"], owasp: [], tools: [], related: ["redos", "graphql", "business-logic"] },
              { slug: "integer-overflow-algo", title: "Integer Overflow in Algorithms", minutes: 12, difficulty: "advanced",
                objectives: ["Spot overflow in size and index math", "Understand language-specific behavior", "Apply checked arithmetic"],
                summary: "Overflow is not just a C problem; how wraparound in size and index computations corrupts logic and memory.",
                keywords: ["integer overflow", "checked arithmetic", "size computation", "index", "wraparound", "signedness"],
                cwe: ["CWE-190"], owasp: [], tools: [], related: ["memory-safety", "integer-format-bugs", "complexity-dos"] }
            ]
          }
        ]
      },

      /* ───────────────────── D10 · AGENTIC AI & LLM ─────────────────────────── */
      {
        id: "ai", n: 10, color: "#2dd4bf",
        title: "Agentic AI & LLM Applications",
        subtitle: "Domain deep dive: the new attack surface of LLM-powered and agentic systems.",
        modules: [
          {
            id: "llm-app-security", title: "LLM Application Security",
            lessons: [
              { slug: "prompt-injection", title: "Direct & Indirect Prompt Injection", minutes: 16, difficulty: "core",
                objectives: ["Explain why prompt injection is unsolved", "Distinguish direct from indirect injection", "Design trust boundaries around model input"],
                summary: "The defining LLM vulnerability: untrusted text becomes instructions, directly or through retrieved content the model reads.",
                keywords: ["prompt injection", "indirect prompt injection", "jailbreak", "instruction override", "LLM", "untrusted content"],
                cwe: ["CWE-77"], owasp: ["LLM01:2025"], tools: [], related: ["insecure-output", "excessive-agency", "rag-poisoning"] },
              { slug: "insecure-output", title: "Insecure Output Handling", minutes: 13, difficulty: "core",
                objectives: ["Treat model output as untrusted", "Spot output flowing into dangerous sinks", "Encode and validate downstream"],
                summary: "Model output is untrusted input to the next system; rendering or executing it unchecked re-creates XSS, SSRF, and RCE.",
                keywords: ["insecure output handling", "LLM output", "downstream sink", "XSS", "code execution", "untrusted output"],
                cwe: ["CWE-79", "CWE-94"], owasp: ["LLM05:2025"], tools: [], related: ["prompt-injection", "xss", "command-injection"] },
              { slug: "llm-supply-chain", title: "Model & Data Supply Chain; Sensitive-Info Disclosure", minutes: 13, difficulty: "core",
                objectives: ["Assess model and dataset provenance", "Spot training-data and prompt leakage", "Reason about poisoned models"],
                summary: "Models and their training data are dependencies too, and they can both leak secrets and carry planted behavior.",
                keywords: ["model supply chain", "data poisoning", "sensitive information disclosure", "training data", "model provenance"],
                cwe: ["CWE-200"], owasp: ["LLM03:2025", "LLM02:2025"], tools: [], related: ["sca", "slsa-attestation", "rag-poisoning"] }
            ]
          },
          {
            id: "agentic-systems", title: "Agentic Systems",
            lessons: [
              { slug: "excessive-agency", title: "Excessive Agency & Tool/Function-Call Abuse", minutes: 15, difficulty: "advanced",
                objectives: ["Define excessive agency in agent design", "Constrain tool permissions and scope", "Require confirmation for high-impact actions"],
                summary: "When an agent can act, prompt injection becomes action; how to bound what tools an agent may call and with what authority.",
                keywords: ["excessive agency", "tool abuse", "function calling", "agent", "least privilege", "human in the loop"],
                cwe: ["CWE-250"], owasp: ["LLM06:2025"], tools: [], related: ["prompt-injection", "tool-sandboxing", "mcp-security"] },
              { slug: "tool-sandboxing", title: "Sandboxing & Least Privilege for Tools", minutes: 13, difficulty: "advanced",
                objectives: ["Sandbox tool execution", "Scope credentials per tool", "Contain blast radius of a compromised step"],
                summary: "Assume the agent will be manipulated; sandboxing and per-tool least privilege limit what a successful injection can do.",
                keywords: ["sandboxing", "least privilege", "tool isolation", "blast radius", "capability", "containment"],
                cwe: ["CWE-668"], owasp: ["LLM06:2025"], tools: [], related: ["excessive-agency", "microservice-trust", "pipeline-secrets"] },
              { slug: "mcp-security", title: "MCP Server Security & Multi-Agent Trust", minutes: 14, difficulty: "advanced",
                objectives: ["Explain the MCP trust model", "Review MCP servers as untrusted tools", "Reason about multi-agent trust chains"],
                summary: "Connecting agents to tools via MCP adds third-party servers to your trust graph; how to review and constrain them.",
                keywords: ["MCP", "Model Context Protocol", "tool server", "multi-agent", "trust chain", "third-party tool"],
                cwe: ["CWE-829"], owasp: ["LLM06:2025"], tools: [], related: ["excessive-agency", "tool-sandboxing", "third-party-actions"] },
              { slug: "rag-poisoning", title: "RAG Poisoning & Secrets in Context", minutes: 13, difficulty: "core",
                objectives: ["Explain retrieval as an injection vector", "Spot secrets leaking into context windows", "Isolate and label retrieved content"],
                summary: "Retrieval-augmented generation reads documents an attacker may control, and stuffs secrets into a window the model may echo.",
                keywords: ["RAG", "retrieval augmented generation", "context poisoning", "secrets in context", "embedding", "indirect injection"],
                cwe: ["CWE-77", "CWE-200"], owasp: ["LLM01:2025", "LLM02:2025"], tools: [], related: ["prompt-injection", "llm-supply-chain", "secrets-exposure"] }
            ]
          }
        ]
      },

      /* ────────────────────── D11 · REFERENCE & APPENDICES ──────────────────── */
      {
        id: "reference", n: 11, color: "#94a3b8",
        title: "Reference & Appendices",
        subtitle: "The lookup layer: checklists, cross-references, tooling, and standards.",
        modules: [
          {
            id: "appendices", title: "Appendices",
            lessons: [
              { slug: "checklist-library", title: "The Master Audit-Checklist Library", minutes: 8, difficulty: "intro",
                objectives: ["Navigate the aggregated checklists", "Apply a per-domain review checklist", "Adapt checklists to a codebase"],
                summary: "Every lesson's review checklist, gathered into one place you can work through during a real audit.",
                keywords: ["checklist", "audit", "review checklist", "reference"],
                cwe: [], owasp: [], tools: [], related: ["scoping", "reviewing-authz", "standards-map"] },
              { slug: "cross-reference", title: "CWE ↔ OWASP ↔ CVSS Cross-Reference", minutes: 8, difficulty: "intro",
                objectives: ["Map weaknesses across taxonomies", "Look up a CWE from an OWASP category", "Understand scoring context"],
                summary: "A lookup table tying the weakness classes in this course to their CWE, OWASP, and scoring context.",
                keywords: ["CWE", "OWASP", "CVSS", "cross reference", "mapping", "taxonomy"],
                cwe: [], owasp: [], tools: [], related: ["cve-cwe-cvss", "owasp-standards"] },
              { slug: "tool-matrix", title: "Tooling Matrix & Cheat-Sheets", minutes: 8, difficulty: "intro",
                objectives: ["Pick a tool for a given task", "Compare coverage and cost", "Find quick-start commands"],
                summary: "The tools referenced throughout the course, organized by what they find and how to run them.",
                keywords: ["tooling", "cheat sheet", "Semgrep", "CodeQL", "Trivy", "matrix"],
                cwe: [], owasp: [], tools: ["Semgrep", "CodeQL", "Trivy", "gitleaks"], related: ["testing-landscape", "sca-secret-tools", "semgrep"] },
              { slug: "standards-map", title: "Standards Map: NIST SSDF, ASVS, MASVS, SLSA", minutes: 9, difficulty: "intro",
                objectives: ["Locate the major standards", "Understand what each governs", "Use them as requirement sources"],
                summary: "A one-page orientation to the standards this course leans on, and where each one applies.",
                keywords: ["NIST SSDF", "ASVS", "MASVS", "SLSA", "standard", "framework"],
                cwe: [], owasp: [], tools: [], related: ["owasp-standards", "slsa-attestation", "checklist-library"] }
            ]
          }
        ]
      }
    ]
  };

  /* ── Derived helpers (available to every page) ──────────────────────────── */

  // Flat, ordered list of every lesson with its domain/module context attached.
  CURRICULUM.allLessons = function allLessons() {
    const out = [];
    CURRICULUM.domains.forEach(function (d, di) {
      d.modules.forEach(function (m, mi) {
        m.lessons.forEach(function (l, li) {
          out.push(Object.assign({}, l, {
            domainId: d.id, domainTitle: d.title, domainColor: d.color, domainN: d.n,
            moduleId: m.id, moduleTitle: m.title,
            di: di, mi: mi, li: li,
            href: "lessons/" + l.slug + ".html"
          }));
        });
      });
    });
    return out;
  };

  CURRICULUM.lessonBySlug = function lessonBySlug(slug) {
    return CURRICULUM.allLessons().find(function (l) { return l.slug === slug; }) || null;
  };

  CURRICULUM.totalLessons = function totalLessons() {
    return CURRICULUM.allLessons().length;
  };

  root.CURRICULUM = CURRICULUM;
  if (typeof module !== "undefined" && module.exports) module.exports = CURRICULUM;
})(typeof window !== "undefined" ? window : globalThis);
