# Curriculum — Sentinel

GitHub, source-code security & vulnerability — a handbook and course

**107 lessons · 12 domains · 31 modules.**

> Generated from `assets/curriculum.js`. Do not edit by hand; edit the source and regenerate.

## Core path

1. [The Attacker Mindset & Security Properties](../lessons/attacker-mindset.html)
2. [Trust Boundaries, Attack Surface & Sources → Sinks](../lessons/trust-boundaries.html)
3. [Reading CVE, CWE & CVSS (3.1 and 4.0)](../lessons/cve-cwe-cvss.html)
4. [SAST vs DAST vs IAST vs SCA vs Secret Scanning vs Fuzzing](../lessons/testing-landscape.html)
5. [SQL & NoSQL Injection](../lessons/sql-injection.html)
6. [Cross-Site Scripting: Reflected, Stored, DOM & mXSS](../lessons/xss.html)
7. [Broken Access Control, IDOR & Privilege Escalation](../lessons/access-control.html)
8. [Server-Side Request Forgery (SSRF)](../lessons/ssrf.html)
9. [Weak Cryptography & Insecure Modes](../lessons/weak-crypto.html)
10. [Secret Scanning & Push Protection](../lessons/secret-scanning.html)
11. [Script Injection in Actions via ${{ }}](../lessons/actions-injection.html)
12. [Dependency Confusion & Substitution](../lessons/dependency-confusion.html)
13. [Scoping & Threat-Model-First Reviews](../lessons/scoping.html)
14. [Attack-Surface & Taint Mapping (Sources → Sinks)](../lessons/taint-mapping.html)
15. [Grep/Semgrep-Driven Hunting & Dangerous-Function Inventories](../lessons/hunting-patterns.html)
16. [Writing Semgrep Rules](../lessons/semgrep.html)
17. [Direct & Indirect Prompt Injection](../lessons/prompt-injection.html)
18. [Excessive Agency & Tool/Function-Call Abuse](../lessons/excessive-agency.html)

## D0 · Foundations

The security mindset, vocabulary, and process every reviewer needs first.

### Threat Modeling & Mindset

- **The Attacker Mindset & Security Properties** — How attackers reason about software and the core properties (CIA, AAA) that source-code security tries to protect. _(12 min · intro)_
- **Trust Boundaries, Attack Surface & Sources → Sinks** — The single most useful lens in code review: where untrusted data enters, where it does damage, and the boundary in between. _(14 min · intro · CWE-20)_
- **Threat Modeling with STRIDE & Data-Flow Diagrams** — A repeatable way to predict where the bugs will be before you read a line of code, using STRIDE over a data-flow diagram. _(16 min · core)_
- **Defense in Depth, Least Privilege & Secure Defaults** — The design principles that separate resilient code from code that fails open — and how to spot their absence in review. _(12 min · intro · CWE-272, CWE-1188)_

### The Vulnerability Ecosystem

- **Reading CVE, CWE & CVSS (3.1 and 4.0)** — The shared vocabulary of vulnerabilities: unique IDs (CVE), weakness classes (CWE), and severity scoring (CVSS) — with their limits. _(14 min · intro)_
- **Prioritizing with EPSS, KEV & Advisories** — Severity alone does not tell you what to fix first; EPSS, the KEV catalog, and advisories add the exploitation reality. _(11 min · core)_
- **OWASP Top 10, API Top 10, ASVS & CWE Top 25** — A field guide to the standards that structure the rest of this course, and how they overlap. _(13 min · intro)_
- **Coordinated Disclosure, Bug Bounties & GHSA** — What to do when you find a real vulnerability — the ethics and mechanics of getting it fixed without causing harm. _(11 min · intro)_

### Secure SDLC

- **Shift-Left & Security Gates in the SDLC** — Why finding bugs earlier is cheaper, and how to build gates that catch them without grinding delivery to a halt. _(11 min · intro)_
- **SAST vs DAST vs IAST vs SCA vs Secret Scanning vs Fuzzing** — A map of the automated-analysis landscape so you know which class of tool catches which class of bug. _(15 min · core)_

