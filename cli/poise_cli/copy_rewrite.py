"""Scan applications for user-facing UI/UX text and rewrite it to Poise's calm writing standard."""
from __future__ import annotations

from dataclasses import asdict, dataclass
import difflib
import json
import os
from pathlib import Path
import re
import tempfile

SKIP_DIRS = frozenset({
    ".git", ".hg", ".svn", "node_modules", "target", ".build", ".swiftpm", ".godot",
    "__pycache__", ".venv", "venv", "dist", "build", ".qa", "releases",
    ".next", ".nuxt", "DerivedData", "Pods", "Archive", "archive",
    "MathJax", "vendor", "third_party",
})
SKIP_JSON_NAMES = frozenset({
    "package.json", "package-lock.json", "tsconfig.json", "jsconfig.json",
    ".poise-lock.json", "poise.contracts.json", "sweep-manifest.json", "composer.json", "manifest.json", "poise.json",
    "poise.ui.schema.json", "vocabulary.json", "contexts.json", "crosswalk.json",
    "HUB_MANIFEST.json", "POISE_MANIFEST.json", "ASSET_MANIFEST.json",
    "MIGRATION.json", "VERIFICATION.json", "DESIGN_SOURCES.json",
})
SUPPORTED_SUFFIXES = frozenset({
    ".html", ".htm", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".swift", ".rs", ".gd", ".tscn", ".json",
})

# Dynamic interpolation markers we avoid mutating blindly.
INTERPOLATION = re.compile(r"\$\{[^}]+\}|\\\([^)]+\)")

# --- Extraction patterns ---------------------------------------------------
# Quoted string helper: double or single quoted literal with escapes.
DQ = r'"(?P<dq>(?:\\.|[^"\\])*)"'
SQ = r"'(?P<sq>(?:\\.|[^'\\])*)'"
QUOTED = rf"(?:{DQ}|{SQ})"

JS_CALL_PATTERNS = (
    ("notification", re.compile(
        rf"\b(?:new\s+Notification|showNotification|sendNotification|notify|toast(?:\.(?:success|error|info|warning|loading|message))?|enqueueSnackbar|showToast|showBanner)\s*\(\s*{QUOTED}",
    )),
    ("dialog", re.compile(
        rf"\b(?:alert|confirm|showDialog|showConfirm|openConfirm)\s*\(\s*{QUOTED}",
    )),
    ("error", re.compile(
        rf"\b(?:setError|showError|reportError)\s*\(\s*{QUOTED}",
    )),
    ("status", re.compile(
        rf"\b(?:setStatus|setNotice|announce|setMessage)\s*\(\s*{QUOTED}",
    )),
    ("label", re.compile(
        rf"\.(?:ariaLabel|innerText|textContent|placeholder|title)\s*=\s*{QUOTED}",
    )),
    ("label", re.compile(
        rf"\.setAttribute\s*\(\s*[\"'](?:aria-label|title|placeholder|alt)[\"']\s*,\s*{QUOTED}",
    )),
    ("copy", re.compile(
        rf"""\b(?:title|message|description|body|subtitle|heading|label|placeholder|emptyText|emptyMessage|errorMessage|statusText|confirmText|cancelText|dismissText|ctaLabel|buttonText|notice|tooltip|ariaLabel)\s*:\s*{QUOTED}""",
    )),
)

SWIFT_PATTERNS = (
    ("notification", re.compile(
        rf"\b(?:content|notification)\.(?:title|subtitle|body)\s*=\s*{DQ}",
    )),
    ("dialog", re.compile(
        rf"\.(?:alert|confirmationDialog)\s*\(\s*{DQ}",
    )),
    ("button", re.compile(
        rf"\b(?:Button|Label|PoiseActionRow)\s*\(\s*{DQ}",
    )),
    ("toggle", re.compile(
        rf"\b(?:Toggle|Picker|Slider|Stepper|PoiseToggleRow|PoisePickerRow|PoiseSliderRow)\s*\(\s*{DQ}",
    )),
    ("disclosure", re.compile(
        rf"\b(?:DisclosureGroup|Menu|Section|PortiaSettingsSection|SettingsSection|PoiseSettingsSection|PoiseDisclosure)\s*\(\s*{DQ}",
    )),
    ("label", re.compile(
        rf"\.(?:accessibilityLabel|accessibilityHint|accessibilityValue|help|navigationTitle)\s*\(\s*(?:Text\(\s*)?{DQ}",
    )),
    ("copy", re.compile(
        rf"\b(?:Text|NSLocalizedString|PortiaSettingsNote|SettingsNote)\s*\(\s*{DQ}",
    )),
)

