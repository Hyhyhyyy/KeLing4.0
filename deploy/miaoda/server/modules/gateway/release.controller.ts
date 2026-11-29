import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';

// Frozen only after the same APK is uploaded and its SHA-256 is verified on GitHub.
export const currentAndroidRelease = {
  versionCode: 37,
  versionName: '4.5.1-learning-rc2',
  updateUrl: 'https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/download/android',
  updateLog: '开始学习后统一计时，支持线下自学与跨端恢复；教星芽通过的知识点点亮星图，增删改节点后重新计算掌握度；修复加载文案、失败提示与游客标识，清理遗留名称；首页问候横向排版、主图填满；拓展体育艺术等主题检索，关键词主要事物统领星球造型，并给出已确认的具体失败原因。',
  fileSize: 86064545,
  sha256: '3f0777a4ce75855a8a7b4f0276487ea891191dd88bb3aadcd63048f7d7737b37',
};

@Controller('api/app')
export class ReleaseController {
  @Get('version')
  version(@Query('versionCode') rawCode: string, @Query('versionName') rawName: string, @Res() res: Response): void {
    const parsed = Number.parseInt(rawCode, 10);
    const versionCode = Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
    res.setHeader('Cache-Control', 'no-store');
    res.json({ success: true, currentVersion: { versionCode, versionName: rawName || '0.0.0' },
      latestVersion: currentAndroidRelease, needUpdate: versionCode < currentAndroidRelease.versionCode, forceUpdate: false });
  }

  @Get('download')
  download(@Res() res: Response): void {
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, currentAndroidRelease.updateUrl);
  }
}