## D1 · The Vulnerability Catalog

The core handbook: every major weakness class, how it looks in code, and how to kill it.

### Injection

- **SQL & NoSQL Injection** — The archetypal injection: untrusted input reaching a query interpreter, and the parameterization that stops it. _(18 min · core · CWE-89)_
- **OS Command & Argument Injection** — When user input reaches a shell, small mistakes become remote code execution; here is how to see it and stop it. _(15 min · core · CWE-78, CWE-88)_
- **Server-Side Template Injection (SSTI)** — Rendering user input as a template hands the attacker the template language — often a straight line to code execution. _(14 min · core · CWE-1336, CWE-94)_
- **LDAP, XPath, Header & Log Injection** — The injection family is bigger than SQL; the same source→sink discipline finds LDAP, XPath, CRLF, and log-forging bugs. _(13 min · core · CWE-90, CWE-643, CWE-93, CWE-117)_

### Cross-Site & Browser Trust

- **Cross-Site Scripting: Reflected, Stored, DOM & mXSS** — Injecting script into someone else's page — the most pervasive web bug — across its reflected, stored, DOM, and mutation forms. _(18 min · core · CWE-79)_
- **CSRF & SameSite Cookies** — Riding a logged-in user's credentials to perform actions they never intended, and the tokens and cookie attributes that prevent it. _(13 min · core · CWE-352)_
- **CORS Misconfiguration** — Cross-origin sharing is a deliberate hole in the same-origin policy; misconfigured, it leaks authenticated data across sites. _(12 min · core · CWE-942, CWE-346)_
- **Clickjacking & Content Security Policy** — Two defensive headers that matter: framing protection against clickjacking, and CSP as defense-in-depth against injection. _(12 min · core · CWE-1021)_

### Access & Identity

- **Broken Authentication & Session Management** — Everything around proving who a user is: credential storage, session tokens, fixation, and account recovery. _(17 min · core · CWE-287, CWE-384, CWE-613)_
- **Broken Access Control, IDOR & Privilege Escalation** — The #1 web risk: users reaching data and actions that should be off-limits, from IDOR to vertical privilege escalation. _(18 min · core · CWE-284, CWE-639, CWE-862)_
- **JSON Web Token (JWT) Pitfalls** — Stateless tokens are easy to misuse: algorithm confusion, the none algorithm, weak keys, and missing claim checks. _(14 min · core · CWE-347, CWE-345)_
- **Server-Side Request Forgery (SSRF)** — Making the server fetch a URL the attacker controls — a pivot into cloud metadata and the internal network. _(16 min · core · CWE-918)_

### Data & Crypto Failures

- **Weak Cryptography & Insecure Modes** — The common cryptographic own-goals: broken primitives, ECB penguins, unauthenticated encryption, and roll-your-own schemes. _(16 min · core · CWE-327, CWE-326)_
- **Key Management, Nonce & IV Reuse** — Crypto fails at the seams: how keys are generated, stored, rotated, and how a reused nonce collapses confidentiality. _(15 min · advanced · CWE-323, CWE-320)_
- **Password Storage & Hashing** — How to store what users type: slow, salted, memory-hard hashing — and the fast-hash mistakes that leak everyone at once. _(13 min · core · CWE-916, CWE-759)_
- **Secrets in Code & Sensitive-Data Exposure** — Credentials committed to history, secrets in logs, and PII where it should not be — the quiet, common failures. _(14 min · core · CWE-798, CWE-312, CWE-200)_

### Unsafe Processing

- **Insecure Deserialization** — Reconstructing objects from untrusted bytes can execute attacker-chosen code; here is the mechanism and the safe alternatives. _(16 min · advanced · CWE-502)_
- **XML External Entity (XXE) Injection** — XML parsers that resolve external entities can read files and reach internal services; the fix is a parser flag away. _(13 min · core · CWE-611, CWE-776)_
- **Path Traversal, File Upload & LFI/RFI** — When filenames come from users: directory traversal, unrestricted uploads, and local/remote file inclusion. _(15 min · core · CWE-22, CWE-434, CWE-98)_

