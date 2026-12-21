"""Unified multi-domain Poise audit combining all five enforcement areas."""
from __future__ import annotations

from pathlib import Path

from .audit import audit as audit_wordless
from .budget import audit_budget
from .contracts import audit_contracts
from .congruence import audit_congruence
from .copy_rewrite import rewrite_app
from .support import audit_support


def run_unified_audit(target: Path, excludes=None, profile: str = "app") -> dict:
    """Run all five Poise validators in one pass and return a structured report."""
    target = target.resolve(strict=True)

    wordless_report = audit_wordless(target, app_scope=True, excludes=excludes)
    budget_report = audit_budget(target, excludes=excludes)
    support_report = audit_support(target, excludes=excludes)
    copy_report = rewrite_app(target, apply=False, excludes=excludes)
    congruence_report = audit_congruence(target, excludes=excludes)

    if profile == "website":
        congruence_findings = [
            f for f in congruence_report["findings"]
            if f.get("rule_id") != "UNCONGRUENT_SETTINGS_SURFACE"
        ]
        congruence_report = {
            **congruence_report,
            "findings": congruence_findings,
            "status": "pass" if not congruence_findings else congruence_report["status"],
        }

    domains = {
        "wordless_and_motion": {
            "label": "Wordless Surfaces & Motion",
            "status": wordless_report["status"],
            "findings_count": len(wordless_report["violations"]),
            "findings": [
                {
                    "path": v["path"],
                    "line": 1,
                    "severity": "error",
                    "rule_id": v["rule_id"],
                    "message": v["message"],
                    "detail": "Fix the violation at its source on the Poise surface.",
                }
                for v in wordless_report["violations"]
            ],
        },
        "density_and_settings": {
            "label": "Feature Density, Menus & Settings Budget",
            "status": budget_report["status"],
            "findings_count": len(budget_report["findings"]),
            "settings_routes": budget_report["summary"]["settings_routes"],
            "total_settings_controls": budget_report["summary"]["total_settings_controls"],
            "findings": budget_report["findings"],
        },
        "orientation_and_support": {
            "label": "Orientation & In-App Support",
            "status": support_report["status"],
            "findings_count": len(support_report["findings"]),
            "findings": support_report["findings"],
        },
        "calm_copy": {
            "label": "Calm UI/UX Copy",
            "status": "pass" if not copy_report["findings"] else "warn",
            "findings_count": len(copy_report["findings"]),
            "auto_rewrites": copy_report["summary"]["auto_rewrites"],
            "manual_review": copy_report["summary"]["manual_review"],
            "findings": [
                {
                    "path": f["path"],
                    "line": f["line"],
                    "severity": "warning",
                    "rule_id": ",".join(f["rule_ids"]),
                    "message": (
                        f"{f['original']!r} -> {f['rewritten']!r}"
                        if f["changed"]
                        else f"(review) {f['original']!r}"
                    ),
                    "detail": f["reason"],
                }
                for f in copy_report["findings"]
            ],
        },
        "ui_congruence": {
            "label": "UI Congruence & Alignment",
            "status": congruence_report["status"],
            "findings_count": len(congruence_report["findings"]),
            "findings": congruence_report["findings"],
        },
    }

    audit_contracts(target, domains)
    total_findings = sum(d["findings_count"] for d in domains.values())
    total_errors = sum(
        1
        for d in domains.values()
        for f in d["findings"]
        if f.get("severity") == "error"
    )
    total_warnings = total_findings - total_errors

    return {
        "status": "pass" if total_findings == 0 else "fail" if total_errors > 0 else "warn",
        "profile": profile,
        "target": str(target),
        "summary": {
            "total_findings": total_findings,
            "errors": total_errors,
            "warnings": total_warnings,
            "domains_with_findings": sum(1 for d in domains.values() if d["findings_count"] > 0),
            "settings_routes": budget_report["summary"]["settings_routes"],
            "total_settings_controls": budget_report["summary"]["total_settings_controls"],
        },
        "domains": domains,
    }


def format_unified_report(report: dict, version: str) -> str:
    s = report["summary"]
    lines = [
        f"Poise {version} audit | {report['status'].upper()} | "
        f"{s['total_findings']} findings ({s['errors']} errors, {s['warnings']} warnings) "
        f"across {s['domains_with_findings']}/5 domains | "
        f"{s['settings_routes']} settings sections, {s['total_settings_controls']} settings controls"
    ]
    for key, domain in report["domains"].items():
        lines.append(f"\n== {domain['label']} ({domain['findings_count']}) ==")
        if not domain["findings"]:
            lines.append("  pass")
            continue
        for item in domain["findings"]:
            lines.append(
                f"  {item['path']}:{item['line']} [{item['severity']}:{item['rule_id']}] {item['message']}"
            )
            if item.get("detail"):
                lines.append(f"    fix: {item['detail']}")
    return "\n".join(lines) + "\n"
