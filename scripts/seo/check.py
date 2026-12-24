#!/usr/bin/env python3
"""Checks 23 technical SEO criteria. docs/seo (local only) has the results from before and after the rebuild.

Usage: python3 scripts/seo/check.py [address]
Without an address it checks the live site. It only reads pages and never submits a form.
"""
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser

SITE = 'https://www.mietservice24.com'
base = (sys.argv[1] if len(sys.argv) > 1 else SITE).rstrip('/')


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


opener = urllib.request.build_opener(NoRedirect)


def fetch(path):
    request = urllib.request.Request(base + path, headers={'User-Agent': 'Mozilla/5.0 (compatible; site-check/1.0)'})
    try:
        response = opener.open(request, timeout=25)
    except urllib.error.HTTPError as error:
        response = error
    return response.status, response.read().decode('utf-8', 'replace')


class Page(HTMLParser):
    """Collects from one page what the criteria need."""

    CONTEXT = {'title', 'a', 'script', 'style', 'noscript', 'template', 'svg', 'header', 'footer', 'nav'}

    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.title = self.text = ''
        self.canonical = None
        self.meta = {}
        self.links = []  # [address, text]
        self.schema = []  # contents of the JSON-LD scripts
        self.h1 = self.words = self.images_without_alt = 0
        self.has_icon = False
        self.open = []
        self.in_schema = False
        self.status, source = fetch(path)
        self.feed(source)
        self.schema_types, self.schema_valid = [], bool(self.schema)
        for raw in self.schema:
            try:
                data = json.loads(raw)
                self.schema_types += [item.get('@type') for item in data.get('@graph', [data])]
            except (ValueError, AttributeError):
                self.schema_valid = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in self.CONTEXT:
            self.open.append(tag)
        if tag == 'meta':
            self.meta[attrs.get('name') or attrs.get('property')] = attrs.get('content') or ''
        elif tag == 'link':
            if attrs.get('rel') == 'canonical':
                self.canonical = attrs.get('href')
            self.has_icon |= 'icon' in (attrs.get('rel') or '')
        elif tag == 'h1':
            self.h1 += 1
        elif tag == 'a' and attrs.get('href'):
            self.links.append([attrs['href'], attrs.get('aria-label') or ''])
        elif tag == 'img':
            self.images_without_alt += attrs.get('alt') is None
        elif tag == 'script':
            self.in_schema = attrs.get('type') == 'application/ld+json'
            if self.in_schema:
                self.schema.append('')

    def handle_endtag(self, tag):
        if tag in self.open:
            del self.open[len(self.open) - 1 - self.open[::-1].index(tag)]

    def handle_data(self, data):
        inside = set(self.open)
        if 'script' in inside:
            if self.in_schema:
                self.schema[-1] += data
        elif 'title' in inside and 'svg' not in inside:
            self.title += data
        elif not inside & {'style', 'noscript', 'template', 'svg'}:
            self.text += data + ' '
            if 'a' in inside and self.links:
                self.links[-1][1] += data
            if not inside & {'header', 'footer', 'nav'}:
                self.words += len(re.findall(r'[\w-]+', data))


# Follow every internal link, starting at the home page.
pages, queue = {}, ['/']
while queue and len(pages) < 40:
    path = queue.pop(0)
    if path in pages:
        continue
    pages[path] = Page(path)
    for address, _ in pages[path].links:
        url = urllib.parse.urlparse(address)
        internal = address.startswith(SITE) or (not url.netloc and not address.startswith(('tel:', 'mailto:', '#')))
        if internal and not url.path.startswith(('/_next', '/api', '/machines')):
            queue.append(url.path or '/')

found = {path: page for path, page in pages.items() if page.status == 200}
main = {path: page for path, page in found.items() if path == '/' or path.startswith('/services')}
unknown, test, *admin = (Page(path) for path in ('/services/gibt-es-nicht', '/test-booking', '/admin/success', '/admin/error'))
robots, sitemap, favicon = map(fetch, ('/robots.txt', '/sitemap.xml', '/favicon.ico'))
sitemap_urls = [url.rstrip('/') for url in re.findall(r'<loc>(.*?)</loc>', sitemap[1])] if sitemap[0] == 200 else []

