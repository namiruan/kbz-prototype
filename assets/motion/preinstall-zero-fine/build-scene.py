#!/usr/bin/env python3
"""preinstall-zero-fine: Figma 에서 받은 src/*.svg 를 scene.svg 하나로 합치고
index.html · snippet.html 에 같은 SVG 를 끼워 넣는다.

- 경로 모양(d)·색은 건드리지 않는다. 바꾸는 것은 id 접두사와 묶음 구조뿐이다.
- part-*.svg 맨 앞의 #E5E5E5 바탕(Figma 빈 프레임 색)과 part/* 겉 묶음은 버린다.
- 글자(달력·금액·도장·화면)는 SVG text 로 더한다. 그림이 아니다.
- 화면 켜짐(reader-screen-on)과 다음 달력 장(cal-page-next)은 받은 경로를 복제한 것이다.

다시 만들기:  python3 assets/motion/preinstall-zero-fine/build-scene.py
"""
import copy
import os
import re
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
P = 'pzf-'  # 페이지에 끼워도 id 가 겹치지 않게


def q(tag):
    return '{%s}%s' % (NS, tag)


def load(name):
    return ET.parse(os.path.join(SRC, name)).getroot()


def find(root, gid):
    for el in root.iter():
        if el.get('id') == gid:
            return el
    raise KeyError(gid)


def reid(el, owner):
    """Vector, Vector_2 … → pzf-<owner>-v1 …, 이름 있는 레이어 → pzf-<이름>"""
    for node in el.iter():
        i = node.get('id')
        if i is None:
            continue
        m = re.fullmatch(r'Vector(?:_(\d+))?', i)
        if m:
            node.set('id', '%s%s-v%s' % (P, owner, m.group(1) or '1'))
        else:
            node.set('id', P + i)
    return el


def suffix_ids(el, suf):
    for node in el.iter():
        if node.get('id'):
            node.set('id', node.get('id') + suf)
    return el


def text(x, y, s, size, weight, fill, tid=None, anchor='middle', transform=None, extra=None):
    t = ET.Element(q('text'))
    if tid:
        t.set('id', P + tid)
    t.set('x', str(x))
    t.set('y', str(y))
    t.set('font-size', str(size))
    t.set('font-weight', str(weight))
    t.set('fill', fill)
    t.set('text-anchor', anchor)
    if transform:
        t.set('transform', transform)
    for k, v in (extra or {}).items():
        t.set(k, v)
    t.text = s
    return t


def group(gid, *children, **attrs):
    g = ET.Element(q('g'))
    if gid:
        g.set('id', P + gid)
    for k, v in attrs.items():
        g.set(k.replace('_', '-'), v)
    for c in children:
        g.append(c)
    return g


scene = load('scene-final.svg')
cal_src = load('part-cal.svg')
reader_src = load('part-reader.svg')
notice_src = load('part-notice.svg')
hand_src = load('part-hand.svg')

NAVY, COBALT, ICE = '#07357A', '#004299', '#E5F7FD'

# ---- 배경 -------------------------------------------------------------
bg = reid(copy.deepcopy(find(scene, 'bg')), 'bg')

# ---- 달력 -------------------------------------------------------------
cal = copy.deepcopy(find(cal_src, 'cal'))
reid(cal, 'cal')
for sub in ('easel-stand', 'page-stack', 'cal-page', 'spiral-binding'):
    el = find(cal, P + sub)
    for n in el.iter():
        if n.get('id', '').startswith(P + 'cal-v'):
            n.set('id', n.get('id').replace(P + 'cal-v', P + sub + '-v'))

page = find(cal, P + 'cal-page')
# 장 위 글자 자리: 장의 윗변(183.2, 22.4)·왼변(-56, 172.8) 방향에 맞춘 비스듬한 좌표계
PAGE_M = 'matrix(0.9926 0.1214 -0.3083 0.9513 224 250)'
page_next = suffix_ids(copy.deepcopy(page), '-next')
page_next.append(text(0, 14, 'D-1', 62, 800, NAVY, 'cal-num-next', transform=PAGE_M,
                      extra={'letter-spacing': '-1'}))
page_next.append(text(0, 50, '착공 전날', 22, 700, COBALT, 'cal-sub-next', transform=PAGE_M))
page.append(text(0, 14, 'D-2', 62, 800, NAVY, 'cal-num', transform=PAGE_M,
                 extra={'letter-spacing': '-1'}))