### Timing & Memory

- **Race Conditions & TOCTOU** — When correctness depends on nothing changing between two moments — and an attacker makes it change. _(15 min · advanced · CWE-362, CWE-367)_
- **Memory Safety: Overflows, UAF & Integer Bugs** — The native-code bug classes that still drive the most severe CVEs: spatial and temporal memory errors. _(18 min · advanced · CWE-787, CWE-416, CWE-190, CWE-125)_
- **HTTP Request Smuggling & Desync** — When two servers parse the same request differently, an attacker can smuggle a second request past the front door. _(14 min · advanced · CWE-444)_
- **Business-Logic Flaws** — The vulnerabilities tools never find: valid requests in an invalid order, negative quantities, and broken invariants. _(13 min · core · CWE-840, CWE-841)_

## D2 · GitHub Platform Security

Hardening the platform your code lives in: repos, native security features, and CI/CD.

### Repository & Org Hardening

- **Branch Protection, Rulesets & Required Reviews** — The repository controls that make 'merged to main' mean something: protected branches, rulesets, and required checks. _(12 min · intro)_
- **CODEOWNERS & Commit Signing / Verification** — Proving who wrote code and who must approve it: CODEOWNERS for review routing and signatures for authorship. _(11 min · core)_
- **Access Model: Fine-Grained PATs, Deploy Keys & SSH** — Every token is a key to your code; how to hand out the narrowest one that works. _(13 min · core · CWE-250)_
- **Org & Enterprise: SSO, SCIM & IP Allowlists** — Scaling security beyond one repo: identity, provisioning, and network policy across an organization. _(12 min · core)_

### GitHub-Native Security Features

- **Secret Scanning & Push Protection** — GitHub's first line against committed credentials — and why rotation, not deletion, is the real fix. _(12 min · intro · CWE-798)_
- **Dependabot: Alerts, Security & Version Updates** — Automated dependency triage and patch PRs, and how to keep the signal useful instead of overwhelming. _(12 min · intro · CWE-1104)_
- **Code Scanning with CodeQL & GHAS** — GitHub Advanced Security's SAST: how CodeQL treats code as data, and how to run it in your pipeline. _(14 min · core)_
- **Security Advisories & Private Vulnerability Reporting** — The maintainer side of disclosure: receiving reports privately and publishing advisories with fixes. _(10 min · core)_

### GitHub Actions & CI/CD Security

- **Script Injection in Actions via ${{ }}** — The most common Actions bug: interpolating attacker-controlled titles or branches straight into a shell. _(15 min · advanced · CWE-94, CWE-78)_
- **The pull_request_target Trap** — A trigger that runs with write permissions and secrets against untrusted fork code — a recipe for compromise if you check out the PR. _(13 min · advanced · CWE-269)_
- **GITHUB_TOKEN Least Privilege & Environments** — The automatic token is powerful by default; how to shrink it and gate deployments behind environments. _(12 min · core · CWE-250)_
- **Third-Party Actions, SHA Pinning & OIDC** — Every `uses:` is code you run with your secrets; pin it by SHA and prefer OIDC federation over stored credentials. _(13 min · core · CWE-1357)_
- **Self-Hosted Runner & Artifact-Poisoning Risks** — Self-hosted runners bring persistence and network reach an attacker would love; how to keep them ephemeral and isolated. _(12 min · advanced · CWE-668)_

## D3 · Software Supply-Chain Security

Trusting code you did not write: dependencies, provenance, and pipeline integrity.

### Dependency Risk

- **Dependency Confusion & Substitution** — When your build prefers a public package over your private one of the same name, an attacker ships the code. _(13 min · core · CWE-427)_
- **Typosquatting & Malicious Packages** — Malicious look-alike packages and install scripts, and the habits that keep them out of your tree. _(12 min · core · CWE-506)_
- **Transitive Dependencies, Lockfiles & Pinning** — Most of your code is transitive; lockfiles, integrity hashes, and pinning are how you control what actually ships. _(12 min · core · CWE-1104)_
- **Software Composition Analysis & Vuln Databases** — How SCA tools know your dependencies are vulnerable, the databases behind them, and why reachability matters. _(13 min · core)_

