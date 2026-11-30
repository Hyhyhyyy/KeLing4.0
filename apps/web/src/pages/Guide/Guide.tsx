import { Link } from 'react-router-dom';
import { ModuleTitle, SectionTitle, type TitleKind } from '../../components/ModuleTitle';
import { NavigationArrow } from '../../components/NavigationArrow';
import { appPath } from '../../services/appPath';
import { useAppStore } from '../../store/useAppStore';
import { STORY_SCENES } from '../../services/story';
import { StoryText } from '../../components/StoryText';
import './Guide.css';

const GUIDE_ACTIONS = ['游客试用', '返回学习空间', '生成学习星球', '资料来源', '确认保存', '先查看', '预览', '核对', '导入', '导出', '保存', '教重明', '问重明', '开始计时', '结束并保存', '学习记录', '重新生成', '添加任务', 'API Key', '刷新', '退出', '清空'];

const modules: { id: string; title: string; kind: TitleKind; route: string; action: string; steps: string[]; result: string }[] = [
  {
    id: 'voyage', title: '星槎 · 生成学习星球', kind: 'voyage', route: '/start', action: '选择主题，开始学习',
    steps: [
      '输入主题，选择探索语境、目前基础与 6、12 或 18 题；学习目标可留空。',
      '点「生成学习星球」，等待联网检索。创建前查看语义辨析、资料来源与知识星图，点击知识点查看内容。',
      '核对区域和练习，点「确认星球，开始探索」。练习支持单选、多选、判断、填空、排序与简答；简答提交后对照参考答案完成自核。',
      '学过之后进入「教重明」：先讲解，回应重明追问，再检查复述、解释新情境，回看仍需补讲的地方。查阅讲义会记入本轮记录。',
      '题目需调整时，展开「调整这道练习」，输入反馈并重新生成。外观需调整时，展开「调整星球外观」，追加提示并重新绘制。',
    ],
    result: '完成练习后，把理解保存为航记，把下一步加入学习任务。',
  },
  {
    id: 'courses', title: '星图 · 整理课程资料', kind: 'courses', route: '/greenhouse', action: '打开星图',
    steps: [
      '打开「星图」，创建或选择课程。在课程详情可添加知识节点、打开知识星图或逐点教重明。通过讲解核对的节点才会点亮；增删知识点或修改内容后，比例按当前知识星图重新计算。',
      '在课程详情找到「课程资料」，展开「导入资料」。填写标题，选择 TXT、Markdown、文字 PDF，或直接粘贴原文。',
      '点「上传到瀛寰并预览」，核对解析内容后点「保存资料」。文件上限 512 KiB，PDF 最多 50 页，原文最多 10 万字符。',
      '勾选已保存的资料，点「提取知识点」。核对名称、内容与来源，再点「确认加入」；随后可打开知识星图查看。',
    ],
    result: '原文与知识点分别保存。点「为这门学科生成星球」可另外生成探索练习。',
  },
  {
    id: 'assistant', title: '问重明 · 带着资料提问', kind: 'ai', route: '/ai', action: '打开问重明',
    steps: [
      '默认使用瀛寰公共模型。也可从课程的「问重明」、已保存航记的「问重明」或任务的「问重明」进入。',
      '核对将要附带的资料与问题，按需要刷新或移除资料；使用临时问答时也可编辑摘录，再点「发送」。',
      '阅读回答并核查来源；有用的内容点「保存航记」或「加入航记」，再到航记页整理。',
      '要追问导入原文，在课程详情的「课程资料」中勾选资料，展开「资料 AI 问答」，先预览引用片段，同意发送后再提问。',
    ],
    result: 'AI 回答需要核查。临时问答的回答不会自动成为航记，发送前请确认所选服务商与资料范围。',
  },
  {
    id: 'planning', title: '学习计划 · 把目标变成任务', kind: 'voyage', route: '/agent', action: '打开学习计划',
    steps: [
      '选择课程，填写学习目标、目标日期与每日时长。缺少知识点时，展开「添加课程与资料」补充内容。',
      '公共模型就绪后即可规划；游客也可展开「使用自己的 API Key」选择已有模型。',
      '点「开始规划」，等待计划生成。核对任务内容、日期、时长与资料依据。',
      '满意后点「确认并加入任务」，再到「查看任务」开始执行。只有预览而未确认时，不会添加任务。',
    ],
    result: '服务未配置时，可手动创建任务；也可在课程详情展开「安排学习目标 · 规则排程」，计算预览后点「添加任务」。',
  },
  {
    id: 'schedule', title: '规则排程 · 安排学习时间', kind: 'tasks', route: '/greenhouse', action: '到课程安排时间',
    steps: [
      '在课程详情展开「安排学习目标 · 规则排程」，填写开始与截止日期、每日时长、可用时段和休息时间。',
      '游客先勾选同意向瀛寰排程服务发送时段与任务信息，再点「计算预览」。此步骤不需要 AI 模型。',
      '检查新增任务、已有任务与尚未安排的内容。排不下时，增加可用时间或延后截止；修改条件后重新预览。',
      '确认时间合适后点「添加任务」，再进入「任务与学习计时器」执行。',
    ],
    result: '预览不会写入任务。规则排程需要连接瀛寰服务，时间按北京时间安排。',
  },
  {
    id: 'tasks', title: '任务 · 学习计时器', kind: 'tasks', route: '/tasks', action: '打开任务与学习计时器',
    steps: [
      '从星槎的「任务与学习计时器」进入，或在归港点「全部任务」。可创建任务，也可查看已确认的学习计划。',
      '先选择课程，点「开始学习计时」才记录学习时长；线下自学、离开页面后也可继续。',
      '点「暂停计时」暂歇，点「继续计时」接续；结束时点「结束并保存」。同一账号只有一段进行中的计时，可跨端恢复。',
    ],
    result: '计时时长进入日历，余秒保留累计。未计时完成任务只记录任务。游客计时限当前页面会话，刷新或退出会清空。',
  },
  {
    id: 'notes', title: '航记 · 留下自己的理解', kind: 'notes', route: '/notes', action: '打开航记',
    steps: [
      '归港点「资料与航记」，再点「新航记」，填写标题与正文后点「保存」。',
      '已有文件可用「导入 MD / TXT」，上限 200 KB；导入到编辑区后仍需点「保存」。',
      '修改已保存航记后，先保存再点「问重明」。临时草稿或保存失败时，可先点「导出草稿」保留 Markdown 文件。',
    ],
    result: '航记列表可搜索标题和正文。游客航记只留在本次试用中，重要内容请及时导出。',
  },
  {
    id: 'base', title: '舱居空间 · 回看成长', kind: 'settings', route: '/base', action: '打开舱居空间',
    steps: [
      '在「探索成就」查看10项挑战。创建第一颗知识星球、保存航记或积累学习时间，达到条件后解锁对应家具、头像框与称号。',
      '进入「舱居」，找到已解锁的家具，点「放入舱居空间」。点击家园中的家具可收起，再重新布置。',
      '点「学习记录与依据」查看作答记录与来源，再决定下一次练习目标。',
    ],
    result: '家具由成就解锁，无需购买；未完成的成就会显示实际进度。',
  },
  {
    id: 'growth', title: '行迹 · 记录与统计', kind: 'profile', route: '/me', action: '打开行迹',
    steps: [
      '进入「行迹」，可调整叙事浓度、减少动效，或记录线下学习的内容、时长与航记。',
      '点「探索回顾」查看已有任务与学习记录；点「学习记录与依据」查看探索练习作答。',
      '点「个人资料」选择10款探索者形象，装备已解锁的头像框与称号。归港打卡旁的日历可查看当天学习分钟、任务及打卡记录。',
    ],
    result: '线下学习按自述记录，统计与徽章应结合实际作答理解，不等同于考试成绩。',
  },
];

