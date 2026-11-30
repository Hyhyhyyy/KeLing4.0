import { SelectFrame } from '../../components/NavigationArrow';
import { ModuleTitle, SectionTitle, TitleMascot } from '../../components/ModuleTitle';
import { StellarSceneBanner } from '../../components/StellarScene';
import { StellarSprite } from '../../components/StellarArt';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, Clock, Zap, Gem, Play, Check
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { TaskType, TaskStatus } from '../../types';
import AskAssistantButton from '../../components/AskAssistantButton';
import { studyTimer } from '../../services/learningProgress';
import { useStudyTimer } from '../../services/useLearningProgress';
import { StudyTimerPanel } from '../../components/StudyTimerPanel';
import './Tasks.css';
import '../../components/Journey.css';

const TASK_TYPES: { value: TaskType; label: string; icon: number; color: string }[] = [
  { value: 'DAILY_CARE', label: '日常照料', icon: 4, color: '#85CDA9' },
  { value: 'DEEP_EXPLORATION', label: '深度探索', icon: 0, color: '#E8A87C' },
  { value: 'REVIEW_RITUAL', label: '复习仪式', icon: 3, color: '#8CAFA3' },
  { value: 'BOUNTY', label: '悬赏任务', icon: 8, color: '#D6B878' },
  { value: 'RESCUE', label: '紧急救援', icon: 7, color: '#D78D7A' },
];

const TASK_STATUS_CONFIG: Record<TaskStatus, { label: string; color: string }> = {
  PENDING: { label: '待处理', color: 'var(--type-secondary)' },
  IN_PROGRESS: { label: '进行中', color: 'var(--type-accent)' },
  COMPLETED: { label: '已完成', color: 'var(--type-success)' },
  ABANDONED: { label: '已放弃', color: 'var(--type-danger)' },
};

