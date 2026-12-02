import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';

// Frozen after uploading the reviewed APK; full download SHA-256 is checked during deployment.
export const currentAndroidRelease = {
  versionCode: 47,
  versionName: '4.9.0-keling-rc1',
  updateUrl: 'https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/download/android',
  updateLog: '恢复课灵名称、星芽伙伴和原版图标；保留完整学习流程、跑酷与真实生成子阶段。',
  fileSize: 89206619,
  sha256: '95fb5b620b7bc617ac54fc37976e2097c37364e381687e3e35f7d3ebab20fdc9',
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
