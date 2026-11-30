import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';

// Frozen after uploading the reviewed APK; full download SHA-256 is checked during deployment.
export const currentAndroidRelease = {
  versionCode: 43,
  versionName: '4.7.1-story-rc1',
  updateUrl: 'https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/download/android',
  updateLog: '故事从典籍原句讲起，明确区分古书、原创设定和实际功能；全面梳理两端操作说明，重点内容加粗着色。课程、笔记和探索记录沿用原有保存规则。',
  fileSize: 86690133,
  sha256: '66d412267d816e2d63f9ab411daaeea0b0a7dd06d8734a7a1664c3fb135178f8',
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
