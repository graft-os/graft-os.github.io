(() => {
  "use strict";

  /* ==========================================================================
     Bilingual i18n Dictionary (EN / KO)
     ========================================================================== */

  const I18N = {
    en: {
      metaTitle: "graft — Functional Package Manager with Zero-Patch FHS Sandboxes",
      metaDesc:
        "A functional package manager in Rust that grafts Debian, Arch, Fedora, openSUSE, Void, Ubuntu, CachyOS, Alpine, Nix, and pinned GitHub Releases / URL tarballs onto a statically typed functional DSL, read-only CAS, and zero-patch FHS sandboxes.",
      "nav.overview": "Overview",
      "nav.registries": "Registries",
      "nav.abi": "ABI Safety",
      "nav.arch": "Architecture",
      "nav.language": "Language",
      "nav.quickstart": "Quick Start",
      "header.motion": "Motion",
      "common.copy": "Copy",

      "hero.chip": "Rust · Typed Functional DSL · Zero-Patch FHS",
      "hero.title": "Experience liftoff with<br />a typed functional core.",
      "hero.subtitle":
        "Siphon verified binaries from <strong>Debian, Arch, Fedora, openSUSE, Void, Ubuntu, CachyOS, Alpine, Nix, and GitHub Releases / URL tarballs</strong> into a kernel-immutable CAS store—running untouched in zero-patch FHS sandboxes with compile-time ABI safety.",
      "hero.ctaStart": "Quick Start",
      "hero.ctaDsl": "Explore DSL",
      "hero.stat1": "First-class registries",
      "hero.stat2": "patchelf rewrites",
      "hero.stat3": "Immutable CAS blobs",
      "hero.stat4": "Compile-time checked",

      "stage.sourceLabel": "Source · Typed Functional DSL",
      "stage.replay": "Replay",

      "why.eyebrow": "Why Graft",
      "why.title": "Functional reproducibility<br />without rebuilding the world.",
      "why.lead":
        "Nix proved that purely functional, declarative environments are the right foundation—but left three structural pain points. Graft keeps the purity and lifts away the friction.",
      "why.before": "Before",
      "why.after": "With Graft",
      "why.c1Cat": "Language",
      "why.c1Title": "Typed Functional DSL",
      "why.c1Old":
        "Untyped bespoke DSL with <code>rec</code>, <code>with</code>, <code>override</code>, <code>overrideAttrs</code>, <code>finalAttrs</code>, and opaque tracebacks.",
      "why.c1New":
        "Structural types, call-site checked lambdas, lazy open records (<code>self</code> / <code>super</code>), one deep-merge operator (<code>&amp;</code>), <code>|&gt;</code> pipelines, and multi-error <code>graft check</code>.",
      "why.c2Cat": "Runtime",
      "why.c2Title": "Zero-Patch FHS Sandboxes",
      "why.c2Old":
        "Rewriting every ELF interpreter and RPATH with <code>patchelf</code> to point into hashed store paths—breaking upstream binaries.",
      "why.c2New":
        "Zero-copy hardlinked virtual FHS mounted read-only via <code>bwrap</code> / <code>unshare</code> with direct <code>ld-linux</code> / <code>ld-musl</code> fallback. Upstream ELFs run unmodified.",
      "why.c3Cat": "Ecosystem",
      "why.c3Title": "Native Binary Siphoning",
      "why.c3Old":
        "Slow monorepo evaluation and massive cache rebuilds just to get standard stable packages.",
      "why.c3New":
        "Siphon signed binaries directly from Debian Trixie (<code>-updates</code> &amp; <code>-security</code>), Arch, Fedora, openSUSE, Void, Ubuntu, CachyOS, Alpine, <code>cache.nixos.org</code>, and SHA-256-pinned GitHub Releases / URL tarballs into a deduplicated CAS pinned by <code>graft.lock</code>.",

      "reg.eyebrow": "Multi-Ecosystem Siphons",
      "reg.title": "Borrow from every Linux ecosystem, verified and pinned.",
      "reg.lead":
        "Select a registry or archive source to inspect its declaration, snapshot or hash pinning, phantom ABI domain, and CLI usage.",
      "reg.tagDebian": "Primary",
      "reg.descDebian":
        "Trixie, Sid &amp; <code>snapshot.debian.org</code> pins with automatic <code>-updates</code> and <code>-security</code>.",
      "reg.tagArch": "Rolling",
      "reg.descArch":
        "<code>core</code>, <code>extra</code>, <code>multilib</code>, Chaotic-AUR repos, and Arch Linux Archive date pins.",
      "reg.tagNix": "No Nix Needed",
      "reg.descNix":
        "Siphons ed25519-signed NARs straight from <code>cache.nixos.org</code> using nixpkgs attributes.",
      "reg.descCachy":
        "CPU-optimized x86-64-v3/v4 repositories layered seamlessly over Arch's base.",
      "reg.descUbuntu":
        "Noble &amp; upstream components (<code>main</code>, <code>universe</code>, <code>multiverse</code>) plus third-party PPAs.",
      "reg.descAlpine":
        "Minimal <code>APKINDEX</code> musl packages for ultra-lean toolchains and isolated static/musl CLIs.",
      "reg.descFedora":
        "Fedora 42+ &amp; Rawhide <code>Everything</code> + <code>updates</code> with SHA256-verified <code>repomd.xml</code> and pure-Rust RPM/CPIO unpacking.",
      "reg.descOpensuse":
        "Tumbleweed, Slowroll &amp; Leap RPM-MD repositories with OSV CVE auditing and <code>aarch64</code> ports support.",
      "reg.descVoid":
        "Rolling XBPS packages for both <code>glibc</code> and <code>musl</code> ABI domains parsed directly from <code>repodata</code> plists.",
      "reg.descPkgbuild":
        "Vendor AUR/Arch <code>PKGBUILD</code>s with <code>.SRCINFO</code> sandboxes, or layer signed apt repos like Docker.",
      "reg.descGithub":
        "SHA-256-pinned (and optional <code>gpgv</code>-signed) prebuilt tarballs via <code>github { ... }</code> and <code>archive { ... }</code>, with per-arch hashes and optional <code>domain</code> binding.",

      "abi.eyebrow": "Phantom ABI Types",
      "abi.title": "Mixing incompatible ABIs fails<br />at compile time—never at runtime.",
      "abi.lead":
        "Every package carries its registry domain in the type system: <code>Pkg&lt;Domain&gt;</code>. Toggle between a direct cross-distro <code>compose</code> and an <code>isolate</code> shim to see how <code>graft check</code> protects your FHS.",
      "abi.tabBroken": "Direct <code>compose</code> (Rejected)",
      "abi.tabSafe": "<code>isolate</code> CLI Shim (Safe)",

      "arch.eyebrow": "System Architecture",
      "arch.title": "From typed <code>.graft</code> source to kernel-immutable FHS.",
      "arch.lead":
        "Inspect each stage of the Graft pipeline—from structural type checking and backtracking dependency resolution to hardlinked read-only CAS environments.",
      "arch.s1Name": "Typed DSL & Evaluator",
      "arch.s1Sub": "Parser · Phantom ABI · Lazy Records",
      "arch.s2Name": "Registry Siphons",
      "arch.s2Sub": "InRelease · RPM-MD · XBPS · pacman · APKINDEX · NAR · Tarballs",
      "arch.s3Name": "Backtracking Solver",
      "arch.s3Sub": "OR-deps · Conflicts · graft.lock",
      "arch.s4Name": "Read-Only CAS",
      "arch.s4Sub": "~/.graft/objects · 0444/0555 blobs",
      "arch.s5Name": "Zero-Patch FHS",
      "arch.s5Sub": "bwrap → unshare → ld-linux fallback",

      "feat.eyebrow": "Engineering Guarantees",
      "feat.title": "Integrity, hermeticity, and speed built into the store.",
      "feat.b1Title": "Kernel-Immutable Content-Addressed Store",
      "feat.b1Desc":
        "Every file in <code>~/.graft/objects/&lt;2hex&gt;/&lt;sha256&gt;-&lt;mode&gt;</code> is stored strictly read-only (<code>0444</code>/<code>0555</code>). Virtual FHS rootfs trees are assembled via zero-copy hardlinks—so environments share deduplicated blobs while never allowing in-place mutation. Run <code>graft store verify --repair</code> to re-hash and evict any corruption.",
      "feat.b2Title": "CA Build DAGs with Early Cutoff",
      "feat.b2Desc":
        "Multi-stage builds hash upstream stage <em>output</em> bytes, not just scripts. If an edited codegen stage emits identical bytes, downstream stages hit cache immediately.",
      "feat.b3Title": "Exact Vulnerability Audits",
      "feat.b3Desc":
        "Because binaries stay unmodified, <code>graft audit</code> matches source packages in <code>graft.lock</code> directly against OSV and the Arch Security Tracker with CI-ready <code>--fail-on high --fixable --json</code>.",
      "feat.b4Title": "Unison-Style Canonical AST Hashing",
      "feat.b4Desc":
        "<code>graft eval --hashes</code> computes structural hashes that ignore comments, formatting, and alpha-equivalent local variable renames.",
      "feat.b5Title": "Cryptographic Verification & Offline Replay",
      "feat.b5Desc":
        "SHA256 chains across Debian <code>InRelease</code> and RPM-MD <code>repomd.xml</code>, <code>gpgv</code> signatures for extra repos and release tarballs, mandatory SHA-256 on <code>archive</code>/<code>github</code>, ed25519 verification for Nix narinfos, plus strict <code>GRAFT_OFFLINE=1 --locked</code> replay.",
      "feat.b6Title": "Clean Binary Exposure & Atomic Profiles",
      "feat.b6Desc":
        "<code>graft install</code>, <code>graft home</code>, and <code>isolate(...)</code> expose <em>only</em> the binaries of requested root packages—never leaking transitive tools like <code>ldd</code> or <code>iconv</code>—with full generation diffing (<code>profile diff</code>), instant rollbacks, and garbage collection.",

      "lang.eyebrow": "Language & Tooling",
      "lang.title": "Expressive syntax. Batteries-included CLI.",
      "lang.lead":
        'Explore Graft\'s core types, functional pipelines, built-in functions, and developer tooling from <a href="https://github.com/graft-os/graft/blob/main/docs/language.md" target="_blank" rel="noopener noreferrer" class="inline-link">docs/language.md ↗</a>.',
      "lang.tabTypes": "Values & Types",
      "lang.tabPipelines": "Pipelines & Records",
      "lang.tabShells": "Builds & Shell Inputs",
      "lang.tabBuiltins": "Builtins",
      "lang.tabCli": "CLI & Editor Tooling",

      "qs.eyebrow": "Quick Start",
      "qs.title": "Try Graft in under two minutes.",
      "qs.lead":
        "Build from source with Rust 1.85+, install Graft using its own self-hosting <code>graft.graft</code> recipe, and spin up zero-patch cross-distro shells immediately.",
      "qs.s1Title": "Clone & self-install",
      "qs.s2Title": "Run ad-hoc tools across distros",
      "qs.s3Title": "Enter a declarative dev shell",
      "qs.s4Title": "Check, format, audit & inspect",

      "cta.eyebrow": "Open Source · Apache-2.0",
      "cta.title": "Ready to graft every ecosystem?",
      "cta.desc":
        "Declarative, statically typed, and kernel-immutable—without patching a single upstream ELF.",
      "cta.btnRepo": "View on GitHub",
      "cta.btnDocs": "Language Reference",

      "footer.tagline":
        "Functional package manager in Rust · Self-hosted via <code>graft.graft</code>.",
      "footer.colProduct": "Product",
      "footer.colDev": "Developers",
      "footer.colOss": "Open Source",
      "footer.langDocs": "Language Docs ↗",
      "footer.examples": "Examples ↗",
      "footer.repo": "GitHub Repository ↗",
      "footer.license": "Apache-2.0 License ↗",
      "footer.copy": "© graft-os · Built in Rust",
      "footer.sub": "Zero-patch FHS · Kernel-immutable CAS",

      "toast.copied": "Copied to clipboard",
      "toast.darkOn": "Dark mode enabled",
      "toast.lightOn": "Light mode enabled",
      "toast.motionOn": "Antigravity motion enabled",
      "toast.motionOff": "Antigravity motion paused",
      "toast.langSwitched": "Switched to English",
    },

    ko: {
      metaTitle: "graft — 제로 패치 FHS 샌드박스를 갖춘 함수형 패키지 매니저",
      metaDesc:
        "Debian, Arch, Fedora, openSUSE, Void, Ubuntu, CachyOS, Alpine, Nix 레지스트리와 해시 고정 GitHub 릴리스·URL 타볼을 정적 타입 함수형 DSL, 읽기 전용 CAS, 제로 패치 FHS 샌드박스 위에 접목하는 Rust 기반 함수형 패키지 매니저.",
      "nav.overview": "개요",
      "nav.registries": "레지스트리",
      "nav.abi": "ABI 안전성",
      "nav.arch": "아키텍처",
      "nav.language": "언어",
      "nav.quickstart": "빠른 시작",
      "header.motion": "모션",
      "common.copy": "복사",

      "hero.chip": "Rust · 정적 타입 함수형 DSL · 제로 패치 FHS",
      "hero.title": "정적 타입 함수형 코어로<br />새로운 도약을 경험하세요.",
      "hero.subtitle":
        "<strong>Debian, Arch, Fedora, openSUSE, Void, Ubuntu, CachyOS, Alpine, Nix 및 GitHub 릴리스·URL 타볼</strong>의 검증된 바이너리를 커널 불변 CAS 저장소로 가져와, 컴파일 타임 ABI 안전성이 보장되는 제로 패치 FHS 샌드박스에서 그대로 실행합니다.",
      "hero.ctaStart": "빠른 시작",
      "hero.ctaDsl": "DSL 살펴보기",
      "hero.stat1": "공식 지원 레지스트리",
      "hero.stat2": "patchelf 수정 횟수",
      "hero.stat3": "불변 CAS 블롭 권한",
      "hero.stat4": "컴파일 타임 검증",

      "stage.sourceLabel": "소스 · 정적 타입 함수형 DSL",
      "stage.replay": "다시 실행",

      "why.eyebrow": "왜 Graft인가",
      "why.title": "세상을 다시 빌드하지 않고도<br />함수형 재현성을 얻으세요.",
      "why.lead":
        "Nix는 순수 함수형·선언적 환경이 올바른 토대임을 증명했지만, 세 가지 구조적 마찰을 남겼습니다. Graft는 순수성은 유지하고 불필요한 마찰을 덜어냈습니다.",
      "why.before": "기존 방식",
      "why.after": "Graft의 해법",
      "why.c1Cat": "언어",
      "why.c1Title": "정적 타입 함수형 DSL",
      "why.c1Old":
        "<code>rec</code>, <code>with</code>, <code>override</code>, <code>overrideAttrs</code>, <code>finalAttrs</code>와 불투명한 트레이스백이 얽힌 비정적 타입 DSL.",
      "why.c1New":
        "구조적 타입, 호출 지점 검사 람다, 지연 오픈 레코드(<code>self</code> / <code>super</code>), 단일 딥 머지 연산자(<code>&amp;</code>), <code>|&gt;</code> 파이프라인, 다중 오류 진단 <code>graft check</code>.",
      "why.c2Cat": "런타임",
      "why.c2Title": "제로 패치 FHS 샌드박스",
      "why.c2Old":
        "모든 ELF 인터프리터와 RPATH를 <code>patchelf</code>로 해시 스토어 경로에 맞게 덮어쓰며 업스트림 바이너리를 훼손.",
      "why.c2New":
        "<code>bwrap</code> / <code>unshare</code>로 읽기 전용 마운트되는 제로 카피 하드링크 가상 FHS와 <code>ld-linux</code> / <code>ld-musl</code> 직접 폴백. 업스트림 ELF를 수정 없이 실행합니다.",
      "why.c3Cat": "생태계",
      "why.c3Title": "네이티브 바이너리 사이펀",
      "why.c3Old":
        "표준 안정 패키지를 쓰기 위해서도 거대한 모노레포 평가와 대규모 캐시 재빌드가 필요함.",
      "why.c3New":
        "Debian Trixie(<code>-updates</code> &amp; <code>-security</code>), Arch, Fedora, openSUSE, Void, Ubuntu, CachyOS, Alpine, <code>cache.nixos.org</code>, 그리고 SHA-256 고정 GitHub 릴리스·URL 타볼의 검증된 바이너리를 중복 제거 CAS로 가져와 <code>graft.lock</code>에 고정합니다.",

      "reg.eyebrow": "멀티 에코시스템 사이펀",
      "reg.title": "모든 리눅스 생태계의 패키지를 검증하고 고정해 쓰세요.",
      "reg.lead":
        "레지스트리나 아카이브 소스를 선택해 선언 방식, 스냅샷·해시 고정, 팬텀 ABI 도메인, 그리고 CLI 실행 예제를 확인해 보세요.",
      "reg.tagDebian": "기본",
      "reg.descDebian":
        "Trixie, Sid 및 <code>snapshot.debian.org</code> 고정과 자동 <code>-updates</code> / <code>-security</code> 지원.",
      "reg.tagArch": "롤링",
      "reg.descArch":
        "<code>core</code>, <code>extra</code>, <code>multilib</code>, Chaotic-AUR 저장소 및 Arch Archive 날짜 고정.",
      "reg.tagNix": "Nix 설치 불필요",
      "reg.descNix":
        "nixpkgs 속성 이름으로 <code>cache.nixos.org</code>에서 ed25519 서명된 NAR을 직접 가져옵니다.",
      "reg.descCachy":
        "Arch 베이스 위에 매끄럽게 레이어링되는 CPU 최적화 x86-64-v3/v4 저장소.",
      "reg.descUbuntu":
        "Noble 및 업스트림 컴포넌트(<code>main</code>, <code>universe</code>, <code>multiverse</code>)와 서드파티 PPA 지원.",
      "reg.descAlpine":
        "초경량 툴체인과 격리된 정적/musl CLI를 위한 미니멀 <code>APKINDEX</code> musl 패키지.",
      "reg.descFedora":
        "SHA256 검증된 <code>repomd.xml</code>과 순수 Rust RPM/CPIO 언팩으로 Fedora 42+ 및 Rawhide(<code>Everything</code> + <code>updates</code>)를 지원.",
      "reg.descOpensuse":
        "Tumbleweed, Slowroll 및 Leap RPM-MD 저장소와 OSV CVE 감사, <code>aarch64</code> ports 지원.",
      "reg.descVoid":
        "<code>repodata</code> plist를 직접 파싱해 <code>glibc</code>와 <code>musl</code> 두 ABI 도메인의 롤링 XBPS 패키지를 모두 지원.",
      "reg.descPkgbuild":
        "<code>.SRCINFO</code> 샌드박스로 AUR/Arch <code>PKGBUILD</code>를 벤더링하거나 Docker 같은 서명된 apt 저장소를 결합.",
      "reg.descGithub":
        "<code>github { ... }</code> 및 <code>archive { ... }</code>로 아키텍처별 SHA-256 검증(및 선택적 <code>gpgv</code> 서명)이 적용된 사전 빌드 타볼을 가져오고 <code>domain</code>으로 ABI를 바인딩.",

      "abi.eyebrow": "팬텀 ABI 타입",
      "abi.title": "호환되지 않는 ABI 혼용은<br />런타임이 아닌 컴파일 타임에 차단됩니다.",
      "abi.lead":
        "모든 패키지는 타입 시스템에 자신의 레지스트리 도메인(<code>Pkg&lt;Domain&gt;</code>)을 품고 있습니다. 크로스 배포판 직접 <code>compose</code>와 <code>isolate</code> 심(shim)을 전환하며 <code>graft check</code>가 FHS를 보호하는 방식을 확인하세요.",
      "abi.tabBroken": "직접 <code>compose</code> (거부됨)",
      "abi.tabSafe": "<code>isolate</code> CLI 심 (안전)",

      "arch.eyebrow": "시스템 아키텍처",
      "arch.title": "정적 타입 <code>.graft</code> 소스에서 커널 불변 FHS까지.",
      "arch.lead":
        "구조적 타입 검사와 백트래킹 의존성 해석부터 하드링크 기반 읽기 전용 CAS 환경까지, Graft 파이프라인의 각 단계를 살펴보세요.",
      "arch.s1Name": "타입 DSL & 평가기",
      "arch.s1Sub": "파서 · 팬텀 ABI · 지연 레코드",
      "arch.s2Name": "레지스트리 사이펀",
      "arch.s2Sub": "InRelease · RPM-MD · XBPS · pacman · APKINDEX · NAR · Tarballs",
      "arch.s3Name": "백트래킹 솔버",
      "arch.s3Sub": "OR-의존성 · 충돌 해결 · graft.lock",
      "arch.s4Name": "읽기 전용 CAS",
      "arch.s4Sub": "~/.graft/objects · 0444/0555 블롭",
      "arch.s5Name": "제로 패치 FHS",
      "arch.s5Sub": "bwrap → unshare → ld-linux 폴백",

      "feat.eyebrow": "엔지니어링 보장",
      "feat.title": "무결성, 격리성, 속도를 저장소 설계에 내장했습니다.",
      "feat.b1Title": "커널 불변 콘텐츠 주소 지정 저장소(CAS)",
      "feat.b1Desc":
        "<code>~/.graft/objects/&lt;2hex&gt;/&lt;sha256&gt;-&lt;mode&gt;</code>의 모든 파일은 엄격한 읽기 전용(<code>0444</code>/<code>0555</code>)으로 보관됩니다. 가상 FHS rootfs는 제로 카피 하드링크로 조립되어 중복 블롭을 공유하면서도 제자리 변조를 원천 차단합니다. <code>graft store verify --repair</code>로 손상 여부를 재해싱하고 복구할 수 있습니다.",
      "feat.b2Title": "조기 차단(Early Cutoff) CA 빌드 DAG",
      "feat.b2Desc":
        "다단계 빌드는 스크립트뿐 아니라 상위 단계의 <em>출력 바이트</em>를 해싱합니다. 코드 생성 단계를 수정해도 결과 바이트가 동일하면 하위 단계는 즉시 캐시 히트됩니다.",
      "feat.b3Title": "정확한 취약점(CVE) 감사",
      "feat.b3Desc":
        "바이너리를 변조하지 않으므로 <code>graft audit</code>가 <code>graft.lock</code>의 소스 패키지를 OSV 및 Arch Security Tracker와 정확히 대조하며, CI용 <code>--fail-on high --fixable --json</code> 옵션을 제공합니다.",
      "feat.b4Title": "Unison 스타일 정규 AST 해싱",
      "feat.b4Desc":
        "<code>graft eval --hashes</code>는 주석, 포매팅, 알파 동치인 지역 변수 이름 변경을 무시하고 구조적 해시를 계산합니다.",
      "feat.b5Title": "암호학적 검증 & 오프라인 재현",
      "feat.b5Desc":
        "Debian <code>InRelease</code> 및 RPM-MD <code>repomd.xml</code> SHA256 체인, 추가 저장소·릴리스 타볼 <code>gpgv</code> 서명, <code>archive</code>/<code>github</code> 필수 SHA-256 검증, Nix narinfo ed25519 검증, 그리고 엄격한 <code>GRAFT_OFFLINE=1 --locked</code> 오프라인 재현을 지원합니다.",
      "feat.b6Title": "깔끔한 바이너리 노출 & 원자적 프로파일",
      "feat.b6Desc":
        "<code>graft install</code>, <code>graft home</code>, <code>isolate(...)</code>는 요청한 루트 패키지의 바이너리<em>만</em> 노출해 <code>ldd</code>나 <code>iconv</code> 같은 전이 도구가 새어 나오지 않으며, 세대별 비교(<code>profile diff</code>), 즉시 롤백, 가비지 컬렉션을 제공합니다.",

      "lang.eyebrow": "언어 & 도구",
      "lang.title": "표현력 있는 문법. 올인원 CLI.",
      "lang.lead":
        '<a href="https://github.com/graft-os/graft/blob/main/docs/language.md" target="_blank" rel="noopener noreferrer" class="inline-link">docs/language.md ↗</a>를 바탕으로 Graft의 핵심 타입, 함수형 파이프라인, 내장 함수, 개발자 도구를 살펴보세요.',
      "lang.tabTypes": "값 & 타입",
      "lang.tabPipelines": "파이프라인 & 레코드",
      "lang.tabShells": "빌드 & 셸 입력",
      "lang.tabBuiltins": "내장 함수",
      "lang.tabCli": "CLI & 에디터 도구",

      "qs.eyebrow": "빠른 시작",
      "qs.title": "2분 안에 Graft를 시작해 보세요.",
      "qs.lead":
        "Rust 1.85+로 소스에서 빌드하고, 자체 호스팅 <code>graft.graft</code> 레시피로 설치한 뒤 제로 패치 크로스 배포판 셸을 바로 실행할 수 있습니다.",
      "qs.s1Title": "클론 및 자체 설치",
      "qs.s2Title": "여러 배포판 도구 즉석 실행",
      "qs.s3Title": "선언적 개발 셸 진입",
      "qs.s4Title": "검사, 포매팅, 보안 감사 및 추적",

      "cta.eyebrow": "오픈 소스 · Apache-2.0",
      "cta.title": "모든 생태계를 하나로 접목할 준비가 되셨나요?",
      "cta.desc":
        "업스트림 ELF를 단 한 줄도 패치하지 않는 선언적·정적 타입·커널 불변 패키지 매니저.",
      "cta.btnRepo": "GitHub에서 보기",
      "cta.btnDocs": "언어 레퍼런스",

      "footer.tagline":
        "Rust로 작성된 함수형 패키지 매니저 · <code>graft.graft</code>로 자체 호스팅.",
      "footer.colProduct": "제품",
      "footer.colDev": "개발자",
      "footer.colOss": "오픈 소스",
      "footer.langDocs": "언어 문서 ↗",
      "footer.examples": "예제 모음 ↗",
      "footer.repo": "GitHub 저장소 ↗",
      "footer.license": "Apache-2.0 라이선스 ↗",
      "footer.copy": "© graft-os · Rust로 제작",
      "footer.sub": "제로 패치 FHS · 커널 불변 CAS",

      "toast.copied": "클립보드에 복사되었습니다",
      "toast.darkOn": "다크 모드가 켜졌습니다",
      "toast.lightOn": "라이트 모드가 켜졌습니다",
      "toast.motionOn": "안티그래비티 모션이 켜졌습니다",
      "toast.motionOff": "안티그래비티 모션이 일시정지되었습니다",
      "toast.langSwitched": "한국어로 전환되었습니다",
    },
  };

  function getActiveLang() {
    return document.documentElement.getAttribute("lang") === "ko" ? "ko" : "en";
  }

  function t(key) {
    const lang = getActiveLang();
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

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
      "compose", "isolate", "sandbox", "shell", "build", "pkgbuild", "archive", "github", "home",
      "system", "inputs", "map", "filter", "any", "all", "foldl", "range", "sort",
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
     Interactive Data (Bilingual EN / KO)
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
      title: {
        en: "Debian 13 (Trixie) + Security & Snapshots",
        ko: "Debian 13 (Trixie) + 보안 업데이트 & 스냅샷",
      },
      abi: "Pkg<debian:trixie:x86_64>",
      summary: {
        en: "Graft's primary binary siphon. Verifies InRelease → Packages.gz/xz SHA256 chains across trixie, trixie-updates, and trixie-security, and supports timestamped snapshot.debian.org pins so graft.lock URLs never vanish after point releases.",
        ko: "Graft의 기본 바이너리 사이펀입니다. trixie, trixie-updates, trixie-security 전반의 InRelease → Packages.gz/xz SHA256 체인을 검증하며, 포인트 릴리스 이후에도 graft.lock URL이 사라지지 않도록 타임스탬프 기반 snapshot.debian.org 고정을 지원합니다.",
      },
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
      title: {
        en: "Arch Linux + Chaotic-AUR & Archive Pins",
        ko: "Arch Linux + Chaotic-AUR & 아카이브 날짜 고정",
      },
      abi: "Pkg<arch:latest:x86_64>",
      summary: {
        en: "Resolves Arch core, extra, and multilib databases directly, supports Arch Linux Archive date pins (e.g. 2025-11-01), and layers third-party pacman servers like Chaotic-AUR with standard pacman shadowing order.",
        ko: "Arch의 core, extra, multilib 데이터베이스를 직접 해석하고, Arch Linux Archive 날짜 고정(예: 2025-11-01) 및 표준 pacman 우선순위를 따르는 Chaotic-AUR 같은 서드파티 서버 레이어링을 지원합니다.",
      },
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
      title: {
        en: "Nix Binary Cache — Without Nix Installed",
        ko: "Nix 설치 없이 바로 쓰는 Nix 바이너리 캐시",
      },
      abi: "Pkg<nix:nixos-unstable:x86_64>",
      summary: {
        en: "Fetches prebuilt store paths directly from cache.nixos.org using nixpkgs attribute names (including multi-output selectors like jq^man). Every narinfo is verified against cache.nixos.org's ed25519 key and every NAR is checked against its signed NarHash.",
        ko: "nixpkgs 속성 이름(jq^man 같은 다중 출력 선택자 포함)으로 cache.nixos.org에서 사전 빌드된 스토어 경로를 직접 가져옵니다. 모든 narinfo는 ed25519 공개키로, 모든 NAR은 서명된 NarHash로 검증됩니다.",
      },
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
      title: {
        en: "CachyOS — x86-64-v3 / v4 / znver4 Optimized",
        ko: "CachyOS — x86-64-v3 / v4 / znver4 CPU 최적화",
      },
      abi: "Pkg<cachyos:v3:x86_64>",
      summary: {
        en: "First-class registry layering CachyOS's microarchitecture-optimized repositories (v3, v4, znver4, generic) over Arch Linux's base repositories for faster native binaries with zero local compilation.",
        ko: "Arch Linux 기본 저장소 위에 CachyOS의 마이크로아키텍처 최적화 저장소(v3, v4, znver4, generic)를 레이어링하여, 로컬 컴파일 없이 더 빠른 네이티브 바이너리를 즉시 사용할 수 있습니다.",
      },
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
      title: {
        en: "Ubuntu LTS + Universe & PPAs",
        ko: "Ubuntu LTS + Universe & 서드파티 PPA",
      },
      abi: "Pkg<ubuntu:noble:x86_64>",
      summary: {
        en: "Supports Ubuntu releases (default noble) across main, restricted, universe, and multiverse with automatic -updates and -security feeds, plus signed third-party apt repositories and PPAs.",
        ko: "Ubuntu 릴리스(기본 noble)의 main, restricted, universe, multiverse 컴포넌트와 자동 -updates/-security 피드, 그리고 서명된 서드파티 apt 저장소 및 PPA를 지원합니다.",
      },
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
      title: {
        en: "Alpine Linux — Lean musl Closures",
        ko: "Alpine Linux — 초경량 musl 클로저",
      },
      abi: "Pkg<alpine:3.21:x86_64>",
      summary: {
        en: "Siphons minimal APKINDEX packages built against musl libc (3.21 or edge). Because musl and glibc are distinct phantom ABI domains, Graft guarantees they never collide inside one FHS.",
        ko: "musl libc 기반으로 빌드된 초경량 APKINDEX 패키지(3.21 또는 edge)를 가져옵니다. musl과 glibc는 서로 다른 팬텀 ABI 도메인으로 구분되므로 하나의 FHS 안에서 절대 충돌하지 않습니다.",
      },
      code: `import alpine from registry.alpine {
  release = "3.21", -- or "edge"
  arch = "x86_64",
}

let mini = compose alpine.{ busybox, jq, curl }`,
      cli: `graft tree alpine#curl`,
    },
    fedora: {
      provider: "registry.fedora",
      title: {
        en: "Fedora — RPM-MD Everything + Updates & Rawhide",
        ko: "Fedora — RPM-MD Everything + 업데이트 & Rawhide",
      },
      abi: "Pkg<fedora:42:x86_64>",
      summary: {
        en: "Verifies repomd.xml → primary.xml SHA256 chains across Everything and updates (plus Rawhide), translates RPM rich boolean dependencies, unpacks .rpm CPIO payloads in pure Rust, and layers custom RPM repos like RPM Fusion or COPR.",
        ko: "Everything과 updates(및 Rawhide) 전반의 repomd.xml → primary.xml SHA256 체인을 검증하고, RPM rich boolean 의존성을 해석하며, 순수 Rust로 .rpm CPIO 페이로드를 언팩하고 RPM Fusion·COPR 같은 커스텀 RPM 저장소 레이어링을 지원합니다.",
      },
      code: `import fedora from registry.fedora {
  release = "42", -- or "41", "43", "rawhide"
  repos = [{
    name = "rpmfusion-free",
    url  = "https://download1.rpmfusion.org/free/fedora/releases/$releasever/Everything/$basearch/os",
  }],
}

let default = shell {
  env = compose fedora.{ bash, coreutils, jq },
}`,
      cli: `graft run fedora#jq -- --version`,
    },
    opensuse: {
      provider: "registry.opensuse",
      title: {
        en: "openSUSE — Tumbleweed, Slowroll & Leap",
        ko: "openSUSE — Tumbleweed, Slowroll & Leap",
      },
      abi: "Pkg<opensuse:tumbleweed:x86_64>",
      summary: {
        en: "Streams verified RPM-MD metadata for Tumbleweed (including aarch64 ports), Slowroll, and Leap (oss + update/sle/backports), with built-in OSV vulnerability auditing via graft audit.",
        ko: "Tumbleweed(aarch64 ports 포함), Slowroll, Leap(oss + update/sle/backports)의 검증된 RPM-MD 메타데이터를 스트리밍하며, graft audit의 OSV 취약점 감사를 기본 지원합니다.",
      },
      code: `import suse from registry.opensuse {
  release = "tumbleweed", -- or "slowroll", "15.6", "16.0"
  arch = "x86_64",
}

let tools = [
  isolate suse.ripgrep,
  isolate suse.jq,
]`,
      cli: `graft run opensuse#ripgrep -- --version`,
    },
    void: {
      provider: "registry.void",
      title: {
        en: "Void Linux — XBPS for glibc & musl",
        ko: "Void Linux — glibc & musl XBPS 지원",
      },
      abi: "Pkg<void:glibc:x86_64>",
      summary: {
        en: "Extracts index.plist directly from Void's zstd-compressed XBPS repodata for both glibc and musl releases across x86_64 and aarch64, keeping glibc and musl cleanly separated by phantom ABI types.",
        ko: "x86_64와 aarch64 전반에서 Void의 zstd 압축 XBPS repodata로부터 index.plist를 직접 추출하며, glibc와 musl 릴리스를 팬텀 ABI 타입으로 깔끔하게 분리합니다.",
      },
      code: `import voidGlibc from registry.void { release = "glibc" }
import voidMusl  from registry.void { release = "musl" }

let default = shell {
  env   = compose voidGlibc.{ bash, coreutils },
  tools = [ isolate voidMusl.jq ],
}`,
      cli: `graft run void:musl#jq -- --version`,
    },
    pkgbuild: {
      provider: "pkgbuild { ... } & repos = [...]",
      title: {
        en: "Vendored AUR PKGBUILDs & Signed Third-Party Repos",
        ko: "벤더링된 AUR PKGBUILD & 서명된 서드파티 저장소",
      },
      abi: "Build · makepkg sandbox",
      summary: {
        en: "Vendor AUR or official Arch PKGBUILDs locally so you can review them before building in a hermetic makepkg sandbox resolved from .SRCINFO—or attach gpgv-verified apt repositories like Docker, VS Code, or NVIDIA directly to Debian.",
        ko: "AUR 또는 공식 Arch PKGBUILD를 로컬에 벤더링해 검토한 뒤 .SRCINFO 기반으로 해석된 격리 makepkg 샌드박스에서 빌드하거나, Docker·VS Code·NVIDIA 같은 gpgv 검증 apt 저장소를 Debian에 바로 결합할 수 있습니다.",
      },
      code: `import arch from registry.arch {}

-- Vendor first with: graft pkgbuild fetch aur:yay-bin
let yay = pkgbuild {
  src = ./pkgbuilds/yay-bin,
  registry = arch,
  main = "yay",
}`,
      cli: `graft pkgbuild fetch aur:yay-bin && graft build examples/pkgbuild.graft`,
    },
    github: {
      provider: "github { ... } / archive { ... }",
      title: {
        en: "GitHub Releases & URLs — Pinned Prebuilt Tarballs",
        ko: "GitHub 릴리스 & URL — 해시 고정 사전 빌드 타볼",
      },
      abi: "Pkg<debian:trixie:x86_64> (via domain = debian)",
      summary: {
        en: "Streams prebuilt .tar.zst/.tar.xz/.tar.gz release tarballs directly to disk, verifies mandatory SHA-256 digests (an empty sha256 prints the hash and refuses to unpack) and optional gpgv detached signatures before unpacking into the CAS, and records them in graft.lock for offline replay. Without domain, archives must be isolate()d; setting domain = debian lets them join Debian compose and interpolate as \"${llvm}/bin/clang\".",
        ko: "사전 빌드된 .tar.zst/.tar.xz/.tar.gz 릴리스 타볼을 디스크로 스트리밍하고, 필수 SHA-256 해시(빈 sha256은 해시만 출력하고 언팩을 거부)와 선택적 gpgv 분리 서명을 검증한 뒤 CAS에 언팩하여 오프라인 재현용 graft.lock에 기록합니다. domain이 없으면 isolate()로 격리해 사용하며, domain = debian을 지정하면 Debian compose에 합류하고 \"${llvm}/bin/clang\"처럼 문자열 보간할 수 있습니다.",
      },
      code: `import debian from registry.debian { release = "trixie" }

let llvm = github {
  name = "llvm",
  repo = "llvm/llvm-project",
  tag = "llvmorg-23.1.3",
  asset = {
    x86_64 = "LLVM-23.1.3-Linux-X64.tar.zst",
    aarch64 = "LLVM-23.1.3-Linux-ARM64.tar.zst",
  },
  sha256 = {
    x86_64 = "14d2f701eb68fb799001bdea6231048f3990690fa2f406d563555ff8f744daba",
    aarch64 = "1154f37ec15b5654fcb8cc3a8a2352a4cc4eef44bdff7ddd47fb10ea85c82f01",
  },
  strip = 1,
  domain = debian, -- omit to require isolate()
  -- key = ./keys/llvm-release.asc, -- optional gpgv .sig
}

let default = shell {
  env = compose(
    debian.{ bash, coreutils, libc6-dev } ++ [
      debian."libstdc++6",
      llvm,
    ],
  ),
  vars = { CC = "\${llvm}/bin/clang" },
}`,
      cli: `graft lock examples/github_release.graft`,
    },
  };

  const ABI_MODES = {
    broken: {
      filename: "examples/type_error.graft",
      typeTag: "Pkg<debian:trixie:x86_64> vs Pkg<arch:latest:x86_64>",
      note: {
        en: "Checked statically before a single byte is downloaded",
        ko: "단 1바이트도 다운로드하기 전에 정적으로 검사됩니다",
      },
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
      note: {
        en: "Domain-erased App shim isolates foreign loader & libraries cleanly",
        ko: "도메인이 소거된 App 심이 외부 로더와 라이브러리를 깔끔하게 격리합니다",
      },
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
      tag: { en: "Stage 01 · Compiler Frontend", ko: "단계 01 · 컴파일러 프론트엔드" },
      title: {
        en: "Parser, Structural Type Checker & Lazy Open Records",
        ko: "파서, 구조적 타입 체커 & 지연 오픈 레코드",
      },
      desc: {
        en: "Every .graft file is parsed into a strongly typed AST with phantom ABI domain types, call-site checked unannotated lambdas, and lazy self/super record merging before any network request is made.",
        ko: "모든 .graft 파일은 네트워크 요청이 일어나기 전에 팬텀 ABI 도메인 타입, 호출 지점 검사 람다, 지연 self/super 레코드 병합을 갖춘 강타입 AST로 파싱·검증됩니다.",
      },
      bullets: {
        en: [
          "Multi-error diagnostics with human, <code>--format json</code>, and <code>--format github</code> PR annotations.",
          "Unified deep-merge operator <code>&amp;</code> replaces <code>overrideAttrs</code> / <code>finalAttrs</code>.",
          "Unison-style canonical AST hashes ignore comments, whitespace, and local variable renames.",
        ],
        ko: [
          "사람 친화적 출력, <code>--format json</code>, <code>--format github</code> PR 주석을 지원하는 다중 오류 진단.",
          "단일 딥 머지 연산자 <code>&amp;</code> 하나로 <code>overrideAttrs</code> / <code>finalAttrs</code>를 대체.",
          "주석, 공백, 지역 변수 이름 변경을 무시하는 Unison 스타일 정규 AST 해시.",
        ],
      },
      artifact: `.graft source
  ├── Lexer + Recursive-Descent Parser
  ├── Structural Type Checker (Pkg<AbiDomain>)
  ├── Call-site Lambda Verification
  └── Lazy Evaluator (self / super / & / |>)`,
    },
    {
      tag: { en: "Stage 02 · Upstream Siphons", ko: "단계 02 · 업스트림 사이펀" },
      title: {
        en: "Cryptographically Verified Registry Index Siphons",
        ko: "암호학적으로 검증된 레지스트리 인덱스 사이펀",
      },
      desc: {
        en: "Rather than recompiling upstream packages from scratch, Graft streams and verifies native distribution indices across nine ecosystems as well as SHA-256-pinned GitHub Releases and URL tarballs.",
        ko: "업스트림 패키지를 처음부터 다시 컴파일하는 대신, 아홉 개 생태계의 네이티브 배포판 인덱스와 SHA-256 고정 GitHub 릴리스·URL 타볼을 스트리밍하며 검증합니다.",
      },
      bullets: {
        en: [
          "Debian &amp; Ubuntu: <code>InRelease</code> → <code>Packages.gz/xz</code> SHA256 chain + <code>gpgv</code>.",
          "Fedora &amp; openSUSE: SHA256-verified <code>repomd.xml</code> → <code>primary.xml</code> + pure-Rust RPM/CPIO.",
          "Arch, CachyOS, Void (<code>index.plist</code>/<code>.xbps</code>), Alpine <code>APKINDEX</code> &amp; Nix ed25519 narinfos.",
          "Prebuilt tarballs (<code>github</code> / <code>archive</code>): streamed to disk with mandatory SHA-256 &amp; optional <code>gpgv</code> <code>.sig</code> checks.",
        ],
        ko: [
          "Debian &amp; Ubuntu: <code>InRelease</code> → <code>Packages.gz/xz</code> SHA256 체인 + <code>gpgv</code> 서명 검증.",
          "Fedora &amp; openSUSE: SHA256 검증된 <code>repomd.xml</code> → <code>primary.xml</code> 및 순수 Rust RPM/CPIO 언팩.",
          "Arch, CachyOS, Void(<code>index.plist</code>/<code>.xbps</code>), Alpine <code>APKINDEX</code> 및 Nix ed25519 narinfo.",
          "사전 빌드 타볼(<code>github</code> / <code>archive</code>): 디스크 스트리밍, 필수 SHA-256 검증 및 선택적 <code>gpgv</code> <code>.sig</code> 서명 확인.",
        ],
      },
      artifact: `Registry Siphons
  ├── Debian/Ubuntu   ──► InRelease + Packages.xz + updates/security
  ├── Fedora/openSUSE ──► repomd.xml + primary.xml + .rpm (CPIO)
  ├── Void Linux      ──► <arch>-repodata + index.plist + .xbps
  ├── Arch/CachyOS    ──► core / extra / multilib.db + Chaotic-AUR
  ├── Alpine          ──► APKINDEX.tar.gz (musl)
  ├── Nix             ──► Hydra eval + ed25519 narinfo + NAR
  └── Releases / URLs ──► github/archive + SHA-256 (+ gpgv .sig)`,
    },
    {
      tag: { en: "Stage 03 · Dependency Resolution", ko: "단계 03 · 의존성 해석" },
      title: {
        en: "Constraint-Aware Backtracking Solver & graft.lock",
        ko: "제약 조건 인식 백트래킹 솔버 & graft.lock",
      },
      desc: {
        en: "Resolves complex distro dependency graphs deterministically, pinning exact archive URLs, source package metadata, and cryptographic hashes into graft.lock right beside the recipe.",
        ko: "복잡한 배포판 의존성 그래프를 결정론적으로 해석하고, 정확한 아카이브 URL, 소스 패키지 메타데이터, 암호화 해시를 레시피 옆의 graft.lock에 고정합니다.",
      },
      bullets: {
        en: [
          "Full dpkg version ordering, version intersection, and re-selection.",
          "OR-dependency backtracking on transitive conflicts, versioned <code>Provides</code>, and <code>Conflicts</code>/<code>Breaks</code>.",
          "<code>graft lock dir/x.graft</code> writes <code>dir/graft.lock</code> automatically (<code>-o</code> overrides), recording source packages for <code>graft audit</code>.",
        ],
        ko: [
          "완전한 dpkg 버전 정렬, 버전 교집합 계산 및 재선택 지원.",
          "전이 충돌 시 OR-의존성 백트래킹, 버전 지정 <code>Provides</code> 및 <code>Conflicts</code>/<code>Breaks</code> 처리.",
          "<code>graft lock dir/x.graft</code>는 기본적으로 <code>dir/graft.lock</code>을 생성(<code>-o</code>로 재정의)하며 <code>graft audit</code>용 소스 패키지 정보를 기록.",
        ],
      },
      artifact: `graft.lock (beside recipe; -o overrides)
  ├── package: jq 1.7.1-3+deb13u1
  │   ├── source: jq (1.7.1-3+deb13u1)
  │   ├── sha256: 9f41e8c3…a02b
  │   └── deps:   [libc6, libjq1, libonig5]
  └── reproducible offline via GRAFT_OFFLINE=1 --locked`,
    },
    {
      tag: { en: "Stage 04 · Storage Layer", ko: "단계 04 · 스토리지 레이어" },
      title: {
        en: "Kernel-Immutable Content-Addressed Store (~/.graft)",
        ko: "커널 불변 콘텐츠 주소 지정 저장소 (~/.graft)",
      },
      desc: {
        en: "Unpacked package files are deduplicated by content hash with read-only permissions (0444/0555), allowing zero-copy hardlinked rootfs assembly across environments.",
        ko: "압축 해제된 패키지 파일은 콘텐츠 해시 단위로 중복 제거되어 읽기 전용 권한(0444/0555)으로 저장되며, 여러 환경 간 제로 카피 하드링크로 rootfs를 조립합니다.",
      },
      bullets: {
        en: [
          "<code>objects/&lt;2hex&gt;/&lt;sha256&gt;-&lt;mode&gt;</code> — file-level deduplicated immutable blobs.",
          "<code>envs/&lt;env-sha256&gt;/rootfs/</code> — zero-copy hardlinked virtual FHS.",
          "<code>builds/&lt;input-hash&gt;/out/</code> — hermetic build cache keyed by CA output hashes.",
        ],
        ko: [
          "<code>objects/&lt;2hex&gt;/&lt;sha256&gt;-&lt;mode&gt;</code> — 파일 단위 중복 제거 불변 블롭.",
          "<code>envs/&lt;env-sha256&gt;/rootfs/</code> — 제로 카피 하드링크 가상 FHS.",
          "<code>builds/&lt;input-hash&gt;/out/</code> — CA 출력 해시로 인덱싱되는 격리 빌드 캐시.",
        ],
      },
      artifact: `~/.graft/
  ├── objects/a4/a49c21…e9-0555   (immutable blob)
  ├── packages/<pkg-sha256>/      (unpacked archive)
  ├── envs/<env-sha256>/rootfs/   (hardlinked FHS)
  └── builds/<input-hash>/out/    (CA build output)`,
    },
    {
      tag: { en: "Stage 05 · Execution Runtime", ko: "단계 05 · 실행 런타임" },
      title: {
        en: "Zero-Patch FHS Sandbox & Clean Binary Shims",
        ko: "제로 패치 FHS 샌드박스 & 깔끔한 바이너리 심",
      },
      desc: {
        en: "Environments mount their immutable rootfs read-only with isolated tmpfs /tmp and /dev, binding $PWD at /work—so upstream ELFs execute untouched without a single patchelf call.",
        ko: "각 환경은 불변 rootfs를 읽기 전용으로 마운트하고 격리된 tmpfs /tmp·/dev와 $PWD:/work 바인드를 구성해, patchelf 호출 없이 업스트림 ELF를 그대로 실행합니다.",
      },
      bullets: {
        en: [
          "Prefers <code>bwrap</code> (user + mount namespaces), falling back to <code>unshare</code> or direct <code>ld-linux</code>/<code>ld-musl</code>.",
          "Hermetic builds disable network by default (opt-in via <code>network = true</code>).",
          "<code>isolate(...)</code> exposes only root package binaries (ELFs, symlinks, <code>#!</code> scripts).",
        ],
        ko: [
          "<code>bwrap</code>(user + mount 네임스페이스)을 우선 사용하고, <code>unshare</code> 또는 <code>ld-linux</code>/<code>ld-musl</code> 직접 실행으로 폴백.",
          "격리 빌드는 기본적으로 네트워크를 차단합니다(<code>network = true</code>로 명시적 허용).",
          "<code>isolate(...)</code>는 루트 패키지의 바이너리(ELF, 심볼릭 링크, <code>#!</code> 스크립트)만 노출합니다.",
        ],
      },
      artifact: `Zero-Patch FHS Runtime
  1. bwrap   ──► ro-bind rootfs + tmpfs /tmp,/dev + bind $PWD:/work
  2. unshare ──► Linux user+mount namespace fallback
  3. loader  ──► direct ld-linux.so / ld-musl.so invocation`,
    },
  ];

  const LANG_TABS = {
    types: (lang) =>
      lang === "ko"
        ? `
      <table class="ref-table">
        <thead>
          <tr><th>타입</th><th>리터럴 &amp; 생성자</th></tr>
        </thead>
        <tbody>
          <tr><td>Int / Bool</td><td><code>42</code>, <code>-7</code> (64비트 오버플로 검사), <code>true</code>, <code>false</code></td></tr>
          <tr><td>String / Path</td><td><code>"text \${expr}"</code>, 들여쓰기 제거 원시 문자열 <code>"""..."""</code>, 상대 경로 <code>./src</code></td></tr>
          <tr><td>Cmd</td><td><code>cmd "make -C \${src}"</code> — 참조된 패키지를 추적하는 명령 템플릿</td></tr>
          <tr><td>List&lt;T&gt;</td><td><code>[1, 2, 3]</code> — 동종(homogeneous) 정적 타입 리스트</td></tr>
          <tr><td>{ a: T, .. }</td><td>중첩 점 표기법 <code>{ b.c = 2 }</code>과 딥 머지 <code>&amp;</code>를 지원하는 지연 오픈 레코드</td></tr>
          <tr><td>fn(A, B) -&gt; C</td><td><code>\\x, y -&gt; x + y</code> 또는 타입 표기 <code>fn(x: Int) -&gt; x * 2</code> (호출 지점 검사)</td></tr>
          <tr><td>Pkg&lt;Domain&gt;</td><td><code>debian.jq</code>, <code>debian."libstdc++6"</code>, <code>github { ... }</code>, <code>archive { ... }</code> — 레지스트리 또는 아카이브 ABI 도메인 태그 포함</td></tr>
          <tr><td>Env&lt;Domain&gt;</td><td><code>compose debian.{ bash, jq }</code> — 이종 ABI 합성을 컴파일 타임에 차단</td></tr>
          <tr><td>App</td><td><code>isolate arch.neovim</code> (CLI 심) 또는 <code>sandbox arch.firefox</code> (FHS 앱)</td></tr>
          <tr><td>Shell / Build</td><td><code>shell { ... }</code>, <code>build { ... }</code>, <code>pkgbuild { ... }</code>, <code>home { ... }</code>, <code>system { ... }</code></td></tr>
        </tbody>
      </table>
    `
        : `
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
          <tr><td>Pkg&lt;Domain&gt;</td><td><code>debian.jq</code>, <code>debian."libstdc++6"</code>, <code>github { ... }</code>, <code>archive { ... }</code> — tagged with registry or archive ABI domain</td></tr>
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
    shells: (lang) => {
      const code = `import debian from registry.debian { release = "trixie" }

let llvm = github {
  name = "llvm",
  repo = "llvm/llvm-project",
  tag = "llvmorg-23.1.3",
  asset = { x86_64 = "LLVM-23.1.3-Linux-X64.tar.zst" },
  sha256 = {
    x86_64 = "14d2f701eb68fb799001bdea6231048f3990690fa2f406d563555ff8f744daba",
  },
  strip = 1,
  domain = debian,
}

let llvm_shared = build {
  name = "llvm-shared",
  toolchain = compose(
    debian.{ bash, coreutils, libc6-dev, zlib1g-dev } ++ [
      debian.libzstd-dev, debian."libstdc++-14-dev", llvm,
    ],
  ),
  run = cmd "set -euo pipefail; mkdir -p \\"$OUT/lib\\"; LIBS=$(\\"\${llvm}/bin/llvm-config\\" --libfiles x86 aarch64 passes irreader bitwriter analysis); \\"\${llvm}/bin/clang++\\" -fuse-ld=lld -shared -o \\"$OUT/lib/libLLVM.so.23.1\\" -Wl,--gc-sections -static-libstdc++ -static-libgcc -Wl,--whole-archive $LIBS -Wl,--no-whole-archive -Wl,-Bstatic -lz -lzstd -Wl,-Bdynamic -lpthread -ldl -lm",
}

let default = shell {
  env = compose(
    debian.{ bash, coreutils, libc6-dev } ++ [
      debian."libstdc++6", llvm,
    ],
  ),
  inputs = [llvm_shared],
  vars = {
    CC = "\${llvm}/bin/clang",
    LD = "\${llvm}/bin/ld.lld",
    LLVM_LIB = "\${llvm_shared}/lib/libLLVM.so.23.1",
  },
}`;
      const info =
        lang === "ko"
          ? {
              heading: "examples/llvm_shared.graft — shell.inputs & 보간",
              bullets: [
                "LLVM 23.1.3 공식 릴리스 타볼은 LLVM을 정적 <code>libLLVM*.a</code>로만 제공합니다. 이 <code>build</code>는 이를 glibc에만 의존하는 ~65 MiB <code>libLLVM.so.23.1</code>로 링크해, 같은 릴리스의 <code>clang</code>·<code>ld.lld</code>와 함께 컴파일러의 LLVM 백엔드를 구동할 수 있게 합니다.",
                "<code>shell { inputs = [llvm_shared] }</code>는 빌드 결과를 샌드박스 내 <code>/inputs/llvm-shared</code>에 읽기 전용으로 마운트하고 <code>$INPUT_LLVM_SHARED</code>를 노출합니다.",
                '<code>"\${llvm}/bin/clang"</code>과 <code>"\${llvm_shared}/lib/libLLVM.so.23.1"</code>은 샌드박스에서는 마운트 경로로, <code>graft env</code> 및 직접 로더 모드에서는 호스트 CAS 경로로 자동 변환됩니다.',
              ],
              cliComment: "# 레시피 옆에 graft.lock 생성, 빌드, 검증 및 활성화",
            }
          : {
              heading: "examples/llvm_shared.graft — shell.inputs & Interpolation",
              bullets: [
                "LLVM 23.1.3's official release tarball ships LLVM only as static <code>libLLVM*.a</code>. This <code>build</code> links them into a ~65 MiB <code>libLLVM.so.23.1</code> depending only on glibc—ready to drive a compiler's LLVM backend alongside <code>clang</code> and <code>ld.lld</code>.",
                "<code>shell { inputs = [llvm_shared] }</code> mounts the cached build read-only at <code>/inputs/llvm-shared</code> inside sandboxes and exports <code>$INPUT_LLVM_SHARED</code>.",
                '<code>"\${llvm}/bin/clang"</code> and <code>"\${llvm_shared}/lib/libLLVM.so.23.1"</code> expand to sandbox mount paths inside <code>bwrap</code>/<code>unshare</code> and rewrite to host CAS paths under <code>graft env</code>.',
              ],
              cliComment: "# Lock beside recipe, build, verify, or activate on host",
            };
      return `
      <div class="ref-grid">
        <div>
          <pre class="code-block compact"><code>${highlightGraft(code)}</code></pre>
        </div>
        <div class="ref-group">
          <h4>${info.heading}</h4>
          <ul class="stage-bullets">
            ${info.bullets.map((b) => `<li>${b}</li>`).join("")}
          </ul>
          <pre class="code-block compact"><code><span class="tok-cm">${info.cliComment}</span>
graft lock examples/llvm_shared.graft
graft build examples/llvm_shared.graft
graft develop examples/llvm_shared.graft -c verify-libllvm
eval "$(graft env examples/llvm_shared.graft)"</code></pre>
        </div>
      </div>
    `;
    },
    builtins: (lang) => {
      const h =
        lang === "ko"
          ? ["리스트", "레코드", "문자열 & 단언(Assert)", "패키지 & 샌드박스 내장 함수"]
          : ["Lists", "Records", "Strings &amp; Assertions", "Package &amp; Sandbox Builtins"];
      return `
      <div class="ref-grid">
        <div class="ref-group">
          <h4>${h[0]}</h4>
          <div class="chip-list">
            ${["map", "filter", "any", "all", "foldl", "range", "len", "head", "tail", "sort", "reverse", "unique", "flatten", "contains", "optionals"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
        <div class="ref-group">
          <h4>${h[1]}</h4>
          <div class="chip-list">
            ${["keys", "values", "has", "getOr", "mapValues", "fromEntries", "r.{ a, b }", "a & b", "self", "super"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
        <div class="ref-group">
          <h4>${h[2]}</h4>
          <div class="chip-list">
            ${["toString", "split", "join", "replace", "trim", "upper", "lower", "startsWith", "endsWith", "assert"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
        <div class="ref-group">
          <h4>${h[3]}</h4>
          <div class="chip-list">
            ${["compose", "isolate", "sandbox", "shell", "build", "pkgbuild", "archive", "github", "home", "system"]
              .map((fn) => `<span class="fn-chip">${fn}</span>`)
              .join("")}
          </div>
        </div>
      </div>
    `;
    },
    cli: (lang) =>
      lang === "ko"
        ? `
      <table class="ref-table">
        <thead>
          <tr><th>명령어</th><th>용도</th></tr>
        </thead>
        <tbody>
          <tr><td>graft check [--format human|json|github]</td><td>파일의 모든 문법·타입 오류를 한 번에 보고하며 GitHub PR 주석 형식 지원</td></tr>
          <tr><td>graft fmt [--check | --diff | -]</td><td>주석을 보존하며 동일한 AST 왕복 변환을 검증하는 포매터</td></tr>
          <tr><td>graft eval [--hashes]</td><td>표현식을 평가하고 Unison 스타일 정규 AST 해시를 확인</td></tr>
          <tr><td>graft repl [file.graft]</td><td><code>:t expr</code>, <code>:env</code>, <code>:load</code>, <code>:reset</code>을 지원하는 대화형 평가기</td></tr>
          <tr><td>graft run / graft develop</td><td>즉석 실행(<code>debian#jq</code>) 또는 훅과 툴체인이 포함된 선언적 개발 셸</td></tr>
          <tr><td>graft lock [file.graft] [-o path] [--check]</td><td>기본적으로 레시피 옆에 <code>graft.lock</code>을 작성(<code>-o</code>로 경로 재정의)하며, 모든 명령이 해당 위치에서 읽음</td></tr>
          <tr><td>graft build [-o result]</td><td>격리된 CA 빌드 및 조기 차단 캐싱을 지원하는 다단계 빌드 DAG</td></tr>
          <tr><td>graft audit [graft.lock]</td><td>OSV 및 Arch Security Tracker 기반의 정확한 소스 패키지 CVE 감사</td></tr>
          <tr><td>graft tree &lt;pkg&gt; --why &lt;dep&gt;</td><td>특정 전이 의존성이 클로저에 포함된 이유를 역추적</td></tr>
          <tr><td>graft profile / gc / store verify</td><td>원자적 세대 관리, 차이 비교, 롤백, GC 정리 및 CAS 무결성 복구</td></tr>
        </tbody>
      </table>
    `
        : `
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
          <tr><td>graft lock [file.graft] [-o path] [--check]</td><td>Writes <code>graft.lock</code> beside the recipe by default (<code>-o</code> overrides); every command reads it from there</td></tr>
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
      showToast(t("toast.copied"));
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(t("toast.copied"));
    }
  }

  /* ==========================================================================
     Interactive Widgets
     ========================================================================== */

  const langRefreshers = [];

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
        const timer = setTimeout(() => {
          outEl.innerHTML += (idx > 0 ? "\n" : "") + line;
        }, idx * 140);
        lineTimers.push(timer);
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

    let currentKey = "debian";
    let currentCli = "";

    function selectRegistry(key) {
      const reg = REGISTRIES[key];
      if (!reg) return;
      currentKey = key;
      const lang = getActiveLang();

      cards.forEach((c) => {
        const active = c.dataset.registry === key;
        c.classList.toggle("active", active);
        c.setAttribute("aria-selected", String(active));
      });
      providerEl.textContent = reg.provider;
      titleEl.textContent = reg.title[lang] || reg.title.en;
      abiEl.textContent = reg.abi;
      summaryEl.textContent = reg.summary[lang] || reg.summary.en;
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

    langRefreshers.push(() => selectRegistry(currentKey));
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

    let currentMode = "broken";

    function setMode(mode) {
      currentMode = mode;
      const data = ABI_MODES[mode];
      const lang = getActiveLang();
      const isBroken = mode === "broken";

      btnBroken.classList.toggle("active", isBroken);
      btnBroken.setAttribute("aria-selected", String(isBroken));
      btnSafe.classList.toggle("active", !isBroken);
      btnSafe.setAttribute("aria-selected", String(!isBroken));

      fileEl.textContent = data.filename;
      typeEl.textContent = data.typeTag;
      noteEl.textContent = data.note[lang] || data.note.en;
      badgeEl.textContent = data.badgeText;
      badgeEl.className = `diag-badge ${data.badgeClass}`;
      codeEl.innerHTML = highlightGraft(data.code);
      diagEl.innerHTML = data.diag;
    }

    btnBroken.addEventListener("click", () => setMode("broken"));
    btnSafe.addEventListener("click", () => setMode("safe"));
    langRefreshers.push(() => setMode(currentMode));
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

    let currentIdx = 0;

    function selectStage(idx) {
      const stage = PIPELINE_STAGES[idx];
      if (!stage) return;
      currentIdx = idx;
      const lang = getActiveLang();

      steps.forEach((s, i) => s.classList.toggle("active", i === idx));
      tagEl.textContent = stage.tag[lang] || stage.tag.en;
      titleEl.textContent = stage.title[lang] || stage.title.en;
      descEl.textContent = stage.desc[lang] || stage.desc.en;
      const bullets = stage.bullets[lang] || stage.bullets.en;
      bulletsEl.innerHTML = bullets.map((b) => `<li>${b}</li>`).join("");
      artifactEl.textContent = stage.artifact;
    }

    steps.forEach((s) => {
      s.addEventListener("click", () => selectStage(Number(s.dataset.stage)));
    });
    langRefreshers.push(() => selectStage(currentIdx));
    selectStage(0);
  }

  function initLangTabs() {
    const tabs = document.querySelectorAll(".lang-tab");
    const panel = document.getElementById("lang-panel");

    if (!tabs.length || !panel) return;

    let currentTab = "types";

    function selectTab(key) {
      const render = LANG_TABS[key];
      if (!render) return;
      currentTab = key;
      tabs.forEach((tab) => {
        const active = tab.dataset.lang === key;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      panel.innerHTML = render(getActiveLang());
    }

    tabs.forEach((tab) => tab.addEventListener("click", () => selectTab(tab.dataset.lang)));
    langRefreshers.push(() => selectTab(currentTab));
    selectTab("types");
  }

  function initLanguageSwitcher() {
    const buttons = document.querySelectorAll("[data-set-lang]");
    const metaDesc = document.querySelector('meta[name="description"]');

    function applyLanguage(lang, { persist = false, announce = false } = {}) {
      const normalized = lang === "ko" ? "ko" : "en";
      document.documentElement.setAttribute("lang", normalized);
      document.title = I18N[normalized].metaTitle;
      if (metaDesc) {
        metaDesc.setAttribute("content", I18N[normalized].metaDesc);
      }

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        const val = I18N[normalized][key];
        if (val !== undefined) el.textContent = val;
      });

      document.querySelectorAll("[data-i18n-html]").forEach((el) => {
        const key = el.getAttribute("data-i18n-html");
        const val = I18N[normalized][key];
        if (val !== undefined) el.innerHTML = val;
      });

      buttons.forEach((btn) => {
        const active = btn.dataset.setLang === normalized;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      langRefreshers.forEach((fn) => fn());

      if (persist) {
        try {
          localStorage.setItem("graft-lang", normalized);
        } catch {
          // Ignore storage restrictions
        }
      }

      if (announce) {
        showToast(I18N[normalized]["toast.langSwitched"]);
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.setLang;
        if (next !== getActiveLang()) {
          applyLanguage(next, { persist: true, announce: true });
        }
      });
    });

    applyLanguage(getActiveLang(), { persist: false, announce: false });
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
        showToast(theme === "dark" ? t("toast.darkOn") : t("toast.lightOn"));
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
     ========================================================================== */

  const LIGHT_COLORS = [
    "66, 133, 244",
    "66, 133, 244",
    "99, 102, 241",
    "234, 67, 53",
    "245, 158, 11",
    "52, 168, 83",
    "6, 182, 212",
  ];

  const DARK_COLORS = [
    "96, 165, 250",
    "129, 140, 248",
    "251, 113, 133",
    "251, 191, 36",
    "52, 211, 153",
    "56, 189, 248",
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
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        let radial;
        if (this.clearCenter) {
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
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));

      const dt = Math.min(Math.max((now - this.lastTime) / 1000, 0.001), 0.045);
      this.lastTime = now;
      this.time += dt;

      const ctx = this.ctx;
      const palette = this.getPalette();
      const dark = this.isDarkMode();

      const ease = 1 - Math.exp(-10 * dt);
      this.pointer.sx += (this.pointer.x - this.pointer.sx) * ease;
      this.pointer.sy += (this.pointer.y - this.pointer.sy) * ease;
      const targetStrength = this.pointer.active ? 1 : 0;
      this.pointer.strength += (targetStrength - this.pointer.strength) * (1 - Math.exp(-7 * dt));

      ctx.clearRect(0, 0, this.width, this.height);
      ctx.lineCap = "round";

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

        const floatX = p.hx + Math.cos(this.time * p.freqX + p.phase) * p.amp;
        const floatY = p.hy + Math.sin(this.time * p.freqY + p.phase * 1.3) * p.amp;

        let tx = floatX;
        let ty = floatY;
        let targetAngle = p.baseAngle + Math.sin(this.time * 0.7 + p.phase) * 0.35;
        let boost = 0;

        if (this.pointer.strength > 0.01) {
          const dx = p.x - this.pointer.sx;
          const dy = p.y - this.pointer.sy;
          const dist = Math.hypot(dx, dy) || 0.001;

          if (dist < influenceRadius) {
            const norm = 1 - dist / influenceRadius;
            const ringPull = Math.pow(norm, 1.35) * this.pointer.strength;
            const nx = dx / dist;
            const ny = dy / dist;

            const desiredDist = ringRadius + Math.sin(this.time * 1.6 + p.phase) * 14;
            const radialDelta = desiredDist - dist;
            const swirl = 18 * ringPull;

            tx += (nx * radialDelta * 0.78 - ny * swirl) * ringPull;
            ty += (ny * radialDelta * 0.78 + nx * swirl) * ringPull;

            const ringTangent = Math.atan2(dy, dx) + Math.PI * 0.5;
            targetAngle = targetAngle + Math.sin(ringTangent - targetAngle) * ringPull * 1.2;
            boost = ringPull;
          }
        }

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

        p.vx += (tx - p.x) * springK * dt;
        p.vy += (ty - p.y) * springK * dt;
        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx;
        p.y += p.vy;

        const angleDiff = Math.atan2(Math.sin(targetAngle - p.angle), Math.cos(targetAngle - p.angle));
        p.angle += angleDiff * Math.min(1, 8 * dt);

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
        showToast(motionEnabled ? t("toast.motionOn") : t("toast.motionOff"));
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
  initLanguageSwitcher();
  initCopyAndNav();
  initScrollChoreography();
  initAntigravityFields();
})();
