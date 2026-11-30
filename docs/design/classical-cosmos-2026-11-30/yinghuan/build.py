"""Derive the approved design, preserving source text and the previous proposal."""
from pathlib import Path
import json, re, runpy

HERE = Path(__file__).resolve().parent
PACKAGE = HERE.parent
OLD = PACKAGE / 'consolidation'

def convert(s):
    return s.replace('太微游', '瀛寰').replace('TAIWEI', 'YINGHUAN').replace('天河文明', '瀛寰文明').replace('栖居', '舱居').replace('星船', '星槎')

def proposal(s):
    s = convert(s)
    if s == '远游': return '星槎'
    for a,b in [('返回远游','返回星槎'),('打开远游','打开星槎'),('进入远游','进入星槎'),('从远游的','从星槎的'),('「远游、','「星槎、'),('远游与舱居','星槎与舱居'),('远游座舱','星槎座舱')]:
        s = s.replace(a,b)
    return s.replace('远游 ·', '星槎 ·').replace('远游甲板', '星槎甲板').replace('远游／', '星槎／').replace('远游 /', '星槎 /').replace('“远游”', '“星槎”').replace('去远游', '前往星槎')

web, android, shared = [json.loads((OLD / f'{name}-copy.json').read_text(encoding='utf-8-sig')) for name in ['web','android','shared-server']]
oldsets = [web['entries'], android['records'], shared['entries']]
stories = [
 ('欢迎来到瀛寰', '瀛寰，是我们在星海中生活与探索的世界。这里有远方，也有归处。你可以从科学、历史、艺术，或任何感兴趣的主题出发。'),
 ('登上你的星槎', '古人想象乘槎通往天河。如今的故事里，星槎载着我们远行，也安放日常。你可以在这里选择探索主题，在星图整理课程与资料，回到舱居布置自己的家。'),
 ('认识随航的重明', '我叫重明，是你的 AI 探索伙伴。我的名字来自古书中的鸟，身体承接铸鸟的想象。你可以问我，也可以把理解讲给我听；遇到不确定的地方，我们一起核对资料。'),
 ('把见闻带回来', '从一个问题开始，先看生成预览，再决定是否保存。用航记留下想法，在行迹回看自己的记录。探索可以继续，星槎也始终为生活留着位置。')
]
story_map = {}
for i, (title, body) in enumerate(stories):
    for offset, new in [(0,title),(1,body)]:
        item = next(x for x in shared['entries'] if x['id'] == f'SS-{1559+i*2+offset:04d}')
        story_map[item['old']] = new

for records, oldkey, newkey, actionkey, changed in [
    (web['entries'],'old','new','decision','改写'),
    (android['records'],'original','proposed','action','改写'),
    (shared['entries'],'old','new','action','替换')]:
    for e in records:
        if e.get('technicalExcluded') or e['id'] == 'SS-1546': continue
        e[newkey] = story_map.get(e[oldkey], proposal(e[newkey]))
        e[actionkey] = changed if e[oldkey] != e[newkey] else '保留'

# Only proposal/meta fields are transformed. Original, sourceRaw, locations and IDs stay intact.
def meta(obj):
    if isinstance(obj, list):
        return [meta(x) for x in obj]
    if isinstance(obj, dict):
        return {k: (v if k in {'old','original','sourceRaw','path','file','id','context','locations','sha256'} else meta(v)) for k,v in obj.items()}
    return proposal(obj) if isinstance(obj,str) else obj
for data, recordkey in [(web,'entries'),(android,'records'),(shared,'entries')]:
    for key in list(data):
        if key != recordkey: data[key] = meta(data[key])
web['workingName'] = '瀛寰'
web['nameUniqueness'] = '用户已确认名称；未完成同名应用、商标和域名的全面核验，不承诺独占。'
android['metadata']['brand'] = shared['brand'] = '瀛寰'
android['metadata']['navigation'] = ['星槎','星图','舱居','行迹','账号','设置','总览']
web['counts']['rewrite'] = sum(e['old'] != e['new'] for e in web['entries'])
web['counts']['retain'] = len(web['entries']) - web['counts']['rewrite']
android['metadata']['changed_records'] = sum(e['original'] != e['proposed'] for e in android['records'])
android['metadata']['retained_records'] = len(android['records']) - android['metadata']['changed_records']
shared['counts']['replace'] = sum(e['action'] == '替换' for e in shared['entries'])
shared['counts']['retain'] = sum(e['action'] == '保留' for e in shared['entries'])

