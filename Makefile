PYTHON ?= python3
export PYTHONDONTWRITEBYTECODE = 1
.PHONY: setup build check test release verify reproduce

setup:
	$(PYTHON) tools/release.py --setup

build:
	$(PYTHON) tools/release.py --build-only

check:
	$(PYTHON) tools/generate.py --check
	$(PYTHON) bin/poise check book

test:
	$(PYTHON) tools/release.py --test

release:
	$(PYTHON) tools/release.py

reproduce:
	$(PYTHON) tools/reproduce.py

verify:
	$(PYTHON) tools/release.py --verify

.PHONY: ci ci-checker ci-native analyzer
ci: ci-checker ci-native

ci-checker: check
ifeq ($(shell uname -s),Darwin)
	$(MAKE) analyzer
endif
	PYTHONPATH=cli $(PYTHON) -m unittest discover -s tests
	npm test

analyzer:
	mkdir -p .qa/validation
	tools/swift/build "$(CURDIR)/.qa/validation/analyze"

ci-native:
	tools/replay-swift
	mkdir -p .qa/validation
	godot --headless --log-file "$(CURDIR)/.qa/validation/traces.log" --path kits/godot --script tests/traces.gd
	$(MAKE) analyzer
	PYTHONPATH=cli:tests $(PYTHON) -m unittest test_spec.Registry.test_structure
	DEVELOPER_DIR="$$(tools/swift/developer-dir)" swift test --package-path kits/swift -j 2