# 넘어가는 장 바로 아래에 다음 장(D-1)을 둔다
kids = list(cal)
cal.insert(kids.index(page), page_next)

# ---- 고지서 -----------------------------------------------------------
notice = copy.deepcopy(find(notice_src, 'notice'))
reid(notice, 'notice')
box = find(notice, P + 'notice-amount-box')
box.append(text(980, 288, '과태료', 18, 600, '#5B6170', 'notice-label'))
box.append(text(980, 338, '300만 원', 40, 800, NAVY, 'notice-amount',
                extra={'letter-spacing': '-0.5'}))
stamp = group('notice-stamp', group(None,
              ET.Element(q('circle'), {'cx': '1034', 'cy': '334', 'r': '30', 'fill': 'none',
                                        'stroke': COBALT, 'stroke-width': '4'}),
              ET.Element(q('circle'), {'cx': '1034', 'cy': '334', 'r': '24', 'fill': 'none',
                                        'stroke': COBALT, 'stroke-width': '1.5'}),
              text(1034, 340, '확인', 17, 800, COBALT),
              transform='rotate(-14 1034 334)'), opacity='0.92')
notice.append(stamp)

# ---- 단말기 -----------------------------------------------------------
reader = copy.deepcopy(find(reader_src, 'reader'))
reid(reader, 'reader')
screen = find(reader, P + 'reader-screen')
inner = [c for c in screen if c.tag == q('path')][-1]
on = copy.deepcopy(inner)
on.set('id', P + 'reader-screen-on-fill')
on.set('fill', COBALT)
screen_on = group('reader-screen-on', on,
                  text(595, 488, '설치 완료', 20, 700, '#FFFFFF', 'reader-screen-text'))
screen.append(screen_on)

# ---- 손 ---------------------------------------------------------------
hand = copy.deepcopy(find(hand_src, 'hand'))
reid(hand, 'hand')

# ---- 합치기 -----------------------------------------------------------
svg = ET.Element(q('svg'), {
    'id': P + 'scene', 'viewBox': '0 0 1200 1200', 'fill': 'none',
    'role': 'img',
    'aria-label': '착공 전날 단말기를 벽에 걸자 과태료 고지서의 금액이 300만 원에서 0원으로 내려가는 그림',
    'font-family': "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
})
defs = ET.SubElement(svg, q('defs'))
cp = ET.SubElement(defs, q('clipPath'), {'id': P + 'clip'})
ET.SubElement(cp, q('rect'), {'width': '1200', 'height': '1200'})
stage = ET.SubElement(svg, q('g'), {'clip-path': 'url(#%sclip)' % P})
ET.SubElement(stage, q('rect'), {'width': '1200', 'height': '1200', 'fill': 'white'})
stage.append(bg)
cal.set('data-pivot', '246 147'); page.set('data-pivot', '246 160'); page_next.set('data-pivot', '246 160')
stage.append(cal)
notice.set('data-pivot', '980 112')
stage.append(notice)
reader.set('data-pivot', '600 720'); screen.set('data-pivot', '595 481')
hand.set('data-pivot', '1060 994')
# 손이 단말기를 받쳐 들고 함께 들어오므로 한 묶음(carry)에 넣고 손을 위 레이어로
stage.append(group('carry', reader, hand))

ET.indent(svg, '  ')
body = ET.tostring(svg, encoding='unicode')
body = body.replace(' xmlns="%s"' % NS, '', 1)
svg_inline = body.replace('<svg ', '<svg xmlns="%s" ' % NS, 1)

with open(os.path.join(HERE, 'scene.svg'), 'w', encoding='utf-8') as f:
    f.write(svg_inline + '\n')

for tpl, out in (('index.tpl.html', 'index.html'), ('snippet.tpl.html', 'snippet.html')):
    p = os.path.join(HERE, 'tpl', tpl)
    if not os.path.exists(p):
        continue
    s = open(p, encoding='utf-8').read()
    ind = re.search(r'^([ \t]*)<!--SCENE-->', s, re.M).group(1)
    s = s.replace(ind + '<!--SCENE-->', '\n'.join(ind + l for l in svg_inline.split('\n')))
    with open(os.path.join(HERE, out), 'w', encoding='utf-8') as f:
        f.write(s)
print('ok')
