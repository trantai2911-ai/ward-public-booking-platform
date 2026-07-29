#!/usr/bin/env python3
"""
Bootstrap script for setting up the developer workspace automatically.
Runs UV sync for Python dependencies and PNPM install for Frontend packages.
"""

import sys
import subprocess
from pathlib import Path

def run_command(cmd, cwd=None):
    print(f"--> Executing: {' '.join(cmd)}")
    result = subprocess.run(cmd, cwd=cwd)
    if result.returncode != 0:
        print(f"[ERROR] Command failed with exit code: {result.returncode}")
        sys.exit(result.returncode)

def main():
    root_dir = Path(__file__).parent.parent.resolve()
    print("[INFO] Bootstrapping Enterprise Repository Workspace...")

    # Step 1: Copy .env.example to .env if not exists
    env_example = root_dir / ".env.example"
    env_target = root_dir / ".env"
    if not env_target.exists() and env_example.exists():
        print("[INFO] Creating .env from .env.example...")
        env_target.write_text(env_example.read_text())

    # Step 2: Backend UV sync
    backend_dir = root_dir / "apps" / "backend"
    if backend_dir.exists():
        print("[INFO] Syncing Python dependencies via UV...")
        run_command(["uv", "sync"], cwd=backend_dir)

    # Step 3: Frontend PNPM install
    frontend_dir = root_dir / "apps" / "frontend"
    if frontend_dir.exists():
        print("[INFO] Installing Frontend Node dependencies via PNPM...")
        run_command(["pnpm", "install"], cwd=root_dir)

    print("[SUCCESS] Developer Workspace Bootstrapped Successfully!")

if __name__ == "__main__":
    main()