### Integrity & Provenance

- **SBOM: SPDX & CycloneDX** — A bill of materials for software: what is inside a build, in a format tools and auditors can act on. _(11 min · core)_
- **SLSA, Provenance & Build Attestation** — Proving how an artifact was built and by whom, so consumers can detect tampering in the pipeline. _(13 min · advanced)_
- **Artifact Signing with Sigstore/cosign & Reproducible Builds** — Cryptographically binding artifacts to their origin with Sigstore, and why reproducibility strengthens the claim. _(12 min · core)_
- **Pipeline Secrets Management & Rotation** — Secrets are most exposed in CI; how to inject them narrowly, keep them short-lived, and rotate on compromise. _(12 min · core · CWE-522)_

## D4 · Source-Code Review Methodology

The practical spine: how to actually plan, run, tool, and report a security review.

### Planning a Review

- **Scoping & Threat-Model-First Reviews** — How to aim a limited review at the code that matters most, driven by a threat model rather than reading top to bottom. _(13 min · core)_
- **Attack-Surface & Taint Mapping (Sources → Sinks)** — The core technique of code review made systematic: list the sources, list the sinks, and follow the data. _(15 min · core · CWE-20)_
- **Reading Unfamiliar Codebases Fast** — Practical moves for orienting in a codebase you have never seen, so review time goes to the risky parts. _(12 min · core)_

### Doing the Review

- **Grep/Semgrep-Driven Hunting & Dangerous-Function Inventories** — Turning intuition into grep: the sink inventories and pattern searches that quickly surface candidate bugs. _(14 min · core)_
- **Reviewing Authentication, Authorization & Input Validation** — A focused method for the three areas that produce the most severe findings: authN, authZ, and input handling. _(15 min · core · CWE-862, CWE-306)_
- **Reviewing Cryptography Use** — You do not need to be a cryptographer to catch the common misuses; here is a reviewer's checklist for crypto code. _(13 min · advanced · CWE-327)_
- **Security-Focused PR & Diff Review** — Most code you review arrives as a pull request; how to catch the security-relevant changes in a diff. _(12 min · core)_

### Tooling in Practice

- **Writing Semgrep Rules** — The most accessible custom SAST: writing Semgrep rules that encode your own dangerous patterns and taint flows. _(15 min · core)_
- **Writing CodeQL Queries** — Querying code like a database: how CodeQL models programs and how to write a data-flow query. _(16 min · advanced)_
- **Trivy, OSV-Scanner, gitleaks & trufflehog** — A working tour of the free scanners you will actually run: dependencies, containers, and secrets. _(12 min · core)_
- **When Tools Lie: Triage, False Positives & Prioritization** — Every scanner floods you; the skill that makes them useful is disciplined triage and honest prioritization. _(12 min · core)_

### Reporting & Remediation

- **Writing Findings: Severity, Repro & Fixes** — A finding nobody can act on is wasted work; how to write reports that get bugs fixed. _(12 min · core)_
- **Risk Acceptance, Tracking & Security Regression Tests** — Closing the loop: tracking remediation, accepting residual risk on purpose, and preventing regressions. _(11 min · core)_

## D5 · Web & API Applications

Domain deep dive: the risks specific to modern web front-ends, back-ends, and APIs.

### Web Application Deep Dive

- **Framework Authentication & Session Specifics** — How real frameworks handle sessions and where their defaults or your wiring leave gaps. _(14 min · core · CWE-614, CWE-1004)_
- **SSR/Hydration Issues & Prototype Pollution** — Two modern JavaScript hazards: injection through SSR/hydration, and prototype pollution that mutates every object. _(14 min · advanced · CWE-1321)_
- **GraphQL Security** — GraphQL moves authorization into resolvers and opens new DoS surfaces; how to review a schema and its resolvers. _(13 min · core · CWE-770)_
- **Front-End Supply Chain & Client-Side Risk** — Everything you ship to the browser is attackable and often third-party; SRI, CSP, and secret hygiene on the client. _(12 min · core · CWE-829)_

