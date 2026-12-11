#!/usr/bin/env python3
"""펜테크 리뉴얼 사이트 조립 스크립트.

공통 부분(띠 배너, 헤더·메가메뉴, 검색 창, 모바일 메뉴, 푸터)을 한 곳에서 관리하고
site-src/ko/*.html, site-src/en/*.html 의 본문과 합쳐 site/ 아래에 완성된 HTML을 만든다.
결과물(site/)은 서버 없이 그대로 열리는 정적 HTML이다.

실행: python3 site-src/build.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / "site"
PAGES = ["index", "technology", "cases", "about", "partner", "partner-inquiry", "contact"]

L = {
    "ko": {
        "lang": "ko", "other": "en", "other_label": "EN", "cur_label": "KR",
        "brand": "(주)펜테크",
        "skip": "본문 바로가기",
        "nav": [
            # 메가메뉴 안 1 (2026-12-11 사용자 결정): 칸마다 구조에 맞는 모양. 종류 = eyebrow(칸 머리말) · item(공법) · foot(증빙)
            # · page(페이지) · label(작은 제목) · chip(필터, 건수는 data.js에서 셈) · view(보는 방식) · toc(같은 쪽 목차) · btn(신청서)
            ("technology", "기술공법", [
                ("eyebrow", "", "공법 6가지 · 공법마다 설명", ""),
                ("item", "#roofguard", "루프가드", "지붕·옥상"), ("item", "#wallterguard", "월터가드", "외벽"),
                ("item", "#penterguard", "펜터가드", "지하주차장"), ("item", "#roadguard", "로드가드", "미끄럼방지"),
                ("item", "#polyurea", "폴리우레아", "방수재"), ("item", "#aireka", "에어레카", "AI 균열 진단"),
                ("foot", "#patent", "특허·인증 원본 보기", "")]),
            ("cases", "시공 사례", [
                ("eyebrow", "", "한 페이지에서 골라 보기", ""),
                ("page", "", "전체 사례 보기", ""),
                ("label", "", "부위로 바로 찾기", ""),
                ("chip", "?part=roof", "지붕·옥상", "roof"), ("chip", "?part=wall", "외벽", "wall"),
                ("chip", "?part=floor", "바닥·주차장", "floor"),
                ("label", "", "보는 방식", ""),
                ("view", "?view=video", "영상으로 보기", "")]),
            ("about", "회사 소개", [
                ("eyebrow", "", "페이지 2개", ""),
                ("page", "", "회사 소개", ""),
                ("toc", "#ceo", "CEO 인사말", ""), ("toc", "#company", "회사 개요", ""), ("toc", "#history", "연혁", ""),
                ("toc", "#vision", "회사비전·ESG", ""),
                ("page", "partner.html#list", "협력기업", "partners"),
                ("btn", "partner-inquiry.html", "협약 문의하기", "")]),
        ],
        "cta": "시공 문의", "search": "검색", "yt": "옥상남TV 유튜브 채널 (새 창)", "menu": "메뉴", "close": "닫기",
        "lang_title": "English",
        "mega_blank": "전체 메뉴", "partners_n": "전국 {n}곳",
        "side_title": "상담 전화", "side_text": "현장에 맞는 정확한 상담으로 최적의 시공 해법을 제안합니다.",
        "pv_title": "옥상남TV 추천 영상", "pv_channel": "옥상남TV 채널 가기", "new": "새창",
        "strip_text": "<strong>에어레카 프로젝트 50</strong> 2027년 외벽 보수·재도장 계획 단지 50곳에 AI 균열 진단 1차 무료",
        "strip_btn": "영상 보기", "strip_apply": "신청 문의", "strip_today": "오늘 하루 보지 않기", "strip_close": "배너 닫기",
        "search_label": "사이트 검색", "search_ph": "예: 옥상 누수, 외벽 균열, 지하주차장",
        "search_hint": "많이 찾는 말", "search_words": ["옥상 누수", "외벽 균열", "지하주차장", "재도장", "에어레카", "특허"],
        "footer_nav": [("technology.html", "기술공법"), ("cases.html", "시공 사례"), ("about.html", "회사 소개"),
                       ("partner.html", "협력기업"), ("contact.html", "시공 문의")],
        "addr": [("본사·기업부설연구소", "인천광역시 서해구 보도진로73번길 10"), ("제2공장", "인천광역시 서해구 백범로810번길 27-1"),
                 ("고객 문의", '<a href="tel:15997041">1599-7041</a>')],
        "fs": "글자 크게", "fs_down": "글자 보통 크기로", "fs_group": "글자 크기", "fs_glyph": "가", "blog": "네이버 블로그", "blog_new": "네이버 블로그 (새 창)",
        "note": "이 사이트는 상명대학교 「웹프로그래밍 및 AI 에이전트 활용」 기말 프로젝트로 만든 리뉴얼 시안입니다. 내용과 사진의 출처는 pentech.kr과 옥상남TV이며, 문의 양식은 실제로 전송되지 않습니다.",
        "mbar_tel": "전화 상담",
    },
    "en": {
        "lang": "en", "other": "ko", "other_label": "KR", "cur_label": "EN",
        "brand": "Pentech Co., Ltd.",
        "skip": "Skip to content",
        "nav": [
            ("technology", "Technology", [
                ("eyebrow", "", "6 methods, each explained", ""),
                ("item", "#roofguard", "Roof Guard", "Roofs"), ("item", "#wallterguard", "Wallter Guard", "Walls"),
                ("item", "#penterguard", "Penter Guard", "Parking"), ("item", "#roadguard", "Road Guard", "Anti-slip"),
                ("item", "#polyurea", "Polyurea", "Coating"), ("item", "#aireka", "AIREKA", "AI crack check"),
                ("foot", "#patent", "See patent certificates", "")]),
            ("cases", "Projects", [
                ("eyebrow", "", "Filter on one page", ""),
                ("page", "", "All projects", ""),
                ("label", "", "Find by area", ""),
                ("chip", "?part=roof", "Roofs", "roof"), ("chip", "?part=wall", "Walls", "wall"),
                ("chip", "?part=floor", "Floors & parking", "floor"),
                ("label", "", "View as", ""),
                ("view", "?view=video", "Videos", "")]),
            ("about", "About", [
                ("eyebrow", "", "2 pages", ""),
                ("page", "", "About", ""),
                ("toc", "#ceo", "CEO message", ""), ("toc", "#company", "Company", ""), ("toc", "#history", "History", ""),
                ("toc", "#vision", "Vision & ESG", ""),
                ("page", "partner.html#list", "Partners", "partners"),
                ("btn", "partner-inquiry.html", "Partner inquiry", "")]),
        ],
        "cta": "Request a Quote", "search": "Search", "yt": "RoofmanTV YouTube channel (new window)", "menu": "Menu", "close": "Close",
        "lang_title": "한국어",
        "mega_blank": "All menus", "partners_n": "{n} nationwide",
        "side_title": "Talk to us", "side_text": "Tell us about the building and the problem. We reply with an inspection plan and a repair proposal.",
        "pv_title": "RoofmanTV picks", "pv_channel": "Open RoofmanTV channel", "new": "New tab",
        "strip_text": "<strong>AIREKA Project 50</strong> Free first AI crack inspection for 50 complexes repainting in 2027",
        "strip_btn": "Watch video", "strip_apply": "Apply", "strip_today": "Hide for today", "strip_close": "Close banner",
        "search_label": "Search this site", "search_ph": "e.g. roof leak, wall cracks, parking garage",
        "search_hint": "Popular", "search_words": ["roof leak", "wall cracks", "parking", "repainting", "AIREKA", "patent"],
        "footer_nav": [("technology.html", "Technology"), ("cases.html", "Projects"), ("about.html", "About"),
                       ("partner.html", "Partners"), ("contact.html", "Request a Quote")],
        "addr": [("Head office & R&D center", "10 Bodojin-ro 73beon-gil, Seohae-gu, Incheon, Korea"),
                 ("Plant 2", "27-1 Baekbeom-ro 810beon-gil, Seohae-gu, Incheon, Korea"),
                 ("Phone (Korea only)", "1599-7041")],
        "fs": "Larger text", "fs_down": "Normal text size", "fs_group": "Text size", "fs_glyph": "A", "blog": "Naver blog (Korean)", "blog_new": "Naver blog in Korean (new window)",
        "note": "This site is a redesign prototype made for the Sangmyung University course “Web Programming and AI Agents”. Content and photos come from pentech.kr and RoofmanTV. Forms are not sent anywhere.",
        "mbar_tel": "",
    },
}

TITLES = {
    "ko": {"index": "(주)펜테크 | 지붕·외벽·바닥 방수와 AI 균열 진단",
           "technology": "기술공법 | (주)펜테크", "cases": "시공 사례 | (주)펜테크", "about": "회사 소개 | (주)펜테크",
           "partner": "협력기업 | (주)펜테크", "partner-inquiry": "협약 문의 | (주)펜테크", "contact": "시공 문의 | (주)펜테크"},
    "en": {"index": "Pentech | Waterproofing for roofs, walls and floors, plus AI crack inspection",
           "technology": "Technology | Pentech", "cases": "Projects | Pentech", "about": "About | Pentech",
           "partner": "Partners | Pentech", "partner-inquiry": "Partnership inquiry | Pentech", "contact": "Request a Quote | Pentech"},
}
DESC = {
    "ko": "옥상·지붕, 외벽, 지하주차장 바닥의 누수와 균열을 특허 공법으로 고치고, 드론·AI 진단 에어레카로 균열을 데이터로 관리하는 건물 보수 전문 기업 (주)펜테크.",
    "en": "Pentech repairs leaks and cracks on roofs, exterior walls and parking-garage floors with patented methods, and checks cracks with the AIREKA drone and AI platform.",
}

ICON = {
    "globe": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>',
    "search": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>',
    "yt": '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000"/><path d="M11 5.5v9l7.5-4.5z" fill="#fff"/></svg>',
    "menu": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    "x": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/></svg>',
}
YT_CHANNEL = "https://www.youtube.com/@roofmanTV"
# 링크를 카톡·디스코드 등에 붙였을 때 나오는 미리보기 그림: pentech.kr 공식 OG 이미지(흰 바탕에 로고 원본, 1200x630).
# 미리보기는 절대 주소만 읽으므로 파비콘처럼 pentech.kr 파일을 그대로 가리킨다.
OG_IMAGE = "https://www.pentech.kr/images/common/og_img_site.png"
OG_SITE = {"ko": "(주)펜테크", "en": "Pentech"}
OG_ALT = {"ko": "(주)펜테크 로고", "en": "Pentech logo"}


def ver(rel: str) -> str:
    """CSS·JS 주소 뒤 ?v=내용 해시 8자리. 고치면 주소가 바뀌어 미리보기·브라우저가 옛 파일을 쓰지 않는다 (2026-12-10)."""
    import hashlib
    # 줄바꿈(CRLF/LF)을 통일한 뒤 계산: Windows·리눅스 어디서 빌드해도 같은 해시 (2026-12-11)
    return hashlib.md5((OUT / rel).read_bytes().replace(b"\r\n", b"\n")).hexdigest()[:8]

def data_counts() -> dict:
    """메뉴 칩 건수: data.js의 사진 사례(part) + 영상(topic)을 부위별로, 협력기업 수 (2026-12-11)."""
    import json
    js = (OUT / "js" / "data.js").read_text(encoding="utf-8")
    arr = lambda name: json.loads(re.search(r"window\." + name + r" = (\[.*?\]);\s*$", js, re.M).group(1))
    n: dict = {}
    for c in arr("PT_CASES"):
        n[c["part"]] = n.get(c["part"], 0) + 1
    for v in arr("PT_VIDEOS"):
        n[v["topic"]] = n.get(v["topic"], 0) + 1
    n["partners"] = len(arr("PT_PARTNERS"))
    return n


ICON_CERT = ('<svg class="mega__ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2" width="13" height="9" rx="1"/>'
             '<path d="M4 5h8M4 8h5"/><circle cx="11" cy="11.5" r="2.2"/></svg>')
ICON_PLAY = '<svg class="mega__ico mega__ico--play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>'


def menu_body(t: dict, key: str, items: list, counts: dict, mobile: bool = False) -> str:
    """메가메뉴 한 칸·모바일 메뉴 한 묶음의 속. 같은 종류가 이어지면 한 덩어리(목록·칩 줄·목차)로 묶는다."""
    out, i = "", 0
    while i < len(items):
        kind, tgt, name, extra = items[i]
        if kind in ("item", "chip", "toc"):
            run = []
            while i < len(items) and items[i][0] == kind:
                run.append(items[i]); i += 1
            if kind == "item":
                lis = "".join(f'<li><a href="{href(g, key)}">{n}<i>{x}</i></a></li>' for _, g, n, x in run)
                out += f'<ul class="mega__list">{lis}</ul>'
            elif kind == "chip":
                lis = "".join(f'<li><a class="mega__chip" href="{href(g, key)}">{n}<span class="num">{counts.get(x, "")}</span></a></li>' for _, g, n, x in run)
                out += f'<ul class="mega__chips">{lis}</ul>'
            else:
                lis = "".join(f'<li><a href="{href(g, key)}">{n}</a></li>' for _, g, n, _x in run)
                out += f'<ul class="mega__toc">{lis}</ul>'
            continue
        if kind == "eyebrow":
            if not mobile:
                out += f'<p class="mega__eyebrow">{name}</p>'
        elif kind == "label":
            out += f'<p class="mega__label">{name}</p>'
        elif kind == "page":
            sub = f'<i class="num">{t["partners_n"].format(n=counts["partners"])}</i>' if extra == "partners" else ""
            out += f'<a class="mega__page" href="{href(tgt, key)}">{name}{sub}</a>'
        elif kind == "foot":
            out += f'<a class="mega__foot" href="{href(tgt, key)}">{ICON_CERT}{name}</a>'
        elif kind == "view":
            out += f'<a class="mega__view" href="{href(tgt, key)}" data-preview="videos">{ICON_PLAY}{name}</a>'
        elif kind == "btn":
            out += f'<a class="mega__btn" href="{href(tgt, key)}">{name}</a>'
        i += 1
    return out


def href(target: str, page: str) -> str:
    """메가메뉴 항목 주소: ''은 그 페이지, '#x'는 해당 페이지 안 위치, '?x'는 필터, 'a.html#x'는 그대로."""
    if target.endswith(".html") or ".html#" in target:
        return target
    return f"{page}.html{target}"


def fs_pair(t: dict) -> str:
    """글자 크기 [가-][가+] 두 버튼 (2026-12-10 사용자 요청). 지금 크기 쪽 버튼은 눌린 상태로 잠긴다(main.js)."""
    g = t["fs_glyph"]
    return (f'<div class="fs-pair" role="group" aria-label="{t["fs_group"]}">'
            f'<button class="fs-btn" type="button" data-fs="md" aria-label="{t["fs_down"]}" title="{t["fs_down"]}">{g}<span aria-hidden="true">&minus;</span></button>'
            f'<button class="fs-btn" type="button" data-fs="lg" aria-label="{t["fs"]}" title="{t["fs"]}">{g}<span aria-hidden="true">+</span></button>'
            '</div>')


def header(lang: str, page: str) -> str:
    t = L[lang]
    other_href = (f"../{page}.html" if lang == "en" else f"en/{page}.html")
    gnb = "".join(
        f'<a class="gnb__link{" is-current" if key == page or (page.startswith("partner") and key == "about") else ""}" '
        f'href="{key}.html" data-col="{i}"{" aria-current=\"page\"" if key == page else ""}>{label}</a>'
        for i, (key, label, _) in enumerate(t["nav"]))
    counts = data_counts()
    cols = "".join(
        f'<div class="mega__col" data-col="{i}" role="group" aria-label="{label}">{menu_body(t, key, items, counts)}</div>'
        for i, (key, label, items) in enumerate(t["nav"]))
    side = f'''<div class="mega__side">
      <div data-side="default">
        <h3>{t["side_title"]}</h3>
        <a class="mega__call num" href="tel:15997041">1599-7041</a>
        <p>{t["side_text"]}</p>
        <a class="btn btn--action btn--sm" href="contact.html#form">{t["cta"]}</a>
      </div>
      <div data-side="videos" hidden>
        <h3>{t["pv_title"]}</h3>
        <ul class="mega__videos" data-mega-videos></ul>
        <a class="mega__channel" href="{YT_CHANNEL}" target="_blank" rel="noopener">{t["pv_channel"]} <span class="tag tag--new">{t["new"]}</span></a>
      </div>
    </div>'''
    strip = f'''<div class="strip" data-strip>
  <div class="wrap strip__in">
    <img class="strip__thumb" src="https://i.ytimg.com/vi/b615Dmhrm4k/mqdefault.jpg" alt="" width="72" height="40" loading="lazy">
    <p class="strip__text"><a href="contact.html?type=project50#form" style="color:inherit;text-decoration:none">{t["strip_text"]}</a></p>
    <button class="btn btn--ghost strip__btn" type="button" data-video="b615Dmhrm4k">{t["strip_btn"]}</button>
    <a class="btn btn--ghost strip__btn" href="contact.html?type=project50#form">{t["strip_apply"]}</a>
    <div class="strip__tools">
      <button class="strip__today" type="button" data-strip-today>{t["strip_today"]}</button>
      <button class="strip__close" type="button" data-strip-close aria-label="{t["strip_close"]}">{ICON["x"]}</button>
    </div>
  </div>
</div>'''
    # 모바일 메뉴도 같은 구조 (묶음 제목은 글자만, 페이지로 가는 링크는 속에 있음)
    mnav_groups = "".join(
        f'<div class="mnav__group mnav__group--{key}" role="group" aria-label="{label}"><p class="mnav__title">{label}<span>{items[0][2]}</span></p>{menu_body(t, key, items, counts, mobile=True)}</div>'
        for key, label, items in t["nav"])
    words = "".join(f'<button type="button" data-q="{w}">{w}</button>' for w in t["search_words"])
    return f'''<a class="skip" href="#main">{t["skip"]}</a>
{strip}
<header class="header" data-header>
  <div class="wrap header__in">
    <div class="header__logo"><a href="index.html"><img src="{'../' if lang == 'en' else ''}img/logo.webp" alt="{t["brand"]}" width="154" height="40"></a></div>
    <nav class="gnb" aria-label="{'주 메뉴' if lang == 'ko' else 'Main'}" data-gnb>{gnb}</nav>
    <div class="util">
      <a class="btn btn--action" href="contact.html#form">{t["cta"]}</a>
      <button class="icon-btn" type="button" data-search-open aria-label="{t["search"]}" title="{t["search"]}">{ICON["search"]}</button>
      <a class="icon-btn icon-btn--yt" href="{YT_CHANNEL}" target="_blank" rel="noopener" aria-label="{t["yt"]}" title="{t["yt"]}">{ICON["yt"]}</a>
      <a class="icon-btn icon-btn--lang" href="{other_href}" hreflang="{t["other"]}" lang="{t["other"]}" title="{t["lang_title"]}" data-lang-link>{ICON["globe"]}<span aria-hidden="true">{t["cur_label"]}</span><span class="sr-only">{t["lang_title"]}</span></a>
      <button class="icon-btn menu-btn" type="button" data-mnav-open aria-label="{t["menu"]}" aria-expanded="false">{ICON["menu"]}</button>
    </div>
  </div>
  <div class="mega" data-mega>
    <div class="wrap mega__in">
      <div class="mega__col mega__col--blank" aria-hidden="true">{t["mega_blank"]}</div>
      {cols}
      {side}
    </div>
  </div>
</header>
<div class="mnav" data-mnav hidden>
  <div class="wrap">
    <div class="mnav__top">
      <a href="index.html"><img src="{'../' if lang == 'en' else ''}img/logo.webp" alt="{t["brand"]}" width="123" height="32"></a>
      <button class="icon-btn" type="button" data-mnav-close aria-label="{t["close"]}">{ICON["x"]}</button>
    </div>
    {mnav_groups}
    <div class="mnav__tools">
      <a class="btn btn--line btn--sm" href="{other_href}" hreflang="{t["other"]}">{ICON["globe"]} {t["other_label"]}</a>
      <a class="btn btn--line btn--sm" href="{YT_CHANNEL}" target="_blank" rel="noopener">YouTube</a>
      {fs_pair(t)}
    </div>
  </div>
</div>
<div class="search" data-search hidden>
  <div class="search__panel" role="dialog" aria-modal="true" aria-label="{t["search_label"]}">
    <div class="wrap">
      <form class="search__row" data-search-form role="search">
        <label class="sr-only" for="q">{t["search_label"]}</label>
        <input id="q" type="search" placeholder="{t["search_ph"]}" autocomplete="off" data-search-input>
        <button class="icon-btn" type="button" data-search-close aria-label="{t["close"]}">{ICON["x"]}</button>
      </form>
      <div class="search__hint">{t["search_hint"]} {words}</div>
      <div class="search__results" data-search-results aria-live="polite"></div>
    </div>
  </div>
</div>'''


def footer(lang: str, page: str) -> str:
    t = L[lang]
    nav = "".join(f'<a href="{h}">{n}</a>' for h, n in t["footer_nav"])
    info = "".join(f"<p><b>{a}</b> {b}</p>" for a, b in t["addr"])
    if lang == "ko":
        mbar = f'''<div class="mbar"><a class="btn btn--line" href="tel:15997041">{ICON["phone"]}{t["mbar_tel"]}</a><a class="btn btn--action" href="contact.html#form">{t["cta"]}</a></div>'''
    else:
        mbar = f'''<div class="mbar mbar--one"><a class="btn btn--action" href="contact.html#form">{t["cta"]}</a></div>'''
    pre = "../" if lang == "en" else ""
    return f'''<footer class="footer">
  <div class="wrap">
    <div class="footer__top">
      <a class="footer__logo" href="index.html"><img src="{pre}img/logo.webp" alt="{t["brand"]}" width="154" height="40"></a>
      <nav class="footer__nav" aria-label="footer">{nav}</nav>
    </div>
    <div class="footer__info">{info}</div>
    <div class="footer__tools">
      {fs_pair(t)}
      <a class="tool-ico" href="{YT_CHANNEL}" target="_blank" rel="noopener" aria-label="{t["yt"]}" title="YouTube">{ICON["yt"]}</a>
      <a class="tool-ico" href="https://blog.naver.com/p5727804" target="_blank" rel="noopener" aria-label="{t["blog_new"]}" title="{t["blog"]}"><img src="{pre}img/naver-blog.png" alt="" width="28" height="28" loading="lazy"></a>
    </div>
    <p class="footer__note">{t["note"]}</p>
    <p class="footer__note">© Pentech Co., Ltd.</p>
  </div>
</footer>
{mbar}
<div class="modal" data-modal hidden>
  <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal__top"><h2 id="modal-title" data-modal-title></h2><button class="modal__x" type="button" data-modal-close aria-label="{t["close"]}">{ICON["x"]}</button></div>
    <div class="modal__media" data-modal-media></div>
    <div class="modal__foot" data-modal-foot></div>
  </div>
</div>'''


def page_html(lang: str, page: str, body: str) -> str:
    pre = "../" if lang == "en" else ""
    alt_ko = f'{"../" if lang == "en" else ""}{page}.html'
    alt_en = f'{"" if lang == "en" else "en/"}{page}.html'
    extra_js = {"cases": ["cases.js"], "contact": ["forms.js"], "partner": ["partner.js"], "partner-inquiry": ["forms.js"]}.get(page, [])
    scripts = "".join(f'<script src="{pre}js/{s}?v={ver('js/' + s)}" defer></script>' for s in ["data.js", "main.js"] + extra_js)
    if page == "partner":  # 지도: Leaflet 1.9.4 (cdnjs)
        scripts = ('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">'
                   '<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js" defer></script>') + scripts
    return f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITLES[lang][page]}</title>
<meta name="description" content="{DESC[lang]}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{OG_SITE[lang]}">
<meta property="og:locale" content="{"ko_KR" if lang == "ko" else "en_US"}">
<meta property="og:title" content="{TITLES[lang][page]}">
<meta property="og:description" content="{DESC[lang]}">
<meta property="og:image" content="{OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{OG_ALT[lang]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{OG_IMAGE}">
<link rel="alternate" hreflang="ko" href="{alt_ko}">
<link rel="alternate" hreflang="en" href="{alt_en}">
<link rel="icon" href="https://www.pentech.kr/images/common/favicon_site.ico">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="{pre}css/tokens.css?v={ver("css/tokens.css")}">
<link rel="stylesheet" href="{pre}css/style.css?v={ver("css/style.css")}">
{scripts}
</head>
<body data-page="{page}">
{header(lang, page)}
<main id="main" tabindex="-1">
{body}
</main>
{footer(lang, page)}
</body>
</html>
'''


def main():
    for lang in ("ko", "en"):
        out_dir = OUT if lang == "ko" else OUT / "en"
        out_dir.mkdir(parents=True, exist_ok=True)
        for page in PAGES:
            src = ROOT / lang / f"{page}.html"
            if not src.exists():
                continue
            body = src.read_text(encoding="utf-8")
            if lang == "en":
                body = body.replace('src="img/', 'src="../img/')
                body = re.sub(r'srcset="([^"]*)"', lambda m: 'srcset="' + ', '.join('../' + c if c.startswith('img/') else c for c in m.group(1).split(', ')) + '"', body)  # 영어판 srcset 경로도
            (out_dir / f"{page}.html").write_text(page_html(lang, page, body), encoding="utf-8")
            print("built", out_dir / f"{page}.html")


if __name__ == "__main__":
    main()
