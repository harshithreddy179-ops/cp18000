"""Compile every C++ code block in the handbook that is a complete program or
top-level definitions (functions/structs). Statement fragments are skipped."""
import re, subprocess, sys, os, tempfile, glob

HDR = "#include <bits/stdc++.h>\nusing namespace std;\nusing ll = long long;\n"
files = sorted(glob.glob(os.path.join(os.path.dirname(__file__), '..', 'src', 'book', '*.md')))
if len(sys.argv) > 1:
    files = [f for f in files if any(a in f for a in sys.argv[1:])]
top = re.compile(r'^(template\s*<.*>\s*)?(struct|class|(?:[\w:<>,\s\*&]+?)\s+[\w:]+\s*\([^;]*\)\s*(const\s*)?\{)', re.M)
fails = 0; checked = 0; skipped = 0
for f in files:
    src = open(f).read()
    defs = ""   # earlier top-level definitions in this chapter, available to later blocks
    for i, m in enumerate(re.finditer(r'```cpp\n(.*?)```', src, re.S)):
        code = m.group(1)
        if 'int main' in code:
            prog = code if '#include' in code else HDR + defs + code
        elif top.search(code) and not re.search(r'^\s{0}(for|while|if|cin|cout|return)\b', code, re.M):
            prog = HDR + defs + code + "\nint main(){}\n"
        else:
            skipped += 1
            continue
        checked += 1
        with tempfile.NamedTemporaryFile('w', suffix='.cpp', delete=False) as t:
            t.write(prog)
        r = subprocess.run(['g++', '-std=c++20', '-fsyntax-only', '-Wall', '-Wno-unused', '-Wno-unused-variable', '-Wno-unused-function', t.name], capture_output=True, text=True)
        if r.returncode != 0 and 'int main' not in code:
            # maybe a fragment: retry inside main() with common names declared
            frag = HDR + "int main(){ int n = 5, m = 5, k = 2, q = 1; long long x = 7, y = 3; (void)n;(void)m;(void)k;(void)q;(void)x;(void)y;\n" + code + "\n}\n"
            with open(t.name, 'w') as fh: fh.write(frag)
            r = subprocess.run(['g++', '-std=c++20', '-fsyntax-only', '-Wno-unused', t.name], capture_output=True, text=True)
        if r.returncode == 0 and 'int main' not in code and top.search(code):
            if subprocess.run(['g++', '-std=c++20', '-fsyntax-only', '-x', 'c++', '-'], input=HDR + defs + code + "\nint main(){}\n", capture_output=True, text=True).returncode == 0:
                defs += code + "\n"
        if r.returncode != 0:
            fails += 1
            print(f"FAIL {os.path.basename(f)} block {i}:\n{r.stderr[:1500]}\n---\n{code[:400]}\n")
        os.unlink(t.name)
print(f"checked {checked}, skipped {skipped}, failed {fails}")
sys.exit(1 if fails else 0)
