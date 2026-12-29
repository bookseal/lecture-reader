"""Refresh browser asset URLs on course updates, without changing lesson URLs."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1] / 'courses' / 'llm'


def version(path):
    return './' + path.relative_to(ROOT).as_posix() + '?v=' + sha256(path.read_bytes()).hexdigest()[:12]


def render(html):
    imports = {
        './' + path.relative_to(ROOT).as_posix(): version(path)
        for path in sorted(ROOT.rglob('*.js'))
    }
    mapping = json.dumps({'imports': imports}, indent=2, ensure_ascii=False)
    script = '<script type="importmap">\n' + mapping + '\n    </script>'
    html, n = re.subn(r'<script type="importmap">.*?</script>', script, html, flags=re.S)
    if n != 1:
        raise ValueError('Expected one course import map')
    html = re.sub(r'\./workshop\.css(?:\?v=[a-f0-9]+)?', version(ROOT / 'workshop.css'), html)
    html = re.sub(r'\./labs/bench\.css(?:\?v=[a-f0-9]+)?', version(ROOT / 'labs' / 'bench.css'), html)
    return re.sub(r'\./course\.css(?:\?v=[a-f0-9]+)?', version(ROOT / 'course.css'), html)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    index = ROOT / 'index.html'
    old = index.read_text(encoding='utf-8')
    new = render(old)
    if parser.parse_args().check:
        if old != new:
            raise SystemExit('Run python3 scripts/version_course.py')
    else:
        index.write_text(new, encoding='utf-8')