const Tasks: React.FC = () => {
  const { tasks, courses, createTask, updateTask, completeTask, deleteTask, loadTasks, loadCourses } = useAppStore();

  useEffect(() => { void loadTasks(); void loadCourses(); const refresh = () => { void loadTasks(); }; window.addEventListener('focus',refresh); return () => window.removeEventListener('focus',refresh); }, [loadTasks,loadCourses]);

  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    type: 'DAILY_CARE' as TaskType,
    courseId: '',
    priority: 2,
    estimatedMinutes: 25,
  });
  const timer=useStudyTimer(),activeTimer=timer.session?.status!=='STOPPED'?timer.session?.taskId:null,running=timer.session?.status==='RUNNING';
  const [timerCourse,setTimerCourse]=useState('');
  const [busy, setBusy] = useState(false);
  const busyLock = useRef(false);
  const [error, setError] = useState('');

  const perform = async (action: () => Promise<void>) => {
    if (busyLock.current) return;
    busyLock.current = true; setBusy(true); setError('');
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : '操作失败，请重试。'); }
    finally { busyLock.current = false; setBusy(false); }
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return;
    await perform(async () => {
      await createTask({ ...newTask, title: newTask.title.trim(), courseId: newTask.courseId || undefined,
        rewards: calculateRewards(newTask.type, newTask.estimatedMinutes) });
      setShowCreateDialog(false);
      setNewTask({ title: '', description: '', type: 'DAILY_CARE', courseId: '', priority: 2, estimatedMinutes: 25 });
    });
  };

  const handleStartTask = async (taskId: string) => {
    await perform(async () => {
      const task=tasks.find(item=>item.id===taskId),courseId=task?.courseId||timerCourse;
      if(!courseId)throw new Error('请先选择这次学习的课程。');
      if(timer.session?.taskId===taskId&&timer.session.status==='PAUSED')await studyTimer.action('resume');
      else await studyTimer.start(courseId,taskId);
      if(task?.status!=='IN_PROGRESS')await updateTask(taskId,{status:'IN_PROGRESS'});
    });
  };
  const handleCompleteTask = async (taskId: string) => {
    await perform(async () => {
      if(timer.session?.taskId===taskId&&timer.session.status!=='STOPPED')await studyTimer.action('stop');
      await completeTask(taskId,0);await loadCourses();
    });
  };
  const handleDeleteTask = async (taskId: string) => {
    if(confirm('确定要删除这个任务吗？'))await perform(async()=>{
      if(timer.session?.taskId===taskId&&timer.session.status!=='STOPPED')await studyTimer.action('stop');
      await deleteTask(taskId);
    });
  };

  const calculateRewards = (type: TaskType, minutes: number) => {
    const baseEnergy = Math.round(minutes * 0.8);
    const baseCrystals = Math.round(minutes / 15);
    const baseExp = Math.round(minutes * 1.2);

    const multipliers: Record<TaskType, number> = {
      DAILY_CARE: 1,
      DEEP_EXPLORATION: 1.5,
      REVIEW_RITUAL: 1.2,
      BOUNTY: 2,
      RESCUE: 1.8,
    };

    const mult = multipliers[type];
    return {
      energy: Math.round(baseEnergy * mult),
      crystals: Math.round(baseCrystals * mult),
      exp: Math.round(baseExp * mult),
    };
  };

  const filteredTasks = tasks.filter(task =>
    filter === 'all' || task.status === filter
  );

  const pendingTasks = tasks.filter(t => t.status === 'PENDING');
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
  const completedToday = tasks.filter(t =>
    t.status === 'COMPLETED' &&
    t.completedAt &&
    new Date(t.completedAt).toDateString() === new Date().toDateString()
  );

  return (
    <div className="tasks-container">
      {/* 页面标题 */}
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <ModuleTitle kind="tasks">学习任务 · 轨道专注</ModuleTitle>

      </motion.div>

      {error && <p role="alert" className="notebook-alert">{error}</p>}
      <StellarSceneBanner scene="focus" title="专注任务"/>

      {/* 统计卡片 */}
      <motion.div
        className="stats-cards"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="stat-card pending">
          <span className="stat-num">{pendingTasks.length}</span>
          <span className="stat-label">待完成</span>
        </div>
        <div className="stat-card progress">
          <span className="stat-num">{inProgressTasks.length}</span>
          <span className="stat-label">进行中</span>
        </div>
        <div className="stat-card completed">
          <span className="stat-num">{completedToday.length}</span>
          <span className="stat-label">今日完成</span>
        </div>
      </motion.div>

      <label className="teaching-node-select">无关联课程的任务，计入这颗星球<SelectFrame><select value={timerCourse} onChange={event=>setTimerCourse(event.target.value)}><option value="">选择课程</option>{courses.map(course=><option key={course.id} value={course.id}>{course.name}</option>)}</select></SelectFrame></label>
      <StudyTimerPanel courseId={timerCourse}/>

      {/* 筛选标签 */}
      <div className="filter-tabs">
        {(['all', 'PENDING', 'IN_PROGRESS', 'COMPLETED'] as const).map((status) => (
          <button
            key={status}
            className={`filter-tab ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status === 'all' ? '全部' : TASK_STATUS_CONFIG[status].label}
          </button>
        ))}
      </div>

      {/* 任务列表 */}
      <div className="tasks-list">
        <AnimatePresence>
          {filteredTasks.length === 0 ? (
            <motion.div
              className="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <TitleMascot kind="voyage"/>
              <p>暂无任务</p>
              <button className="btn btn-primary" aria-label="创建任务" disabled={busy||timer.busy} onClick={() => setShowCreateDialog(true)}>
                创建任务
              </button>
            </motion.div>
          ) : (
            filteredTasks.map((task, index) => {
              const typeConfig = TASK_TYPES.find(t => t.value === task.type) || TASK_TYPES[0];
              const statusConfig = TASK_STATUS_CONFIG[task.status];
              const course = task.courseId ? courses.find(c => c.id === task.courseId) : null;

              return (
                <motion.div
                  key={task.id}
                  className={`task-card ${task.status.toLowerCase()} ${activeTimer === task.id ? 'timing' : ''}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="task-left">
                    <div
                      className="task-type-badge"
                      style={{ background: `${typeConfig.color}26` }}
                    >
                      <StellarSprite atlas="modules" index={typeConfig.icon} size={36}/>
                    </div>
                    <div className="task-info">
                      <h4>{task.title}</h4>
                      <div className="task-meta">
                        {course && <span className="course-tag">{course.name}</span>}
                        <span className="time-tag">
                          <Clock size={12} />
                          {task.estimatedMinutes}分钟
                        </span>
                        <span className="status-tag" style={{ color: statusConfig.color }}>
                          {statusConfig.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="task-right">
                    {/* 奖励显示 */}
                    <div className="task-rewards">
                      <span className="reward-item">
                        <Zap size={12} />+{task.rewards.energy}
                      </span>
                      <span className="reward-item crystals">
                        <Gem size={12} />+{task.rewards.crystals}
                      </span>
                    </div>

                    {/* 操作按钮 */}
                    <div className="task-actions">
                      <AskAssistantButton source={{ kind: 'task', id: task.id }} prompt="请根据这项任务，帮我拆解可以执行的学习步骤，解释可能的难点，并给出开始第一步的方法。" disabled={busy||timer.busy} label={`带着任务“${task.title}”问 AI`}>问 AI</AskAssistantButton>
                      {(task.status === 'PENDING' || (task.status === 'IN_PROGRESS' && (activeTimer !== task.id || !running))) && (
                        <button
                          disabled={busy||timer.busy}
                          className="action-btn start"
                          onClick={() => handleStartTask(task.id)}
                          title={activeTimer === task.id && timer.session?.status === 'PAUSED' ? '继续记录' : '开启星舰记录仪'}
                          aria-label={`${activeTimer === task.id && timer.session?.status === 'PAUSED' ? '继续记录' : '开启星舰记录仪'}：${task.title}`}
                        >
                          <Play size={16} />
                        </button>
                      )}
                      {task.status === 'IN_PROGRESS' && (
                        <button
                          disabled={busy||timer.busy}
                          className="action-btn complete"
                          onClick={() => handleCompleteTask(task.id)}
                          title="完成任务" aria-label={`完成任务：${task.title}`}
                        >
                          <Check size={16} />
                        </button>
                      )}
                      {task.status === 'PENDING' && (
                        <button
                          disabled={busy||timer.busy}
                          className="action-btn delete"
                          onClick={() => handleDeleteTask(task.id)}
                          title="删除任务" aria-label={`删除任务：${task.title}`}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 计时器 */}
                  {activeTimer === task.id && (
                    <div className="task-timer"><TitleMascot kind="tasks"/>
                      <span>{Math.floor(timer.elapsedMs/60000)} 分 {Math.floor(timer.elapsedMs/1000)%60} 秒</span>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* 添加任务按钮 */}
      <motion.button
        className="fab-add" aria-label="创建任务" title="创建任务" disabled={busy||timer.busy}
        onClick={() => setShowCreateDialog(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Plus size={24} />
      </motion.button>

      {/* 创建任务对话框 */}
      <AnimatePresence>
        {showCreateDialog && (
          <motion.div
            className="dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { if (!busy) setShowCreateDialog(false); }}
          >
            <motion.div
              className="create-dialog" role="dialog" aria-modal="true" aria-label="创建任务"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dialog-header">
                <SectionTitle kind="tasks">创建培育任务</SectionTitle>
                <button className="close-btn" aria-label="关闭创建任务" disabled={busy||timer.busy} onClick={() => { if (!busy) setShowCreateDialog(false); }}>
                  <X size={20} />
                </button>
              </div>

              <div className="dialog-content">
                {error && <p role="alert">{error}</p>}
                {/* 任务标题 */}
                <div className="form-group">
                  <label>任务标题 *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="输入任务标题" maxLength={180} aria-label="任务标题" disabled={busy||timer.busy}
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  />
                </div>

                <div className="form-group"><label htmlFor="task-description">任务内容</label><textarea id="task-description" className="input" value={newTask.description} maxLength={4000} disabled={busy||timer.busy} onChange={e => setNewTask({ ...newTask, description: e.target.value })}/></div>
                {/* 任务类型 */}
                <div className="form-group">
                  <label>任务类型</label>
                  <div className="type-selector">
                    {TASK_TYPES.map((type) => (
                      <button
                        key={type.value}
                        disabled={busy||timer.busy}
                        className={`type-option ${newTask.type === type.value ? 'selected' : ''}`}
                        style={{ borderColor: newTask.type === type.value ? type.color : '#eee' }}
                        onClick={() => setNewTask({ ...newTask, type: type.value })}
                      >
                        <StellarSprite atlas="modules" index={type.icon} size={44}/>
                        <span className="type-label">{type.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 关联课程 */}
                <div className="form-group">
                  <label>关联课程（可选）</label>
                  <SelectFrame><select
                    className="input" disabled={busy||timer.busy} aria-label="关联课程"
                    value={newTask.courseId}
                    onChange={(e) => setNewTask({ ...newTask, courseId: e.target.value })}
                  >
                    <option value="">不关联课程</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.name}
                      </option>
                    ))}
                  </select></SelectFrame>
                </div>

                {/* 预计时长 */}
                <div className="form-group">
                  <label>
                    <Clock size={14} style={{ marginRight: 4 }} />
                    预计时长
                  </label>
                  <div className="duration-slider">
                    <input
                      type="range" disabled={busy||timer.busy} aria-label="预计时长"
                      min="5"
                      max="120"
                      step="5"
                      value={newTask.estimatedMinutes}
                      onChange={(e) => setNewTask({ ...newTask, estimatedMinutes: parseInt(e.target.value) })}
                    />
                    <span className="duration-value">{newTask.estimatedMinutes} 分钟</span>
                  </div>
                </div>

                {/* 预计奖励 */}
                <div className="rewards-preview">
                  <span className="rewards-label">预计奖励:</span>
                  <div className="rewards-values">
                    {(() => {
                      const rewards = calculateRewards(newTask.type, newTask.estimatedMinutes);
                      return (
                        <>
                          <span><Zap size={12} />+{rewards.energy}</span>
                          <span><Gem size={12} />+{rewards.crystals}</span>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="dialog-footer">
                <button className="btn btn-outline" onClick={() => { if (!busy) setShowCreateDialog(false); }}>
                  取消
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleCreateTask}
                  disabled={busy || !newTask.title.trim()}
                >
                  创建任务
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tasks;