RUST_PATTERNS = (
    ("button", re.compile(rf"(?:\.(?:button|small_button|menu_button)|\bButton::new)\s*\(\s*{DQ}")),
    ("button", re.compile(rf"\bAction::new\s*\(\s*[^,\n]+,\s*{DQ}")),
    ("toggle", re.compile(rf"\.(?:checkbox|toggle_value)\s*\(\s*[^,\n]+,\s*{DQ}")),
    ("disclosure", re.compile(rf"(?:Section::new|\.collapsing)\s*\(\s*{DQ}")),
    ("dialog", re.compile(rf"(?:Surface::confirmation|Window::new|\.set_description)\s*\(\s*{DQ}")),
    ("copy", re.compile(rf"\.(?:label|line|heading|weak|on_hover_text)\s*\(\s*{DQ}")),
)
GODOT_GD_PATTERNS = (
    ("button", re.compile(rf"\.(?:button|add_item)\s*\(\s*{QUOTED}")),
    ("dialog", re.compile(rf"\.confirmation\s*\(\s*{QUOTED}")),
    ("notification", re.compile(
        rf"\b(?:notify|show_toast|show_notification|show_banner|show_error)\s*\(\s*{QUOTED}",
    )),
    ("dialog", re.compile(
        rf"\.(?:dialog_text|title)\s*=\s*{QUOTED}",
    )),
    ("label", re.compile(
        rf"\.(?:text|tooltip_text|placeholder_text|accessibility_name)\s*=\s*{QUOTED}",
    )),
)

GODOT_TSCN_PATTERNS = (
    ("dialog", re.compile(rf"(?m)^(?:dialog_text|title)\s*=\s*{DQ}")),
    ("label", re.compile(rf"(?m)^(?:text|tooltip_text|placeholder_text|accessibility_name)\s*=\s*{DQ}")),
)

HTML_ATTR_PATTERN = re.compile(
    rf"""\b(?P<attr>aria-label|title|placeholder|alt)\s*=\s*(?:"(?P<dq>[^"]+)"|'(?P<sq>[^']+)')""",
    re.I,
)
HTML_TEXT_PATTERN = re.compile(
    r"<(?P<tag>button|a|label|h[1-6]|p|span|strong|small|li|option|summary|figcaption|div)\b(?P<attrs>[^>]*)>(?P<text>[^<>{}]+)</(?P=tag)>",
    re.I,
)

UI_JSON_KEYS = re.compile(
    r"(?:title|message|body|text|label|button|cta|confirm|cancel|dismiss|error|warning|status|notice|notification|toast|alert|dialog|empty|placeholder|tooltip|hint|help|aria|description|subtitle|heading|prompt)$",
    re.I,
)


@dataclass
class Finding:
    path: str
    line: int
    surface: str
    original: str
    rewritten: str
    changed: bool
    confidence: str  # "auto" or "review"
    rule_ids: list[str]
    reason: str
    start: int
    end: int
    quote: str  # '"', "'", or "" (HTML text node)


def _unescape(raw: str, quote: str) -> str:
    if not quote:
        return raw
    return (
        raw.replace(f"\\{quote}", quote)
        .replace("\\n", "\n")
        .replace("\\t", "\t")
        .replace("\\\\", "\\")
    )


def _escape(text: str, quote: str) -> str:
    if not quote:
        return text
    out = text.replace("\\", "\\\\").replace("\n", "\\n").replace("\t", "\\t")
    return out.replace(quote, f"\\{quote}")


