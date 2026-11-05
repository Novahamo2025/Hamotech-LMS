"""
Safe Sandboxed Python Runner for Hamotech LMS Guided Coding Practice
"""
import sys
import subprocess
import tempfile
import os
import json

BLOCKED_KEYWORDS = [
    '__import__', 'eval(', 'exec(', 'compile(', 'open(', 'os.', 'subprocess',
    'shutil', 'socket', 'urllib', 'requests', 'pty', 'posix', 'builtins'
]

def sanitize_code(code: str) -> (bool, str):
    """Simple AST / keyword check to prevent hostile code in the sandbox."""
    for kw in BLOCKED_KEYWORDS:
        if kw in code:
            return False, f"Security Warning: Usage of '{kw}' is restricted in learning exercises."
    return True, ""

def run_python_code(code: str, test_input: str = "", timeout_seconds: int = 3) -> dict:
    """
    Executes Python code with given stdin input in a separate process with a strict timeout.
    """
    is_safe, error_msg = sanitize_code(code)
    if not is_safe:
        return {
            "success": False,
            "stdout": "",
            "stderr": error_msg,
            "timed_out": False
        }

    with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False, encoding='utf-8') as tmp_file:
        tmp_file.write(code)
        tmp_path = tmp_file.name

    try:
        proc = subprocess.run(
            [sys.executable, tmp_path],
            input=test_input,
            capture_output=True,
            text=True,
            timeout=timeout_seconds,
            encoding='utf-8'
        )
        return {
            "success": proc.returncode == 0,
            "stdout": proc.stdout,
            "stderr": proc.stderr,
            "timed_out": False
        }
    except subprocess.TimeoutExpired:
        return {
            "success": False,
            "stdout": "",
            "stderr": f"Time Limit Exceeded: Execution took longer than {timeout_seconds} seconds (possible infinite loop).",
            "timed_out": True
        }
    except Exception as e:
        return {
            "success": False,
            "stdout": "",
            "stderr": str(e),
            "timed_out": False
        }
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass

def evaluate_tests(code: str, test_cases: list) -> dict:
    """
    Runs code against a list of test cases [{'input': '...', 'expected': '...'}]
    """
    results = []
    passed_count = 0

    for idx, tc in enumerate(test_cases):
        test_in = str(tc.get('input', ''))
        expected_out = str(tc.get('expected', '')).strip()

        exec_res = run_python_code(code, test_input=test_in)
        actual_out = exec_res['stdout'].strip()

        passed = (exec_res['success'] and actual_out == expected_out)
        if passed:
            passed_count += 1

        results.append({
            "test_index": idx + 1,
            "input": test_in,
            "expected": expected_out,
            "actual": actual_out,
            "error": exec_res['stderr'],
            "passed": passed
        })

    return {
        "passed": (passed_count == len(test_cases)) if test_cases else True,
        "passed_count": passed_count,
        "total_count": len(test_cases),
        "test_results": results
    }