const questions = [
  { question: '没有课程，或没有学习记录？', answer: '先进入星槎，输入想探索的主题并生成第一颗知识星球；也可到星图创建自己的课程。完成练习、保存航记或添加任务后，对应列表才会出现内容。新账号没有游客的试用记录。' },
  { question: 'AI 无法发送，或一直没有回答？', answer: '公共模型连接失败时可重试；自带 Key 请核对服务商、模型 ID 与所属区域。需要资料时先完成预览；航记有未保存修改时先保存。获取到模型目录不代表已获得模型调用权限，可用简短问题检查。停止等待后，已经发出的请求仍可能计费。' },
  { question: '学习计划提示服务未配置？', answer: '点击重试检查公共模型连接。游客也可使用自己的 API Key；模型失败时保留学习目标，重新生成后再确认。' },
  { question: '资料解析失败，或知识点不对？', answer: '确认文件未超过大小和页数限制，并能复制出文字；扫描图片 PDF 请先转成可选中文字的文档。编辑原文后重新预览，知识点候选需要自己核对，再确认加入知识星图。' },
  { question: '出现离线、待同步或记录冲突？', answer: '打开「同步」，先导出重要草稿，联网后点「立即同步」。有冲突时进入对应作答核对最新记录；「停止重试」会保留草稿，不会撤销已提交的结果。游客请先导出，刷新会清空本次数据。' },
  { question: '网页与手机内容不同，怎么办？', answer: '先确认两端使用同一账号且网络正常，再检查是否保存成功、是否仍有待同步操作。游客空间不会跨端延续；账号计时可跨端恢复；不要靠反复切换账号处理尚未保存的草稿。' },
  { question: 'Android 上的按钮在哪里？', answer: '手机端导航包含「星槎、星图、舱居、行迹、账号、设置、总览」。进入星槎选择主题，完成练习后提交作答；使用「学习计时器」记录真实学习时长，结束后保存。同步失败时点「重试同步」。两端按各自界面操作，保存与同步状态以实际提示为准。' },
];