### APIs & Services

- **API Security: BOLA/BFLA, Mass Assignment & Rate Limiting** — The OWASP API Top 10 in practice: broken object/function authorization, mass assignment, and unbounded consumption. _(15 min · core · CWE-639, CWE-915)_
- **Webhooks & Server-Side Fetch SSRF** — Webhooks are user-controlled URLs and payloads on both ends; verify inbound signatures and constrain outbound fetches. _(12 min · core · CWE-918)_
- **Microservice Trust, mTLS & Service-to-Service AuthZ** — The internal network is not a trust boundary; how services should authenticate and authorize each other. _(13 min · advanced · CWE-306)_

## D6 · Mobile Applications

Domain deep dive: Android and iOS storage, IPC, transport, and reversing.

### Android

- **Insecure Storage & IPC/Intents** — Where Android apps leak: world-readable storage and over-exposed components reachable by other apps. _(15 min · core · CWE-926, CWE-200)_
- **WebView Risks & Certificate Pinning** — WebViews reintroduce web bugs into apps, and weak transport undoes the rest; how to review both. _(13 min · core · CWE-749, CWE-295)_
- **Reversing Android Apps (jadx/apktool/Frida)** — A practical intro to pulling an app apart: static decompilation and dynamic instrumentation to find what the code hides. _(14 min · advanced · CWE-656)_

### iOS

- **Keychain, Data Protection & ATS** — iOS gives you strong storage and transport primitives; the bugs come from opting out of them. _(13 min · core · CWE-311, CWE-312)_
- **URL Schemes, IPC & Jailbreak Detection** — Inter-app entry points on iOS and the limits of client-side defenses like jailbreak detection. _(12 min · core · CWE-939)_

## D7 · Desktop & Native Applications

Domain deep dive: Electron, native memory safety, local privilege, and signing.

### Cross-Platform Desktop

- **Electron: nodeIntegration, contextIsolation, IPC & CSP** — Electron ships a browser with OS access; the security is all in how you isolate the renderer from Node. _(15 min · core · CWE-829, CWE-79)_
- **Auto-Update Security & Local Privilege** — An insecure updater is remote code execution with a bow on it; how to review update integrity and local privilege. _(13 min · core · CWE-494, CWE-269)_
- **DLL/Dylib Hijacking & Insecure Load Paths** — When a program loads a library by name, whoever controls the search path controls the code. _(12 min · advanced · CWE-427)_

### Native Code Review

- **Reviewing C/C++ Memory Safety & Unsafe APIs** — A reviewer's approach to native code: the unsafe functions, the bounds and lifetime mistakes, and the sanitizers that catch them. _(16 min · advanced · CWE-120, CWE-787, CWE-416)_
- **Integer Overflow & Format-String Bugs** — Two classic native bugs: arithmetic that wraps into undersized buffers, and user input used as a format string. _(13 min · advanced · CWE-190, CWE-134)_
- **Code Signing & Binary Integrity** — How desktop platforms decide a binary is trustworthy, and where signing helps and where it does not. _(11 min · core · CWE-347)_

## D8 · Hardware, Firmware & Embedded

Domain deep dive: firmware extraction, secure boot, debug interfaces, and physical attacks.

### Firmware & Embedded

- **Firmware Extraction & Entropy Analysis** — Getting inside a device's firmware: pulling the image, reading entropy, and carving out the interesting parts. _(14 min · advanced · CWE-1234)_
- **The Secure-Boot Chain** — How a device proves each boot stage before running it, and the gaps that let unsigned code in. _(13 min · advanced · CWE-1326)_
- **Debug Interfaces (JTAG/UART/SWD) & Hardcoded Keys** — Physical debug ports left enabled are a superhighway into a device; that plus hardcoded keys is the embedded story. _(13 min · advanced · CWE-1191, CWE-798)_

### Hardware Attack Surface

