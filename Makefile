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
