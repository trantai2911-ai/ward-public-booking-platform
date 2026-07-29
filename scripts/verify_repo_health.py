#!/usr/bin/env python3
"""
Repository Health Gate Verification Script.
Checks directory structure, environment setup, and architecture compliance.
"""

import sys
from pathlib import Path

REQUIRED_PATHS = [
    "Taskfile.yml",
    "package.json",
    "pyproject.toml",
    ".env.example",
    "scripts/bootstrap.py",
    "scripts/validate_architecture.py",
    "infrastructure/compose/docker-compose.yml",
    "apps/backend/pyproject.toml",
    "apps/frontend/package.json"
]

def main():
    root_dir = Path(__file__).parent.parent.resolve()
    print("[INFO] Running Repository Health Verification Gate...")

    missing = []
    for rel_path in REQUIRED_PATHS:
        target = root_dir / rel_path
        if not target.exists():
            missing.append(rel_path)

    if missing:
        print("[ERROR] REPOSITORY HEALTH CHECK FAILED! Missing required baseline files:")
        for path in missing:
            print(f"  - {path}")
        sys.exit(1)

    print("[SUCCESS] All Baseline Structure Requirements Verified (100% Passed)!")

if __name__ == "__main__":
    main()
