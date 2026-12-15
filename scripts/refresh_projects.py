"""Refresh the project names and descriptions from the linked pages' public metadata."""

import re
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen


PAGE = Path(__file__).resolve().parents[1] / "docs/projects/index.html"


class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}
        self.title = ""
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        if tag == "title":
            self.in_title = True
        if tag == "meta":
            attrs = dict(attrs)
            key = attrs.get("property") or attrs.get("name") or ""
            content = (attrs.get("content") or "").strip()
            if content:
                self.tags.setdefault(key.lower(), content)

    def handle_data(self, data):
        if self.in_title:
            self.title += data

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False


def refresh_link(match):
    url = unescape(match["url"])
    metadata = Metadata()
    with urlopen(url, timeout=15) as response:
        metadata.feed(response.read().decode(response.headers.get_content_charset() or "utf-8"))
        metadata.close()

    tags = metadata.tags
    title = tags.get("og:title") or metadata.title.partition(" · ")[0].strip()
    description = tags.get("og:description") or tags.get("description")
    print(url, "Open Graph fields:", ", ".join(k for k in ("og:title", "og:description") if k in tags) or "none")

    # Only replace plain text. Preserve the link, artwork and any missing fields.
    link = match.group()
    for tag, text in (("strong", title), ("span", description)):
        if text:
            pattern = f"(?<=<{tag}>)[^<]*(?=</{tag}>)"
            link = re.sub(pattern, lambda _: escape(text, quote=False), link, count=1)
    return link


def refresh():
    page = PAGE.read_text(encoding="utf-8")
    updated, count = re.subn(
        r'<a href="(?P<url>https://[^"]+)"[^>]*>.*?</a>',
        refresh_link, page, flags=re.DOTALL,
    )
    if not count:
        raise ValueError("No project links found")
    if updated != page:
        PAGE.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    refresh()
