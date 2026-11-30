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
        // Split inline comments starting with --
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
     Interactive Data (Grounded in ../graft README, docs & examples)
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
          <tr><td>graft audit [graft.lock]</td><td>Source-package CVE audits via OSV &amp; Arch Security Tracker</td></tr>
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
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      const previousFocus = document.activeElement;
      const field = document.createElement("textarea");
      field.value = text;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        // Report failure rather than falsely claiming a copy.
      } finally {
        field.remove();
        previousFocus?.focus();
      }
    }
    const korean = document.documentElement.lang === "ko";
    showToast(copied
      ? (korean ? "클립보드에 복사했어요" : "Copied to clipboard")
      : (korean ? "복사하지 못했어요. 명령을 직접 선택해 복사해 주세요." : "Could not copy. Select the command to copy it."));
  }

  /* ==========================================================================
     Interactive Widgets Initialization
     ========================================================================== */

  function initHeroWorkbench() {
    const codeEl = document.getElementById("hero-code");
    const cmdEl = document.getElementById("hero-term-cmd");
    const outEl = document.getElementById("hero-term-out");
    const copyBtn = document.getElementById("hero-copy-btn");
    const replayBtn = document.getElementById("run-sim-btn");
    const panel = document.getElementById("example-panel");
    const tabs = [...document.querySelectorAll(".workbench-tabs .tab-btn")];
    document.getElementById("hero-terminal").hidden = false;

    let currentKey = "cross-distro";
    let lineTimers = [];

    function renderTerminal(lines, animate) {
      lineTimers.forEach(clearTimeout);
      lineTimers = [];
      if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
        btn.tabIndex = active ? 0 : -1;
        if (active) panel.setAttribute("aria-labelledby", btn.id);
      });
      codeEl.innerHTML = highlightGraft(ex.code);
      cmdEl.textContent = ex.cmd;
      renderTerminal(ex.output, animate);
    }

    tabs.forEach((btn, index) => {
      btn.addEventListener("click", () => selectExample(btn.dataset.example));
      btn.addEventListener("keydown", (event) => {
        const n = tabs.length;
        const next = { ArrowLeft: (index - 1 + n) % n, ArrowRight: (index + 1) % n,
          Home: 0, End: n - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        selectExample(tabs[next].dataset.example, false);
        tabs[next].focus();
      });
    });

    replayBtn.addEventListener("click", () => {
      renderTerminal(HERO_EXAMPLES[currentKey].output, true);
    });

    copyBtn.addEventListener("click", () => {
      copyText(HERO_EXAMPLES[currentKey].code);
    });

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

    copyCliBtn.addEventListener("click", () => copyText(currentCli));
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

  function initCopyButtonsAndMobileNav() {
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copy));
    });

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
     Theme Manager (Light / Dark with System Sync & Persistence)
     ========================================================================== */

  function getActiveTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function initTheme() {
    const toggleBtn = document.getElementById("theme-toggle");
    const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    let transitionTimer = null;

    function syncButton(theme) {
      if (!toggleBtn) return;
      const isDark = theme === "dark";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      toggleBtn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
      toggleBtn.setAttribute("data-cursor", isDark ? "LIGHT" : "DARK");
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

    if (media && typeof media.addEventListener === "function") {
      media.addEventListener("change", (e) => {
        try {
          if (localStorage.getItem("graft-theme")) return;
        } catch {
          // Ignore storage restrictions
        }
        applyTheme(e.matches ? "dark" : "light", { persist: false, animate: true });
      });
    }
  }

  /* ==========================================================================
     Mouse-Following Effects Suite:
     1. Zero-lag dot + dt-normalized spring-damper reticle with orbital ticks
     2. Adaptive tinting (distro colors, semantic states, code text-mode fade)
     3. Theme-aware Graft Node-Graph Canvas + curved filaments + siphon packets
     4. Smooth quadratic comet ribbon + node-repelling click shockwaves
     5. Spring-smoothed magnetic CTAs + scroll-aware card spotlights
     ========================================================================== */

  function hexToRgbTuple(hex) {
    if (!hex) return null;
    const cleaned = hex.trim().replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  function initMouseEffects() {
    const canvas = document.getElementById("graft-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const ambient = document.getElementById("cursor-ambient");
    const ring = document.getElementById("cursor-ring");
    const dot = document.getElementById("cursor-dot");
    const labelEl = document.getElementById("cursor-label");
    const fxToggle = document.getElementById("fx-toggle");

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (finePointer) {
      document.body.classList.add("has-fine-pointer");
    }

    let fxEnabled = !reducedMotion;
    try {
      const savedFx = localStorage.getItem("graft-fx");
      if (savedFx === "on") fxEnabled = true;
      else if (savedFx === "off") fxEnabled = false;
    } catch {
      // Ignore storage restrictions
    }

    const PALETTES = {
      light: {
        accent: "37, 99, 235",
        fast: "79, 70, 229",
        link: "37, 99, 235",
        linkAlpha: 0.14,
        filamentAlpha: 0.44,
        nodeBaseAlpha: 0.25,
        nodeNearAlpha: 0.68,
        trailAlpha: 0.36,
        halo: false,
        nodes: [
          "37, 99, 235",  // Cobalt blue (weighted)
          "37, 99, 235",  // Cobalt blue
          "79, 70, 229",  // Indigo
          "2, 132, 199",  // Sky blue
          "71, 85, 105",  // Slate ink
          "225, 29, 72",  // Debian rose
          "217, 119, 6",  // Rust amber
        ],
      },
      dark: {
        accent: "96, 165, 250",
        fast: "129, 140, 248",
        link: "96, 165, 250",
        linkAlpha: 0.19,
        filamentAlpha: 0.56,
        nodeBaseAlpha: 0.32,
        nodeNearAlpha: 0.68,
        trailAlpha: 0.44,
        halo: true,
        nodes: [
          "96, 165, 250",  // Luminous cobalt (weighted)
          "56, 189, 248",  // Electric sky
          "129, 140, 248", // Soft indigo
          "52, 211, 153",  // Emerald
          "148, 163, 184", // Silver slate
          "251, 113, 133", // Debian rose
          "251, 191, 36",  // Rust amber
        ],
      },
    };

    let palette = PALETTES[getActiveTheme()];

    // Pointer & spring states
    const pointer = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.35,
      vx: 0,
      vy: 0,
      active: false,
      pressed: false,
    };

    const ringState = {
      x: pointer.x,
      y: pointer.y,
      vx: 0,
      vy: 0,
      stretch: 1,
      angle: 0,
    };

    const smoothAmbient = { x: pointer.x, y: pointer.y };

    let activeTintHex = null;
    let activeTintRgb = null;
    let activeMagneticEl = null;
    let spotlightsDirty = false;
    let hoverDirty = false;

    // Canvas sizing & Graft ecosystem nodes
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const nodes = [];
    const trail = [];
    const sparks = [];
    const shockwaves = [];

    function syncNodeColors() {
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].color = palette.nodes[i % palette.nodes.length];
      }
    }

    function createNodes() {
      nodes.length = 0;
      const count = Math.max(26, Math.min(56, Math.floor((width * height) / 27000)));
      for (let i = 0; i < count; i++) {
        const baseVx = (Math.random() - 0.5) * 24;
        const baseVy = (Math.random() - 0.5) * 24;
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          r: 1.7 + Math.random() * 2.1,
          color: palette.nodes[i % palette.nodes.length],
          phase: Math.random() * Math.PI * 2,
          packetPhase: Math.random(),
          packetSpeed: 0.45 + Math.random() * 0.4,
        });
      }
    }

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("graft:themechange", (e) => {
      const theme = e.detail && e.detail.theme === "dark" ? "dark" : "light";
      palette = PALETTES[theme];
      syncNodeColors();
      if (pointer.active && fxEnabled) {
        hoverDirty = true;
      }
    });

    // Spawn luminous trail point & click shockwave burst
    function spawnTrailPoint(x, y, speed) {
      const color = activeTintRgb || (speed > 26 ? palette.fast : palette.accent);
      trail.push({
        x,
        y,
        life: 1,
        radius: Math.min(4.8, 1.8 + speed * 0.055),
        color,
      });
      if (trail.length > 36) {
        trail.shift();
      }
    }

    function spawnClickBurst(x, y) {
      const rippleColor = activeTintHex
        ? activeTintHex
        : `rgba(${palette.accent}, 0.8)`;

      // Primary DOM ring ripple + subtle delayed echo
      const ripple = document.createElement("div");
      ripple.className = "click-ripple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.setProperty("--ripple-color", rippleColor);
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 620);

      const echo = document.createElement("div");
      echo.className = "click-ripple is-echo";
      echo.style.left = `${x}px`;
      echo.style.top = `${y}px`;
      echo.style.setProperty("--ripple-color", rippleColor);
      document.body.appendChild(echo);
      setTimeout(() => echo.remove(), 760);

      // Canvas shockwave ring
      const sparkPrimary = activeTintRgb || palette.accent;
      shockwaves.push({
        x,
        y,
        r: 12,
        maxR: 155,
        life: 1,
        color: sparkPrimary,
      });

      // Radial repulsion impulse on nearby constellation nodes
      const blastRadius = 230;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dx = n.x - x;
        const dy = n.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < blastRadius) {
          const force = (1 - dist / blastRadius) * 210;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        }
      }

      // Canvas directional streak sparks
      const sparkCount = 16;
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.28;
        const speed = 110 + Math.random() * 210;
        sparks.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          r: 1.4 + Math.random() * 1.8,
          color: i % 3 === 0 ? palette.fast : sparkPrimary,
        });
      }
    }

    // Update spotlight cards cleanly (invoked on rAF when pointer/scroll changes)
    const spotlightCards = document.querySelectorAll(".spotlight-card");
    function updateCardSpotlights(clientX, clientY) {
      for (let i = 0; i < spotlightCards.length; i++) {
        const card = spotlightCards[i];
        const rect = card.getBoundingClientRect();
        if (
          clientX >= rect.left - 200 &&
          clientX <= rect.right + 200 &&
          clientY >= rect.top - 200 &&
          clientY <= rect.bottom + 200
        ) {
          card.style.setProperty("--mx", `${clientX - rect.left}px`);
          card.style.setProperty("--my", `${clientY - rect.top}px`);
        }
      }
    }

    function clearCursorTint() {
      activeTintHex = null;
      activeTintRgb = null;
      if (ring) {
        ring.style.removeProperty("--cursor-tint");
        ring.classList.remove("is-tinted");
      }
      if (dot) {
        dot.style.removeProperty("--cursor-tint");
      }
    }

    // Contextual reticle label, semantic color, distro tint & text-selection mode
    function updateHoverState(target) {
      if (!ring || !dot || !labelEl) return;

      const el = target && target.nodeType === 1 ? target : null;
      const interactive = el ? el.closest("[data-cursor], a, button") : null;
      const inCodeText = !!(
        el &&
        el.closest("pre, .code-block, .terminal-output, input, textarea") &&
        !el.closest("a, button")
      );

      activeMagneticEl = el ? el.closest(".magnetic") : null;

      if (inCodeText) {
        clearCursorTint();
        ring.classList.remove(
          "is-hovering",
          "has-label",
          "is-amber",
          "is-danger",
          "is-ok"
        );
        ring.classList.add("is-text");
        dot.classList.remove("is-hovering");
        dot.classList.add("is-text");
        labelEl.textContent = "";
        return;
      }

      ring.classList.remove("is-text");
      dot.classList.remove("is-text");

      if (!interactive) {
        clearCursorTint();
        ring.classList.remove(
          "is-hovering",
          "has-label",
          "is-amber",
          "is-danger",
          "is-ok"
        );
        dot.classList.remove("is-hovering");
        labelEl.textContent = "";
        return;
      }

      const customLabel = interactive.getAttribute("data-cursor") || "";
      ring.classList.add("is-hovering");
      dot.classList.add("is-hovering");

      // Check for distro registry card tint (--dot CSS variable)
      const regDot = interactive.classList.contains("registry-card")
        ? interactive.querySelector(".reg-dot")
        : null;
      const dotHex = regDot ? regDot.style.getPropertyValue("--dot").trim() : "";

      if (dotHex) {
        activeTintHex = dotHex;
        activeTintRgb = hexToRgbTuple(dotHex);
        ring.style.setProperty("--cursor-tint", dotHex);
        dot.style.setProperty("--cursor-tint", dotHex);
        ring.classList.add("is-tinted");
        ring.classList.remove("is-danger", "is-amber", "is-ok");
      } else {
        clearCursorTint();
        const isDanger = customLabel === "ERROR";
        const isOk = customLabel === "SAFE";
        const isAmber =
          customLabel === "AUR" || customLabel === "COPY" || customLabel === "RUN";

        ring.classList.toggle("is-danger", isDanger);
        ring.classList.toggle("is-ok", isOk);
        ring.classList.toggle("is-amber", isAmber);

        const dark = getActiveTheme() === "dark";
        if (isDanger) {
          activeTintHex = dark ? "#fb7185" : "#e11d48";
          activeTintRgb = dark ? "251, 113, 133" : "225, 29, 72";
          dot.style.setProperty("--cursor-tint", activeTintHex);
        } else if (isOk) {
          activeTintHex = dark ? "#34d399" : "#059669";
          activeTintRgb = dark ? "52, 211, 153" : "5, 150, 105";
          dot.style.setProperty("--cursor-tint", activeTintHex);
        } else if (isAmber) {
          activeTintHex = dark ? "#fbbf24" : "#d97706";
          activeTintRgb = dark ? "251, 191, 36" : "217, 119, 6";
          dot.style.setProperty("--cursor-tint", activeTintHex);
        }
      }

      if (customLabel) {
        labelEl.textContent = customLabel;
        ring.classList.add("has-label");
      } else {
        labelEl.textContent = "";
        ring.classList.remove("has-label");
      }
    }

    // Spring-smoothed magnetic CTA buttons
    const magneticItems = Array.from(document.querySelectorAll(".magnetic")).map((el) => ({
      el,
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      active: false,
    }));

    magneticItems.forEach((item) => {
      item.el.addEventListener("pointermove", (e) => {
        if (!fxEnabled || !finePointer) return;
        const rect = item.el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        item.tx = dx * 7;
        item.ty = dy * 5.5;
        item.active = true;
        item.el.classList.add("is-magnetized");
      });
      item.el.addEventListener("pointerleave", () => {
        item.tx = 0;
        item.ty = 0;
        item.active = false;
      });
    });

    function resetMagneticButtons() {
      magneticItems.forEach((item) => {
        item.tx = 0;
        item.ty = 0;
        item.cx = 0;
        item.cy = 0;
        item.active = false;
        item.el.style.transform = "";
        item.el.classList.remove("is-magnetized");
      });
    }

    function hideCursorVisuals() {
      pointer.active = false;
      activeMagneticEl = null;
      if (dot) dot.classList.remove("visible");
      if (ring) ring.classList.remove("visible");
      if (ambient) ambient.classList.remove("visible");
    }

    // Global pointer & scroll listeners
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const dx = e.clientX - pointer.x;
        const dy = e.clientY - pointer.y;
        pointer.vx = dx;
        pointer.vy = dy;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        const wasInactive = !pointer.active;
        pointer.active = true;

        if (!fxEnabled) return;

        // Snap reticle smoothly to pointer on first entry so it doesn't fly across screen
        if (wasInactive) {
          ringState.x = pointer.x;
          ringState.y = pointer.y;
          ringState.vx = 0;
          ringState.vy = 0;
          smoothAmbient.x = pointer.x;
          smoothAmbient.y = pointer.y;
        }

        // Instant zero-lag precision dot
        if (dot && finePointer) {
          dot.classList.add("visible");
          dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
        }
        if (ring && finePointer) {
          ring.classList.add("visible");
        }
        if (ambient) {
          ambient.classList.add("visible");
        }

        // Grid mask CSS vars
        document.documentElement.style.setProperty("--cursor-x", `${pointer.x}px`);
        document.documentElement.style.setProperty("--cursor-y", `${pointer.y}px`);

        const speed = Math.hypot(dx, dy);
        if (speed > 2) {
          spawnTrailPoint(pointer.x, pointer.y, speed);
        }

        spotlightsDirty = true;
        updateHoverState(e.target);
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      () => {
        if (!fxEnabled || !pointer.active) return;
        spotlightsDirty = true;
        hoverDirty = true;
      },
      { passive: true }
    );

    window.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || !fxEnabled) return;
      pointer.pressed = true;
      if (ring) ring.classList.add("is-pressed");
      if (dot) dot.classList.add("is-pressed");
      spawnClickBurst(e.clientX, e.clientY);
    });

    window.addEventListener("pointerup", () => {
      pointer.pressed = false;
      if (ring) ring.classList.remove("is-pressed");
      if (dot) dot.classList.remove("is-pressed");
    });

    document.addEventListener("pointerleave", hideCursorVisuals);
    window.addEventListener("blur", hideCursorVisuals);

    // Smart animation loop lifecycle (pauses cleanly when FX disabled or tab hidden)
    let rafId = null;
    let lastTime = performance.now();
    let tick = 0;

    function startLoop() {
      if (rafId !== null || !fxEnabled || document.hidden) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function applyFxState() {
      document.body.classList.toggle("fx-enabled", fxEnabled);
      if (fxToggle) {
        fxToggle.setAttribute("aria-pressed", String(fxEnabled));
      }
      if (fxEnabled) {
        startLoop();
      } else {
        stopLoop();
        resetMagneticButtons();
        if (ctx && canvas) {
          ctx.clearRect(0, 0, width, height);
        }
      }
    }
    applyFxState();

    if (fxToggle) {
      fxToggle.addEventListener("click", () => {
        fxEnabled = !fxEnabled;
        try {
          localStorage.setItem("graft-fx", fxEnabled ? "on" : "off");
        } catch {
          // Ignore storage restrictions
        }
        applyFxState();
        showToast(fxEnabled ? "Cursor FX enabled" : "Cursor FX paused");
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopLoop();
      } else if (fxEnabled) {
        startLoop();
      }
    });

    // Main frame-rate independent animation loop
    function animate(now) {
      rafId = null;
      if (!fxEnabled || document.hidden) return;
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      tick += dt;

      // Refresh deferred card spotlights & scroll hover target without layout thrash
      if (spotlightsDirty && pointer.active) {
        spotlightsDirty = false;
        updateCardSpotlights(pointer.x, pointer.y);
      }
      if (hoverDirty && pointer.active) {
        hoverDirty = false;
        const under = document.elementFromPoint(pointer.x, pointer.y);
        updateHoverState(under);
      }

      // 1. Update spring-smoothed magnetic buttons
      const magEase = 1 - Math.exp(-16 * dt);
      for (let i = 0; i < magneticItems.length; i++) {
        const item = magneticItems[i];
        if (
          item.active ||
          Math.abs(item.cx) > 0.03 ||
          Math.abs(item.cy) > 0.03
        ) {
          item.cx += (item.tx - item.cx) * magEase;
          item.cy += (item.ty - item.cy) * magEase;
          if (!item.active && Math.abs(item.cx) <= 0.03 && Math.abs(item.cy) <= 0.03) {
            item.cx = 0;
            item.cy = 0;
            item.el.style.transform = "";
            item.el.classList.remove("is-magnetized");
          } else {
            item.el.style.transform = `translate3d(${item.cx.toFixed(2)}px, ${item.cy.toFixed(2)}px, 0)`;
          }
        }
      }

      // 2. Spring-damper reticle physics (subtle magnetic bias toward active CTA center)
      let targetX = pointer.x;
      let targetY = pointer.y;
      if (activeMagneticEl && pointer.active) {
        const rect = activeMagneticEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        targetX = pointer.x + (cx - pointer.x) * 0.22;
        targetY = pointer.y + (cy - pointer.y) * 0.22;
      }

      const stiffness = 210;
      const damping = 24;
      const ax = (targetX - ringState.x) * stiffness - ringState.vx * damping;
      const ay = (targetY - ringState.y) * stiffness - ringState.vy * damping;
      ringState.vx += ax * dt;
      ringState.vy += ay * dt;
      ringState.x += ringState.vx * dt;
      ringState.y += ringState.vy * dt;

      const ambientEase = 1 - Math.exp(-6.5 * dt);
      smoothAmbient.x += (pointer.x - smoothAmbient.x) * ambientEase;
      smoothAmbient.y += (pointer.y - smoothAmbient.y) * ambientEase;

      if (ring && finePointer && pointer.active) {
        const speed = Math.hypot(ringState.vx, ringState.vy);
        const isHover = ring.classList.contains("is-hovering") || ring.classList.contains("is-text");
        const targetStretch = isHover ? 1 : 1 + Math.min(0.28, speed * 0.00024);
        const stretchEase = 1 - Math.exp(-18 * dt);
        ringState.stretch += (targetStretch - ringState.stretch) * stretchEase;
        if (speed > 18) {
          ringState.angle = Math.atan2(ringState.vy, ringState.vx);
        }
        const squash = 1 / ringState.stretch;
        ring.style.transform = `translate3d(${ringState.x.toFixed(2)}px, ${ringState.y.toFixed(2)}px, 0) rotate(${ringState.angle.toFixed(3)}rad) scale(${ringState.stretch.toFixed(3)}, ${squash.toFixed(3)}) rotate(${(-ringState.angle).toFixed(3)}rad)`;
      }

      if (ambient && pointer.active) {
        ambient.style.transform = `translate3d(${smoothAmbient.x.toFixed(1)}px, ${smoothAmbient.y.toFixed(1)}px, 0)`;
      }

      // 3. Draw Graft constellation, curved filaments, siphon packets, comet ribbon & sparks
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const graftRadius = 225;
      const linkRadius = 132;
      const velocityRecover = 1 - Math.exp(-3.2 * dt);
      const cursorColor = activeTintRgb || palette.accent;

      // Update drifting distro/CAS nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.vx += (n.baseVx - n.vx) * velocityRecover;
        n.vy += (n.baseVy - n.vy) * velocityRecover;
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.packetPhase = (n.packetPhase + n.packetSpeed * dt) % 1;

        // Soft gravitational "grafting" pull toward cursor
        if (pointer.active) {
          const dx = ringState.x - n.x;
          const dy = ringState.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < graftRadius && dist > 28) {
            const pull = (1 - dist / graftRadius) * 1.45 * dt;
            n.x += dx * pull;
            n.y += dy * pull;
          }
        }

        // Wrap softly around viewport edges
        if (n.x < -30) n.x = width + 30;
        if (n.x > width + 30) n.x = -30;
        if (n.y < -30) n.y = height + 30;
        if (n.y > height + 30) n.y = -30;
      }

      // Node-to-node subtle CAS lattice links
      ctx.lineWidth = 0.9;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < linkRadius) {
            const alpha = (1 - dist / linkRadius) * palette.linkAlpha;
            ctx.strokeStyle = `rgba(${palette.link}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Cursor-to-node curved graft filaments + animated siphon data packets
      if (pointer.active) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const dx = ringState.x - n.x;
          const dy = ringState.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < graftRadius) {
            const t = 1 - dist / graftRadius;
            const alpha = t * palette.filamentAlpha;
            const midX = (n.x + ringState.x) * 0.5 + Math.sin(tick * 1.2 + n.phase) * 16 * t;
            const midY = (n.y + ringState.y) * 0.5 + Math.cos(tick * 1.2 + n.phase) * 16 * t;

            const grad = ctx.createLinearGradient(n.x, n.y, ringState.x, ringState.y);
            grad.addColorStop(0, `rgba(${n.color}, ${(alpha * 0.92).toFixed(3)})`);
            grad.addColorStop(1, `rgba(${cursorColor}, ${(alpha * 0.85).toFixed(3)})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 0.85 + t * 1.2;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.quadraticCurveTo(midX, midY, ringState.x, ringState.y);
            ctx.stroke();

            // Glowing siphoned blob packet traveling along the Bezier filament into the cursor
            if (t > 0.16) {
              const u = n.packetPhase;
              const inv = 1 - u;
              const px = inv * inv * n.x + 2 * inv * u * midX + u * u * ringState.x;
              const py = inv * inv * n.y + 2 * inv * u * midY + u * u * ringState.y;
              const pAlpha = Math.sin(u * Math.PI) * t * (palette.halo ? 0.95 : 0.8);
              const pRadius = 1.4 + t * 1.3;

              ctx.fillStyle = `rgba(${cursorColor}, ${pAlpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(px, py, pRadius, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Draw nodes themselves
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const nearCursor = pointer.active
          ? Math.max(0, 1 - Math.hypot(ringState.x - n.x, ringState.y - n.y) / graftRadius)
          : 0;
        const r = n.r + nearCursor * 1.9;
        const alpha = palette.nodeBaseAlpha + nearCursor * palette.nodeNearAlpha;

        if (palette.halo && nearCursor > 0.12) {
          ctx.fillStyle = `rgba(${n.color}, ${(nearCursor * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 5.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${n.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();

        if (nearCursor > 0.22) {
          ctx.strokeStyle = `rgba(${n.color}, ${(nearCursor * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw silky tapered quadratic Bezier comet ribbon behind mouse
      if (trail.length > 2) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.length - 1; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          const next = trail[i + 1];
          const mx1 = (prev.x + curr.x) * 0.5;
          const my1 = (prev.y + curr.y) * 0.5;
          const mx2 = (curr.x + next.x) * 0.5;
          const my2 = (curr.y + next.y) * 0.5;

          const ratio = i / trail.length;
          const alpha = curr.life * ratio * palette.trailAlpha;
          ctx.strokeStyle = `rgba(${curr.color}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.7, curr.radius * curr.life * (0.45 + ratio * 0.65));
          ctx.beginPath();
          ctx.moveTo(mx1, my1);
          ctx.quadraticCurveTo(curr.x, curr.y, mx2, my2);
          ctx.stroke();
        }
      }

      // Decay trail points frame-rate independently
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 2.8 * dt;
        if (trail[i].life <= 0) {
          trail.splice(i, 1);
        }
      }

      // Draw canvas click shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const w = shockwaves[i];
        w.life -= 2.1 * dt;
        if (w.life <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }
        const progress = 1 - w.life;
        const eased = 1 - Math.pow(1 - progress, 3);
        const radius = w.r + (w.maxR - w.r) * eased;
        ctx.strokeStyle = `rgba(${w.color}, ${(w.life * (palette.halo ? 0.34 : 0.24)).toFixed(3)})`;
        ctx.lineWidth = 1.4 * w.life;
        ctx.beginPath();
        ctx.arc(w.x, w.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Update & draw tapered click burst streak sparks
      const sparkDrag = Math.exp(-4.2 * dt);
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= sparkDrag;
        s.vy *= sparkDrag;
        s.life -= 2.15 * dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
        } else {
          ctx.strokeStyle = `rgba(${s.color}, ${(s.life * 0.88).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, s.r * s.life);
          ctx.beginPath();
          ctx.moveTo(s.px, s.py);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }
      }
    }
  }

  /* ==========================================================================
     Boot
     ========================================================================== */

  initTheme();
  if (document.getElementById("hero-code") && document.getElementById("hero-copy-btn")) {
    initHeroWorkbench();
    initRegistries();
    initAbiDemo();
    initPipeline();
    initLangTabs();
  }
  initCopyButtonsAndMobileNav();
  if (document.getElementById("graft-canvas")) initMouseEffects();
})();
