"""Render the portfolio HTML from the same data used by the local editor."""
import re
from html import escape
from urllib.parse import urlsplit


def link(url, label, css):
    external = '' if url.startswith('mailto:') else ' target="_blank" rel="noopener noreferrer"'
    return f'<a class="{css}" href="{escape(url)}"{external}>{escape(label)}</a>'


def thumbnail(project):
    url = (project.get("thumbnail") or project.get("thumbnail_url") or "").strip()
    try:
        parts = urlsplit(url)
    except ValueError:
        return ""
    if not url or url.startswith("//") or "\\" in url or parts.scheme not in ("", "https", "http"):
        return ""
    alt = escape(project.get("thumbnail_alt") or "")
    return (f'<div class="project-media"><img src="{escape(url)}" alt="{alt}" '
            'loading="lazy" decoding="async"></div>')


def card(project):
    name = project.get("name") or "Untitled project"
    key = name.lower()
    sketches = {"fpga": "fpga", "chicken": "recipe", "potato": "recipe", "feral fighter": "feral"}
    sketch = next((art for word, art in sketches.items() if word in key), "circuit")
    featured = project.get("featured")
    css = "project-card featured" if featured else "project-card"
    kicker = "Featured project" if featured else project.get("category") or ""
    url = project.get("url")
    source = project.get("source_url")
    title = link(url, name, "card-link") if url else escape(name)
    tags = "".join(f'<span class="tag">{escape(tag)}</span>' for tag in project.get("tags") or [] if tag)
    actions = '<span class="card-action">View project ↗</span>' if url else ""
    if source:
        actions += link(source, "Source code ↗", "source-link")
    action_row = f'<div class="card-actions">{actions}</div>' if actions else ""
    media = thumbnail(project)
    media_row = f"\n        {media}" if media else ""
    return f'''
      <article class="{css}" data-sketch="{sketch}">
        <canvas class="sketch-frame" aria-hidden="true"></canvas>{media_row}
        <div class="project-content">
          <div class="card-kicker">{escape(kicker)}</div>
          <h3>{title}</h3>
          <p>{escape(project.get("description") or "")}</p>
          <div class="tags">{tags}</div>
          {action_row}
        </div>
      </article>'''


def render_page(template, data):
    profile = data["profile"]
    name = profile.get("name") or "Electrical Engineering Portfolio"
    if name == "Electrical Engineering Portfolio":
        name = "Joshua Daratsianakis"
    role = profile.get("role") or "Electrical Engineering Student"
    about = profile.get("about") or ""
    education_short = profile.get("education_short") or "Washington State University"
    availability = profile.get("availability") or ""
    if not availability and re.search(r"Seeking Summer 2027 internships", about, re.IGNORECASE):
        availability = "Seeking Summer 2027 internships"
    context = f'<strong id="education-short">{escape(education_short)}</strong>'
    if profile.get("location"):
        context += f'<span id="location">{escape(profile["location"])}</span>'
    if availability:
        context += f'<span id="availability">{escape(availability)}</span>'
    actions, links = "", ""
    email = (profile.get("email") or "").strip()
    if re.fullmatch(r"[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+", email):
        actions = link(f"mailto:{email}", "Email me ↗", "button")
        links = link(f"mailto:{email}", "Email me ↗", "button primary")
    if profile.get("resume_url"):
        actions += link(profile["resume_url"], "Résumé ↗", "button")
    for entry in data["links"]:
        if entry.get("url"):
            links += link(entry["url"], f'{entry["name"] or "Professional link"} ↗', "button")
    projects = sorted(data["projects"], key=lambda project: not bool(project.get("featured")))
    values = {
        "title": escape(f"{name} | Electrical Engineering"),
        "description": escape(f"{name} — {role}. {profile.get('tagline') or ''}"),
        "name": escape(name),
        "role": escape(role),
        "tagline": escape(profile.get("tagline") or ""),
        "context": context,
        "actions": actions,
        "projects": "".join(map(card, projects)) or '<p class="empty-state">Projects will appear here when added through the local editor.</p>',
        "about": escape(about),
        "education": escape(profile.get("education") or ""),
        "interests": "".join(f'<div class="interest">{escape(value)}</div>' for value in profile.get("interests") or [] if value),
        "links": links,
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda match: values[match[1]], template)