def _capitalize_first(text: str) -> str:
    for i, ch in enumerate(text):
        if ch.isalpha():
            return text[:i] + ch.upper() + text[i + 1:]
    return text


def _preserve_edge_ws(original: str, core: str) -> str:
    lead = len(original) - len(original.lstrip(" \t\n\r"))
    trail = len(original) - len(original.rstrip(" \t\n\r"))
    prefix = original[:lead]
    suffix = original[len(original) - trail:] if trail else ""
    return prefix + core + suffix


# --- Rewrite rules grounded in docs/WRITING.md -----------------------------

_INTERJECTION_PREFIX = re.compile(
    r"^(?:(?:oops(?:ie)?|uh[- ]?oh|whoops(?:ie)?|yikes|yay|woohoo|hooray|awesome|amazing|fantastic|wonderful|great job|nice work|congrats|congratulations|we['’]re so sorry|sorry about that|good news|heads up)[!.,:\s—–-]+)+",
    re.I,
)
_PURE_CELEBRATION = (
    (re.compile(r"^(?:awesome|amazing|fantastic|yay|woohoo|hooray)[!.,\s]*(?:you['’]re crushing it|all done|you did it|everything worked|success)?[!.\s]*$", re.I), "Done."),
    (re.compile(r"^(?:you['’]re all set|all set)[!.\s]*$", re.I), "Ready."),
    (re.compile(r"^success[!:\s]+everything (?:worked|is saved)[!.\s]*$", re.I), "Saved."),
)
_CUTE_PROGRESS = (
    (re.compile(r"^(?:working our magic|sprinkling (?:some )?magic|making magic happen|doing magic)[.…!\s]*$", re.I), "Working…"),
    (re.compile(r"^(?:hang tight|sit tight|hold tight|just a sec(?:ond)?|one moment please|almost there|bear with us)[.…!\s]*$", re.I), "Loading…"),
    (re.compile(r"^please wait[.…!\s]*$", re.I), "Working…"),
)
_VAGUE_EMPTY = (
    (re.compile(r"^(?:nothing to see here|it['’]s empty in here|looks like there['’]s nothing here(?: yet)?|crickets|so empty)[!.\s…]*$", re.I), "Nothing here yet."),
)
_CONFIRMSHAMING = re.compile(
    r"^(?:no(?: thanks)?,?\s*(?:i\s+(?:don['’]t|do not)\s+(?:want|care|like|need)|i\s+(?:prefer|hate|love paying)|i['’]ll\s+stay|maybe later,?\s*i\s+don['’]t\s+care)).*$",
    re.I,
)
_BLAME_PATTERNS = (
    (re.compile(r"^you entered an invalid ([^.!?]+)[.!?]*$", re.I), lambda m: f"Check the {m.group(1).strip()}."),
    (re.compile(r"^your ([^.!?]+?) is invalid[.!?]*$", re.I), lambda m: f"Check the {m.group(1).strip()}."),
    (re.compile(r"^you forgot to (?:enter|provide|select|choose) ([^.!?]+)[.!?]*$", re.I), lambda m: f"Enter {m.group(1).strip()}."),
    (re.compile(r"^you must (?:enter|provide) ([^.!?]+)[.!?]*$", re.I), lambda m: f"Enter {m.group(1).strip()}."),
    (re.compile(r"^invalid input[.!?]*$", re.I), lambda _: "Check this value."),
    (re.compile(r"^illegal operation[.!?]*$", re.I), lambda _: "That action isn’t available."),
)
_JARGON_SUBS = (
    (re.compile(r"\binitiating\s+(?:background\s+)?(?:document\s+)?synchronization(?:\s+sequence)?\b", re.I), "Syncing"),
    (re.compile(r"\binitiate\s+(?:document\s+)?synchronization\b", re.I), "Sync"),
    (re.compile(r"\bterminate\s+session\b", re.I), "End session"),
    (re.compile(r"\butilize\b", re.I), "use"),
    (re.compile(r"\bcommence\b", re.I), "start"),
)
_GENERIC_ERROR = re.compile(
    r"^(?:an unexpected error occurred|something went wrong|something went sideways|an error occurred)[!.\s]*$",
    re.I,
)
_VAGUE_CONFIRM = re.compile(r"^are you sure(?:\s+you want to (?:continue|proceed|do this))?\??$", re.I)
_SLOGAN_TRIPLE = re.compile(r"^[A-Z][a-z]+\.\s+[A-Z][a-z]+\.\s+[A-Z][a-z]+\.$")
_GOTHIC_COSTUME = re.compile(r"\b(?:summon|banish|conjure|unleash|invoke the)\b", re.I)
_GENERIC_BUTTON = frozenset({"ok", "yes", "submit"})
_VAGUE_DISCLOSURE = frozenset({
    "more information", "more info", "more options", "advanced",
    "advanced settings", "advanced options", "misc", "miscellaneous", "other",
})
_IMPL_JARGON = re.compile(
    r"\b(?:compatibility\s+mode|html\s+(?:main\s+)?content|shim|regex|json\s+payload|api\s+endpoint|extraction)\b",
    re.I,
)
_SETTINGS_PATH_HINT = re.compile(r"(?:setting|pref|preference|option|config)", re.I)


