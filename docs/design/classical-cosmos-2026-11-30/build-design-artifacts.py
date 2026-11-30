"""Generate review artifacts only; never edits application source or user data.
Run: python docs/design/classical-cosmos-2026-11-30/build-design-artifacts.py
Requires the existing Python markdown package for the standalone reading preview.
"""
from pathlib import Path
import csv
import hashlib
import html
import json
import re
import markdown

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
DOCS = sorted(HERE.glob('0[1-4]-*.md'))
assert len(DOCS) == 4


def save_json(name, value):
    (HERE / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def save_csv(name, rows):
    with (HERE / name).open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


copy_text = DOCS[2].read_text(encoding='utf-8')
rows = []
for line_no, line in enumerate(copy_text.splitlines(), 1):
    if not line.startswith('| '):
        continue
    cells = [part.strip() for part in line.strip('|').split('|')]
    if len(cells) == 6 and re.fullmatch(r'[a-z_]+\.[a-z_]+', cells[0]):
        key, surface, web, android, basis, condition = cells
        android = web if android == '同 Web' else android
        refs = re.findall(r'S\d{2}', basis)
        rows.append(dict(key=key, surface=surface, web=web, android=android,
                         basis=basis, source_ids=','.join(refs), condition=condition,
                         current_text='', current_text_status='建议文案；当前文字见覆盖地图',
                         document=DOCS[2].name, line=line_no))
    elif len(cells) == 4 and cells[0] in {
        'first_planet', 'first_task', 'first_note', 'ten_nodes', 'first_hour',
        'three_checkins', 'ten_tasks', 'five_notes', 'ten_hours', 'hundred_hours'}:
        identity, old, new, condition = cells
        for kind in ('achievement', 'title'):
            rows.append(dict(key=f'{kind}.{identity}', surface='成就／称号目录', web=new, android=new,
                             basis='S01/S03/S07/原创', source_ids='S01,S03,S07', condition=condition,
                             current_text=old, current_text_status='源码目录逐项核对',
                             document=DOCS[2].name, line=line_no))
    elif len(cells) == 4 and cells[0].isdigit():
        index = cells[0]
        for kind, cell in zip(('avatar', 'frame', 'furniture'), cells[1:]):
            old, new = (part.strip() for part in cell.split('→', 1))
            rows.append(dict(key=f'{kind}.slot_{index}', surface='装扮目录', web=new, android=new,
                             basis='原创主题称呼／普通描述', source_ids='', condition='保持ID、索引、解锁关系；实施前核对图像',
                             current_text=old, current_text_status='源码目录逐项核对',
                             document=DOCS[2].name, line=line_no))

keys = [row['key'] for row in rows]
assert len(keys) == len(set(keys)), 'Duplicate copy keys'
source_text = DOCS[1].read_text(encoding='utf-8')
source_sections = re.split(r'(?=^## S\d{2} )', source_text, flags=re.M)[1:]
sources = []
for section in source_sections:
    section = section.split('\n## ', 1)[0]
    header = section.splitlines()[0]
    code, title = re.match(r'## (S\d{2}) (.+)', header).groups()
    quotes = re.findall(r'^> (.+)$', section, flags=re.M)
    links = re.findall(r'\[([^\]]+)\]\((https?://[^\s)]+)\)', section)
    sources.append(dict(id=code, title=title, excerpts=quotes,
                        links=[dict(title=t, url=u) for t, u in links],
                        note='完整版本、原意、改编及核验层次以02文档为准',
                        document=DOCS[1].name))
source_ids = {source['id'] for source in sources}
assert source_ids == {f'S{i:02}' for i in range(1, 10)}
for row in rows:
    assert set(filter(None, row['source_ids'].split(','))) <= source_ids, row['key']
    assert set(re.findall(r'\{([^{}]+)\}', row['web'])) == set(re.findall(r'\{([^{}]+)\}', row['android'])), row['key']
save_json('copy-catalog.json', dict(status='DESIGN_ONLY', date='2026-11-30', recommended_brand='泛星槎',
                                  source_of_truth=DOCS[2].name, entries=rows))
save_csv('copy-catalog.csv', rows)
save_json('source-register.json', dict(date='2026-11-30', source_of_truth=DOCS[1].name, sources=sources))

# Inventory records source paths and counts, not raw application strings or user data.
roots = ['apps/web/src', 'apps/android/app/src/main/java', 'apps/android/app/src/main/res',
         'packages/shared/src', 'packages/graph-editor/src', 'apps/server/src', 'deploy/miaoda/server']
allowed = {'.ts', '.tsx', '.kt', '.xml', '.json', '.html', '.js', '.cjs'}
terms = ['课灵', 'KeLing', '星芽', '星图', '星舰记录仪', '培育', '温室', '赏金', '远航', '中控']
inventory = []
files = [ROOT / 'apps/web/index.html']
for root in roots:
    files.extend(p for p in (ROOT / root).rglob('*') if p.is_file() and p.suffix in allowed
                 and not set(p.relative_to(ROOT).parts) & {'node_modules', 'dist', 'build'})
for file in sorted(set(files)):
    if not file.exists():
        continue
    raw = file.read_bytes()
    text = raw.decode('utf-8-sig', errors='replace')
    lines = text.splitlines()
    chinese = sum(bool(re.search(r'[\u3400-\u9fff]', line)) for line in lines)
    hits = [(n, [term for term in terms if term in line]) for n, line in enumerate(lines, 1)]
    hits = [(n, found) for n, found in hits if found]
    if chinese or hits:
        inventory.append(dict(path=file.relative_to(ROOT).as_posix(), chinese_lines=chinese,
                              legacy_hit_lines=len(hits), terms=','.join(term for term in terms if term in text),
                              positions=';'.join(f'{n}:{",".join(found)}' for n, found in hits),
                              sha256=hashlib.sha256(raw).hexdigest(),
                              scope='候选源码，含注释／遗留分支；可达性见04文档；非全部已映射'))
save_csv('surface-inventory.csv', inventory)

doc_html = []
for index, doc in enumerate(DOCS, 1):
    rendered = markdown.markdown(doc.read_text(encoding='utf-8'), extensions=['tables', 'fenced_code', 'toc'])
    # Standalone preview links to its own sections rather than depending on Markdown rendering.
    for target_index, target in enumerate(DOCS, 1):
        rendered = rendered.replace(f'href="{target.name}"', f'href="#doc{target_index}"')
    doc_html.append(f'<section class="document" id="doc{index}">{rendered}</section>')

preview = '''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>泛星槎 · 世界与语言设计</title><style>
:root{--ink:#162c38;--muted:#566d74;--paper:#f5f1e8;--jade:#a5caba;--gold:#b29a65;--line:#d9ddd3}*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:85px}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.85 "Microsoft YaHei",sans-serif}a{color:#206b6a;text-underline-offset:4px}header{position:sticky;top:0;background:#f5f1e8f5;z-index:5;border-bottom:1px solid var(--line);backdrop-filter:blur(12px)}nav{max-width:1180px;margin:auto;padding:16px 28px;display:flex;align-items:center;gap:24px;overflow:auto;white-space:nowrap}nav strong{margin-right:auto}nav a{font-size:13px;text-decoration:none}.hero{padding:80px 32px 58px;background:#142f3a;color:#f8f3e7}.hero-inner{max-width:1120px;margin:auto}.eyebrow{font-size:12px;letter-spacing:3px;color:#b6d8c9}.hero h1{font:68px/1.3 "STZhongsong","SimSun",serif;letter-spacing:10px;margin:18px 0}.hero h1 small{display:block;font:14px/2 sans-serif;letter-spacing:4px;color:#bad1c8;margin-top:12px}.hero .slogan{font:25px/1.7 "SimSun",serif}.hero p{max-width:780px;color:#d5dfd9}.badge{display:inline-block;padding:4px 12px;border:1px solid #6c908d;border-radius:20px;font-size:12px}.wrap{max-width:1180px;margin:auto;padding:42px 28px}.intro{display:grid;grid-template-columns:1.3fr 1fr;gap:25px}.card{border:1px solid var(--line);padding:28px;background:#fffdf7;border-radius:12px}.card h2{font:25px/1.5 "SimSun",serif;margin-top:0}.card p{color:var(--muted)}.small{font-size:13px;color:var(--muted)}.map{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin:26px 0}.node{padding:22px;background:#e6ede5;border:1px solid #cbd8cc;border-radius:10px}.node b{display:block;font:23px/1.7 "SimSun",serif}.node span{font-size:13px;color:var(--muted)}.sample{margin:32px 0;padding:30px;background:#e4ebe3;border-radius:12px}.sample h2{margin:0;font:26px/1.5 "SimSun",serif}.switch{display:flex;gap:10px;margin:20px 0}button{padding:9px 18px;background:#fffdf7;border:1px solid #94b3a3;border-radius:6px;color:var(--ink);cursor:pointer;font:inherit;font-size:14px}button[aria-pressed=true]{background:#224d4d;color:white}.sample blockquote{margin:0;border-left:3px solid #719a86;padding:14px 24px;background:#f8faf4}.fact{margin-top:18px;padding:12px 16px;background:#fff6dc;border-radius:5px;font-size:14px}.document{padding:42px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}.document h1{font:34px/1.5 "SimSun",serif}.document h2{font-size:23px;margin-top:40px}.document h3{font-size:19px}.document p,.document ul,.document ol{max-width:960px}.document table{display:block;overflow-x:auto;border-collapse:collapse;max-width:100%;font-size:13px;margin:20px 0}.document th,.document td{border:1px solid var(--line);padding:10px 13px;min-width:105px;vertical-align:top}.document th{background:#e3ebe2;text-align:left}.document blockquote{border-left:3px solid var(--gold);padding:8px 20px;margin:22px 0;background:#eeecdf;font-family:"SimSun",serif}.document code{background:#e8e9df;padding:2px 5px;border-radius:3px}.document pre{overflow:auto;background:#e8e9df;padding:16px}.document pre code{padding:0}footer{padding:24px;background:#dfe7dd;font-size:13px}summary{cursor:pointer}.count{display:flex;gap:20px;flex-wrap:wrap;margin:26px 0}.count span{padding:8px 14px;background:#fffdf7;border:1px solid var(--line);border-radius:5px}@media(max-width:700px){nav{padding:12px 16px;gap:18px}.hero{padding:45px 20px}.hero h1{font-size:46px}.hero .slogan{font-size:21px}.wrap{padding:26px 18px}.intro{grid-template-columns:1fr}.map{grid-template-columns:repeat(2,1fr)}.node{padding:15px}.node b{font-size:21px}.document h1{font-size:27px}.sample{padding:22px}.document th,.document td{min-width:130px}}@media print{header,.switch{display:none}.hero{background:white;color:black;padding:20px}.hero p,.eyebrow{color:#333}.document{break-before:page}.document table{display:table;font-size:9px}.document th,.document td{min-width:0}.wrap{padding:0}.card,.node{break-inside:avoid}}
</style></head><body><header><nav><strong>泛星槎 · 设计稿</strong><a href="#overview">总览</a><a href="#doc1">世界与语言</a><a href="#doc2">九则典据</a><a href="#doc3">双端文案</a><a href="#doc4">覆盖与实施</a></nav></header>
<div class="hero" id="overview"><div class="hero-inner"><div class="eyebrow">古典星空 · 当代远游</div><h1>泛星槎<small>FÀN XĪNG CHÁ · 槎，舟筏</small></h1><div class="slogan">循光而行，自成寰宇。</div><p>以一叶舟，游一片宇宙。把想探索的主题铺成世界，把沿途的理解连成星图，把自己的经历留在远游录中。</p><span class="badge">2026.11.30 · 仅设计，尚未更改应用</span></div></div>
<main class="wrap"><div class="intro"><article class="card"><h2>为什么调整“太微游”</h2><p>进一步查到 TiddlyWiki 官方中文社区已使用“太微”，且属于相近的知识工具领域。综合辨识与典故，改推荐“泛星槎”；“太微港”仍是故事中的出发地。</p><p class="small">泛星槎已有宋诗题名《汎星槎》，星际主线借《博物志》乘槎至天河的传说。具体世界与角色关系是本项目的现代创作。</p></article><article class="card"><h2>两个必须讲清的边界</h2><p>古文提供意象，知识内容仍要有真实来源；伙伴可以温柔，保存、评估和错误必须准确。</p><p class="small">公开网页及商店网页索引初筛未见明确同名应用；不代表全市场、商标或域名已穷尽核验。</p></article></div>
<div class="count"><span>9 则典籍依据</span><span>__COUNT__ 条建议文案</span><span>Web + Kotlin Android</span><span>源码盘点，未做运行改名</span></div>
<div class="map"><div class="node"><b>太微港</b><span>出发与回看的地方</span></div><div class="node"><b>望舒</b><span>同行、提问，也听你讲解</span></div><div class="node"><b>寰宇图</b><span>看见全部主题世界</span></div><div class="node"><b>列星图</b><span>看见世界内部的知识关系</span></div><div class="node"><b>远游录</b><span>记录问题、发现与自己的解释</span></div><div class="node"><b>若木庭</b><span>归来后陈列一路的纪念</span></div></div>
<section class="sample"><h2>语气示例：同一件事，两种叙事浓度</h2><div class="switch"><button id="standard" aria-pressed="true">标准叙事</button><button id="light" aria-pressed="false">轻量叙事</button></div><blockquote id="example" aria-live="polite"><strong>第一处目的地，留给你的好奇。</strong><br>输入一个主题，查看资料、内容与列星图预览，再决定是否创建星球。</blockquote><div class="fact">无论哪一种叙事，失败信息都明确表达：现有来源不足以支持本次生成。请补充语境或来源后重试。</div><p class="small">这是设计稿中的文字对照，不连接账号、不生成星球、不保存学习记录。</p></section>
__DOCUMENTS__
</main><footer>设计来源：本目录四份 Markdown。建议文案与源码盘点可下载对应 CSV / JSON。所有应用实施与发布均未在本轮执行。</footer><script>
const standard=document.getElementById('standard'),light=document.getElementById('light'),example=document.getElementById('example');function show(full){standard.setAttribute('aria-pressed',String(full));light.setAttribute('aria-pressed',String(!full));example.replaceChildren();const title=document.createElement('strong');title.textContent=full?'第一处目的地，留给你的好奇。':'还没有主题星球。';example.append(title,document.createElement('br'),document.createTextNode('输入一个主题，查看资料、内容与列星图预览，再决定是否创建星球。'));}standard.addEventListener('click',()=>show(true));light.addEventListener('click',()=>show(false));
</script></body></html>'''
preview = preview.replace('__COUNT__', str(len(rows))).replace('__DOCUMENTS__', '\n'.join(doc_html))
(HERE / '设计预览.html').write_text(preview, encoding='utf-8')

missing_links = []
for doc in DOCS:
    for target in re.findall(r'\]\(([^)]+)\)', doc.read_text(encoding='utf-8')):
        if not target.startswith(('http:', 'https:', '#')) and not (doc.parent / target).exists():
            missing_links.append(dict(document=doc.name, target=target))
assert not missing_links, missing_links
report = dict(date='2026-11-30', scope='设计产物结构检查，不是应用运行测试',
              copy_entries=len(rows), source_entries=len(sources), unique_copy_keys=True,
              source_references_resolved=True, template_parameters_match=True, local_markdown_links_resolved=True,
              candidate_source_files=len(inventory), chinese_source_lines=sum(x['chinese_lines'] for x in inventory),
              legacy_term_hit_lines=sum(x['legacy_hit_lines'] for x in inventory),
              inventory_limitation='包含注释与不可达旧分支；不等于用户可见字符串数，也不等于已逐字替换',
              application_code_modified=False, application_build_or_release_performed=False,
              document_hashes={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in DOCS})
save_json('design-validation.json', report)
print(json.dumps(report, ensure_ascii=False, indent=2))
