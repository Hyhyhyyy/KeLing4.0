import { Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';

// Frozen after uploading the reviewed APK; full download SHA-256 is checked during deployment.
export const currentAndroidRelease = {
  versionCode: 42,
  versionName: '4.7.0-yinghuan-rc1',
  updateUrl: 'https://ucn5aajxnx7f.feishuapp.com/app/app_17h4dw5jwdg/download/android',
  updateLog: '课灵现更名为瀛寰。乘星槎探索，与重明同行；更新品牌图标、双端导航、四幕故事和典籍说明。账号、课程、笔记和学习记录沿用原有保存规则。',
  fileSize: 87363514,
  sha256: 'b55a6be2bb31123ee95db1d8dfed8237786e37f03f08c3b97a6e9fda6717b61e',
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
