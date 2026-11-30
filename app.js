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
     Interactive Widgets Initialization
     ========================================================================== */

  function initHeroWorkbench() {
    const codeEl = document.getElementById("hero-code");
    const cmdEl = document.getElementById("hero-term-cmd");
    const outEl = document.getElementById("hero-term-out");
    const copyBtn = document.getElementById("hero-copy-btn");
    const replayBtn = document.getElementById("run-sim-btn");
    const tabs = document.querySelectorAll(".workbench-tabs .tab-btn");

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
     Mouse-Following Effects Suite:
     1. Dual-layer precision dot + spring-lagged contextual reticle
     2. Ambient glow + blueprint grid reveal + card border spotlights
     3. Magnetic CTA buttons
     4. Interactive Graft Node-Graph Canvas + luminous filaments + comet trail
     ========================================================================== */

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
    function applyFxState() {
      document.body.classList.toggle("fx-enabled", fxEnabled);
      if (fxToggle) {
        fxToggle.setAttribute("aria-pressed", String(fxEnabled));
      }
      if (!fxEnabled && ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    applyFxState();

    if (fxToggle) {
      fxToggle.addEventListener("click", () => {
        fxEnabled = !fxEnabled;
        applyFxState();
        showToast(fxEnabled ? "Cursor FX enabled" : "Cursor FX paused");
      });
    }

    // Pointer tracking state
    const pointer = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.35,
      vx: 0,
      vy: 0,
      active: false,
      pressed: false,
    };

    const smoothRing = { x: pointer.x, y: pointer.y };
    const smoothAmbient = { x: pointer.x, y: pointer.y };

    // Canvas sizing & Graft ecosystem nodes
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const DISTRO_COLORS = [
      "37, 99, 235",   // Cobalt blue (weighted)
      "37, 99, 235",   // Cobalt blue
      "79, 70, 229",   // Indigo
      "2, 132, 199",   // Sky blue
      "71, 85, 105",   // Slate ink
      "225, 29, 72",   // Debian rose
      "217, 119, 6",   // Rust amber
    ];

    const nodes = [];
    const trail = [];
    const sparks = [];

    function createNodes() {
      nodes.length = 0;
      const count = Math.max(24, Math.min(54, Math.floor((width * height) / 28000)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.38,
          vy: (Math.random() - 0.5) * 0.38,
          r: 1.8 + Math.random() * 2.1,
          color: DISTRO_COLORS[i % DISTRO_COLORS.length],
          phase: Math.random() * Math.PI * 2,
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

    // Spawn luminous trail & click burst sparks
    function spawnTrailPoint(x, y, speed) {
      trail.push({
        x,
        y,
        life: 1,
        radius: Math.min(4.6, 1.8 + speed * 0.055),
        color: speed > 26 ? "79, 70, 229" : "37, 99, 235",
      });
      if (trail.length > 34) {
        trail.shift();
      }
    }

    function spawnClickBurst(x, y) {
      // DOM ring ripple
      const ripple = document.createElement("div");
      ripple.className = "click-ripple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);

      // Canvas graft sparks
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
        const speed = 1.6 + Math.random() * 3.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          r: 1.5 + Math.random() * 1.8,
          color: i % 3 === 0 ? "79, 70, 229" : "37, 99, 235",
        });
      }
    }

    // Update spotlight cards on pointermove
    const spotlightCards = document.querySelectorAll(".spotlight-card");
    function updateCardSpotlights(clientX, clientY) {
      for (let i = 0; i < spotlightCards.length; i++) {
        const card = spotlightCards[i];
        const rect = card.getBoundingClientRect();
        if (
          clientX >= rect.left - 180 &&
          clientX <= rect.right + 180 &&
          clientY >= rect.top - 180 &&
          clientY <= rect.bottom + 180
        ) {
          card.style.setProperty("--mx", `${clientX - rect.left}px`);
          card.style.setProperty("--my", `${clientY - rect.top}px`);
        }
      }
    }

    // Contextual reticle label & hover state
    function updateHoverState(target) {
      if (!ring || !dot || !labelEl) return;
      const interactive =
        target && typeof target.closest === "function"
          ? target.closest("[data-cursor], a, button")
          : null;
      if (!interactive) {
        ring.classList.remove("is-hovering", "has-label", "is-amber", "is-danger");
        dot.classList.remove("is-hovering");
        labelEl.textContent = "";
        return;
      }

      const customLabel = interactive.getAttribute("data-cursor") || "";
      ring.classList.add("is-hovering");
      dot.classList.add("is-hovering");

      ring.classList.toggle("is-danger", customLabel === "ERROR");
      ring.classList.toggle(
        "is-amber",
        customLabel === "AUR" || customLabel === "COPY" || customLabel === "RUN"
      );

      if (customLabel) {
        labelEl.textContent = customLabel;
        ring.classList.add("has-label");
      } else {
        labelEl.textContent = "";
        ring.classList.remove("has-label");
      }
    }

    // Magnetic CTA pull
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        if (!fxEnabled || !finePointer) return;
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        el.style.transform = `translate3d(${(dx * 6).toFixed(2)}px, ${(dy * 5).toFixed(2)}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });

    // Global pointer listeners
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
        pointer.active = true;

        if (!fxEnabled) return;

        // Instant precision dot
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

        updateCardSpotlights(pointer.x, pointer.y);
        updateHoverState(e.target);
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

    document.addEventListener("pointerleave", () => {
      pointer.active = false;
      if (dot) dot.classList.remove("visible");
      if (ring) ring.classList.remove("visible");
      if (ambient) ambient.classList.remove("visible");
    });

    // Main 60/120fps animation loop
    let tick = 0;
    function animate() {
      requestAnimationFrame(animate);
      if (!fxEnabled) return;

      tick += 0.016;

      // 1. Smoothly interpolate outer cursor reticle & ambient glow
      smoothRing.x += (pointer.x - smoothRing.x) * 0.18;
      smoothRing.y += (pointer.y - smoothRing.y) * 0.18;

      smoothAmbient.x += (pointer.x - smoothAmbient.x) * 0.09;
      smoothAmbient.y += (pointer.y - smoothAmbient.y) * 0.09;

      if (ring && finePointer && pointer.active) {
        const lagX = pointer.x - smoothRing.x;
        const lagY = pointer.y - smoothRing.y;
        const lagSpeed = Math.min(28, Math.hypot(lagX, lagY));
        const angle = Math.atan2(lagY, lagX);
        const isHover = ring.classList.contains("is-hovering");
        const stretch = isHover ? 1 : 1 + lagSpeed * 0.008;
        const squash = isHover ? 1 : 1 / stretch;
        ring.style.transform = `translate3d(${smoothRing.x.toFixed(2)}px, ${smoothRing.y.toFixed(2)}px, 0) rotate(${angle.toFixed(3)}rad) scale(${stretch.toFixed(3)}, ${squash.toFixed(3)}) rotate(${(-angle).toFixed(3)}rad)`;
      }

      if (ambient && pointer.active) {
        ambient.style.transform = `translate3d(${smoothAmbient.x.toFixed(1)}px, ${smoothAmbient.y.toFixed(1)}px, 0)`;
      }

      // 2. Draw Graft constellation, cursor filaments, comet trail & sparks
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Update & draw drifting distro/CAS nodes
      const graftRadius = 210;
      const linkRadius = 128;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        // Soft attraction toward cursor ("grafting" gravity)
        if (pointer.active) {
          const dx = smoothRing.x - n.x;
          const dy = smoothRing.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < graftRadius && dist > 26) {
            const pull = (1 - dist / graftRadius) * 0.022;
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

      // Node-to-node faint lattice links
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < linkRadius) {
            const alpha = (1 - dist / linkRadius) * 0.14;
            ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Cursor-to-node curved graft filaments
      if (pointer.active) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const dx = smoothRing.x - n.x;
          const dy = smoothRing.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < graftRadius) {
            const t = 1 - dist / graftRadius;
            const alpha = t * 0.42;
            const midX = (n.x + smoothRing.x) * 0.5 + Math.sin(tick + n.phase) * 14 * t;
            const midY = (n.y + smoothRing.y) * 0.5 + Math.cos(tick + n.phase) * 14 * t;

            const grad = ctx.createLinearGradient(n.x, n.y, smoothRing.x, smoothRing.y);
            grad.addColorStop(0, `rgba(${n.color}, ${(alpha * 0.9).toFixed(3)})`);
            grad.addColorStop(1, `rgba(37, 99, 235, ${(alpha * 0.78).toFixed(3)})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 0.85 + t * 1.15;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.quadraticCurveTo(midX, midY, smoothRing.x, smoothRing.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes themselves
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const nearCursor = pointer.active
          ? Math.max(0, 1 - Math.hypot(smoothRing.x - n.x, smoothRing.y - n.y) / graftRadius)
          : 0;
        const r = n.r + nearCursor * 1.8;
        const alpha = 0.24 + nearCursor * 0.65;

        ctx.fillStyle = `rgba(${n.color}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();

        if (nearCursor > 0.2) {
          ctx.strokeStyle = `rgba(${n.color}, ${(nearCursor * 0.4).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw silky glowing comet trail behind mouse
      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          ctx.strokeStyle = `rgba(${p1.color}, ${(p1.life * 0.34).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, p1.radius * p1.life);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life -= 0.045;
        if (p.life <= 0) {
          trail.splice(i, 1);
        } else {
          ctx.fillStyle = `rgba(${p.color}, ${(p.life * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.7, p.radius * p.life * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Update & draw click burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= 0.032;
        if (s.life <= 0) {
          sparks.splice(i, 1);
        } else {
          ctx.fillStyle = `rgba(${s.color}, ${(s.life * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  /* ==========================================================================
     Boot
     ========================================================================== */

  initHeroWorkbench();
  initRegistries();
  initAbiDemo();
  initPipeline();
  initLangTabs();
  initCopyButtonsAndMobileNav();
  initMouseEffects();
})();
