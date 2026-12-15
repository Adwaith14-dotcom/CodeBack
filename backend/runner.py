import subprocess
import tempfile
import uuid
from pathlib import Path

IMAGE = "python:3.12-slim"
TIME_LIMIT_SECONDS = 10
MAX_OUTPUT_CHARS = 10000


def run_python(code: str, input_data: str = "") -> dict:
    name = f"codeback-{uuid.uuid4().hex[:12]}"

    with tempfile.TemporaryDirectory() as folder:
        Path(folder, "solution.py").write_text(code, encoding="utf-8")

        command = [
            "docker", "run", "--rm", "-i",
            "--name", name,
            "--network", "none",
            "--memory", "128m",
            "--cpus", "0.5",
            "--pids-limit", "64",
            "--read-only",
            "--cap-drop", "ALL",
            "--security-opt", "no-new-privileges",
            "--user", "65534:65534",
            "-v", f"{folder}:/sandbox:ro",
            IMAGE,
            "python", "/sandbox/solution.py",
        ]

        try:
            result = subprocess.run(
                command,
                input=input_data,
                capture_output=True,
                text=True,
                encoding="utf-8",
                timeout=TIME_LIMIT_SECONDS,
            )
        except subprocess.TimeoutExpired:
            subprocess.run(["docker", "kill", name], capture_output=True)
            return {"status": "timeout", "stdout": "", "stderr": "Time limit exceeded"}

    return {
        "status": "ok" if result.returncode == 0 else "error",
        "stdout": result.stdout[:MAX_OUTPUT_CHARS],
        "stderr": result.stderr[:MAX_OUTPUT_CHARS],
    }