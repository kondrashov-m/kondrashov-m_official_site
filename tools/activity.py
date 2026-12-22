"""Fetch the public GitHub profile calendar. No token or private repository data."""
from datetime import date, datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
PROFILE = 'kondrashov-m'


class Calendar(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cells = {}
        self.counts = {}
        self.tip = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'td' and 'data-date' in attrs and 'data-level' in attrs:
            day = date.fromisoformat(attrs['data-date'])
            self.cells[attrs['id']] = (day, int(attrs['data-level']))
        if tag == 'tool-tip':
            self.tip = attrs.get('for')

    def handle_data(self, text):
        if self.tip:
            match = re.match(r'^\s*(No|[\d,]+) contributions?\b', text)
            if match:
                number = match[1].replace(',', '')
                self.counts[self.tip] = 0 if number == 'No' else int(number)

    def handle_endtag(self, tag):
        if tag == 'tool-tip':
            self.tip = None

    def result(self):
        days = sorted((day, self.counts[key], level) for key, (day, level) in self.cells.items())
        if not 365 <= len(days) <= 371:
            raise ValueError('Incomplete year')
        for index, (day, count, level) in enumerate(days):
            if day != days[0][0] + timedelta(days=index) or level not in range(5) or bool(count) != bool(level):
                raise ValueError('Invalid calendar day')
        if abs((datetime.now(timezone.utc).date() - days[-1][0]).days) > 1:
            raise ValueError('Outdated response')
        return {'profile': PROFILE, 'start': days[0][0].isoformat(),
                'end': days[-1][0].isoformat(), 'counts': [v for _, v, _ in days],
                'levels': ''.join(str(v) for _, _, v in days)}


def update():
    request = urllib.request.Request(f'https://github.com/users/{PROFILE}/contributions',
                                     headers={'Accept-Language': 'en', 'Cache-Control': 'no-cache'})
    parser = Calendar()
    with urllib.request.urlopen(request, timeout=25) as response:
        parser.feed(response.read().decode())
    data = parser.result()
    for base in [ROOT, ROOT / '_site']:
        if (base / 'now').is_dir():
            target = base / 'now/activity.json'
            tmp = target.with_suffix('.json.tmp')
            tmp.write_text(json.dumps(data, separators=(',', ':')) + '\n', encoding='utf-8')
            tmp.replace(target)
    print(data['start'], data['end'], len(data['counts']), sum(data['counts']), flush=True)


if __name__ == '__main__':
    update()
