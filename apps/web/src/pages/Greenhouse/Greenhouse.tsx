import {CreatingPlanets} from '../Planets/CreatingPlanets';
import { studyDurationLabel } from '../../services/learningProgress';
import { NavigationArrow } from '../../components/NavigationArrow';
import { ModuleTitle, SectionTitle } from '../../components/ModuleTitle';
import { appPath } from '../../services/appPath';
import { StellarSceneBanner } from '../../components/StellarScene';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, BookOpen, Clock, MapPin, User} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import './Greenhouse.css';
import { useCourseDialogFocus } from '../../components/useCourseDialogFocus';
import { CoursePlanetPicker } from '../../components/CoursePlanet';
import { useCoursePlanets } from '../../services/useCoursePlanets';
import { CourseArtwork } from '../../components/CourseArtwork';
import { isInternalCourseCode } from '../../services/courseIdentity';

const THEME_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#3b82f6', '#ef4444', '#14b8a6'
];

const Greenhouse: React.FC = () => {
  const navigate = useNavigate();
  const coursePlanets = useCoursePlanets();
  const { courses, createCourse, deleteCourse, loadCourses } = useAppStore();
  useEffect(() => { void loadCourses(); const refresh = () => void loadCourses(); window.addEventListener('focus',refresh);window.addEventListener('keling:learning-changed',refresh);const interval=setInterval(()=>{if(document.visibilityState!=='hidden')refresh();},30000);return()=>{window.removeEventListener('focus',refresh);window.removeEventListener('keling:learning-changed',refresh);clearInterval(interval);}; },[loadCourses]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useCourseDialogFocus(dialogRef, showCreateDialog);
  const [isSaving, setIsSaving] = useState(false);
  const [createError, setCreateError] = useState('');
  const [newCourse, setNewCourse] = useState({
    name: '',
    code: '',
    teacher: '',
    location: '',
    themeColor: THEME_COLORS[0],
    planetStyleIndex: 0
  });

  const handleCreateCourse = async () => {
    if (!newCourse.name.trim() || isSaving) return;
    setIsSaving(true);
    setCreateError('');
    try {
      await createCourse(newCourse);
      setShowCreateDialog(false);
      setNewCourse({
        name: '',
        code: '',
        teacher: '',
        location: '',
        themeColor: THEME_COLORS[0],
        planetStyleIndex: 0
      });
    } catch (error: unknown) {
      setCreateError(error instanceof Error ? error.message : '创建失败，请重试。');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCourse = async (e: React.MouseEvent, courseId: string) => {
    e.stopPropagation();
    if (confirm('确定要删除这门课程吗？')) {
      try {
        await deleteCourse(courseId);
      } catch (error: any) {
        alert(error.message);
      }
    }
  };

  return (
    <div className="greenhouse-page"><CreatingPlanets/>
      {/* 页面标题 */}
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="header-content">
          <ModuleTitle kind="courses">知识星球</ModuleTitle>

        </div>
        <button className="btn btn-primary" onClick={() => navigate('/start')}>生成学习星球 <NavigationArrow/></button>
        <button className="btn btn-secondary" onClick={() => { setCreateError(''); setShowCreateDialog(true); }}>
          <Plus size={18} />
          添加课程
        </button>
      </motion.div>

      <StellarSceneBanner scene="garden" title="星图"/>

      {/* 课程网格 */}
      {courses.length === 0 ? (
        <motion.div
          className="empty-state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <img src={appPath("/stellar/mascot_welcome.webp")} alt="星芽等待你的第一门课程" width="160" />
          <h3>还没有课程或知识星球</h3>

          <button className="btn btn-primary" onClick={() => navigate('/start')}>
            选择主题，选择主题，开始学习
          </button>
        </motion.div>
      ) : (
        <div className="courses-grid">
          <AnimatePresence>
            {courses.map((course, index) => (
              <motion.div
                key={course.id}
                className="course-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => navigate(`/greenhouse/${course.id}`)}
              >
                <div className="course-header" style={{ background: course.themeColor }}>
                  <span className="course-emoji">
                    <CourseArtwork course={course} planet={coursePlanets.byCourse[course.id]} loading={coursePlanets.loading} size={120}/>
                  </span>
                  <button
                    className="delete-btn"
                    aria-label={`删除课程：${course.name}`}
                    onClick={(e) => handleDeleteCourse(e, course.id)}
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="course-body">
                  <h3>{course.name}</h3>
                  {course.code && !isInternalCourseCode(course.code) && <span className="course-code">{course.code}</span>}

                  <div className="course-meta">
                    {course.teacher && (
                      <span><User size={12} /> {course.teacher}</span>
                    )}
                    {course.location && (
                      <span><MapPin size={12} /> {course.location}</span>
                    )}
                  </div>

                  <div className="mastery-section">
                    <div className="mastery-label">
                      <span>知识点亮</span>
                      <span className="mastery-value">{course.masteredNodeCount??'—'} / {course.knowledgeNodeCount??0}</span>
                    </div>
                    <div className="mastery-bar">
                      <div
                        className="mastery-fill"
                        style={{ width: `${course.masteryLevel * 100}%`, background: course.themeColor }}
                      />
                    </div>
                  </div>

                  <div className="course-stats">
                    <span><Clock size={12} /> {studyDurationLabel(course)}</span>
                    <span><BookOpen size={12} /> {course.knowledgeNodeCount || 0}节点</span>
                  </div>
                </div>

                <button type="button" className="course-footer" onClick={event => { event.stopPropagation(); navigate(`/greenhouse/${course.id}`); }} aria-label={`查看 ${course.name}，管理课程与星球外观`}>
                  <span>查看详情</span>
                  <NavigationArrow direction="right"/>
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* 创建课程对话框 */}
      <AnimatePresence>
        {showCreateDialog && (
          <motion.div
            className="dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { if (!isSaving) setShowCreateDialog(false); }}
          >
            <motion.div
              className="create-dialog"
              ref={dialogRef} tabIndex={-1}
              role="dialog" aria-modal="true" aria-labelledby="create-course-title"
              onKeyDown={event => { if (event.key === 'Escape' && !isSaving) setShowCreateDialog(false); }}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dialog-header">
                <SectionTitle kind="courses" id="create-course-title">添加新课程</SectionTitle>
                <button className="close-btn" aria-label="关闭创建课程" disabled={isSaving} onClick={() => { if (!isSaving) setShowCreateDialog(false); }}>
                  <X size={20} />
                </button>
              </div>

              <div className="dialog-content">
                <div className="form-group">
                  <label htmlFor="new-course-name">课程名称 *</label>
                  <input
                    type="text"
                    className="input" disabled={isSaving}
                    id="new-course-name" data-modal-initial-focus
                    placeholder="如：高等数学"
                    value={newCourse.name}
                    onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>课程代码</label>
                    <input
                      type="text"
                      className="input" disabled={isSaving}
                      placeholder="MATH101"
                      value={newCourse.code}
                      onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>教师</label>
                    <input
                      type="text"
                      className="input" disabled={isSaving}
                      placeholder="授课教师"
                      value={newCourse.teacher}
                      onChange={(e) => setNewCourse({ ...newCourse, teacher: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>上课地点</label>
                  <input
                    type="text"
                    className="input" disabled={isSaving}
                    placeholder="如：教学楼A101"
                    value={newCourse.location}
                    onChange={(e) => setNewCourse({ ...newCourse, location: e.target.value })}
                  />
                </div>

                <CoursePlanetPicker value={newCourse.planetStyleIndex} disabled={isSaving}
                  onChange={planetStyleIndex => setNewCourse({ ...newCourse, planetStyleIndex })} />

                <div className="form-group">
                  <label>主题色</label>
                  <div className="color-picker">
                    {THEME_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button" disabled={isSaving} aria-label={`课程主题色 ${color}`} aria-pressed={newCourse.themeColor === color}
                        className={`color-option ${newCourse.themeColor === color ? 'selected' : ''}`}
                        style={{ background: color }}
                        onClick={() => setNewCourse({ ...newCourse, themeColor: color })}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {createError && <p className="course-form-error" role="alert">{createError}</p>}
              <div className="dialog-footer">
                <button className="btn btn-secondary" disabled={isSaving} onClick={() => { if (!isSaving) setShowCreateDialog(false); }}>
                  取消
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleCreateCourse}
                  disabled={!newCourse.name.trim() || isSaving}
                >
                  {isSaving ? '创建中…' : '创建课程'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Greenhouse;
