import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';

// Frozen after uploading the reviewed APK; full download SHA-256 is checked during deployment.
export const currentAndroidRelease = {
  versionCode: 43,
  versionName: '4.7.1-story-rc1',
  updateUrl: 'https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/download/android',
  updateLog: '古今相映，句短意明。更新启航故事与两端文案，重点加粗着色，典据随需展开；课程、笔记和探索记录照常保存。',
  fileSize: 87012814,
  sha256: '02dceab0db882f8e99de19539d2942eb3848b2859144e4cac9e3564ec1e3af2e',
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
