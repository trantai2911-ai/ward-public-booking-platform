#!/usr/bin/env python3
"""
Clean Architecture Import AST Linter.
Validates that domain layer has ZERO forbidden dependencies on infrastructure/presentation.
"""

import ast
import sys
from pathlib import Path

FORBIDDEN_DOMAIN_IMPORTS = [
    "infrastructure",
    "presentation",
    "fastapi",
    "sqlalchemy",
    "redis",
    "requests",
    "httpx"
]

def check_file(file_path: Path) -> list[str]:
    violations = []
    tree = ast.parse(file_path.read_text(encoding="utf-8"), filename=str(file_path))

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                for forbidden in FORBIDDEN_DOMAIN_IMPORTS:
                    if alias.name.startswith(forbidden):
                        violations.append(f"Line {node.lineno}: Forbidden import '{alias.name}' in Domain Layer")
        elif isinstance(node, ast.ImportFrom):
            if node.module:
                for forbidden in FORBIDDEN_DOMAIN_IMPORTS:
                    if node.module.startswith(forbidden):
                        violations.append(f"Line {node.lineno}: Forbidden import from '{node.module}' in Domain Layer")
    return violations

def main():
    root_dir = Path(__file__).parent.parent.resolve()
    domain_dir = root_dir / "apps" / "backend" / "src" / "domain"
    
    if not domain_dir.exists():
        print("[INFO] Domain directory not present yet, skipping check.")
        sys.exit(0)

    print("[INFO] Scanning Clean Architecture Domain Boundaries...")
    all_violations = {}

    for py_file in domain_dir.rglob("*.py"):
        violations = check_file(py_file)
        if violations:
            all_violations[py_file] = violations

    if all_violations:
        print("[ERROR] CLEAN ARCHITECTURE VIOLATIONS DETECTED:")
        for file_path, errors in all_violations.items():
            print(f"\nFile: {file_path}")
            for err in errors:
                print(f"  - {err}")
        sys.exit(1)

    print("[SUCCESS] Clean Architecture Boundaries Verified (0 Violations)!")

if __name__ == "__main__":
    main()