def rewrite_copy(text: str, surface: str = "copy", in_settings: bool = False) -> tuple[str, list[str], str, str]:
    """Evaluate one user-facing string against Poise's writing standard.

    Returns (rewritten_text, rule_ids, confidence, reason).
    """
    stripped = text.strip()
    if not stripped or len(stripped) < 2:
        return text, [], "auto", ""
    if INTERPOLATION.search(stripped):
        return text, [], "auto", ""

    rules: list[str] = []
    reasons: list[str] = []
    current = stripped
    confidence = "auto"

    # 1. Confirmshaming refusal labels
    if _CONFIRMSHAMING.match(current):
        current = "Not now"
        rules.append("CONFIRMSHAMING")
        reasons.append("Replace guilt-inducing refusal copy with a neutral safe exit.")
        return _preserve_edge_ws(text, current), rules, confidence, " ".join(reasons)

    # 2. Pure cheerleading / celebration filler
    for pat, replacement in _PURE_CELEBRATION:
        if pat.match(current):
            current = replacement
            rules.append("HYPE_CELEBRATION")
            reasons.append("Replace high-arousal cheerleading with calm, factual state.")
            return _preserve_edge_ws(text, current), rules, confidence, " ".join(reasons)

    # 3. Cute or stalling progress filler
    for pat, replacement in _CUTE_PROGRESS:
        if pat.match(current):
            current = replacement
            rules.append("CUTE_PROGRESS_FILLER")
            reasons.append("Replace cute or passive stalling text with plain status.")
            return _preserve_edge_ws(text, current), rules, confidence, " ".join(reasons)

    # 4. Flippant empty-state filler
    for pat, replacement in _VAGUE_EMPTY:
        if pat.match(current):
            current = replacement
            rules.append("VAGUE_EMPTY_STATE")
            reasons.append("State the actual empty condition plainly.")
            return _preserve_edge_ws(text, current), rules, confidence, " ".join(reasons)

    # 5. Leading fake-empathy or hype interjections ("Oops! ...", "Yay! ...")
    m = _INTERJECTION_PREFIX.match(current)
    if m and len(current) > m.end():
        remainder = current[m.end():].strip()
        if remainder:
            current = _capitalize_first(remainder)
            rules.append("FAKE_EMPATHY_INTERJECTION")
            reasons.append("Remove manufactured interjection so the real fact leads.")

    # 6. Generic standalone error ("Something went wrong.")
    if _GENERIC_ERROR.match(current):
        current = "That didn’t work. Try again."
        rules.append("VAGUE_ERROR")
        reasons.append("Replace vague error phrasing with a plain statement and next step (add the specific object if known).")

    # 7. User-blaming error phrasing
    for pat, builder in _BLAME_PATTERNS:
        m = pat.match(current)
        if m:
            current = builder(m)
            rules.append("BLAMING_LANGUAGE")
            reasons.append("Remove user blame and state the needed check or action.")
            break

    # 8. Bureaucratic jargon substitutions
    for pat, replacement in _JARGON_SUBS:
        updated = pat.sub(replacement, current)
        if updated != current:
            current = _capitalize_first(updated) if current[0].isupper() else updated
            if "JARGON_ABSTRACTION" not in rules:
                rules.append("JARGON_ABSTRACTION")
                reasons.append("Use concrete, everyday verbs instead of administrative jargon.")

    # 9. Stacked or routine exclamation marks
    if "!" in current:
        # Replace stacked !!+ or trailing/mid-sentence ! with period (or nothing on short button labels)
        if surface == "button" and not current.endswith("?"):
            updated = re.sub(r"!+", "", current).strip()
        else:
            updated = re.sub(r"!{2,}", ".", current)
            updated = re.sub(r"!(?=\s|$)", ".", updated)
            updated = re.sub(r"\.\.", ".", updated)
        if updated != current:
            current = updated
            rules.append("EXCLAMATION_HYPE")
            reasons.append("Remove unearned exclamation marks for a steady, low-arousal tone.")

    # 10. Manual-review diagnostics (never invent consequences or object names)
    if _VAGUE_CONFIRM.match(current):
        rules.append("VAGUE_CONFIRMATION")
        reasons.append("Name the affected object, real consequence, and whether the action can be undone.")
        confidence = "review"
    elif surface == "button" and current.lower() in _GENERIC_BUTTON:
        rules.append("GENERIC_BUTTON_LABEL")
        reasons.append("Replace generic button text with an exact verb and object (e.g., 'Delete save' or 'Save changes').")
        confidence = "review"
    elif _SLOGAN_TRIPLE.match(current):
        rules.append("SLOGAN_FRAGMENT")
        reasons.append("Replace sloganized three-word fragments with a concrete statement of what the reader can do.")
        confidence = "review"
    elif _GOTHIC_COSTUME.search(current) and surface in ("button", "label", "dialog", "notification", "error", "status"):
        rules.append("GOTHIC_COSTUME")
        reasons.append("Keep operational controls plain rather than using archaic or theatrical verbs.")
        confidence = "review"
    elif surface == "disclosure" and current.lower() in _VAGUE_DISCLOSURE:
        rules.append("VAGUE_DISCLOSURE_LABEL")
        reasons.append("Replace vague catch-all disclosure or section labels with the exact task or object they govern.")
        confidence = "review"
    elif surface in ("toggle", "button", "disclosure") and _IMPL_JARGON.search(current):
        rules.append("IMPLEMENTATION_JARGON_LABEL")
        reasons.append("Replace technical implementation jargon in user-facing controls with plain everyday language describing the visible outcome.")
        confidence = "review"
    elif in_settings and surface == "copy" and len(current) >= 100 and len(re.findall(r"[.!?](?:\s|$)", current)) >= 2:
        rules.append("SETTINGS_PROSE_WALL")
        reasons.append("Settings prose wall: make the control self-evident or trim redundant options instead of explaining them in multi-sentence paragraphs.")
        confidence = "review"

    rewritten = _preserve_edge_ws(text, current)
    return rewritten, rules, confidence, " ".join(reasons)


