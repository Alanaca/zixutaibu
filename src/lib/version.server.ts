import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { type VersionInfo } from '@/lib/version';

/**
 * 自托管部署的版本信息。
 *
 * 上游实现会请求 GitHub Releases 并提示「有新版本」，但本站是二次开发版本：
 * 指向原作者仓库会把用户引去更新成上游镜像，覆盖本地定制。因此这里只读本地
 * package.json 的版本号，不发起任何外部请求，也不提示更新。
 */
export type { VersionInfo };

let localVersion: Promise<string> | null = null;

/** The version this build runs; next.config injects the same value for the client. Read once. */
export function getLocalVersion(): Promise<string> {
  localVersion ??= readLocalVersion();
  return localVersion;
}

async function readLocalVersion(): Promise<string> {
  try {
    const content = await fs.readFile(path.join(process.cwd(), 'package.json'), 'utf-8');
    return (JSON.parse(content) as { version?: string }).version ?? '0.0.0';
  } catch (error) {
    console.warn('[version] failed to read package.json:', error);
    return '0.0.0';
  }
}

/** Current version only: no upstream release lookup, so nothing ever reports "an update is available". */
export async function getVersionInfo(): Promise<VersionInfo> {
  const current = await getLocalVersion();
  return {
    current,
    latest: null,
    needsUpdate: false,
    releaseUrl: null,
    releaseName: null,
    publishedAt: null,
    releaseNotes: null,
  };
}
