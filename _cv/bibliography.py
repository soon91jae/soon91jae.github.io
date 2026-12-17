"""Generate the PDF bibliography from the same records Jekyll displays."""
from pathlib import Path
import re
import yaml


def tex(value):
    return re.sub(r'([&%$#_])', r'\\\1', str(value).replace('{', '').replace('}', ''))


with Path('own-bib.bib').open('w', encoding='utf8') as out:
    for name in ('papers', 'preprints'):
        for p in yaml.safe_load(Path('../_data', name+'.yml').read_text()):
            kind, field = {'P': ('misc', 'howpublished'), 'J': ('article', 'journal'),
                           'C': ('inproceedings', 'booktitle'), 'W': ('inproceedings', 'booktitle')}[p['category']]
            authors = ' and '.join('{' + tex(a).replace('Sunjae Kwon', r'\textbf{Sunjae Kwon}') + '}'
                                   for a in p['authors'].split(', '))
            print('@'+kind+'{'+p['number']+',', file=out)
            print('  title={{'+tex(p['title'])+'}},', file=out)
            print('  author={'+authors+'},', file=out)
            venue = tex(p['venue'])
            if p['major']:
                venue = r'\textbf{' + venue + '}'
            if p['selected']:
                print('  keywords={selected},', file=out)
            print('  '+field+'={'+venue+'},', file=out)
            print('  year={'+str(p['year'])+'}\n}', file=out)