export default function Guide() {
  const token = useAppStore(state => state.token);
  const isGuest = useAppStore(state => state.isGuest);
  const hasWorkspace = Boolean(token) || isGuest;
  const entry = hasWorkspace ? '/workspace' : '/trial';
  const entryLabel = hasWorkspace ? '返回学习空间' : '开始游客试用';

  return <div className="guide-page">
    <a className="guide-skip" href="#guide-content">跳到使用指南</a>
    <header className="guide-nav">
      <Link to="/explore" aria-label="瀛寰介绍"><img src={appPath('/stellar/title_logo.webp')} alt="瀛寰 YINGHUAN" width="146" height="64"/></Link>
      <nav aria-label="指南导航"><Link to="/explore">瀛寰介绍</Link><Link className="guide-primary" to={entry}>{entryLabel}<NavigationArrow/></Link></nav>
    </header>
    <main id="guide-content" className="guide-content" tabIndex={-1}>
      <section className="guide-hero" aria-labelledby="guide-title">
        <div><span className="guide-kicker">重明的同行手册</span><ModuleTitle kind="notes" id="guide-title">瀛寰使用指南</ModuleTitle>
          <p><StoryText text='先完成一次远游，再把课程资料、提问和计划连成自己的学习过程。' highlights={GUIDE_ACTIONS}/></p>
          <div className="guide-actions"><a className="guide-primary" href="#guide-start">从这里开始<NavigationArrow direction="down"/></a><Link className="guide-secondary" to={entry}>{entryLabel}<NavigationArrow/></Link></div>
        </div>
        <img className="guide-scroll-art" src={appPath('/stellar/guide_scroll.webp')} width="1536" height="1024" alt="" aria-hidden="true"/>
      </section>

      <nav className="guide-index" aria-label="使用指南目录">
        {[['guide-world', '故事与功能'], ['guide-start', '首次上手'], ['guide-modules', '功能地图'], ['guide-save', '保存与账号'], ['guide-ai', '连接 AI'], ['guide-questions', '常见问题']].map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <section id="guide-world" className="guide-section" aria-labelledby="guide-world-title">
        <h2 id="guide-world-title">瀛寰是世界，星槎载你远行，重明与你同行</h2>
        <p><strong>瀛寰是我们生活的世界，星槎是载着家园远行的载具，重明是随行的 AI 伙伴。</strong>以下先读典籍，再看原创故事，最后对应到实际操作。</p>
        <div className="guide-world-scenes">{STORY_SCENES.map(scene => <article key={scene.id}>
          <h3>{scene.title}</h3>
          <p className="guide-world-label">典籍原句</p>
          <blockquote><strong>{scene.source}有道：“{scene.quote}”</strong></blockquote>
          <a href={scene.sourceUrl} target="_blank" rel="noreferrer">阅读典籍原文（新窗口）</a>
          <p className="guide-world-label">故事设定 · 原创星际改编</p>
          <p><StoryText text={scene.world} highlights={scene.worldHighlights}/></p>
          <div className="story-function"><p className="guide-world-label">实际功能 · 在应用里可以做什么</p>
          <p><StoryText text={scene.function} highlights={scene.functionHighlights}/></p></div>
        </article>)}</div>
        <p><StoryText text='重明可能出错，重要内容请核对资料。星槎与机械鸟属于故事设定；应用提供学习、记录与家园布置功能。' highlights={GUIDE_ACTIONS}/></p>
      </section>
      <section id="guide-start" className="guide-section" aria-labelledby="guide-start-title" tabIndex={-1}>
        <SectionTitle kind="voyage" id="guide-start-title">第一次，先走这三步</SectionTitle>
        <ol className="guide-first-steps">
          <li><span className="guide-step-number" aria-hidden="true">01</span><h3>进入学习空间</h3><p><StoryText text='点「游客试用」即可体验。已登录或正在试用时，点「返回学习空间」继续当前内容。' highlights={GUIDE_ACTIONS}/></p><Link to={entry}>{entryLabel}<NavigationArrow/></Link></li>
          <li><span className="guide-step-number" aria-hidden="true">02</span><h3>生成自己的知识星球</h3><p><StoryText text='输入主题，选择语境与题量。联网检索后，先查看知识点关系和资料来源，再确认保存。' highlights={GUIDE_ACTIONS}/></p><Link to="/voyage">打开星槎<NavigationArrow/></Link></li>
          <li><span className="guide-step-number" aria-hidden="true">03</span><h3>探索、练习、留下理解</h3><p><StoryText text='阅读区域内容，完成练习并查看解析。需要调整时可重新生成单题或调整星球外观，再把理解保存为航记。' highlights={GUIDE_ACTIONS}/></p><a href="#guide-modules">查看操作步骤<NavigationArrow direction="down"/></a></li>
        </ol>
        <p className="guide-note">公共模型就绪后即可生成学习星球；二叉树示例无需模型。游客数据刷新或退出后清空，重要航记请先导出。</p>
      </section>

      <section id="guide-modules" className="guide-section" aria-labelledby="guide-modules-title" tabIndex={-1}>
        <SectionTitle kind="courses" id="guide-modules-title">每个模块怎么用</SectionTitle>
        <p className="guide-intro">展开需要的模块，按步骤操作。</p>
        <div className="guide-module-grid">{modules.map(module => <details className="guide-module" key={module.id} id={`guide-module-${module.id}`}>
          <summary><ModuleTitle kind={module.kind} as="h3">{module.title}</ModuleTitle></summary>
          <div className="guide-module-body"><ol>{module.steps.map(step => <li key={step}><StoryText text={step} highlights={GUIDE_ACTIONS}/></li>)}</ol><p className="guide-result"><StoryText text={module.result} highlights={GUIDE_ACTIONS}/></p><Link to={module.route}>{module.action}<NavigationArrow/></Link></div>
        </details>)}</div>
      </section>

      <section id="guide-save" className="guide-section" aria-labelledby="guide-save-title" tabIndex={-1}>
        <SectionTitle kind="profile" id="guide-save-title">怎样留下学习成果</SectionTitle>
        <div className="guide-save-grid"><article><h3>游客 · 随时体验</h3><p><StoryText text='无需账号，课程、航记、任务与练习保留在本次试用中。站内打开指南再返回，不会重开试用；刷新、关闭或退出会清空。' highlights={GUIDE_ACTIONS}/></p><p><StoryText text='需要保留文字，先到航记页「导出草稿」；作答草稿可在「同步」页导出。' highlights={GUIDE_ACTIONS}/></p></article>
          <article><h3>账号 · 接着学习</h3><p><StoryText text='登录同一账号，可在网页和手机读取已保存的课程、任务与航记。看到「已保存」或同步成功后，再换设备继续。' highlights={GUIDE_ACTIONS}/></p><p><StoryText text='游客记录不会自动转入账号。未保存的编辑和待同步草稿，请先处理；账号计时可换端继续。' highlights={GUIDE_ACTIONS}/></p><Link to="/login">账号登录<NavigationArrow/></Link></article></div>
      </section>

      <section id="guide-ai" className="guide-section guide-ai" aria-labelledby="guide-ai-title" tabIndex={-1}>
        <ModuleTitle kind="ai" as="h2" id="guide-ai-title">连接自己的 AI</ModuleTitle>
        <ol className="guide-ai-steps"><li><strong>打开「问重明」的「临时问答」。</strong>在同一面板选择服务商，粘贴 API Key；需要时填写服务地址与所属区域。</li>
          <li><strong>获取并选择聊天模型。</strong>点「获取模型」，再选模型；服务商未提供目录时，可填写已开通的模型 ID。</li>
          <li><strong>发一个简短问题。</strong>核对发送范围与可能产生的费用，点「发送」；真正收到回答后，再继续带资料提问。</li></ol>
        <p><StoryText text='星球生成、学习会话、资料辅导与学习计划默认使用公共模型。自己的 API Key 只保存在当前内存，离开配置面板、刷新或退出后可能需要重新填写。回答需自行核查；想保留时请点「保存航记」。' highlights={GUIDE_ACTIONS}/></p>
        <div className="guide-actions"><Link className="guide-primary" to="/ai?mode=personal">打开临时问答<NavigationArrow/></Link><a href="#guide-module-planning">查看计划说明<NavigationArrow direction="up"/></a></div>
      </section>

      <section id="guide-questions" className="guide-section guide-faq" aria-labelledby="guide-questions-title" tabIndex={-1}>
        <SectionTitle kind="settings" id="guide-questions-title">卡住时，看这里</SectionTitle>
        {questions.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
        <Link to="/voyage/sync">打开草稿与同步<NavigationArrow/></Link>
      </section>
      <section className="guide-ready"><ModuleTitle kind="home" as="h2">现在，开始你的远游</ModuleTitle><Link className="guide-primary" to={entry}>{entryLabel}<NavigationArrow/></Link></section>
    </main>
    <footer className="guide-footer"><span>瀛寰 · 从好奇出发，把理解留下</span><Link to="/explore">返回瀛寰介绍<NavigationArrow direction="left"/></Link><a href="#guide-content">回到顶部<NavigationArrow direction="up"/></a></footer>
  </div>;
}
