import sys
import subprocess
from pathlib import Path

def test_clean_architecture_domain_import_boundaries():
    """Verify that python scripts/validate_architecture.py passes 100% with 0 violations"""
    root_dir = Path(__file__).parent.parent.parent.parent.parent.resolve()
    script_path = root_dir / "scripts" / "validate_architecture.py"

    if script_path.exists():
        result = subprocess.run([sys.executable, str(script_path)])
        assert result.returncode == 0, "Clean Architecture import boundary violation detected!"
