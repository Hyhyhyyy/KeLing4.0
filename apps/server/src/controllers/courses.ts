import { projectLearningCourses } from '../learning/learningProjection';
import { courseMastery, publicNodeMasteryLevel } from '../learning/nodeMastery';
import { Request, Response } from 'express';
import { prisma } from '../database';
import { AuthRequest } from '../middleware/auth';
import { randomUUID as uuidv4 } from 'node:crypto';
import { mutateOwnedTask as mutateWorkspace } from '../services/taskMutations';
import { TaskCompletionError } from '../services/taskCompletion';
import { layoutNoteId, LAYOUT_NOTE_TYPE } from '../services/knowledgeLayout';
import { binaryTreeHistoryCourseIds } from '../expedition/courseAccess';

// 获取所有课程
export const getCourses = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: '未认证' });
    }

    const courses = await prisma.course.findMany({
      where: {
        userId: req.userId,
        isArchived: false
      },
      orderBy: { updatedAt: 'desc' }
    });

    const history = await binaryTreeHistoryCourseIds(prisma, req.userId, courses.map(c => c.id));
    // 单独获取知识节点数量
    const coursesWithCount = await Promise.all(
      courses.map(async (c) => {
        const nodeCount = await prisma.knowledgeNode.count({
          where: { courseId: c.id }
        });
        return {
          ...c,
          hasBinaryTreeHistory: c.code !== 'AI_PLANET' && history.has(c.id),
          schedule: JSON.parse(c.schedule),
          knowledgeNodeCount: nodeCount
        };
      })
    );

    res.json({ courses: await projectLearningCourses(prisma, req.userId, coursesWithCount) });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: '获取课程失败' });
  }
};

// 获取单个课程
export const getCourse = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: '未认证' });
    }

    const courseId = String(req.params.id);

    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        userId: req.userId
      }
    });

    if (!course) {
      return res.status(404).json({ error: '课程不存在' });
    }

    // 获取知识节点
    const nodes = await prisma.knowledgeNode.findMany({
      where: { courseId: course.id }
    });

    const projected=(await projectLearningCourses(prisma, req.userId, [course]))[0];
    const mastery=await courseMastery(prisma, req.userId, course.id);
    res.json({
      course: {
        ...projected,
        hasBinaryTreeHistory: course.code !== 'AI_PLANET' && (await binaryTreeHistoryCourseIds(prisma, req.userId, [course.id])).has(course.id),
        schedule: JSON.parse(course.schedule),
        knowledgeNodes: nodes.map(n => ({
          ...n,
          masteryLevel: publicNodeMasteryLevel(n,mastery),
          parentIds: JSON.parse(n.parentIds),
          childIds: JSON.parse(n.childIds)
        }))
      }
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: '获取课程失败' });
  }
};

// 创建课程
export const createCourse = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: '未认证' });
    }

    const { name, code, teacher, schedule, location, themeColor, semester, credit, examDate, planetStyleIndex } = req.body;
    if (planetStyleIndex !== undefined && (!Number.isInteger(planetStyleIndex) || planetStyleIndex < 0 || planetStyleIndex > 9)) {
      return res.status(400).json({ error: '星球外观编号必须为 0–9 的整数' });
    }

    if (!name) {
      return res.status(400).json({ error: '课程名称为必填项' });
    }

    const course = await mutateWorkspace(prisma, req.userId, tx => tx.course.create({
      data: {
        id: uuidv4(),
        userId: req.userId,
        name,
        code: code || '',
        teacher: teacher || '',
        schedule: JSON.stringify(schedule || []),
        location: location || '',
        themeColor: themeColor || '#E8A87C',
        planetStyleIndex: planetStyleIndex ?? 0,
        semester: semester || null,
        credit: credit || 0,
        examDate: examDate ? new Date(examDate) : null
      }
    }));

    // 更新成就：首次创建课程
    await updateAchievement(req.userId, 'first_course', 1);

    res.status(201).json({
      message: '创建成功',
      course: {
        ...(await projectLearningCourses(prisma, req.userId, [course]))[0],
        schedule: JSON.parse(course.schedule)
      }
    });
  } catch (error) {
    if(error instanceof TaskCompletionError)return res.status(error.status).json({error:error.message});
    console.error('Create course error:', error);
    res.status(500).json({ error: '创建课程失败' });
  }
};

