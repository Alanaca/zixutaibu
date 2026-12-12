'use client';
// 'use client'：图标组件来自 @lobehub/icons（客户端组件）

import { getVendorIcon, isKnownVendor } from '@/lib/ai/vendor-config';
import { LobeIcon, hasLobeIcon } from '@/components/ui/LobeIcon';

/** 模型图标：管理员选了 lobehub 图标就用它，否则按供应商显示。 */
export function ModelIcon({ icon, vendor, size = 18, className }: {
    icon?: string | null;
    vendor: string;
    size?: number;
    className?: string;
}) {
    // 本站自有模型（vendor 不是已知第三方）统一用本站标记：即使 icon 被自动补成上游品牌也不显示。
    if (!isKnownVendor(vendor)) return <>{getVendorIcon(vendor, size)}</>;
    return hasLobeIcon(icon) ? <LobeIcon id={icon} size={size} className={className} /> : <>{getVendorIcon(vendor, size)}</>;
}
