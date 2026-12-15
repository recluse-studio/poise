"""Audit applications against Poise's Orientation & In-App Support standard (docs/ORIENTATION.md)."""
from __future__ import annotations

from dataclasses import asdict, dataclass
import os
from pathlib import Path
import re

SKIP_DIRS = frozenset({
    ".git", ".hg", ".svn", "node_modules", ".build", ".swiftpm", ".godot",
    "__pycache__", ".venv", "venv", "dist", "build", ".qa", "releases",
    ".next", ".nuxt", "DerivedData", "Pods",
})
SUPPORTED_SUFFIXES = frozenset({
    ".html", ".htm", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".swift", ".gd", ".tscn",
})

# 1. Blocking product tours, coach-mark chains, and walkthrough carousels
TOUR_IMPORT_OR_TAG_RE = re.compile(
    r"(?:react-joyride|shepherd\.js|intro\.js|driver\.js|<Joyride\b|<ProductTour\b|<CoachMark(?:Overlay|Tour)?\b|<OnboardingCarousel\b|<WalkthroughModal\b)",
    re.I,
)
TOUR_SKIP_RE = re.compile(r"\b(?:skip|dismiss|showSkipButton|allowClose|onSkip|closeButton)\b", re.I)

# 2. Unsolicited auto-opening support/chat popups
AUTO_CHAT_RE = re.compile(
    r"(?:Intercom\s*\(\s*['\"]show['\"]|\$crisp\.push\s*\(\s*\[\s*['\"]do['\"]\s*,\s*['\"]chat:open['\"]|zE\s*\(\s*['\"]webWidget['\"]\s*,\s*['\"]open['\"]|openSupportChat\s*\(|setSupportOpen\s*\(\s*true\s*\)|showChatWidget\s*\(\s*true\s*\))",
    re.I,
)
AUTO_TRIGGER_CONTEXT_RE = re.compile(
    r"\b(?:useEffect|setTimeout|DOMContentLoaded|window\.onload|onMount|componentDidMount|_ready|\.onAppear)\b",
)

# 3. Hover-only help or long instructional prose buried in title attributes
HOVER_HELP_RE = re.compile(
    r"<[^>]*\bonMouseEnter\s*=\s*\{[^}]*(?:help|hint|tooltip|guide)[^}]*\}[^>]*>",
    re.I,
)
LONG_TITLE_HELP_RE = re.compile(
    r"""\btitle\s*=\s*(?:"(?P<dq>[^"${}]{70,})"|'(?P<sq>[^'${}]{70,})')""",
)
KEYBOARD_ACCESS_RE = re.compile(r"\b(?:onFocus|onClick|onKeyDown|tabIndex)\b", re.I)

# 4. Destructive help navigation (same-tab external jump or state reset inside help handler)
EXTERNAL_HELP_LINK_RE = re.compile(
    r"<a\b(?P<attrs>[^>]*href\s*=\s*['\"]https?://[^'\"]*(?:help|docs|support|guide)[^'\"]*['\"][^>]*)>",
    re.I,
)
HELP_RESETS_WORK_RE = re.compile(
    r"(?:function|const)\s+\w*(?:openHelp|showHelp|handleHelp)\w*[\s\S]{0,300}?(?:\.reset\s*\(\)|window\.location(?:\.href)?\s*=|localStorage\.clear\s*\()",
    re.I,
)

# 5. Unsafe diagnostic / support export dumping raw secrets, cookies, env, or storage
DIAG_CONTEXT_RE = re.compile(
    r"(?:diagnostic|debugInfo|supportBundle|exportLogs|copyDebug|reportIssue|bugReport)",
    re.I,
)
UNSAFE_DUMP_RE = re.compile(
    r"\b(?:document\.cookie|process\.env|localStorage(?:\s*\)|,|\s*\.\s*getItem\s*\(\s*['\"](?:token|auth|secret))|Authorization|sessionStorage)\b",
)

# 6. Reachable Help / Support presence indicator
HELP_ENTRY_RE = re.compile(
    r"(?:\b(?:Help|Support|Guide|Documentation|Feedback)\b|aria-label\s*=\s*['\"][^'\"]*(?:help|support|guide|book)[^'\"]*['\"]|sys\.open|PoiseOrientation|openHelp|showHelp|helpMenu|HelpView)",
    re.I,
)


@dataclass
class SupportFinding:
    path: str
    line: int
    rule_id: str
    severity: str  # "error" or "warning"
    message: str
    detail: str


def _line_number(content: str, offset: int) -> int:
    return content.count("\n", 0, offset) + 1


