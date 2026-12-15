"""Embed reading progress in the catalog and standalone lectures."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]


class Catalog(HTMLParser):
    def __init__(self):
        super().__init__()
        self.slugs = []
        self.manual = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag != 'a' or 'book' not in attrs.get('class', '').split():
            return
        slug = attrs['data-reading-slug']
        self.slugs.append(slug)
        if slug != 'quantum-mechanics' and attrs.get('data-reading-quiz-gate') != 'true':
            self.manual.append(slug)


def sync_catalog():
    catalog = Catalog()
    catalog.feed((root / 'index.html').read_text())
    (root / 'functions/_reader/progress-config.js').write_text(
        '// Generated from the public catalog by scripts/sync_reading_progress.py.\n'
        f'export const syncSlugs = {json.dumps(catalog.slugs, indent=2)};\n'
        f'export const manualCompletion = new Set({json.dumps(catalog.manual)});\n'
    )


def sync(page):
    html = page.read_text()
    if page != root / 'index.html' and 'data-reading-slug=' not in html:
        return  # Historical redirect.
    scripts = []
    if page == root / 'index.html' or 'data-reading-slug="llm-pretraining"' in html:
        scripts.append('llm-merged-progress')
    scripts.extend(('reading-account', 'reading-progress'))
    for name in scripts:
        html = re.sub(rf'<script id="{name}">.*?</script>', '', html, flags=re.S)
        script = f'<script id="{name}">\n' + (root / 'assets' / f'{name}.js').read_text() + '</script>'
        html = html.replace('</body>', script + '</body>')
    page.write_text(html)


if __name__ == '__main__':
    sync_catalog()
    sync(root / 'index.html')
    for page in sorted((root / 'episodes').glob('*/index.html')):
        if page.parent.name.isdecimal():
            sync(page)
