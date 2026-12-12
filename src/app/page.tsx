/**
 * 根页面
 *
 * 默认进入对话页：对话门槛最低（不用先填出生信息），也是 Agent 的主入口。
 */

import { redirect } from 'next/navigation';

export default async function HomePage() {
    redirect('/chat');
}