def _line_number(content: str, offset: int) -> int:
    return content.count("\n", 0, offset) + 1


def _extract_from_patterns(content: str, patterns: tuple[tuple[str, re.Pattern], ...]) -> list[tuple[str, int, int, str, str]]:
    """Return list of (surface, start, end, quote, raw_inner) spans."""
    spans: list[tuple[str, int, int, str, str]] = []
    seen: set[tuple[int, int]] = set()
    for surface, pattern in patterns:
        for match in pattern.finditer(content):
            if "dq" in match.groupdict() and match.group("dq") is not None:
                start, end = match.span("dq")
                quote = '"'
                raw = match.group("dq")
            elif "sq" in match.groupdict() and match.group("sq") is not None:
                start, end = match.span("sq")
                quote = "'"
                raw = match.group("sq")
            else:
                continue
            if (start, end) not in seen:
                seen.add((start, end))
                spans.append((surface, start, end, quote, raw))
    return spans


def _extract_html_spans(content: str) -> list[tuple[str, int, int, str, str]]:
    spans: list[tuple[str, int, int, str, str]] = []
    seen: set[tuple[int, int]] = set()
    for match in HTML_ATTR_PATTERN.finditer(content):
        if match.group("dq") is not None:
            start, end = match.span("dq")
            quote, raw = '"', match.group("dq")
        else:
            start, end = match.span("sq")
            quote, raw = "'", match.group("sq")
        if (start, end) not in seen:
            seen.add((start, end))
            spans.append(("label", start, end, quote, raw))
    for match in HTML_TEXT_PATTERN.finditer(content):
        tag = match.group("tag").lower()
        attrs = match.group("attrs").lower()
        surface = "button" if tag == "button" else "notification" if 'role="alert"' in attrs or 'role="status"' in attrs else "copy"
        start, end = match.span("text")
        raw = match.group("text")
        if raw.strip() and (start, end) not in seen:
            seen.add((start, end))
            spans.append((surface, start, end, "", raw))
    return spans


