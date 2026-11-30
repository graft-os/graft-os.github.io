(() => {
  "use strict";

  /* ==========================================================================
     Syntax Highlighter for .graft & Shell
     ========================================================================== */

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightGraft(source) {
    const keywords = new Set([
      "import", "from", "let", "in", "if", "then", "else", "match", "fn",
      "true", "false", "self", "super", "cmd",
    ]);
    const builtins = new Set([
      "compose", "isolate", "sandbox", "shell", "build", "pkgbuild", "home",
      "system", "map", "filter", "any", "all", "foldl", "range", "sort",
      "upper", "lower", "toString", "fromEntries", "mapValues", "optionals",
      "unique", "flatten", "keys", "values", "assert",
    ]);

    return source
      .split("\n")
      .map((line) => {
        let codePart = line;
        let commentPart = "";
        let inStr = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === '"' && line[i - 1] !== "\\") {
            inStr = !inStr;
          } else if (!inStr && ch === "-" && line[i + 1] === "-") {
            codePart = line.slice(0, i);
            commentPart = line.slice(i);
            break;
          }
        }

        const tokenRe =
          /("(?:\\.|[^"\\])*")|\b(Int|Bool|String|Path|Cmd|List|Pkg|Env|App|Shell|Build|System|Home)\b|\b([a-zA-Z_][a-zA-Z0-9_-]*)\b|\b(\d+)\b|(\|>|\+\+|->|&&|\|\||==|!=|<=|>=|&)/g;

        let out = "";
        let lastIndex = 0;
        let match;
        while ((match = tokenRe.exec(codePart)) !== null) {
          if (match.index > lastIndex) {
            out += escapeHtml(codePart.slice(lastIndex, match.index));
          }
          if (match[1]) {
            out += `<span class="tok-str">${escapeHtml(match[1])}</span>`;
          } else if (match[2]) {
            out += `<span class="tok-ty">${escapeHtml(match[2])}</span>`;
          } else if (match[3]) {
            const word = match[3];
            if (keywords.has(word)) {
              out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
            } else if (builtins.has(word)) {
              out += `<span class="tok-fn">${escapeHtml(word)}</span>`;
            } else {
              out += escapeHtml(word);
            }
          } else if (match[4]) {
            out += `<span class="tok-num">${escapeHtml(match[4])}</span>`;
          } else if (match[5]) {
            out += `<span class="tok-op">${escapeHtml(match[5])}</span>`;
          }
          lastIndex = tokenRe.lastIndex;
        }
        if (lastIndex < codePart.length) {
          out += escapeHtml(codePart.slice(lastIndex));
        }
        if (commentPart) {
          out += `<span class="tok-cm">${escapeHtml(commentPart)}</span>`;
        }
        return out;
      })
      .join("\n");
  }

  /* ==========================================================================
     Interactive Data (Grounded in graft README, docs & examples)
     ========================================================================== */

  const HERO_EXAMPLES = {
    "cross-distro": {
      code: `-- Mix Debian 13 (trixie) glibc + isolated Arch CLI tool in ONE shell
import debian from registry.debian { release = "trixie", arch = "x86_64" }
import arch   from registry.arch   { release = "latest", arch = "x86_64" }

let default = shell {
  -- Primary FHS: Debian 13 (trixie) glibc
  env = compose debian.{ bash, coreutils, mawk },

  -- Foreign CLI tool wrapped in an isolated FHS shim (zero patchelf!)
  tools = [
    isolate arch.jq,
  ],

  vars = {
    DEMO_TITLE = "Debian Trixie + Arch jq side-by-side!",
  },
}`,
      cmd: `graft run examples/cross_distro.graft -- sh -c 'echo "{\\"v\\":\\"cross-distro\\"}" | jq -r .v | mawk "{ print toupper(\\$0) }"'`,
      output: [
        `<span class="tok-dim">[check]</span> <span class="tok-ok">ok</span>  Pkg&lt;debian:trixie:x86_64&gt; + App(isolate arch.jq)`,
        `<span class="tok-dim">[solve]</span> debian/trixie (14 pkgs) · arch/latest (3 pkgs) → CAS hit`,
        `<span class="tok-dim">[fhs]</span>   bwrap ro-bind ~/.graft/envs/9a4f1c/rootfs (0 patchelf)`,
        `<span class="tok-ok">CROSS-DISTRO</span>`,
      ],
    },
    override: {
      code: `-- Lazy self-referential open records & unified deep merge (&)
let basePkg = {
  name = "ripgrep",
  version = "14.1.0",
  tag = "\${self.name}-\${self.version}",
  src = {
    repo = "BurntSushi/ripgrep",
    hash = "sha256:old-hash",
    mirror = "https://github.com/\${self.repo} [\${self.hash}]",
  },
  flags = ["--release"],
}

-- Overriding \`version\` automatically recomputes \`self.tag\`!
let updatedPkg = basePkg & {
  version = "15.0.0",
  src.hash = "sha256:new-hash",
  flags = super.flags ++ ["--locked"],
}`,
      cmd: `graft eval examples/override.graft --hashes`,
      output: [
        `<span class="tok-fn">updatedTag</span>    = <span class="tok-str">"ripgrep-15.0.0"</span>`,
        `<span class="tok-fn">updatedMirror</span> = <span class="tok-str">"https://github.com/BurntSushi/ripgrep [sha256:new-hash]"</span>`,
        `<span class="tok-fn">updatedFlags</span>  = [<span class="tok-str">"--release"</span>, <span class="tok-str">"--locked"</span>]`,
        `<span class="tok-dim">[ast-hash]</span> doubleA == doubleB → <span class="tok-ok">#7c3e91b0a4d2</span> (alpha-equivalent)`,
      ],
    },
    "nix-cachyos": {
      code: `-- Borrow binaries from Nix cache & CachyOS without leaving Debian
import debian  from registry.debian  {
  release = "trixie",
  repos = [{
    name = "docker",
    url = "https://download.docker.com/linux/debian",
    suite = "trixie",
    components = ["stable"],
    key = ./keys/docker.asc,
  }],
}
import nix     from registry.nix     { release = "nixos-unstable" }
import cachyos from registry.cachyos { release = "v3" }

let default = shell {
  env   = compose debian.{ bash, coreutils, docker-ce-cli },
  tools = [ isolate nix.ripgrep, isolate cachyos.fastfetch ],
}`,
      cmd: `graft develop examples/nix_and_cachyos.graft -c sh -c 'rg --version; fastfetch --version'`,
      output: [
        `<span class="tok-dim">[verify]</span> docker InRelease gpgv <span class="tok-ok">OK</span> · cache.nixos.org ed25519 <span class="tok-ok">OK</span>`,
        `<span class="tok-dim">[cas]</span>    siphoned nix.ripgrep + cachyos:v3.fastfetch into ~/.graft/objects`,
        `ripgrep 14.1.1 (rev 4649aa9700)`,
        `fastfetch 2.38.0 (x86_64-v3)`,
      ],
    },
    dag: {
      code: `-- Multi-stage Content-Addressed Build DAG with Early-Cutoff Invalidation
import debian from registry.debian { release = "trixie", arch = "x86_64" }

let tc = compose debian.{ bash, coreutils }

let codegen = build {
  name = "codegen",
  toolchain = tc,
  run = cmd "mkdir -p \\"$OUT/bin\\" && printf '#!/bin/sh\\necho Graft DAG\\n' > \\"$OUT/bin/gen\\"",
}

let default = build {
  name = "dag-app",
  main = "dag-app",
  toolchain = tc,
  inputs = [ codegen ], -- hashed by Stage 1's CA output bytes!
  run = cmd "mkdir -p \\"$OUT/bin\\" && gen > \\"$OUT/bin/dag-app\\"",
}`,
      cmd: `graft build examples/build_dag.graft && graft run examples/build_dag.graft`,
      output: [
        `<span class="tok-dim">[stage 1/2]</span> codegen   → ca-out <span class="tok-ty">sha256:4f8b…91e2</span> (rebuilt)`,
        `<span class="tok-dim">[stage 2/2]</span> dag-app   → <span class="tok-ok">early-cutoff cache hit!</span> (identical output hash)`,
        `<span class="tok-dim">[run]</span>       executing /inputs/dag-app/bin/dag-app`,
        `<span class="tok-ok">Graft CA DAG v1 (magic=42)</span>`,
      ],
    },
  };

  const REGISTRIES = {
    debian: {
      provider: "registry.debian",
      title: "Debian 13 (Trixie) + Security & Snapshots",
      abi: "Pkg<debian:trixie:x86_64>",
      summary:
        "Graft's primary binary siphon. Verifies InRelease → Packages.gz/xz SHA256 chains across trixie, trixie-updates, and trixie-security, and supports timestamped snapshot.debian.org pins so graft.lock URLs never vanish after point releases.",
      code: `import debian from registry.debian {
  release = "trixie@20251101T000000Z", -- pinned snapshot.debian.org
  arch = "x86_64",
}

let default = shell {
  env = compose debian.{ bash, coreutils, git, "libstdc++6" },
}`,
      cli: `graft develop debian#jq,curl`,
    },
    arch: {
      provider: "registry.arch",
      title: "Arch Linux + Chaotic-AUR & Archive Pins",
      abi: "Pkg<arch:latest:x86_64>",
      summary:
        "Resolves Arch core, extra, and multilib databases directly, supports Arch Linux Archive date pins (e.g. 2025-11-01), and layers third-party pacman servers like Chaotic-AUR with standard pacman shadowing order.",
      code: `import arch from registry.arch {
  release = "2025-11-01", -- Arch Linux Archive pin
  repos = [{
    name = "chaotic-aur",
    url  = "https://cdn-mirror.chaotic.cx/$repo/$arch",
  }],
}

let cli = isolate arch.neovim`,
      cli: `graft run arch#jq -- --version`,
    },
    nix: {
      provider: "registry.nix",
      title: "Nix Binary Cache — Without Nix Installed",
      abi: "Pkg<nix:nixos-unstable:x86_64>",
      summary:
        "Fetches prebuilt store paths directly from cache.nixos.org using nixpkgs attribute names (including multi-output selectors like jq^man). Every narinfo is verified against cache.nixos.org's ed25519 key and every NAR is checked against its signed NarHash.",
      code: `import nix from registry.nix {
  release = "nixos-unstable",
}

let tools = [
  isolate nix.ripgrep,
  isolate nix."python3Packages.requests",
  isolate nix."jq^man",
]`,
      cli: `graft run nix#ripgrep -- --version`,
    },
    cachyos: {
      provider: "registry.cachyos",
      title: "CachyOS — x86-64-v3 / v4 / znver4 Optimized",
      abi: "Pkg<cachyos:v3:x86_64>",
      summary:
        "First-class registry layering CachyOS's microarchitecture-optimized repositories (v3, v4, znver4, generic) over Arch Linux's base repositories for faster native binaries with zero local compilation.",
      code: `import cachyos from registry.cachyos {
  release = "v3", -- or "v4", "znver4", "generic"
}

let default = shell {
  env = compose cachyos.{ bash, coreutils, fastfetch },
}`,
      cli: `graft run cachyos:v3#fastfetch`,
    },
    ubuntu: {
      provider: "registry.ubuntu",
      title: "Ubuntu LTS + Universe & PPAs",
      abi: "Pkg<ubuntu:noble:x86_64>",
      summary:
        "Supports Ubuntu releases (default noble) across main, restricted, universe, and multiverse with automatic -updates and -security feeds, plus signed third-party apt repositories and PPAs.",
      code: `import ubuntu from registry.ubuntu {
  release = "noble",
  arch = "x86_64",
}

let default = shell {
  env = compose ubuntu.{ bash, coreutils, python3 },
}`,
      cli: `graft info ubuntu#python3`,
    },
    alpine: {
      provider: "registry.alpine",
      title: "Alpine Linux — Lean musl Closures",
      abi: "Pkg<alpine:3.21:x86_64>",
      summary:
        "Siphons minimal APKINDEX packages built against musl libc (3.21 or edge). Because musl and glibc are distinct phantom ABI domains, Graft guarantees they never collide inside one FHS.",
      code: `import alpine from registry.alpine {
  release = "3.21", -- or "edge"
  arch = "x86_64",
}

let mini = compose alpine.{ busybox, jq, curl }`,
      cli: `graft tree alpine#curl`,
    },
    pkgbuild: {
      provider: "pkgbuild { ... } & repos = [...]",
      title: "Vendored AUR PKGBUILDs & Signed Third-Party Repos",
      abi: "Build · makepkg sandbox",
      summary:
        "Vendor AUR or official Arch PKGBUILDs locally so you can review them before building in a hermetic makepkg sandbox resolved from .SRCINFO—or attach gpgv-verified apt repositories like Docker, VS Code, or NVIDIA directly to Debian.",
      code: `import arch from registry.arch {}

-- Vendor first with: graft pkgbuild fetch aur:yay-bin
let yay = pkgbuild {
  src = ./pkgbuilds/yay-bin,
  registry = arch,
  main = "yay",
}`,
      cli: `graft pkgbuild fetch aur:yay-bin && graft build examples/pkgbuild.graft`,
    },
  };

  const ABI_MODES = {
    broken: {
      filename: "examples/type_error.graft",
      typeTag: "Pkg<debian:trixie:x86_64> vs Pkg<arch:latest:x86_64>",
      note: "Checked statically before a single byte is downloaded",
      badgeText: "exit 1",
      badgeClass: "err",
      code: `-- Mixing Debian (glibc) and Arch (different glibc ABI) directly
-- inside \`compose [...]\` is rejected statically by \`graft check\`!

import debian from registry.debian { release = "trixie", arch = "x86_64" }
import arch   from registry.arch   { release = "latest", arch = "x86_64" }

let broken = compose [
  debian.jq,
  arch.gcc,
]`,
      diag: `<span class="tok-err">error[E0201]</span>: incompatible ABI domains in \`compose\`
  <span class="tok-dim">┌─</span> examples/type_error.graft:10:3
  <span class="tok-dim">│</span>
<span class="tok-dim">8 │</span> let broken = compose [
<span class="tok-dim">9 │</span>   debian.jq,    <span class="tok-dim">-- Pkg&lt;debian:trixie:x86_64&gt;</span>
<span class="tok-err">10│   arch.gcc,</span>
  <span class="tok-err">│   ^^^^^^^^ expected Pkg&lt;debian:trixie:x86_64&gt;,</span>
  <span class="tok-err">│            found    Pkg&lt;arch:latest:x86_64&gt;</span>
  <span class="tok-dim">│</span>
  <span class="tok-ok">= help:</span> keep one ABI domain inside \`compose [...]\`, or wrap
          foreign CLI tools with \`isolate arch.jq\` inside \`shell { tools = [...] }\`.`,
    },
    safe: {
      filename: "examples/cross_distro.graft",
      typeTag: "Env<debian:trixie:x86_64> + List<App>",
      note: "Domain-erased App shim isolates foreign loader & libraries cleanly",
      badgeText: "exit 0",
      badgeClass: "ok",
      code: `-- Safe! Debian Trixie primary FHS + domain-erased Arch CLI shim.
-- \`isolate\` wraps the foreign binary in its own private FHS namespace
-- so both run side-by-side in one pipeline with ZERO patchelf.

import debian from registry.debian { release = "trixie", arch = "x86_64" }
import arch   from registry.arch   { release = "latest", arch = "x86_64" }

let working = shell {
  env   = compose debian.{ bash, coreutils, mawk },
  tools = [ isolate arch.jq ],
}`,
      diag: `<span class="tok-ok">ok</span> examples/cross_distro.graft (0 errors, 1.4ms)

  <span class="tok-fn">debian</span>  : Registry&lt;debian:trixie:x86_64&gt;
  <span class="tok-fn">arch</span>    : Registry&lt;arch:latest:x86_64&gt;
  <span class="tok-fn">working</span> : <span class="tok-ty">Shell</span> {
              env   : Env&lt;debian:trixie:x86_64&gt;,
              tools : List&lt;App&gt;,
            }

<span class="tok-dim">✓ Zero ABI collisions · Root binaries only (no transitive tool leaks)</span>`,
    },
  };

  const PIPELINE_STAGES = [
    {
      tag: "Stage 01 · Compiler Frontend",
      title: "Parser, Structural Type Checker & Lazy Open Records",
      desc: "Every .graft file is parsed into a strongly typed AST with phantom ABI domain types, call-site checked unannotated lambdas, and lazy self/super record merging before any network request is made.",
      bullets: [
        "Multi-error diagnostics with human, <code>--format json</code>, and <code>--format github</code> PR annotations.",
        "Unified deep-merge operator <code>&amp;</code> replaces <code>overrideAttrs</code> / <code>finalAttrs</code>.",
        "Unison-style canonical AST hashes ignore comments, whitespace, and local variable renames.",
      ],
      artifact: `.graft source
  ├── Lexer + Recursive-Descent Parser
  ├── Structural Type Checker (Pkg<AbiDomain>)
  ├── Call-site Lambda Verification
  └── Lazy Evaluator (self / super / & / |>)`,
    },
    {
      tag: "Stage 02 · Upstream Siphons",
      title: "Cryptographically Verified Registry Index Siphons",
      desc: "Rather than recompiling upstream packages from scratch, Graft streams and verifies native distribution indices and prebuilt archives across six ecosystems.",
      bullets: [
        "Debian &amp; Ubuntu: <code>InRelease</code> → <code>Packages.gz/xz</code> SHA256 chain + <code>gpgv</code>.",
        "Arch &amp; CachyOS: <code>core</code>/<code>extra</code>/<code>multilib.db</code> + third-party pacman servers.",
        "Alpine <code>APKINDEX</code> &amp; Nix <code>cache.nixos.org</code> ed25519-signed narinfos.",
      ],
      artifact: `Registry Siphons
  ├── Debian/Ubuntu  ──► InRelease + Packages.xz + updates/security
  ├── Arch/CachyOS   ──► core / extra / multilib.db + Chaotic-AUR
  ├── Alpine         ──► APKINDEX.tar.gz (musl)
  └── Nix            ──► Hydra eval + ed25519 narinfo + NAR`,
    },
    {
      tag: "Stage 03 · Dependency Resolution",
      title: "Constraint-Aware Backtracking Solver & graft.lock",
      desc: "Resolves complex distro dependency graphs deterministically, pinning exact archive URLs, source package metadata, and cryptographic hashes into graft.lock.",
      bullets: [
        "Full dpkg version ordering, version intersection, and re-selection.",
        "OR-dependency backtracking on transitive conflicts, versioned <code>Provides</code>, and <code>Conflicts</code>/<code>Breaks</code>.",
        "Records upstream source package + version so <code>graft audit</code> maps CVEs accurately.",
      ],
      artifact: `graft.lock (pinned closure)
  ├── package: jq 1.7.1-3+deb13u1
  │   ├── source: jq (1.7.1-3+deb13u1)
  │   ├── sha256: 9f41e8c3…a02b
  │   └── deps:   [libc6, libjq1, libonig5]
  └── reproducible offline via GRAFT_OFFLINE=1 --locked`,
    },
    {
      tag: "Stage 04 · Storage Layer",
      title: "Kernel-Immutable Content-Addressed Store (~/.graft)",
      desc: "Unpacked package files are deduplicated by content hash with read-only permissions (0444/0555), allowing zero-copy hardlinked rootfs assembly across environments.",
      bullets: [
        "<code>objects/&lt;2hex&gt;/&lt;sha256&gt;-&lt;mode&gt;</code> — file-level deduplicated immutable blobs.",
        "<code>envs/&lt;env-sha256&gt;/rootfs/</code> — zero-copy hardlinked virtual FHS.",
        "<code>builds/&lt;input-hash&gt;/out/</code> — hermetic build cache keyed by CA output hashes.",
      ],
      artifact: `~/.graft/
  ├── objects/a4/a49c21…e9-0555   (immutable blob)
  ├── packages/<pkg-sha256>/      (unpacked archive)
  ├── envs/<env-sha256>/rootfs/   (hardlinked FHS)
  └── builds/<input-hash>/out/    (CA build output)`,
    },
    {
      tag: "Stage 05 · Execution Runtime",
      title: "Zero-Patch FHS Sandbox & Clean Binary Shims",
      desc: "Environments mount their immutable rootfs read-only with isolated tmpfs /tmp and /dev, binding $PWD at /work—so upstream ELFs execute untouched without a single patchelf call.",
      bullets: [
        "Prefers <code>bwrap</code> (user + mount namespaces), falling back to <code>unshare</code> or direct <code>ld-linux</code>/<code>ld-musl</code>.",
        "Hermetic builds disable network by default (opt-in via <code>network = true</code>).",
        "<code>isolate(...)</code> exposes only root package binaries (ELFs, symlinks, <code>#!</code> scripts).",
      ],
      artifact: `Zero-Patch FHS Runtime
  1. bwrap   ──► ro-bind rootfs + tmpfs /tmp,/dev + bind $PWD:/work
  2. unshare ──► Linux user+mount namespace fallback
  3. loader  ──► direct ld-linux.so / ld-musl.so invocation`,
    },
  ];

  const LANG_TABS = {
    types: () => `
      <table class="ref-table">
        <thead>
          <tr><th>Type</th><th>Literals &amp; Producers</th></tr>
        </thead>
        <tbody>
          <tr><td>Int / Bool</td><td><code>42</code>, <code>-7</code> (64-bit checked overflow), <code>true</code>, <code>false</code></td></tr>
          <tr><td>String / Path</td><td><code>"text \${expr}"</code>, dedented raw <code>"""..."""</code>, relative paths <code>./src</code></td></tr>
          <tr><td>Cmd</td><td><code>cmd "make -C \${src}"</code> — command template tracking referenced packages</td></tr>
          <tr><td>List&lt;T&gt;</td><td><code>[1, 2, 3]</code> — homogeneous, statically typed lists</td></tr>
          <tr><td>{ a: T, .. }</td><td>Lazy open records with nested dot shorthand <code>{ b.c = 2 }</code> and deep merge <code>&amp;</code></td></tr>
          <tr><td>fn(A, B) -&gt; C</td><td><code>\\x, y -&gt; x + y</code> or annotated <code>fn(x: Int) -&gt; x * 2</code> (call-site checked)</td></tr>
          <tr><td>Pkg&lt;Domain&gt;</td><td><code>debian.jq</code>, <code>debian."libstdc++6"</code> — tagged with registry ABI domain</td></tr>
          <tr><td>Env&lt;Domain&gt;</td><td><code>compose debian.{ bash, jq }</code> — rejects cross-ABI composition at compile time</td></tr>
          <tr><td>App</td><td><code>isolate arch.neovim</code> (CLI shim) or <code>sandbox arch.firefox</code> (FHS app)</td></tr>
          <tr><td>Shell / Build</td><td><code>shell { ... }</code>, <code>build { ... }</code>, <code>pkgbuild { ... }</code>, <code>home { ... }</code>, <code>system { ... }</code></td></tr>
        </tbody>
      </table>
    `,
    pipelines: () => `
      <div class="ref-grid">
        <div>
          <pre class="code-block compact"><code>${highlightGraft(`-- Data-last pipelines (x |> f(a) == f(a, x))
let tools = ["jq", "curl", "git", "bat"]
  |> filter(\\t -> t != "bat")
  |> map(\\t -> upper t)
  |> sort

-- Generate records from data (like Nix listToAttrs)
let gettys = range(1, 4)
  |> map(\\n -> {
    name = "getty-tty\${toString n}",
    value = { exec = cmd "agetty tty\${toString n}" },
  })
  |> fromEntries`)}</code></pre>
        </div>
        <div>
          <pre class="code-block compact"><code>${highlightGraft(`-- Pattern matching, conditionals & local bindings
let classify = fn(n: Int) -> match n {
  0 -> "zero",
  1 -> "one",
  x -> if x > 10 then "many" else "few: \${toString x}",
}

-- Map over record values preserving keys
let ports = { http = 80, https = 443 }
let labels = ports
  |> mapValues(\\name, port -> "\${name}:\${toString port}")`)}</code></pre>
        </div>
      </div>
    `,
    builtins: () => `
      <div class="ref-grid">
        <div class="ref-group">
          <h4>Lists</h4>
          <div class="chip-list">
            ${["map", "filter", "any", "all", "foldl", "range", "len", "head", "tail", "sort", "reverse", "unique", "flatten", "contains", "optionals"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
        <div class="ref-group">
          <h4>Records</h4>
          <div class="chip-list">
            ${["keys", "values", "has", "getOr", "mapValues", "fromEntries", "r.{ a, b }", "a & b", "self", "super"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
        <div class="ref-group">
          <h4>Strings &amp; Assertions</h4>
          <div class="chip-list">
            ${["toString", "split", "join", "replace", "trim", "upper", "lower", "startsWith", "endsWith", "assert"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
        <div class="ref-group">
          <h4>Package &amp; Sandbox Builtins</h4>
          <div class="chip-list">
            ${["compose", "isolate", "sandbox", "shell", "build", "pkgbuild", "home", "system"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
      </div>
    `,
    cli: () => `
      <table class="ref-table">
        <thead>
          <tr><th>Command</th><th>Purpose</th></tr>
        </thead>
        <tbody>
          <tr><td>graft check [--format human|json|github]</td><td>Report every syntax or type error per file; supports GitHub PR annotations</td></tr>
          <tr><td>graft fmt [--check | --diff | -]</td><td>Comment-preserving formatter verified to round-trip to the identical AST</td></tr>
          <tr><td>graft eval [--hashes]</td><td>Evaluate expressions and inspect Unison-style canonical AST hashes</td></tr>
          <tr><td>graft repl [file.graft]</td><td>Interactive evaluator with <code>:t expr</code>, <code>:env</code>, <code>:load</code>, <code>:reset</code></td></tr>
          <tr><td>graft run / graft develop</td><td>Ad-hoc execution (<code>debian#jq</code>) or declarative dev shells with hooks &amp; toolchains</td></tr>
          <tr><td>graft build [-o result]</td><td>Hermetic CA builds &amp; multi-stage DAGs with early-cutoff caching</td></tr>
          <tr><td>graft audit [graft.lock]</td><td>Exact source-package CVE audits via OSV &amp; Arch Security Tracker</td></tr>
          <tr><td>graft tree &lt;pkg&gt; --why &lt;dep&gt;</td><td>Explain why any transitive dependency entered your closure</td></tr>
          <tr><td>graft profile / gc / store verify</td><td>Atomic generations, diffs, rollbacks, GC pruning, and CAS integrity repair</td></tr>
        </tbody>
      </table>
    `,
  };

  /* ==========================================================================
     UI Helpers (Toast & Copy)
     ========================================================================== */

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied to clipboard");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("Copied to clipboard");
    }
  }

  /* ==========================================================================
     Interactive Widgets
     ========================================================================== */

  function initHeroWorkbench() {
    const codeEl = document.getElementById("hero-code");
    const cmdEl = document.getElementById("hero-term-cmd");
    const outEl = document.getElementById("hero-term-out");
    const copyBtn = document.getElementById("hero-copy-btn");
    const replayBtn = document.getElementById("run-sim-btn");
    const tabs = document.querySelectorAll(".workbench-tabs .tab-btn");

    if (!codeEl || !cmdEl || !outEl) return;

    let currentKey = "cross-distro";
    let lineTimers = [];

    function renderTerminal(lines, animate) {
      lineTimers.forEach(clearTimeout);
      lineTimers = [];
      if (!animate) {
        outEl.innerHTML = lines.join("\n");
        return;
      }
      outEl.innerHTML = "";
      lines.forEach((line, idx) => {
        const t = setTimeout(() => {
          outEl.innerHTML += (idx > 0 ? "\n" : "") + line;
        }, idx * 140);
        lineTimers.push(t);
      });
    }

    function selectExample(key, animate = true) {
      const ex = HERO_EXAMPLES[key];
      if (!ex) return;
      currentKey = key;
      tabs.forEach((btn) => {
        const active = btn.dataset.example === key;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      codeEl.innerHTML = highlightGraft(ex.code);
      cmdEl.textContent = ex.cmd;
      renderTerminal(ex.output, animate);
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => selectExample(btn.dataset.example, true));
    });

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        renderTerminal(HERO_EXAMPLES[currentKey].output, true);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        copyText(HERO_EXAMPLES[currentKey].code);
      });
    }

    selectExample("cross-distro", false);
  }

  function initRegistries() {
    const cards = document.querySelectorAll(".registry-card");
    const providerEl = document.getElementById("reg-detail-provider");
    const titleEl = document.getElementById("reg-detail-title");
    const abiEl = document.getElementById("reg-detail-abi");
    const summaryEl = document.getElementById("reg-detail-summary");
    const codeEl = document.getElementById("reg-detail-code");
    const cliEl = document.getElementById("reg-detail-cli");
    const copyCliBtn = document.getElementById("reg-copy-cli");

    if (!providerEl || !codeEl) return;

    let currentCli = "";

    function selectRegistry(key) {
      const reg = REGISTRIES[key];
      if (!reg) return;
      cards.forEach((c) => {
        const active = c.dataset.registry === key;
        c.classList.toggle("active", active);
        c.setAttribute("aria-selected", String(active));
      });
      providerEl.textContent = reg.provider;
      titleEl.textContent = reg.title;
      abiEl.textContent = reg.abi;
      summaryEl.textContent = reg.summary;
      codeEl.innerHTML = highlightGraft(reg.code);
      cliEl.textContent = reg.cli;
      currentCli = reg.cli;
    }

    cards.forEach((c) => {
      c.addEventListener("click", () => selectRegistry(c.dataset.registry));
    });

    if (copyCliBtn) {
      copyCliBtn.addEventListener("click", () => copyText(currentCli));
    }

    // Wire floating ecosystem orbs to jump smoothly to #registries and activate the tab
    document.querySelectorAll("[data-jump-registry]").forEach((orb) => {
      orb.addEventListener("click", () => {
        const key = orb.dataset.jumpRegistry;
        selectRegistry(key);
        const target = document.getElementById("registries");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    selectRegistry("debian");
  }

  function initAbiDemo() {
    const btnBroken = document.getElementById("abi-btn-broken");
    const btnSafe = document.getElementById("abi-btn-safe");
    const fileEl = document.getElementById("abi-filename");
    const typeEl = document.getElementById("abi-type-tag");
    const noteEl = document.getElementById("abi-note");
    const badgeEl = document.getElementById("abi-diag-badge");
    const codeEl = document.getElementById("abi-code");
    const diagEl = document.getElementById("abi-diag");

    if (!btnBroken || !btnSafe) return;

    function setMode(mode) {
      const data = ABI_MODES[mode];
      const isBroken = mode === "broken";
      btnBroken.classList.toggle("active", isBroken);
      btnBroken.setAttribute("aria-selected", String(isBroken));
      btnSafe.classList.toggle("active", !isBroken);
      btnSafe.setAttribute("aria-selected", String(!isBroken));

      fileEl.textContent = data.filename;
      typeEl.textContent = data.typeTag;
      noteEl.textContent = data.note;
      badgeEl.textContent = data.badgeText;
      badgeEl.className = `diag-badge ${data.badgeClass}`;
      codeEl.innerHTML = highlightGraft(data.code);
      diagEl.innerHTML = data.diag;
    }

    btnBroken.addEventListener("click", () => setMode("broken"));
    btnSafe.addEventListener("click", () => setMode("safe"));
    setMode("broken");
  }

  function initPipeline() {
    const steps = document.querySelectorAll(".pipe-step");
    const tagEl = document.getElementById("stage-tag");
    const titleEl = document.getElementById("stage-title");
    const descEl = document.getElementById("stage-desc");
    const bulletsEl = document.getElementById("stage-bullets");
    const artifactEl = document.getElementById("stage-artifact");

    if (!steps.length || !tagEl) return;

    function selectStage(idx) {
      const stage = PIPELINE_STAGES[idx];
      if (!stage) return;
      steps.forEach((s, i) => s.classList.toggle("active", i === idx));
      tagEl.textContent = stage.tag;
      titleEl.textContent = stage.title;
      descEl.textContent = stage.desc;
      bulletsEl.innerHTML = stage.bullets.map((b) => `<li>${b}</li>`).join("");
      artifactEl.textContent = stage.artifact;
    }

    steps.forEach((s) => {
      s.addEventListener("click", () => selectStage(Number(s.dataset.stage)));
    });
    selectStage(0);
  }

  function initLangTabs() {
    const tabs = document.querySelectorAll(".lang-tab");
    const panel = document.getElementById("lang-panel");

    if (!tabs.length || !panel) return;

    function selectTab(key) {
      const render = LANG_TABS[key];
      if (!render) return;
      tabs.forEach((t) => {
        const active = t.dataset.lang === key;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panel.innerHTML = render();
    }

    tabs.forEach((t) => t.addEventListener("click", () => selectTab(t.dataset.lang)));
    selectTab("types");
  }

  function initCopyAndNav() {
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copy));
    });

    const header = document.getElementById("top");
    if (header) {
      const onScroll = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const open = !mobileNav.hidden;
        mobileNav.hidden = open;
        menuBtn.setAttribute("aria-expanded", String(!open));
      });
      mobileNav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          mobileNav.hidden = true;
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ==========================================================================
     Scroll Reveals & Subtle Showcase Stage Scale-In
     ========================================================================== */

  function initScrollChoreography() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveals = document.querySelectorAll(".reveal");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    reveals.forEach((el) => io.observe(el));

    // Gentle scroll-linked scale expansion on the hero dark showcase frame
    const stage = document.getElementById("showcase-stage");
    if (stage) {
      let ticking = false;
      const updateStage = () => {
        ticking = false;
        const rect = stage.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.65)));
        const scale = 0.968 + progress * 0.032;
        stage.style.transform = `scale(${scale.toFixed(4)})`;
      };
      const scheduleStage = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateStage);
        }
      };
      window.addEventListener("scroll", scheduleStage, { passive: true });
      window.addEventListener("resize", scheduleStage, { passive: true });
      updateStage();
    }
  }

  /* ==========================================================================
     Theme Manager (Light Default like antigravity.google + Dark Toggle)
     ========================================================================== */

  function getActiveTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function initTheme() {
    const toggleBtn = document.getElementById("theme-toggle");
    let transitionTimer = null;

    function syncButton(theme) {
      if (!toggleBtn) return;
      const isDark = theme === "dark";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      toggleBtn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    }

    function applyTheme(theme, { persist = false, animate = false, announce = false } = {}) {
      if (animate) {
        document.documentElement.classList.add("theme-transitioning");
        clearTimeout(transitionTimer);
        transitionTimer = setTimeout(() => {
          document.documentElement.classList.remove("theme-transitioning");
        }, 320);
      }

      document.documentElement.setAttribute("data-theme", theme);
      syncButton(theme);

      if (persist) {
        try {
          localStorage.setItem("graft-theme", theme);
        } catch {
          // Ignore storage restrictions
        }
      }

      window.dispatchEvent(new CustomEvent("graft:themechange", { detail: { theme } }));
      if (announce) {
        showToast(theme === "dark" ? "Dark mode enabled" : "Light mode enabled");
      }
    }

    syncButton(getActiveTheme());

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const next = getActiveTheme() === "dark" ? "light" : "dark";
        applyTheme(next, { persist: true, animate: true, announce: true });
      });
    }
  }

  /* ==========================================================================
     Antigravity Signature Particle Ring & Micro-Dash Field
     Inspired directly by antigravity.google's floating orbital dashes & halo
     ========================================================================== */

  const LIGHT_COLORS = [
    "66, 133, 244",  // Google / Cobalt Blue
    "66, 133, 244",  // Weighted blue
    "99, 102, 241",  // Indigo
    "234, 67, 53",   // Debian / Google Rose
    "245, 158, 11",  // Amber
    "52, 168, 83",   // Emerald
    "6, 182, 212",   // Arch / Cachy Cyan
  ];

  const DARK_COLORS = [
    "96, 165, 250",  // Luminous Blue
    "129, 140, 248", // Indigo
    "251, 113, 133", // Rose
    "251, 191, 36",  // Amber
    "52, 211, 153",  // Emerald
    "56, 189, 248",  // Cyan
  ];

  class AntigravityField {
    constructor(canvas, container, { forceDark = false, density = 1, clearCenter = true } = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.container = container;
      this.forceDark = forceDark;
      this.density = density;
      this.clearCenter = clearCenter;

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.particles = [];
      this.pulses = [];
      this.pointer = {
        x: 0,
        y: 0,
        sx: 0,
        sy: 0,
        active: false,
        strength: 0,
      };

      this.visible = true;
      this.enabled = true;
      this.rafId = null;
      this.lastTime = performance.now();
      this.time = 0;

      this.bindEvents();
      this.resize();
    }

    isDarkMode() {
      return this.forceDark || getActiveTheme() === "dark";
    }

    getPalette() {
      return this.isDarkMode() ? DARK_COLORS : LIGHT_COLORS;
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      this.width = Math.max(1, Math.floor(rect.width));
      this.height = Math.max(1, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.seedParticles();
      if (!this.enabled) {
        this.drawStaticFrame();
      }
    }

    seedParticles() {
      const palette = this.getPalette();
      const area = this.width * this.height;
      const baseCount = Math.floor((area / 3600) * this.density);
      const count = Math.max(70, Math.min(290, baseCount));

      const cx = this.width * 0.5;
      const cy = this.height * 0.48;
      const rx = Math.max(240, this.width * 0.46);
      const ry = Math.max(190, this.height * 0.46);

      this.particles.length = 0;

      for (let i = 0; i < count; i++) {
        // Distribute organically in a wide elliptical antigravity halo framing the text
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        let radial;
        if (this.clearCenter) {
          // Bias toward an airy outer constellation halo while allowing sparse drift near edges
          radial = 0.56 + Math.pow(Math.random(), 0.72) * 0.68;
        } else {
          radial = 0.3 + Math.random() * 0.85;
        }

        const hx = cx + Math.cos(angle) * rx * radial + (Math.random() - 0.5) * 44;
        const hy = cy + Math.sin(angle) * ry * radial + (Math.random() - 0.5) * 44;
        const isDash = Math.random() < 0.78;
        const tangent = angle + Math.PI * 0.5;

        this.particles.push({
          hx,
          hy,
          x: hx,
          y: hy,
          vx: 0,
          vy: 0,
          angle: tangent + (Math.random() - 0.5) * 0.7,
          baseAngle: tangent,
          length: isDash ? 4.5 + Math.random() * 6.5 : 0,
          size: isDash ? 1.85 + Math.random() * 0.85 : 1.7 + Math.random() * 1.4,
          isDash,
          colorIdx: i % palette.length,
          phase: Math.random() * Math.PI * 2,
          freqX: 0.35 + Math.random() * 0.45,
          freqY: 0.3 + Math.random() * 0.45,
          amp: 6 + Math.random() * 14,
          baseAlpha: 0.34 + Math.random() * 0.46,
        });
      }
    }

    bindEvents() {
      this.onPointerMove = (e) => {
        if (e.pointerType === "touch") return;
        const rect = this.container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const inside = x >= -40 && x <= rect.width + 40 && y >= -40 && y <= rect.height + 40;

        if (inside) {
          if (!this.pointer.active) {
            this.pointer.sx = x;
            this.pointer.sy = y;
          }
          this.pointer.x = x;
          this.pointer.y = y;
          this.pointer.active = true;
        } else {
          this.pointer.active = false;
        }
      };

      this.onPointerDown = (e) => {
        if (e.pointerType === "touch" || !this.enabled) return;
        const rect = this.container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
          this.pulses.push({ x, y, r: 16, maxR: 260, life: 1 });
        }
      };

      this.onPointerLeave = () => {
        this.pointer.active = false;
      };

      window.addEventListener("pointermove", this.onPointerMove, { passive: true });
      window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
      document.addEventListener("pointerleave", this.onPointerLeave);

      if ("ResizeObserver" in window) {
        this.ro = new ResizeObserver(() => this.resize());
        this.ro.observe(this.container);
      } else {
        window.addEventListener("resize", () => this.resize());
      }

      if ("IntersectionObserver" in window) {
        this.io = new IntersectionObserver(
          (entries) => {
            this.visible = entries[0]?.isIntersecting ?? true;
            if (this.visible && this.enabled && !document.hidden) {
              this.start();
            } else {
              this.stop();
            }
          },
          { threshold: 0.02 }
        );
        this.io.observe(this.container);
      }
    }

    setEnabled(enabled) {
      this.enabled = enabled;
      if (enabled && this.visible && !document.hidden) {
        this.start();
      } else {
        this.stop();
        this.drawStaticFrame();
      }
    }

    start() {
      if (this.rafId !== null || !this.enabled || !this.visible || document.hidden) return;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((now) => this.loop(now));
    }

    stop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    drawStaticFrame() {
      const ctx = this.ctx;
      const palette = this.getPalette();
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.lineCap = "round";

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const rgb = palette[p.colorIdx % palette.length];
        const alpha = p.baseAlpha * (this.isDarkMode() ? 0.65 : 0.55);
        this.drawParticle(ctx, p.hx, p.hy, p.baseAngle, p, rgb, alpha);
      }
    }

    drawParticle(ctx, x, y, angle, p, rgb, alpha) {
      if (p.isDash) {
        const half = p.length * 0.5;
        const dx = Math.cos(angle) * half;
        const dy = Math.sin(angle) * half;
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, p.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    loop(now) {
      this.rafId = null;
      if (!this.enabled || !this.visible || document.hidden) return;
      this.rafId = requestAnimationFrame((t) => this.loop(t));

      const dt = Math.min(Math.max((now - this.lastTime) / 1000, 0.001), 0.045);
      this.lastTime = now;
      this.time += dt;

      const ctx = this.ctx;
      const palette = this.getPalette();
      const dark = this.isDarkMode();

      // Smooth cursor halo anchor
      const ease = 1 - Math.exp(-10 * dt);
      this.pointer.sx += (this.pointer.x - this.pointer.sx) * ease;
      this.pointer.sy += (this.pointer.y - this.pointer.sy) * ease;
      const targetStrength = this.pointer.active ? 1 : 0;
      this.pointer.strength += (targetStrength - this.pointer.strength) * (1 - Math.exp(-7 * dt));

      ctx.clearRect(0, 0, this.width, this.height);
      ctx.lineCap = "round";

      // Update click pulses
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const w = this.pulses[i];
        w.life -= 1.65 * dt;
        if (w.life <= 0) {
          this.pulses.splice(i, 1);
          continue;
        }
        w.r = 16 + (w.maxR - 16) * (1 - Math.pow(w.life, 3));
      }

      const ringRadius = 108;
      const influenceRadius = 265;
      const springK = 5.4;
      const damping = Math.exp(-5.8 * dt);

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];

        // Organic zero-gravity breathing position
        const floatX = p.hx + Math.cos(this.time * p.freqX + p.phase) * p.amp;
        const floatY = p.hy + Math.sin(this.time * p.freqY + p.phase * 1.3) * p.amp;

        let tx = floatX;
        let ty = floatY;
        let targetAngle = p.baseAngle + Math.sin(this.time * 0.7 + p.phase) * 0.35;
        let boost = 0;

        // Signature Antigravity Cursor Halo Ring:
        // Nearby particles curve smoothly into a luminous orbital ring around the cursor
        if (this.pointer.strength > 0.01) {
          const dx = p.x - this.pointer.sx;
          const dy = p.y - this.pointer.sy;
          const dist = Math.hypot(dx, dy) || 0.001;

          if (dist < influenceRadius) {
            const norm = 1 - dist / influenceRadius;
            const ringPull = Math.pow(norm, 1.35) * this.pointer.strength;
            const nx = dx / dist;
            const ny = dy / dist;

            // Pull particles onto the orbital ring radius around cursor
            const desiredDist = ringRadius + Math.sin(this.time * 1.6 + p.phase) * 14;
            const radialDelta = desiredDist - dist;

            // Gentle tangential swirl along the ring
            const swirl = 18 * ringPull;
            tx += (nx * radialDelta * 0.78 - ny * swirl) * ringPull;
            ty += (ny * radialDelta * 0.78 + nx * swirl) * ringPull;

            // Orient dashes tangentially around the cursor halo
            const ringTangent = Math.atan2(dy, dx) + Math.PI * 0.5;
            targetAngle = targetAngle + Math.sin(ringTangent - targetAngle) * ringPull * 1.2;
            boost = ringPull;
          }
        }

        // Click pulse shockwave impulse
        for (let k = 0; k < this.pulses.length; k++) {
          const w = this.pulses[k];
          const dx = p.x - w.x;
          const dy = p.y - w.y;
          const dist = Math.hypot(dx, dy) || 1;
          const band = Math.abs(dist - w.r);
          if (band < 48) {
            const push = (1 - band / 48) * w.life * 260;
            p.vx += (dx / dist) * push * dt;
            p.vy += (dy / dist) * push * dt;
            boost = Math.max(boost, (1 - band / 48) * w.life);
          }
        }

        // Spring-damped integration
        p.vx += (tx - p.x) * springK * dt;
        p.vy += (ty - p.y) * springK * dt;
        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx;
        p.y += p.vy;

        // Smooth angular interpolation
        const angleDiff = Math.atan2(Math.sin(targetAngle - p.angle), Math.cos(targetAngle - p.angle));
        p.angle += angleDiff * Math.min(1, 8 * dt);

        // Keep central hero text ultra-legible while highlighting outer & cursor halo
        let centerFade = 1;
        if (this.clearCenter) {
          const cdx = (p.x - this.width * 0.5) / (this.width * 0.34);
          const cdy = (p.y - this.height * 0.48) / (this.height * 0.36);
          const cDist = Math.hypot(cdx, cdy);
          if (cDist < 1) {
            centerFade = Math.max(0.14, Math.pow(cDist, 1.8));
          }
        }

        const rgb = palette[p.colorIdx % palette.length];
        const baseA = dark ? p.baseAlpha * 0.85 : p.baseAlpha * 0.78;
        const alpha = Math.min(0.95, baseA * Math.max(centerFade, boost * 0.9) + boost * 0.28);

        this.drawParticle(ctx, p.x, p.y, p.angle, p, rgb, alpha);
      }
    }
  }

  function initAntigravityFields() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fxToggle = document.getElementById("fx-toggle");

    let motionEnabled = !reducedMotion;
    try {
      const saved = localStorage.getItem("graft-fx");
      if (saved === "on") motionEnabled = true;
      else if (saved === "off") motionEnabled = false;
    } catch {
      // Ignore storage restrictions
    }

    const fields = [];
    const heroCanvas = document.getElementById("ag-hero-canvas");
    const heroSection = document.getElementById("hero");
    if (heroCanvas && heroSection) {
      fields.push(new AntigravityField(heroCanvas, heroSection, { forceDark: false, density: 1, clearCenter: true }));
    }

    const ctaCanvas = document.getElementById("ag-cta-canvas");
    const ctaBanner = document.getElementById("cta-banner");
    if (ctaCanvas && ctaBanner) {
      fields.push(new AntigravityField(ctaCanvas, ctaBanner, { forceDark: true, density: 0.85, clearCenter: true }));
    }

    function applyMotionState() {
      document.body.classList.toggle("motion-paused", !motionEnabled);
      if (fxToggle) {
        fxToggle.setAttribute("aria-pressed", String(motionEnabled));
      }
      fields.forEach((f) => f.setEnabled(motionEnabled));
    }

    applyMotionState();

    if (fxToggle) {
      fxToggle.addEventListener("click", () => {
        motionEnabled = !motionEnabled;
        try {
          localStorage.setItem("graft-fx", motionEnabled ? "on" : "off");
        } catch {
          // Ignore storage restrictions
        }
        applyMotionState();
        showToast(motionEnabled ? "Antigravity motion enabled" : "Antigravity motion paused");
      });
    }

    document.addEventListener("visibilitychange", () => {
      fields.forEach((f) => {
        if (document.hidden) f.stop();
        else if (motionEnabled && f.visible) f.start();
      });
    });

    window.addEventListener("graft:themechange", () => {
      if (!motionEnabled) {
        fields.forEach((f) => f.drawStaticFrame());
      }
    });
  }

  /* ==========================================================================
     Bootstrap
     ========================================================================== */

  initTheme();
  initHeroWorkbench();
  initRegistries();
  initAbiDemo();
  initPipeline();
  initLangTabs();
  initCopyAndNav();
  initScrollChoreography();
  initAntigravityFields();
})();
