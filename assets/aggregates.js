/* ============================================================================
 * Sentinel — aggregates.js
 * window.GLOSSARY : curated term list (seed). tools/build-aggregates.mjs may
 *                   append cross-references discovered in lessons.
 * window.CHECKLISTS : built from each lesson's review checklist by
 *                     tools/build-aggregates.mjs. Empty until the build runs.
 * Loaded by glossary.html and checklists.html. Safe in browser and Node.
 * ========================================================================== */
(function (root) {
  "use strict";

  var GLOSSARY = [
    { term: "Attack surface", def: "The complete set of points where an attacker can supply input or interact with a system. Smaller is safer.", refs: ["trust-boundaries", "taint-mapping"] },
    { term: "Authentication (authN)", def: "Proving who a principal is. Distinct from authorization; getting these confused is a common source of access-control bugs.", refs: ["broken-auth", "reviewing-authz"] },
    { term: "Authorization (authZ)", def: "Deciding what an authenticated principal may do. Must be checked at every entry point and fail closed.", refs: ["access-control", "reviewing-authz"] },
    { term: "AEAD", def: "Authenticated Encryption with Associated Data — encryption that also guarantees integrity (e.g. AES-GCM, ChaCha20-Poly1305). Prefer it over unauthenticated modes.", refs: ["weak-crypto", "protocol-misuse"] },
    { term: "ASVS", def: "OWASP Application Security Verification Standard — a tiered checklist of security requirements useful as a review baseline.", refs: ["owasp-standards", "standards-map"] },
    { term: "BOLA", def: "Broken Object Level Authorization — the API form of IDOR: a user reaches another user's object because the server trusts a client-supplied id.", refs: ["api-top-10", "access-control"] },
    { term: "CIA triad", def: "Confidentiality, Integrity, Availability — the three properties security controls aim to preserve.", refs: ["attacker-mindset"] },
    { term: "Constant-time", def: "Code whose execution time does not depend on secret data, preventing timing side channels. Required for crypto comparisons.", refs: ["constant-time", "side-channels"] },
    { term: "CSP", def: "Content Security Policy — an HTTP header that constrains which scripts and resources a page may load; defense-in-depth against XSS.", refs: ["clickjacking-csp", "xss"] },
    { term: "CSRF", def: "Cross-Site Request Forgery — tricking a logged-in user's browser into sending an unwanted authenticated request. Mitigated with tokens and SameSite cookies.", refs: ["csrf"] },
    { term: "CVE", def: "Common Vulnerabilities and Exposures — a unique identifier for a specific, publicly disclosed vulnerability.", refs: ["cve-cwe-cvss"] },
    { term: "CVSS", def: "Common Vulnerability Scoring System — a 0–10 severity score derived from a vector of exploitability and impact metrics.", refs: ["cve-cwe-cvss"] },
    { term: "CWE", def: "Common Weakness Enumeration — a catalog of weakness *types* (e.g. CWE-89 SQL injection), as opposed to specific instances (CVEs).", refs: ["cve-cwe-cvss", "cross-reference"] },
    { term: "Defense in depth", def: "Layering independent controls so that the failure of one does not compromise the system.", refs: ["security-principles"] },
    { term: "Dependency confusion", def: "A supply-chain attack where a build resolves a public package in place of an intended internal one of the same name.", refs: ["dependency-confusion"] },
    { term: "Deserialization", def: "Reconstructing objects from a byte stream. Doing so with untrusted input and unsafe formats can lead to remote code execution.", refs: ["deserialization"] },
    { term: "EPSS", def: "Exploit Prediction Scoring System — a probability that a given CVE will be exploited in the wild; complements CVSS for prioritization.", refs: ["epss-kev-advisories"] },
    { term: "Fail closed", def: "Defaulting to denying access when a check errors or is missing, rather than allowing it (fail open).", refs: ["access-control", "security-principles"] },
    { term: "GHAS", def: "GitHub Advanced Security — the suite including CodeQL code scanning, secret scanning, and dependency review.", refs: ["code-scanning-codeql"] },
    { term: "GHSA", def: "GitHub Security Advisory — GitHub's advisory database and the mechanism maintainers use to publish and coordinate fixes.", refs: ["security-advisories", "disclosure"] },
    { term: "IDOR", def: "Insecure Direct Object Reference — accessing a resource by supplying its identifier without an authorization check.", refs: ["access-control"] },
    { term: "Idempotency", def: "A property where repeating an operation has the same effect as doing it once; relevant to replay and race-condition defenses.", refs: ["race-conditions", "webhooks-ssrf"] },
    { term: "IV / Nonce", def: "Initialization Vector / number-used-once — a value that must be unique (and sometimes unpredictable) per encryption; reuse can be catastrophic.", refs: ["key-management", "weak-crypto"] },
    { term: "JWT", def: "JSON Web Token — a signed, base64url-encoded claims token. Common pitfalls: algorithm confusion, the 'none' algorithm, and missing verification.", refs: ["jwt"] },
    { term: "KEV", def: "CISA's Known Exploited Vulnerabilities catalog — a list of CVEs confirmed to be exploited in the wild.", refs: ["epss-kev-advisories"] },
    { term: "Least privilege", def: "Granting each component only the permissions it needs, for as short a time as possible.", refs: ["security-principles", "github-token", "tool-sandboxing"] },
    { term: "MASVS", def: "OWASP Mobile Application Security Verification Standard — the mobile counterpart to ASVS.", refs: ["android-storage-ipc", "standards-map"] },
    { term: "MCP", def: "Model Context Protocol — a protocol connecting LLM agents to external tools/data via servers that become part of the trust graph.", refs: ["mcp-security"] },
    { term: "OIDC", def: "OpenID Connect — an identity layer over OAuth 2.0; in CI it enables short-lived, keyless federation to cloud providers.", refs: ["third-party-actions", "pipeline-secrets"] },
    { term: "Padding oracle", def: "An attack exploiting a system that reveals whether decryption padding was valid, allowing plaintext recovery byte by byte.", refs: ["protocol-misuse"] },
    { term: "Parameterized query", def: "A query where data is bound separately from code, so user input can never change the query's structure. The primary defense against SQL injection.", refs: ["sql-injection"] },
    { term: "Prompt injection", def: "Supplying text that an LLM interprets as instructions, overriding the developer's intent — directly or via content the model retrieves.", refs: ["prompt-injection", "rag-poisoning"] },
    { term: "Provenance", def: "Verifiable metadata describing how an artifact was built and by whom, used to detect supply-chain tampering (see SLSA).", refs: ["slsa-attestation"] },
    { term: "ReDoS", def: "Regular-expression Denial of Service — a crafted input triggers catastrophic backtracking, consuming CPU on a single request.", refs: ["redos"] },
    { term: "SAST", def: "Static Application Security Testing — analyzing source or binaries without running them. Good at injection and taint; weak at logic and config.", refs: ["testing-landscape", "semgrep"] },
    { term: "SBOM", def: "Software Bill of Materials — a machine-readable inventory of the components in a build (SPDX or CycloneDX).", refs: ["sbom"] },
    { term: "SCA", def: "Software Composition Analysis — matching your dependencies against known-vulnerability databases.", refs: ["sca", "dependabot"] },
    { term: "Secret scanning", def: "Detecting committed credentials in code and history; push protection blocks them before they land.", refs: ["secret-scanning", "secrets-exposure"] },
    { term: "Side channel", def: "Information leaked through a system's physical or timing behavior rather than its outputs (timing, power, cache).", refs: ["side-channels", "constant-time"] },
    { term: "Sink", def: "A place where data is used dangerously (a query, a shell, an eval, a file path). Half of the source→sink review technique.", refs: ["taint-mapping", "trust-boundaries"] },
    { term: "SLSA", def: "Supply-chain Levels for Software Artifacts — a framework of increasing build-integrity guarantees.", refs: ["slsa-attestation", "standards-map"] },
    { term: "Source", def: "A place where untrusted data enters a system (request parameter, file, message). The origin end of taint tracking.", refs: ["taint-mapping", "trust-boundaries"] },
    { term: "SSRF", def: "Server-Side Request Forgery — coercing a server into making requests to attacker-chosen URLs, often to reach internal or cloud-metadata endpoints.", refs: ["ssrf", "webhooks-ssrf"] },
    { term: "SSTI", def: "Server-Side Template Injection — rendering user input as a template, exposing the template language and often leading to RCE.", refs: ["ssti"] },
    { term: "STRIDE", def: "A threat-modeling mnemonic: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.", refs: ["stride-threat-modeling"] },
    { term: "Taint tracking", def: "Following untrusted data from sources to sinks to find where it is used without sanitization.", refs: ["taint-mapping", "codeql"] },
    { term: "TOCTOU", def: "Time-Of-Check to Time-Of-Use — a race where state changes between validating a condition and acting on it.", refs: ["race-conditions"] },
    { term: "Trust boundary", def: "A line in a system across which data or requests change privilege or trust level; the place to concentrate validation.", refs: ["trust-boundaries", "microservice-trust"] },
    { term: "XSS", def: "Cross-Site Scripting — injecting script that runs in another user's browser session. Reflected, stored, and DOM-based variants.", refs: ["xss", "insecure-output"] },
    { term: "XXE", def: "XML External Entity injection — abusing an XML parser's external-entity resolution to read files or reach internal services.", refs: ["xxe"] }
  ];

  var CHECKLISTS = root.CHECKLISTS || []; // filled by tools/build-aggregates.mjs

  root.GLOSSARY = GLOSSARY;
  root.CHECKLISTS = CHECKLISTS;
  if (typeof module !== "undefined" && module.exports) module.exports = { GLOSSARY: GLOSSARY, CHECKLISTS: CHECKLISTS };
})(typeof window !== "undefined" ? window : globalThis);
