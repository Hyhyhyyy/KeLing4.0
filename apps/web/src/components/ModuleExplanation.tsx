import { useLocation } from 'react-router-dom';
import { StoryText } from './StoryText';
import './ModuleExplanation.css';

const descriptions: Record<string, [string, string[]]> = {
  '/': ['继续课程，查看待办与笔记。', ['首页', '继续课程', '待办', '笔记']],
  '/workspace': ['继续课程，查看待办与笔记。', ['首页', '继续课程', '待办', '笔记']],
  '/voyage': ['选择主题，开启学习星球。', ['选择主题', '学习星球']],
  '/start': ['输入主题，核对预览与来源，再确认保存。', ['输入主题', '核对预览与来源', '确认保存']],
  '/planets': ['读资料、做练习，把理解讲给星芽。', ['读资料', '做练习', '讲给星芽']],
  '/greenhouse': ['整理课程与资料，查看知识点关系。', ['星图', '整理课程与资料', '知识点关系']],
  '/base': ['完成成就，解锁家具，随心布置。', ['完成成就', '解锁家具', '布置']],
  '/me': ['回看学习记录，补记线下见闻。', ['我的', '学习记录', '补记']],
  '/notes': ['进入星球，查看自动整理的学习笔记。', ['笔记', '写下所思', '导入', '导出']],
  '/ai': ['带着资料提问，重要回答请核对。', ['问星芽', '带着资料提问', '请核对']],
  '/agent': ['拆解目标，预览安排，再添加任务。', ['拆解目标', '预览安排', '添加任务']],
  '/tasks': ['进入星球计时，结束后保存学习时长。', ['进入星球计时', '保存学习时长']],
  '/profile': ['换上头像、头像框与称号。', ['头像', '头像框', '称号']],
  '/achievements': ['完成学习目标，解锁装扮与家具。', ['学习目标', '装扮与家具']],
  '/settings': ['连接模型，查看指南，管理账号。', ['连接模型', '查看指南', '管理账号']],
  '/study-report': ['查看时长与进展，再定下一程。', ['查看时长与进展', '下一程']],
  '/voyage/sync': ['查看待同步内容，冲突时先导出草稿。', ['待同步内容', '先导出草稿']],
  '/voyage/evidence': ['回看作答、反馈与学习记录。', ['作答', '反馈', '学习记录']],
};
export function ModuleExplanation() {
  const { pathname } = useLocation();
  const item = descriptions[pathname];
  if (!item) return null;
  return <aside className="module-explanation" aria-label="本页功能说明"><StoryText text={item[0]} highlights={item[1]}/></aside>;
}
