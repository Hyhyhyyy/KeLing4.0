"""Assemble the reviewed design and complete copy ledgers, without editing the app."""
from pathlib import Path
import collections
import hashlib
import json
import re

HERE = Path(__file__).resolve().parent
PACKAGE = HERE.parent
ROOT = PACKAGE.parents[2]
OUTPUT = PACKAGE / '太微游-完整世界观与多端全部文案改造总案.md'

def read_json(name):
    return json.loads((HERE / name).read_text(encoding='utf-8-sig'))

web = read_json('web-copy.json')
android = read_json('android-copy.json')
shared = read_json('shared-server-copy.json')
ids = []
occurrences = []
for entry in web['entries']:
    ids.append(entry['id'])
    for loc in entry['locations']:
        occurrences.append((loc['path'], loc['line'], entry['old'], entry['new'], entry['id']))
for entry in android['records']:
    ids.append(entry['id'])
    for loc in entry['locations']:
        occurrences.append((loc['file'], loc['line'], entry['original'], entry['proposed'], entry['id']))
for entry in shared['entries']:
    ids.append(entry['id'])
    occurrences.append((entry['file'], entry['line'], entry['old'], entry['new'], entry['id']))
assert len(ids) == len(set(ids)), 'Duplicate entry IDs'

grouped = collections.defaultdict(list)
for path, line, old, new, entry_id in occurrences:
    grouped[(path, line, old)].append((new, entry_id))
conflicts = [str(key) for key, entries in grouped.items() if len({e[0] for e in entries}) > 1]
assert not conflicts, conflicts

source_files = sorted({row[0] for row in occurrences})
missing = [name for name in source_files if not (ROOT / name).is_file()]
assert not missing, missing
for source in shared['filesScanned']:
    assert hashlib.sha256((ROOT / source['file']).read_bytes()).hexdigest() == source['sha256'], source['file']

web_names = {(x['category'], x['id']): x.get('new', x.get('name')) for x in web.get('journeyItems', [])}
shared_names = {(x['category'], x['id']): x['new'] for x in shared['journeyItems']}
assert web_names == shared_names, {'web': web_names, 'shared': shared_names}

body = (HERE / 'master-body.md').read_text(encoding='utf-8-sig')
body = re.sub(r'(?m)^## (\d+)\.', lambda m: f'<a id="section-{m[1]}"></a>\n\n## {m[1]}.', body)
first, body_rest = body.split('\n', 1)
navigation = '''

**单文件阅读入口**：[命名](#section-1) · [完整世界观](#section-2) · [重明与现有鸟形](#section-3) · [双端导航与“我的”](#section-6) · [全部功能与典据](#section-7) · [原句与来源](#section-11) · [覆盖统计](#coverage) · [Web逐条对照](#appendix-web) · [Android逐条对照](#appendix-android) · [共享与服务端逐条对照](#appendix-shared)

本文件已经收入完整正文及三份文案附录。若只看设计，先读正文；要实施时再按源文件位置查附录。文案中的旧词用于原文对照，不是漏改后的新称呼。
'''
parts = [first + navigation + body_rest]
wc = web['counts']; ac = android['metadata']; sc = shared['counts']
rewrite = wc['rewrite'] + ac['changed_records'] + sc['replace']
retain = wc['retain'] + ac['retained_records'] + sc['retain']
parts.append(f'''
<a id="coverage"></a>

## 13. 本轮覆盖、核对结果与真实未完成项

| 审阅范围 | 记录条数 | 源定位数 | 改写 | 明确保留 | 清单内技术排除 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Web 固定文案 | {len(web['entries'])} | {wc['sourceLocations']} | {wc['rewrite']} | {wc['retain']} | 0 |
| Android 静态文案 | {len(android['records'])} | {ac['source_occurrences']} | {ac['changed_records']} | {ac['retained_records']} | 0 |
| 共享、图编辑器、服务端与模板 | {len(shared['entries'])} | {len(shared['entries'])} | {sc['replace']} | {sc['retain']} | {sc['excluded']} |
| 三组审阅记录合计 | {len(ids)} | {len(occurrences)} | {rewrite} | {retain} | {sc['excluded']} |

统计口径：Web 与 Android 会合并同文同建议的多个位置，共享组按出现位置记录；因此合计是审阅台账规模，不是互不重复的 UI 句子数量。共享图编辑器和故事在不同端审阅中有重复，以“文件＋行号＋原文”归并后为 {len(grouped)} 个定位键，涉及 {len(source_files)} 个实际包含记录的源文件。Web 另列 {wc['nonUiExcludedLocations']} 个非 UI 排除位置，以及 {wc['modelInstructionEntries']} 条关联模型指令；它们在附录说明，未混入上表固定文案条数。

已核对三组条目 ID 无冲突、同源同原文的新文无相互冲突、共享 50 项物品的两端目录名称一致、源文件可定位、共享组记录的源码哈希保持不变。四幕故事已按正文对齐。对照中保留源码变量和格式，仍须在实施时按语言的插值语法操作。

**完成的是完整改造规格与静态文案审阅。** 当前应用没有实际完成全端更名；没有改图、开发典籍页、调用真实模型验人设、构建、发布或运行每个界面。

静态审计不能穷举用户输入和模型生成的所有文字，也不能替代系统文件选择器、第三方服务返回、远端已发布模板、全部图内嵌字与所有运行分支的检查。这些内容已经列入作用范围及处理规则，不用虚构逐条替换结果补齐数量。后续落地仍需按第 10 节做运行核对。旧提案的 HTML、截图和 270 条文案不能作为本文实现证明。

''')

for key, title, filename in [
    ('web', '附录 A：Web 完整固定文案对照', 'web-copy.md'),
    ('android', '附录 B：Android 完整静态文案对照', 'android-copy.md'),
    ('shared', '附录 C：共享资源、图编辑器、服务端与部署模板完整对照', 'shared-server-copy.md'),
]:
    content = (HERE / filename).read_text(encoding='utf-8-sig')
    _, content = content.split('\n', 1)
    content = re.sub(r'(?m)^(#{2,5}) ', lambda m: '#' + m[1] + ' ', content)
    parts.append(f'\n<a id="appendix-{key}"></a>\n\n## {title}\n' + content)

document = '\n'.join(parts).rstrip() + '\n'
assert '\ufffd' not in document, 'Unexpected replacement characters'
for entry_id in ids:
    assert entry_id in document, entry_id
anchors = set(re.findall(r'<a id="([^"]+)"></a>', document))
for target in re.findall(r'\]\(#([^\)]+)\)', document):
    assert target in anchors, target
OUTPUT.write_text(document, encoding='utf-8')

validation = {
    'status': 'document-only validation; not application tests',
    'output': OUTPUT.name,
    'utf8_bytes': OUTPUT.stat().st_size,
    'lines': len(document.splitlines()),
    'ledger_entries': len(ids),
    'rewrite': rewrite,
    'retain': retain,
    'technical_excluded_in_shared_ledger': sc['excluded'],
    'source_occurrences': len(occurrences),
    'distinct_location_keys': len(grouped),
    'source_files_with_entries': len(source_files),
    'duplicate_entry_ids': 0,
    'same_source_proposal_conflicts': 0,
    'shared_catalog_items_aligned': len(shared_names),
    'missing_source_files': [],
    'sha256': hashlib.sha256(OUTPUT.read_bytes()).hexdigest(),
    'runtime_changes': False,
}
(HERE / 'complete-document-validation.json').write_text(json.dumps(validation, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(json.dumps(validation, ensure_ascii=False, indent=2))