// 更新课程
export const updateCourse = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: '未认证' });
    }

    const courseId = String(req.params.id);
    const { name, code, teacher, schedule, location, themeColor, masteryLevel, isArchived, planetStyleIndex } = req.body;
    if (planetStyleIndex !== undefined && (!Number.isInteger(planetStyleIndex) || planetStyleIndex < 0 || planetStyleIndex > 9)) {
      return res.status(400).json({ error: '星球外观编号必须为 0–9 的整数' });
    }

    const course = await mutateWorkspace(prisma, req.userId, async tx => {
    // Recheck ownership while holding the planner's user-row lock.
    const existing = await tx.course.findFirst({
      where: { id: courseId, userId: req.userId }
    });

    if (!existing) {
      throw new TaskCompletionError('课程不存在',404);
    }

    if(isArchived===true&&await tx.agentRun.findFirst({where:{mode:'LEARNING_STUDY_TIMER',userId:'study-timer:user:'+req.userId,courseId,status:{in:['RUNNING','PAUSED']}}}))throw new TaskCompletionError('请先停止这颗星球的学习计时，再归档课程',409);
    const updateData: any = {};
    if (name) updateData.name = name;
    if (code !== undefined) updateData.code = code;
    if (teacher !== undefined) updateData.teacher = teacher;
    if (schedule) updateData.schedule = JSON.stringify(schedule);
    if (location !== undefined) updateData.location = location;
    if (themeColor) updateData.themeColor = themeColor;
    if (planetStyleIndex !== undefined) updateData.planetStyleIndex = planetStyleIndex;
    // Mastery is derived only from current node teaching evidence.
    if (isArchived !== undefined) updateData.isArchived = isArchived;

    return tx.course.update({
      where: { id: courseId },
      data: updateData
    });
    });

    // Manual course edits cannot grant teaching mastery achievements.

    res.json({
      message: '更新成功',
      course: {
        ...(await projectLearningCourses(prisma, req.userId, [course]))[0],
        schedule: JSON.parse(course.schedule)
      }
    });
  } catch (error) {
    if(error instanceof TaskCompletionError)return res.status(error.status).json({error:error.message});
    console.error('Update course error:', error);
    res.status(500).json({ error: '更新课程失败' });
  }
};

// 删除课程
export const deleteCourse = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: '未认证' });
    }

    const courseId = String(req.params.id);

    await mutateWorkspace(prisma, req.userId, async tx => {
    const existing = await tx.course.findFirst({
      where: { id: courseId, userId: req.userId }
    });

    if (!existing) {
      throw new TaskCompletionError('课程不存在',404);
    }

    if(await tx.agentRun.findFirst({where:{mode:'LEARNING_STUDY_TIMER',userId:'study-timer:user:'+req.userId,courseId,status:{in:['RUNNING','PAUSED']}}}))throw new TaskCompletionError('请先停止这颗星球的学习计时，再删除课程',409);
    await tx.questRun.updateMany({where:{userId:req.userId,courseId,status:{in:['ACTIVE','PAUSED','AWAITING_FEEDBACK']}},data:{status:'CONTENT_STALE',revision:{increment:1},leaseEpoch:{increment:1},leaseTokenHash:'',leaseExpiresAt:null}});
    await tx.materialVersion.updateMany({where:{userId:req.userId,courseId,deletedAt:null},data:{deletedAt:new Date()}});
    await tx.task.updateMany({where:{userId:req.userId,courseId},data:{courseId:null}});
    await tx.note.deleteMany({ where: { id: layoutNoteId(courseId), userId: req.userId, sourceType: LAYOUT_NOTE_TYPE } });
    await tx.course.delete({
      where: { id: courseId }
    });
    });

    res.json({ message: '删除成功' });
  } catch (error) {
    if(error instanceof TaskCompletionError)return res.status(error.status).json({error:error.message});
    console.error('Delete course error:', error);
    res.status(500).json({ error: '删除课程失败' });
  }
};

// 更新掌握度
export const updateMastery = async (req: AuthRequest, res: Response) => {
  if(!req.userId)return res.status(401).json({error:'未认证'});
  try {
    const course=await prisma.course.findFirst({where:{id:String(req.params.id),userId:req.userId}});
    if(!course)return res.status(404).json({error:'课程不存在'});
    const projected=(await projectLearningCourses(prisma,req.userId,[course]))[0];
    return res.json({message:'掌握度由知识点教学审核更新；学习时长请使用开始学习计时',course:projected});
  }catch{return res.status(500).json({error:'学习进度读取失败'});}
};

// 辅助函数：更新成就进度
async function updateAchievement(userId: string, achievementId: string, progress: number) {
  try {
    const ua = await prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: { userId, achievementId }
      }
    });

    if (ua) {
      await prisma.userAchievement.update({
        where: { id: ua.id },
        data: {
          progress: ua.progress + progress,
          isUnlocked: ua.progress + progress >= 1,
          unlockedAt: ua.progress + progress >= 1 ? new Date() : null
        }
      });
    }
  } catch (error) {
    console.error('Update achievement error:', error);
  }
}