titles = [page.title.strip() for page in found.values()]
descriptions = [page.meta.get('description', '') for page in found.values()]
dead = [path for path, page in pages.items() if page.status >= 400]
vague = [text for page in main.values() for address, text in page.links
         if address.startswith('/services/') and text.strip().lower() in ('jetzt buchen →', 'weitere geräte', 'hier', 'mehr')]


def hidden(page):
    return page.status == 404 or 'noindex' in page.meta.get('robots', '')


results = []


def criterion(name, passed, detail):
    results.append(bool(passed))
    print(f"  {'OK   ' if passed else 'FEHLT'}  {name}  [{detail}]")


def on_all(name, group, test):
    count = sum(bool(test(path, page)) for path, page in group.items())
    criterion(name, group and count == len(group), f'{count} von {len(group)} Seiten')


print(base)
criterion('robots.txt vorhanden', robots[0] == 200 and 'user-agent' in robots[1].lower(), robots[0])
criterion('sitemap.xml nennt alle Hauptseiten', sitemap_urls and all((SITE + path).rstrip('/') in sitemap_urls for path in main), f'{len(sitemap_urls)} Adressen')
criterion('Keine toten internen Links', not dead, ', '.join(dead) or f'{len(pages)} Seiten geprüft')
criterion('Unbekannte Service-Adresse liefert 404', unknown.status == 404, unknown.status)
criterion('Testseite nicht öffentlich', hidden(test), test.meta.get('robots') or test.status)
criterion('Admin-Seiten nicht im Index', all(map(hidden, admin)), admin[0].meta.get('robots') or 'kein noindex')
criterion('Jede Seite hat einen eigenen Titel', len(set(titles)) == len(titles), f'{len(set(titles))} verschiedene auf {len(titles)} Seiten')
criterion('Titel höchstens 60 Zeichen', all(0 < len(title) <= 60 for title in titles), f'längster: {max(map(len, titles))}')
criterion('Jede Seite hat eine eigene Beschreibung', all(descriptions) and len(set(descriptions)) == len(descriptions), f'{len(set(descriptions))} verschiedene auf {len(descriptions)} Seiten')
criterion('Beschreibungen 70 bis 160 Zeichen', all(70 <= len(text) <= 160 for text in descriptions), f'{min(map(len, descriptions))} bis {max(map(len, descriptions))}')
on_all('Canonical-Adresse richtig', found, lambda path, page: (page.canonical or '').rstrip('/') == (SITE + path).rstrip('/'))
on_all('Genau eine Hauptüberschrift (H1)', found, lambda path, page: page.h1 == 1)
on_all('Titel nennt „mieten“ und einen Ort', main, lambda path, page: re.search(r'\bmieten\b', page.title, re.I) and re.search('Beelitz|Potsdam|Fichtenwalde|Brandenburg', page.title))
on_all('Text nennt Beelitz und Potsdam', main, lambda path, page: 'Beelitz' in page.text and 'Potsdam' in page.text)
on_all('Mindestens 300 Wörter eigener Inhalt', main, lambda path, page: page.words >= 300)
on_all('Strukturierte Daten: LocalBusiness', {'/': pages['/']}, lambda path, page: 'LocalBusiness' in page.schema_types)
on_all('Strukturierte Daten: BreadcrumbList', {path: page for path, page in main.items() if path != '/'}, lambda path, page: 'BreadcrumbList' in page.schema_types)
on_all('Strukturierte Daten lesbar', main, lambda path, page: page.schema_valid)
on_all('Vorschaubild für geteilte Links', main, lambda path, page: page.meta.get('og:image'))
criterion('Favicon vorhanden', favicon[0] == 200 and pages['/'].has_icon, favicon[0])
on_all('Alle Bilder mit Alternativtext', found, lambda path, page: not page.images_without_alt)
on_all('Telefonnummer antippbar', main, lambda path, page: any(address.startswith('tel:') for address, _ in page.links))
criterion('Links zu Geräten haben sprechenden Text', not vague, f'{len(vague)} nichtssagende')
print(f'{sum(results)} von {len(results)} Kriterien erfüllt')
sys.exit(not all(results))