def _scan_file(content: str, rel: str, suffix: str) -> tuple[list[SupportFinding], bool]:
    findings: list[SupportFinding] = []
    has_help_entry = bool(HELP_ENTRY_RE.search(content))

    # 1. Blocking product tours / coach-mark overlays
    tour_match = TOUR_IMPORT_OR_TAG_RE.search(content)
    if tour_match:
        has_skip = bool(TOUR_SKIP_RE.search(content))
        findings.append(SupportFinding(
            path=rel,
            line=_line_number(content, tour_match.start()),
            rule_id="BLOCKING_TOUR_OR_COACHMARK",
            severity="error" if not has_skip else "warning",
            message=f"Upfront product tour or coach-mark overlay detected ({tour_match.group(0)}).",
            detail="Start on a usable surface with safe, reversible exploration instead of modal tours; if brief orientation is unavoidable, keep it skippable on frame one and retrievable from Help.",
        ))

    # 2. Unsolicited auto-opening support/chat popups
    chat_match = AUTO_CHAT_RE.search(content)
    if chat_match:
        # Check nearby context (up to 400 chars before) for automatic mount/timer triggers
        start_ctx = max(0, chat_match.start() - 400)
        window = content[start_ctx:chat_match.end()]
        if AUTO_TRIGGER_CONTEXT_RE.search(window):
            findings.append(SupportFinding(
                path=rel,
                line=_line_number(content, chat_match.start()),
                rule_id="UNSOLICITED_SUPPORT_POPUP",
                severity="error",
                message="Support or chat widget opens automatically on load, mount, or timer.",
                detail="Keep support peripheral until requested (pull, never push).",
            ))

    # 3. Hover-only help and long instructional title tooltips
    for m in HOVER_HELP_RE.finditer(content):
        tag_text = m.group(0)
        if not KEYBOARD_ACCESS_RE.search(tag_text):
            findings.append(SupportFinding(
                path=rel,
                line=_line_number(content, m.start()),
                rule_id="HOVER_ONLY_HELP",
                severity="error",
                message="Help or hint trigger responds only to mouse hover without focus or click access.",
                detail="Support keyboard focus, click/tap activation, and Escape dismissal so help is accessible on every input.",
            ))

    if suffix in (".html", ".htm", ".jsx", ".tsx"):
        for m in LONG_TITLE_HELP_RE.finditer(content):
            findings.append(SupportFinding(
                path=rel,
                line=_line_number(content, m.start()),
                rule_id="HOVER_ONLY_HELP",
                severity="warning",
                message="Long instructional text is hidden inside an HTML title tooltip.",
                detail="Native title tooltips are hover-only and inaccessible to touch and many keyboard users; move essential guidance inline or into an accessible disclosure.",
            ))

    # 4. Destructive help navigation
    if suffix in (".html", ".htm", ".jsx", ".tsx"):
        for m in EXTERNAL_HELP_LINK_RE.finditer(content):
            attrs = m.group("attrs")
            if 'target="_blank"' not in attrs and "target='_blank'" not in attrs:
                findings.append(SupportFinding(
                    path=rel,
                    line=_line_number(content, m.start()),
                    rule_id="DESTRUCTIVE_HELP_NAVIGATION",
                    severity="warning",
                    message="External help link navigates away in the same tab without preserving current work.",
                    detail="Open external documentation in a new tab (with rel='noopener noreferrer') or render contextual help inline so unsaved drafts and position stay intact.",
                ))

    reset_match = HELP_RESETS_WORK_RE.search(content)
    if reset_match:
        findings.append(SupportFinding(
            path=rel,
            line=_line_number(content, reset_match.start()),
            rule_id="DESTRUCTIVE_HELP_NAVIGATION",
            severity="error",
            message="Help handler resets state, clears storage, or redirects the current page.",
            detail="Opening Help must never clear an unsaved draft or discard the user's place.",
        ))

    # 5. Unsafe diagnostic / support export
    if DIAG_CONTEXT_RE.search(content):
        for m in UNSAFE_DUMP_RE.finditer(content):
            findings.append(SupportFinding(
                path=rel,
                line=_line_number(content, m.start()),
                rule_id="UNSAFE_DIAGNOSTIC_EXPORT",
                severity="error",
                message=f"Diagnostic or support handler reads sensitive raw state ({m.group(0)}).",
                detail="Build user-copyable diagnostics from an explicit allowlist and preview the payload; never dump raw cookies, tokens, environment variables, or storage.",
            ))

    return findings, has_help_entry


def iter_target_files(root: Path):
    if root.is_symlink():
        raise ValueError(f"Refusing a symbolic link at {root}")
    if root.is_file():
        if root.suffix.lower() in SUPPORTED_SUFFIXES:
            yield root
        return
    if not root.is_dir():
        raise ValueError(f"Missing target path {root}")
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(
            d for d in dirnames
            if d not in SKIP_DIRS and not d.startswith(".") and not (Path(dirpath) / d).is_symlink()
        )
        for name in sorted(filenames):
            candidate = Path(dirpath) / name
            if candidate.is_symlink() or candidate.suffix.lower() not in SUPPORTED_SUFFIXES:
                continue
            yield candidate


def audit_support(target: Path) -> dict:
    """Scan an application file or directory against Poise's Orientation & In-App Support standard."""
    target = target.resolve(strict=True)
    base = target.parent if target.is_file() else target

    findings: list[dict] = []
    files_scanned = 0
    any_help_entry = False

    for file_path in iter_target_files(target):
        files_scanned += 1
        rel = file_path.relative_to(base).as_posix()
        suffix = file_path.suffix.lower()
        content = file_path.read_text(encoding="utf-8", errors="ignore")
        file_findings, has_help = _scan_file(content, rel, suffix)
        if has_help:
            any_help_entry = True
        for item in file_findings:
            findings.append(asdict(item))

    if target.is_dir() and files_scanned >= 3 and not any_help_entry:
        findings.append(asdict(SupportFinding(
            path=".",
            line=1,
            rule_id="MISSING_HELP_ENTRY",
            severity="warning",
            message="No reachable Help, Guide, or Support entry point was detected across the scanned application.",
            detail="Provide a consistent, predictable Help route (WCAG 2.2 Consistent Help) that opens without discarding current work.",
        )))

    errors = sum(1 for f in findings if f["severity"] == "error")
    warnings = sum(1 for f in findings if f["severity"] == "warning")
    return {
        "status": "pass" if not findings else "fail" if errors else "warn",
        "target": str(target),
        "summary": {
            "files_scanned": files_scanned,
            "help_entry_found": any_help_entry,
            "findings": len(findings),
            "errors": errors,
            "warnings": warnings,
        },
        "findings": findings,
    }