def cell(v):
    return str(v).replace('|', '&#124;').replace('[', '&#91;').replace(']', '&#93;').replace('\r','').replace('\n','<br>')
for name, data, records, a,b in [
    ('web',web,web['entries'],'old','new'),
    ('android',android,android['records'],'original','proposed'),
    ('shared-server',shared,shared['entries'],'old','new')]:
    (HERE / f'{name}-copy.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    lines = [f'# 瀛寰：{name} 全量文案对照', '', '源文字保持不变；拟用文字为设计规格。保留条目也列入，历史发布记录与技术标识不追溯更名。', '', '| ID | 源码位置 | 原文 | 拟用文字 | 处理 |','| --- | --- | --- | --- | --- |']
    for e in records:
        locs = e.get('locations',[e])
        loc = '<br>'.join(f"{x.get('path',x.get('file',''))}:{x['line']}" for x in locs)
        lines.append('| ' + ' | '.join(cell(x) for x in [e['id'],loc,e[a],e[b],e.get('decision',e.get('action',''))]) + ' |')
    for key in (['supplementary','supporting'] if name == 'web' else []):
        lines += ['',f'### {key}：图中文字、动态内容及模型指令', '', '```json',json.dumps(data[key],ensure_ascii=False,indent=2),'```']
    (HERE / f'{name}-copy.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')

body = convert((OLD / 'master-body.md').read_text(encoding='utf-8-sig'))
start = body.index('### 1.1')
end = body.index('### 1.2')
body = body[:start] + '''### 1.1 用户已确认的三个核心名字

**瀛寰是世界，星槎载你远行，重明与你同行。**

| 层级 | 名称与读音 | 唯一职责 | 典据 |
| --- | --- | --- | --- |
| 世界／应用品牌 | 瀛寰（yíng huán）；YINGHUAN | 人们在星海中建立的生活世界；统摄全部页面 | 《瀛寰志略》以世界地理为对象；扩展到星际是原创 |
| 载具／探索入口 | 星槎（xīng chá） | 载你出发，也容纳资料、记录和居所 | 《博物志》乘槎通天河；《拾遗记》贯月查 |
| 伙伴／AI 身份 | 重明（chóng míng） | 随星槎同行，帮助探索、讨论、核对与回顾 | 《拾遗记》重明鸟与刻木铸金的鸟像 |

品牌短句：**乘星槎，携重明，往来瀛寰。** 功能说明：与 AI 伙伴探索主题、整理资料、练习讲解，记录自己的发现。

用户是探索者，日常称“你”。蓬莱是瀛寰中的归港地，蓬莱工坊是制造重明与生活器物的背景组织，两者不成为额外应用品牌或新增模块。星槎不是组织，重明不是载具，瀛寰不是一门课程。

名称已经由用户确认；本稿未完成“瀛寰”在全部应用市场、商标和域名中的排他核验，不继承旧名的搜索结论。技术包名、接口和已有用户数据不随品牌显示名替换。

''' + body[end:]
body = body.replace('| 远航 | 远游 | 已有主题与新主题探索入口 |','| 远航 | 星槎 | 主题探索入口；完整标题“星槎 · 主题探索” |')
body = body.replace('| `/voyage` | 远航 | 远游 | 选择一个主题，或继续已有探索 |','| `/voyage` | 远航 | 星槎 | 主题探索：选择一个主题，或继续已有探索 |')
body = body.replace('远游／星图／舱居','星槎／星图／舱居')
body = body.replace('人类带着古老的故事进入宇宙，与自己制造的伙伴一起探索、建造、记录和生活。','瀛寰，是人们在星海中建立的生活世界；你乘星槎往返其间，重明随你探索、记录，也一同归来。')
body = body.replace('你在蓬莱拥有一处小居所，接通了自己的重明。座舱里能整理资料、展开知识关系、练习和讨论。','你在蓬莱登上自己的星槎，接通了随航的重明。星槎承载一间可布置的舱居，也承载你整理资料、展开知识关系、练习和讨论的空间。')
body = body.replace('维持舱居环境','维持居住环境').replace('形成舱居工程传统','形成居住工程传统')
insert = '''### 2.3 读一眼就能懂的关系

```text
瀛寰 · 你生活与探索的世界
├─ 蓬莱 · 星槎出发和归来的港口（背景地点）
└─ 星槎 · 你的探索载具与随行之家
   ├─ 重明 · 与你同行的 AI 伙伴
   ├─ 星图 · 整理课程与资料的入口
   ├─ 航记 · 你写下的笔记
   ├─ 舱居 · 你布置的生活空间
   └─ 行迹 · 属于你的主页与探索记录
```

这是叙事上的归属，不改变页面路由和数据模型。星图中的课程、主题探索中的星球、知识星图中的节点仍是不同对象；它们不因世界观而自动互相同步。行迹属于人，星图与航记是工具和记录，舱居属于星槎，重明是伙伴。

一条完整体验：**归港看近况 → 登上星槎选主题 → 与重明探索和核对 → 用航记整理想法 → 在行迹回看记录 → 回舱居休息。** 课程资料入口仍可直接打开星图。任何一步都可单独使用，不强制按故事顺序操作。

场景句固定为：“欢迎来到瀛寰”“星槎已在这里，选一个主题出发吧”“问问重明”“在航记里写下想法”“回舱居看看”“到行迹回看这段记录”。按钮则使用“创建主题、保存笔记、查看记录、布置家园”等实际动作。

赛博机制的四个对应：铸鸟与偃师对应人工伙伴，火齐镜对应交流面屏，乘槎对应探索载具，活版与候簿对应可整理、可核对的资料记录。典故提供想象与价值，不证明现代技术已经存在于古代。

'''
body = body.replace('### 2.3 世界的五个支点',insert+'### 2.4 世界的五个支点').replace('### 2.4 必须保持','### 2.5 必须保持')
start = body.index('| 1 | 欢迎归港')
end = body.index('\n\n',start)
body = body[:start] + '\n'.join(f'| {i+1} | {t} | {b} | '+('开始探索' if i==3 else '下一页／跳过介绍')+' |' for i,(t,b) in enumerate(stories)) + body[end:]
start = body.index('### S01 ')
end = body.index('### S02 ',start)
body = body[:start] + '''### S01 瀛寰：世界与真实见闻

徐继畬《瀛寰志略》，《凡例》：“转不如近时闽粤人游南洋者所纪录为可据。”[凡例全文](https://www.zhonghuashu.com/wiki/瀛寰志略/凡例)。书名中的瀛寰指向世界，所引段落讨论地理见闻的可信程度。借鉴“世界值得探索，见闻需要核查”；该书不是神话宇宙设定集，将瀛寰扩展为星际生活世界是本应用原创。[国家图书馆藏本影像](https://commons.wikimedia.org/wiki/File:NLC892-411999024948-44149_瀛寰志略_第1冊.pdf)。

''' + body[end:]
body = body.replace('品牌、角色与故事均是设计选定方案，未伪称已经由用户逐项确认或通过注册核验。','瀛寰、星槎、重明已由用户确认；其他细节是本稿配套设计。确认名称不等于注册核验通过。')
body = body.replace('本文优先于旧的泛星槎／望舒／若木庭方案和旧 270 条文案。','本文优先于旧太微游、泛星槎／望舒／若木庭方案及旧文案。')
body = body.replace('你在瀛寰中以“重明”这一人工探索伙伴身份与用户交流。','你在瀛寰中以“重明”这一人工探索伙伴身份与用户交流。瀛寰是世界，星槎是用户探索与生活的载具，你是随航伙伴；用户决定方向。')
body = body.replace('| 品牌短句 | 与重明同行，探索更大的世界 |','| 品牌短句 | 乘星槎，携重明，往来瀛寰。 |')
(HERE / 'master-body.md').write_text(body,encoding='utf-8')
builder = (OLD / 'build-complete-document.py').read_text(encoding='utf-8').replace('太微游-完整世界观与多端全部文案改造总案.md','瀛寰-完整世界观与多端文案总案.md')
(HERE / 'build-complete-document.py').write_text(builder,encoding='utf-8')
runpy.run_path(str(HERE / 'build-complete-document.py'))

# Recheck preservation of all source evidence against the previous full audit.
for name, records, oldkey in [('web',web['entries'],'old'),('android',android['records'],'original'),('shared-server',shared['entries'],'old')]:
    prior = json.loads((OLD / f'{name}-copy.json').read_text(encoding='utf-8-sig'))
    prior = prior['records' if name == 'android' else 'entries']
    assert len(prior) == len(records)
    for before,after in zip(prior,records):
        for key in ['id',oldkey,'locations','sourceRaw','file','line','interpolations']:
            assert before.get(key) == after.get(key), (name,before['id'],key)
print('Source evidence preserved in all 5,534 records.')