def _extract_json_spans(content: str) -> list[tuple[str, int, int, str, str]]:
    """Extract string values for UI-copy keys from JSON while preserving exact byte spans."""
    spans: list[tuple[str, int, int, str, str]] = []
    pair = re.compile(r'"(?P<key>[^"]+)"\s*:\s*"(?P<dq>(?:\\.|[^"\\])*)"')
    for match in pair.finditer(content):
        key = match.group("key")
        if not UI_JSON_KEYS.search(key):
            continue
        low = key.lower()
        surface = (
            "button" if any(k in low for k in ("button", "cta", "confirm", "cancel", "dismiss"))
            else "notification" if any(k in low for k in ("notif", "toast", "alert", "notice"))
            else "error" if "error" in low
            else "dialog" if "dialog" in low
            else "copy"
        )
        start, end = match.span("dq")
        spans.append((surface, start, end, '"', match.group("dq")))
    return spans


def scan_file(path: Path, rel_path: str) -> tuple[list[Finding], str]:
    """Scan one file and return (findings, rewritten_content)."""
    content = path.read_text(encoding="utf-8", errors="ignore")
    suffix = path.suffix.lower()
    spans: list[tuple[str, int, int, str, str]] = []

    if suffix in (".html", ".htm"):
        spans.extend(_extract_html_spans(content))
        spans.extend(_extract_from_patterns(content, JS_CALL_PATTERNS))
    elif suffix in (".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx"):
        spans.extend(_extract_from_patterns(content, JS_CALL_PATTERNS))
        if suffix in (".jsx", ".tsx"):
            spans.extend(_extract_html_spans(content))
    elif suffix == ".swift":
        spans.extend(_extract_from_patterns(content, SWIFT_PATTERNS))
    elif suffix == ".rs":
        spans.extend(_extract_from_patterns(content, RUST_PATTERNS))
    elif suffix == ".gd":
        spans.extend(_extract_from_patterns(content, GODOT_GD_PATTERNS))
    elif suffix == ".tscn":
        spans.extend(_extract_from_patterns(content, GODOT_TSCN_PATTERNS))
    elif suffix == ".json":
        if path.name not in SKIP_JSON_NAMES:
            spans.extend(_extract_json_spans(content))

    # Deduplicate overlapping spans (keep earliest/outermost)
    spans.sort(key=lambda item: (item[1], -(item[2] - item[1])))
    non_overlapping: list[tuple[str, int, int, str, str]] = []
    last_end = -1
    for item in spans:
        if item[1] >= last_end:
            non_overlapping.append(item)
            last_end = item[2]

    in_settings = bool(_SETTINGS_PATH_HINT.search(rel_path))
    findings: list[Finding] = []
    edits: list[tuple[int, int, str]] = []
    for surface, start, end, quote, raw in non_overlapping:
        original = _unescape(raw, quote)
        rewritten, rule_ids, confidence, reason = rewrite_copy(original, surface=surface, in_settings=in_settings)
        if not rule_ids:
            continue
        changed = rewritten != original and confidence == "auto"
        findings.append(Finding(
            path=rel_path,
            line=_line_number(content, start),
            surface=surface,
            original=original,
            rewritten=rewritten,
            changed=changed,
            confidence=confidence,
            rule_ids=rule_ids,
            reason=reason,
            start=start,
            end=end,
            quote=quote,
        ))
        if changed:
            edits.append((start, end, _escape(rewritten, quote)))

    if not edits:
        return findings, content

    parts: list[str] = []
    cursor = 0
    for start, end, replacement in edits:
        parts.append(content[cursor:start])
        parts.append(replacement)
        cursor = end
    parts.append(content[cursor:])
    return findings, "".join(parts)


