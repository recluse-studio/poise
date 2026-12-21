"""Poise versioned kit delivery and conformance checks."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import sys
from . import __version__
from .audit import audit
from .budget import audit_budget
from .bundle import KIT_DIRS, sync, adopt
from .checklist import generate_checklist, verify_checklist
from .congruence import audit_congruence
from .copy_rewrite import rewrite_app
from .profiles import audit_app, audit_general
from .support import audit_support
from .sweep import generate_sweep_pack, scaffold_host_tests, verify_sweep
from .unified import format_unified_report, run_unified_audit


def main(argv=None) -> int:
    parser=argparse.ArgumentParser(prog="poise",description=__doc__)
    parser.add_argument("--version",action="version",version="Poise "+__version__)
    commands=parser.add_subparsers(dest="command",required=True)
    add=commands.add_parser("sync",help="Install versioned kits and agent instructions")
    add.add_argument("path",type=Path,nargs="?")
    add.add_argument("--target",type=Path)
    add.add_argument("--runtime",choices=[*KIT_DIRS,"all"],default="all")
    add.add_argument("--version",default=__version__)
    add.add_argument("--dry-run",action="store_true")
    add.add_argument("--force",action="store_true",help="Replace locally edited managed files")
    for group in ("hints","retention","pixels"):
        add.add_argument("--include-"+group,action="store_true")
    setup=commands.add_parser("adopt")
    setup.add_argument("path",type=Path,nargs="?",default=Path.cwd())
    setup.add_argument("--platform",required=True,choices=["ios","macos","web","godot","rust","tui","gui"])
    setup.add_argument("--profile",action="append",default=[])
    setup.add_argument("--wordless",action="append",default=[])
    setup.set_defaults(json=False, output=None)
    check=commands.add_parser("check",help="Check a UI, a decision brief or an adoption profile")
    check.add_argument("path",type=Path,nargs="?")
    check.add_argument("--app-dir",type=Path)
    check.add_argument("--brief",type=Path)
    check.add_argument("--profile",choices=["wordless","app","website","general","microapp"],default=None)
    check.add_argument("--platform",choices=["ios","macos","web","controller","godot","rust","tui","gui"])
    formats=check.add_mutually_exclusive_group()
    formats.add_argument("--json",action="store_true")
    formats.add_argument("--sarif",action="store_true")
    check.add_argument("--output",type=Path)
    copy=commands.add_parser("copy",help="Find user-facing UI/UX text and rewrite it to Poise's calm writing standard")
    copy.add_argument("path",type=Path,nargs="?")
    copy.add_argument("--apply",action="store_true",help="Apply high-confidence rewrites in place")
    copy.add_argument("--diff",action="store_true",help="Print unified diffs for proposed rewrites")
    copy.add_argument("--check",action="store_true",help="Exit 1 when copy findings remain")
    copy.add_argument("--json",action="store_true")
    copy.add_argument("--output",type=Path)
    budget=commands.add_parser("budget",help="Audit menus, disclosures, and settings against Poise's information budget")
    budget.add_argument("path",type=Path,nargs="?")
    budget.add_argument("--check",action="store_true",help="Exit 1 when budget findings remain")
    budget.add_argument("--json",action="store_true")
    budget.add_argument("--output",type=Path)
    support=commands.add_parser("support",help="Audit orientation, onboarding, and in-app support against Poise's standard")
    support.add_argument("path",type=Path,nargs="?")
    support.add_argument("--check",action="store_true",help="Exit 1 when orientation or support findings remain")
    support.add_argument("--json",action="store_true")
    support.add_argument("--output",type=Path)
    congruence=commands.add_parser("congruence",help="Audit UI congruence, Poise token adoption, and layout alignment")
    congruence.add_argument("path",type=Path,nargs="?")
    congruence.add_argument("--check",action="store_true",help="Exit 1 when UI congruence findings remain")
    congruence.add_argument("--json",action="store_true")
    congruence.add_argument("--output",type=Path)
    unified=commands.add_parser("audit",help="Run all five Poise checks (wordless, density/settings, orientation/support, copy, UI congruence) in one pass")
    unified.add_argument("path",type=Path,nargs="?")
    unified.add_argument("--profile",choices=["app","website"],default="app",help="Audit profile (use website for editorial/static sites)")
    unified.add_argument("--check",action="store_true",help="Exit 1 when any Poise findings remain")
    unified.add_argument("--json",action="store_true")
    unified.add_argument("--output",type=Path)
    checklist=commands.add_parser("checklist",help="Generate an app-specific 8-stage Poise Markdown checklist or verify a completed one")
    checklist.add_argument("path",type=Path,nargs="?")
    checklist.add_argument("--output",type=Path,help="Write generated Markdown checklist to this file")
    checklist.add_argument("--verify",type=Path,help="Verify that a completed Markdown checklist has all 8 stages checked with real evidence")
    checklist.add_argument("--json",action="store_true")
    sweep=commands.add_parser("sweep",help="Run a full-app Poise corner sweep: subtraction workbook, visual capture matrix, host test lock-in, and hard verification gate")
    sweep.add_argument("path",type=Path,nargs="?")
    sweep.add_argument("--output",type=Path,help="Directory for sweep pack (or destination file for --init-tests)")
    mode = sweep.add_mutually_exclusive_group()
    mode.add_argument("--capture", type=Path, help="Measure the rendered states of a sweep pack")
    sweep.add_argument("--url", help="Local file or loopback URL to open in Chromium")
    sweep.add_argument("--states", type=Path, help="Local routes, clicks, ready selectors and extra states (JSON)")
    sweep.add_argument("--terminal", type=Path, help="Collect plain cell frames from a terminal test run")
    sweep.add_argument("--interface", choices=["gui", "tui"], help="Choose pixel or terminal evidence for this sweep")
    sweep.add_argument("--native", type=Path, help="Collect PNGs and measured trees from a native host test")
    mode.add_argument("--init-tests",action="store_true",help="Scaffold host-app Poise regression gate tests (SwiftUI, web, Godot or Rust)")
    sweep.add_argument("--runtime",choices=list(KIT_DIRS),default=None,help="Runtime for mixed projects or --init-tests")
    sweep.add_argument("--force",action="store_true",help="Replace a generated workbook or host test deliberately")
    mode.add_argument("--verify",type=Path,help="Verify a completed sweep directory (real screenshots, checklist, host test, and 0-finding poise audit)")
    sweep.add_argument("--app",type=Path,help="Optional app path override when running --verify")
    sweep.add_argument("--json",action="store_true")
    for sub in (check, copy, budget, support, congruence, unified, checklist, sweep):
        sub.add_argument("--exclude", action="append", default=[], help="Exclude matching directory or path pattern (repeatable)")
    args=parser.parse_args(argv)
    path = getattr(args, "path", None) or Path.cwd()
    try:
        if args.command=="sync":
            if args.version!=__version__:
                raise ValueError(f"This CLI carries {__version__}. Use the matching release for {args.version}.")
            if args.path and args.target:
                parser.error("Choose one target directory")
            runtimes=KIT_DIRS.keys() if args.runtime=="all" else [args.runtime]
            extras=[k for k,v in {"hint-cues":args.include_hints,"retention":args.include_retention,
                                  "pixel-icons":args.include_pixels}.items() if v]
            return sync(args.path or args.target or Path.cwd(),runtimes,extras,__version__,args.dry_run,args.force)
        if args.command=="adopt":
            path=args.path
            result=adopt(path,args.platform,__version__,args.profile,args.wordless)
        elif args.command=="copy":
            target=(args.path or Path.cwd()).absolute()
            report=rewrite_app(target,apply=args.apply,include_diff=args.diff,excludes=args.exclude)
            report["version"]=__version__
            payload=json.dumps(report,indent=2,ensure_ascii=False)+"\n"
            if args.output:
                args.output.parent.mkdir(parents=True,exist_ok=True)
                args.output.write_text(payload,encoding="utf-8")
            if args.json:
                print(payload,end="")
            elif args.diff:
                for patch in report["diffs"]:
                    print(patch,end="")
            else:
                s=report["summary"]
                mode="applied" if args.apply else "dry run"
                print(f"Poise {__version__} copy ({mode}) | {s['files_scanned']} files | {s['findings']} findings | {s['auto_rewrites']} rewrites | {s['manual_review']} review")
                for item in report["findings"]:
                    rules=",".join(item["rule_ids"])
                    if item["changed"]:
                        print(f"{item['path']}:{item['line']} [{rules}] {item['original']!r} -> {item['rewritten']!r}")
                    else:
                        print(f"{item['path']}:{item['line']} [{rules}] (review) {item['original']!r} — {item['reason']}")
            return 1 if (args.check and report["summary"]["findings"] > 0) else 0
        elif args.command=="budget":
            target=(args.path or Path.cwd()).absolute()
            report=audit_budget(target,excludes=args.exclude)
            report["version"]=__version__
            payload=json.dumps(report,indent=2,ensure_ascii=False)+"\n"
            if args.output:
                args.output.parent.mkdir(parents=True,exist_ok=True)
                args.output.write_text(payload,encoding="utf-8")
            if args.json:
                print(payload,end="")
            else:
                s=report["summary"]
                print(
                    f"Poise {__version__} budget | {s['files_scanned']} files | "
                    f"{s['settings_routes']} settings routes | {s['total_settings_controls']} settings controls | "
                    f"{s['findings']} findings ({s['errors']} errors, {s['warnings']} warnings)"
                )
                for item in report["findings"]:
                    print(f"{item['path']}:{item['line']} [{item['severity']}:{item['rule_id']}] {item['message']} {item['detail']}")
            return 1 if (args.check and report["summary"]["findings"] > 0) else 0
        elif args.command=="support":
            target=(args.path or Path.cwd()).absolute()
            report=audit_support(target,excludes=args.exclude)
            report["version"]=__version__
            payload=json.dumps(report,indent=2,ensure_ascii=False)+"\n"
            if args.output:
                args.output.parent.mkdir(parents=True,exist_ok=True)
                args.output.write_text(payload,encoding="utf-8")
            if args.json:
                print(payload,end="")
            else:
                s=report["summary"]
                print(f"Poise {__version__} support | {s['files_scanned']} files | {s['findings']} findings ({s['errors']} errors, {s['warnings']} warnings)")
                for item in report["findings"]:
                    print(f"{item['path']}:{item['line']} [{item['severity']}:{item['rule_id']}] {item['message']} {item['detail']}")
            return 1 if (args.check and report["summary"]["findings"] > 0) else 0
        elif args.command=="congruence":
            target=(args.path or Path.cwd()).absolute()
            report=audit_congruence(target,excludes=args.exclude)
            report["version"]=__version__
            payload=json.dumps(report,indent=2,ensure_ascii=False)+"\n"
            if args.output:
                args.output.parent.mkdir(parents=True,exist_ok=True)
                args.output.write_text(payload,encoding="utf-8")
            if args.json:
                print(payload,end="")
            else:
                s=report["summary"]
                print(f"Poise {__version__} congruence | {s['files_scanned']} files | {s['findings']} findings ({s['errors']} errors, {s['warnings']} warnings)")
                for item in report["findings"]:
                    print(f"{item['path']}:{item['line']} [{item['severity']}:{item['rule_id']}] {item['message']} {item['detail']}")
            return 1 if (args.check and report["summary"]["findings"] > 0) else 0
        elif args.command=="audit":
            target=(args.path or Path.cwd()).absolute()
            report=run_unified_audit(target, excludes=args.exclude, profile=args.profile)
            report["version"]=__version__
            payload=json.dumps(report,indent=2,ensure_ascii=False)+"\n"
            if args.output:
                args.output.parent.mkdir(parents=True,exist_ok=True)
                args.output.write_text(payload,encoding="utf-8")
            if args.json:
                print(payload,end="")
            else:
                print(format_unified_report(report, __version__), end="")
            return 1 if (args.check and report["summary"]["total_findings"] > 0) else 0
        elif args.command=="checklist":
            if args.verify:
                result=verify_checklist(args.verify.absolute())
                result["version"]=__version__
                payload=json.dumps(result,indent=2,ensure_ascii=False)+"\n"
                if args.json:
                    print(payload,end="")
                else:
                    print(f"Poise {__version__} checklist verify | {result['status'].upper()} | {len(result['issues'])} issues")
                    for issue in result["issues"]:
                        print(f"- {issue}")
                return 0 if result["status"]=="pass" else 1
            target=(args.path or Path.cwd()).absolute()
            md=generate_checklist(target, __version__, excludes=args.exclude)
            if args.output:
                args.output.parent.mkdir(parents=True,exist_ok=True)
                args.output.write_text(md,encoding="utf-8")
                print(f"Poise {__version__} checklist written to {args.output}")
            else:
                print(md,end="")
            return 0
        elif args.command=="sweep":
            if args.capture:
                from .capture import capture_sweep
                result = capture_sweep(args.capture, url=args.url, states=args.states, native=args.native, terminal=args.terminal)
                result["version"] = __version__
                if args.json:
                    print(json.dumps(result, indent=2, ensure_ascii=False))
                else:
                    print(f"Poise {__version__} capture | {result['status'].upper()} | "
                          f"{result['measured']}/{result['total_captures']} measured | "
                          f"{result['verified_captures']} clear")
                    for issue in result["issues"]:
                        print(f"- {issue}")
                    for key, rules in result["review"].items():
                        print(f"- Inspect {key} for unresolved {', '.join(rules)}.")
                return 0 if result["status"] == "pass" else 1
            if args.url or args.states or args.native or args.terminal:
                raise ValueError("--url, --states, --native and --terminal require --capture PACK")
            if args.verify:
                result=verify_sweep(args.verify.absolute(), app_path=args.app.absolute() if args.app else None, excludes=args.exclude)
                result["version"]=__version__
                payload=json.dumps(result,indent=2,ensure_ascii=False)+"\n"
                if args.json:
                    print(payload,end="")
                else:
                    print(
                        f"Poise {__version__} sweep verify | {result['status'].upper()} | "
                        f"{result.get('verified_captures', 0)}/{result.get('total_captures', 0)} captures | "
                        f"{result.get('audit_findings', 0)} audit findings | {len(result['issues'])} issues"
                    )
                    for issue in result["issues"]:
                        print(f"- {issue}")
                return 0 if result["status"]=="pass" else 1
            target=(args.path or Path.cwd()).absolute()
            if args.init_tests:
                dest=scaffold_host_tests(target, runtime=args.runtime, output=args.output, force=args.force)
                if args.json:
                    print(json.dumps({"version": __version__, "host_test": str(dest)}, indent=2))
                else:
                    print(f"Poise {__version__} host regression test written to {dest}")
                return 0
            out_dir=(args.output or ((target.parent if target.is_file() else target) / "poise-sweep")).absolute()
            manifest=generate_sweep_pack(target, out_dir, version=__version__, excludes=args.exclude,
                                         runtime=args.runtime, interface=args.interface, force=args.force)
            if args.json:
                print(json.dumps(manifest, indent=2, ensure_ascii=False))
            else:
                print(
                    f"Poise {__version__} sweep pack written to {out_dir} | "
                    f"{len(manifest['corners'])} corners | {len(manifest['subtraction_candidates'])} subtraction candidates | "
                    f"{len(manifest['required_captures'])} required captures"
                )
            return 0
        elif sum(x is not None for x in [args.path,args.app_dir,args.brief])>1:
            parser.error("Choose one input")
        else:
            path=(args.path or args.app_dir or args.brief or Path.cwd()).absolute()
            if args.brief or args.profile=="general":
                result=audit_general(path,args.platform or "web",bool(args.brief))
            elif args.profile=="microapp":
                if args.platform not in ("ios","macos",None):
                    parser.error("Use ios or macos for the microapp profile")
                result=audit_app(path,args.platform or "ios")
            elif args.profile in ("app","website"):
                result=audit(path, app_scope=True, excludes=args.exclude)
            elif args.profile=="wordless":
                result=audit(path, excludes=args.exclude, platform=args.platform or "ios")
            elif path.is_file() and (path.name=="poise.ui.json" or
                    (path.suffix==".html" and "data-poise-scene" in path.read_text())):
                result=audit(path, excludes=args.exclude)
            elif path.is_dir() and not (path/"poise.app.json").exists() and (path/"index.html").is_file() and "data-poise-scene" in (path/"index.html").read_text():
                result=audit(path, excludes=args.exclude)
            else:
                from .application import check_app
                if not path.exists() or path.is_symlink():
                    raise ValueError(f"Invalid input {path}")
                root = path if path.is_dir() else path.parent
                profile = root/"poise.app.json"
                config = json.loads(profile.read_text()) if profile.exists() else {}
                result=check_app(root,config,args.platform,only=path if path.is_file() else None)
    except (OSError,ValueError,KeyError,TypeError,AttributeError,ImportError) as error:
        if args.command=="sweep":
            if args.json:
                print(json.dumps({"status":"fail","issues":[str(error)],"version":__version__}))
            else:
                print(f"Poise sweep failed. {error}", file=sys.stderr)
            return 2
        if args.command=="sync":
            print(f"Poise sync failed. {error}",file=sys.stderr)
            return 2
        result={"status":"fail","checks":{},"violation_count":1,
                "violations":[{"rule_id":"INVALID_INPUT","path":str(path),"message":str(error)}]}
    result["version"]=__version__
    from .report import summarize, sarif
    summarize(result)
    as_sarif = getattr(args,"sarif",False)
    data=json.dumps(sarif(result) if as_sarif else result,indent=2,ensure_ascii=False)+"\n"
    if args.output:
        args.output.parent.mkdir(parents=True,exist_ok=True)
        args.output.write_text(data,encoding="utf-8")
    if args.json or as_sarif:
        print(data,end="")
    else:
        print(f"Poise {__version__} | {result['status'].upper()} | {len(result['violations'])} violations")
        for problem in result["violations"]:
            print(f"{problem['category']}{' (inherited)' if problem.get('inherited') else ''} {problem['path']} [{problem['rule_id']}] {problem['message']}")
    return 0 if result["status"]=="pass" else 1


if __name__=="__main__":
    raise SystemExit(main())
