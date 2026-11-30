import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';

// Frozen after uploading the reviewed APK; full download SHA-256 is checked during deployment.
export const currentAndroidRelease = {
  versionCode: 45,
  versionName: '4.8.0-arcade-rc1',
  updateUrl: 'https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/download/android',
  updateLog: '新增翾悬浮球、随行问答与点击跳跃的星际跑酷，结晶奖励同步账户。修复教学请求与断网恢复，恢复原故事框外观。',
  fileSize: 89604029,
  sha256: 'edfc8e50c2da614eed26464ac377c278530df2ab2248b3697d5b6ddcbe51d2ab',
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