def iter_target_files(root: Path, excludes=None):
    from .ignore import is_ignored, load_ignore_patterns
    if root.is_symlink():
        raise ValueError(f"Refusing a symbolic link at {root}")
    if root.is_file():
        if root.suffix.lower() in SUPPORTED_SUFFIXES:
            yield root
        return
    if not root.is_dir():
        raise ValueError(f"Missing target path {root}")
    patterns = load_ignore_patterns(root, excludes)
    for dirpath, dirnames, filenames in os.walk(root):
        base_dir = Path(dirpath)
        dirnames[:] = sorted(
            d for d in dirnames
            if d not in SKIP_DIRS
            and not d.startswith(".")
            and not d.lower().startswith(("archive", "final-submission", "new-build-"))
            and not (base_dir / d).is_symlink()
            and not is_ignored((base_dir / d).relative_to(root).as_posix(), d, patterns)
        )
        for name in sorted(filenames):
            candidate = base_dir / name
            if candidate.is_symlink() or candidate.suffix.lower() not in SUPPORTED_SUFFIXES:
                continue
            if is_ignored(candidate.relative_to(root).as_posix(), name, patterns):
                continue
            yield candidate


def rewrite_app(target: Path, apply: bool = False, include_diff: bool = False, excludes=None) -> dict:
    """Scan an application file or directory and optionally apply safe Poise copy rewrites."""
    target = target.resolve(strict=True)
    base = target.parent if target.is_file() else target

    all_findings: list[dict] = []
    diffs: list[str] = []
    files_scanned = 0
    files_modified = 0
    rewrites_applied = 0
    review_items = 0

    for file_path in iter_target_files(target, excludes=excludes):
        files_scanned += 1
        rel = file_path.relative_to(base).as_posix()
        original_content = file_path.read_text(encoding="utf-8", errors="ignore")
        findings, updated_content = scan_file(file_path, rel)
        if not findings:
            continue

        for item in findings:
            record = asdict(item)
            record.pop("start", None)
            record.pop("end", None)
            record.pop("quote", None)
            all_findings.append(record)
            if item.confidence == "review":
                review_items += 1

        if updated_content != original_content:
            auto_count = sum(1 for f in findings if f.changed)
            if include_diff:
                diff = "".join(difflib.unified_diff(
                    original_content.splitlines(keepends=True),
                    updated_content.splitlines(keepends=True),
                    fromfile=f"a/{rel}",
                    tofile=f"b/{rel}",
                ))
                if diff:
                    diffs.append(diff)
            if apply:
                with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=file_path.parent, delete=False) as tmp:
                    tmp.write(updated_content)
                os.replace(tmp.name, file_path)
                files_modified += 1
                rewrites_applied += auto_count

    auto_findings = sum(1 for f in all_findings if f["changed"])
    return {
        "status": "pass" if not all_findings else "findings",
        "target": str(target),
        "applied": apply,
        "summary": {
            "files_scanned": files_scanned,
            "findings": len(all_findings),
            "auto_rewrites": auto_findings,
            "rewrites_applied": rewrites_applied,
            "files_modified": files_modified,
            "manual_review": review_items,
        },
        "findings": all_findings,
        "diffs": diffs,
    }
