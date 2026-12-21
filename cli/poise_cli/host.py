"""Write runnable regression tests into the app's existing test tree."""
from __future__ import annotations

import os
from pathlib import Path

from .bundle import destination

PATHS = {
    "swift": "Tests/PoiseSweepGateTests.swift",
    "web": "tests/poise-sweep.test.mjs",
    "rust": "tests/poise_sweep.rs",
    "godot": "tests/poise_sweep.gd",
}

# Each gate invokes the same live source and exported-contract audit. It must fail
# if the CLI is unavailable. Never substitute a passing sample screen for a host.
SWIFT = r'''import Foundation
import XCTest
import PoiseKit

// Pass the models used to build your views from host tests, including offline iOS runs.
func assertPoiseContent(settings: [PoiseSettingsBudget] = [], menus: [PoiseMenuContract] = [],
                        confirmations: [PoiseConfirmationContent] = [], empty: [PoiseEmptyStateContent] = [],
                        firstRun: [PoiseFirstRunContent] = [], file: StaticString = #filePath, line: UInt = #line) {
    let problems = settings.flatMap(\.problems) + menus.flatMap(\.problems)
        + confirmations.flatMap(\.problems) + empty.flatMap(\.problems) + firstRun.flatMap(\.problems)
    XCTAssertTrue(problems.isEmpty, problems.joined(separator: "\n"), file: file, line: line)
}

#if os(macOS)
final class PoiseSweepGateTests: XCTestCase {
    func testLiveApplication() throws {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("__ROOT__").standardizedFileURL
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/env")
        process.arguments = [ProcessInfo.processInfo.environment["POISE_CLI"] ?? "poise", "audit", root.path, "--check"]
        try process.run()
        process.waitUntilExit()
        XCTAssertEqual(process.terminationStatus, 0, "poise audit --check failed")
    }
}
#endif
'''

WEB = r'''import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {join, resolve} from 'node:path';
import {test} from 'node:test';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '__ROOT__');

test('Poise checks the current application', () => {
  execFileSync(process.env.POISE_CLI || 'poise', ['audit', root, '--check'], {stdio:'inherit'});
});

const contracts = join(root, 'poise.contracts.json');
if (existsSync(contracts)) {
  test('Rendered app models meet Poise contracts', async () => {
    const {validateSettingsBudget, validateMenuBudget, validateFirstRun, validateConfirmation,
           validateEmptyState, validateButtonLabel} =
      await import(pathToFileURL(join(root, 'poise-ui/src/primitives.js')).href);
    const models = JSON.parse(readFileSync(contracts, 'utf8'));
    const validators = {settings:validateSettingsBudget, menus:validateMenuBudget,
      firstRun:validateFirstRun, confirmations:validateConfirmation, emptyStates:validateEmptyState};
    for (const [group, rows] of Object.entries(models)) {
      for (const row of rows) {
        const problems = group === 'buttons' ? validateButtonLabel(row) : validators[group](row).problems;
        assert.deepEqual(problems, [], group + ' → ' + problems.join(', '));
      }
    }
  });
}
'''

RUST = r'''#[test]
fn poise_sweep() {
    let command = std::env::var_os("POISE_CLI").unwrap_or_else(|| "poise".into());
    let status = std::process::Command::new(command)
        .args(["audit", env!("CARGO_MANIFEST_DIR"), "--check"])
        .status()
        .expect("Poise must be on PATH or configured with POISE_CLI");
    assert!(status.success(), "poise audit --check failed");
}
'''

GODOT = r'''extends SceneTree

func _initialize() -> void:
    var cli := OS.get_environment("POISE_CLI")
    var output := []
    var result := OS.execute(cli if not cli.is_empty() else "poise",
        ["audit", ProjectSettings.globalize_path("res://"), "--check"], output, true)
    for message in output:
        print(message)
    if result != 0:
        printerr("poise audit --check failed. Check the findings and the Poise installation.")
    quit(0 if result == 0 else 1)
'''

TEMPLATES = {"swift": SWIFT, "web": WEB, "rust": RUST, "godot": GODOT}


def host_path(root: Path, runtime: str) -> str:
    """Prefer an existing SwiftPM test target. Never guess between multiple targets."""
    if runtime == "swift" and (root / "Package.swift").is_file():
        targets = sorted(p for p in (root / "Tests").glob("*Tests") if p.is_dir() and not p.is_symlink())
        if len(targets) == 1:
            return (targets[0] / "PoiseSweepGateTests.swift").relative_to(root).as_posix()
    return PATHS[runtime]


def scaffold_host_tests(root: Path, runtime: str | None = None, output: Path | None = None, force: bool = False) -> Path:
    from .sweep import discover_corners
    if root.is_symlink() or not root.is_dir():
        raise ValueError("Use an existing host directory for --init-tests.")
    root = root.resolve()
    runtime = runtime or discover_corners(root)["runtime"]
    if runtime not in TEMPLATES:
        raise ValueError(f"Unsupported host runtime {runtime!r}")
    if output is None:
        dest = destination(root, host_path(root, runtime))
    else:
        # An explicit output may name a host test target in a nested workspace.
        absolute = output.absolute()
        if absolute.is_symlink() or not absolute.resolve().is_relative_to(root):
            raise ValueError("Write host tests inside the target app.")
        dest = destination(root, str(absolute.resolve().relative_to(root)))
    template = TEMPLATES[runtime].replace("__ROOT__", os.path.relpath(root, dest.parent).replace(os.sep, "/"))
    if dest.exists() and not force:
        if dest.read_text(encoding="utf-8") != template:
            raise ValueError(f"Existing host test retained at {dest}. Choose another --output or use --force to replace it.")
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(template, encoding="utf-8")
    return dest