- **Side Channels: Timing & Power** — Secrets leak through how long things take and how much power they draw, even when the logic is correct. _(14 min · advanced · CWE-208, CWE-1300)_
- **Fault Injection Basics** — Deliberately glitching a chip to skip a security check or corrupt a computation — the physical answer to 'if (authenticated)'. _(12 min · advanced · CWE-1247)_

## D9 · Algorithms & Cryptographic Implementations

Domain deep dive: crypto implementation review and algorithmic denial of service.

### Cryptographic Implementation Review

- **Constant-Time Code & Timing Side Channels** — Why `==` on a secret is a bug: data-dependent timing leaks and the constant-time patterns that fix them. _(14 min · advanced · CWE-208)_
- **RNG/PRNG Weaknesses** — Predictable randomness undermines tokens, keys, and nonces; how to tell a CSPRNG from a toy PRNG in code. _(13 min · core · CWE-338, CWE-330)_
- **Protocol Misuse: Padding Oracles & MAC-then-Encrypt** — Correct primitives, wrong composition: padding oracles and MAC ordering mistakes that break confidentiality. _(15 min · advanced · CWE-347, CWE-696)_

### Algorithmic Security

- **ReDoS: Regular-Expression Denial of Service** — A single bad regex can hang a server on one crafted string; how catastrophic backtracking works and how to avoid it. _(13 min · core · CWE-1333, CWE-400)_
- **Hash-Collision DoS, Zip Bombs & Resource Exhaustion** — When inputs drive worst-case complexity: hash-flooding, decompression bombs, and missing resource caps. _(13 min · core · CWE-407, CWE-400)_
- **Integer Overflow in Algorithms** — Overflow is not just a C problem; how wraparound in size and index computations corrupts logic and memory. _(12 min · advanced · CWE-190)_

## D10 · Agentic AI & LLM Applications

Domain deep dive: the new attack surface of LLM-powered and agentic systems.

### LLM Application Security

- **Direct & Indirect Prompt Injection** — The defining LLM vulnerability: untrusted text becomes instructions, directly or through retrieved content the model reads. _(16 min · core · CWE-77)_
- **Insecure Output Handling** — Model output is untrusted input to the next system; rendering or executing it unchecked re-creates XSS, SSRF, and RCE. _(13 min · core · CWE-79, CWE-94)_
- **Model & Data Supply Chain; Sensitive-Info Disclosure** — Models and their training data are dependencies too, and they can both leak secrets and carry planted behavior. _(13 min · core · CWE-200)_

### Agentic Systems

- **Excessive Agency & Tool/Function-Call Abuse** — When an agent can act, prompt injection becomes action; how to bound what tools an agent may call and with what authority. _(15 min · advanced · CWE-250)_
- **Sandboxing & Least Privilege for Tools** — Assume the agent will be manipulated; sandboxing and per-tool least privilege limit what a successful injection can do. _(13 min · advanced · CWE-668)_
- **MCP Server Security & Multi-Agent Trust** — Connecting agents to tools via MCP adds third-party servers to your trust graph; how to review and constrain them. _(14 min · advanced · CWE-829)_
- **RAG Poisoning & Secrets in Context** — Retrieval-augmented generation reads documents an attacker may control, and stuffs secrets into a window the model may echo. _(13 min · core · CWE-77, CWE-200)_

## D11 · Reference & Appendices

The lookup layer: checklists, cross-references, tooling, and standards.

### Appendices

- **The Master Audit-Checklist Library** — Every lesson's review checklist, gathered into one place you can work through during a real audit. _(8 min · intro)_
- **CWE ↔ OWASP ↔ CVSS Cross-Reference** — A lookup table tying the weakness classes in this course to their CWE, OWASP, and scoring context. _(8 min · intro)_
- **Tooling Matrix & Cheat-Sheets** — The tools referenced throughout the course, organized by what they find and how to run them. _(8 min · intro)_
- **Standards Map: NIST SSDF, ASVS, MASVS, SLSA** — A one-page orientation to the standards this course leans on, and where each one applies. _(9 min · intro)_

