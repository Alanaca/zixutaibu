/**
 * 知卜品牌符号：月牙 · 洞察之眼 · 星芒 + 流光动效（v4 定稿）。
 *
 * 底图是老板设计的透明 PNG（public/brand/zhibu-logo.png），深色模式用 CSS invert 反相成白线，
 * 无需切换图片。光效层用 SVG SMIL 时间线：静态 0.5s → 右星冷白亮 0.5s → 香槟金细光沿弧缓缓扫 1.7s
 * → 慧眼冷白星芒 + 水晶球反光 0.8s → 淡出 0.5s，周期 4s。
 * 用 useId 生成唯一 id，支持同页多实例。compact 时不渲染光效（小图标清晰优先）。
 */
import { useId } from 'react';

const FLOW_PATH = 'M513 235 C560 150,470 100,380 120 C300 138,270 190,326 235';

type BrandMarkProps = {
    className?: string;
    /** 提供时作为有意义的图片；省略则对辅助技术隐藏。 */
    title?: string;
    /** 兼容旧调用：单色场景（光效仍统一，仅忽略 accent）。 */
    mono?: boolean;
    /** 小尺寸（≤24px）不渲染流光，保证清晰。 */
    compact?: boolean;
};

export function BrandMark({ className, title, mono = false, compact = false }: BrandMarkProps) {
    void mono;
    const uid = useId().replace(/:/g, '');
    const id = (name: string) => `zb-${name}-${uid}`;
    return (
        <svg
            viewBox="0 0 701 490"
            className={`zb-brand-mark ${className ?? ''}`.trim()}
            role={title ? 'img' : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
            focusable="false"
        >
            {title ? <title>{title}</title> : null}
            {!compact ? (
                <defs>
                    <radialGradient id={id('hw')}>
                        <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
                        <stop offset=".35" stopColor="#f5f9ff" stopOpacity=".38" />
                        <stop offset="1" stopColor="#eaf1ff" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id={id('th')}>
                        <stop offset="0" stopColor="#e8d6b2" stopOpacity=".9" />
                        <stop offset=".5" stopColor="#e8d6b2" stopOpacity=".4" />
                        <stop offset="1" stopColor="#e8d6b2" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id={id('tc')}>
                        <stop offset="0" stopColor="#fffaf0" stopOpacity="1" />
                        <stop offset=".45" stopColor="#f0dfbe" stopOpacity=".8" />
                        <stop offset="1" stopColor="#e6cfa6" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id={id('orb')} cx="0.38" cy="0.3" r="0.75">
                        <stop offset="0" stopColor="#d8d8d8" stopOpacity=".95" />
                        <stop offset=".28" stopColor="#7a7a7a" stopOpacity=".55" />
                        <stop offset=".55" stopColor="#222222" stopOpacity=".25" />
                        <stop offset="1" stopColor="#000000" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id={id('rp')}>
                        <stop offset="0" stopColor="#efe6d2" stopOpacity="0" />
                        <stop offset=".72" stopColor="#efe6d2" stopOpacity=".3" />
                        <stop offset="1" stopColor="#efe6d2" stopOpacity="0" />
                    </radialGradient>
                </defs>
            ) : null}

            {/* 底图：透明 PNG，深色模式由 CSS invert 反相 */}
            <image className="zb-logo-img" href="/brand/zhibu-logo.png" x="0" y="0" width="701" height="490" />

            {!compact ? (
                <g className="zb-fx">
                    {/* ② 右星：蓄力 → 冷白星芒 */}
                    <g transform="translate(513 235)">
                        <g opacity="0">
                            <animate attributeName="opacity" dur="4s" repeatCount="indefinite"
                                keyTimes="0;0.125;0.185;0.25;0.95;1" values="0;0;1;0.5;0.35;0" />
                            <animateTransform attributeName="transform" type="scale" dur="4s" repeatCount="indefinite"
                                keyTimes="0;0.125;0.185;0.235;1" values="0.6;0.6;1.12;1;1"
                                calcMode="spline" keySplines="0 0 1 1;0.16 1 0.3 1;0.4 0 0.2 1;0 0 1 1" />
                            <circle r="34" fill={`url(#${id('hw')})`} />
                            <path d="M0 -30 L2 -20 L0 -10 L-2 -20 Z M30 0 L20 2 L10 0 L20 -2 Z M0 30 L-2 20 L0 10 L2 20 Z M-30 0 L-20 -2 L-10 0 L-20 2 Z" fill="#ffffff" opacity=".85" />
                            <circle r="4.5" fill="#ffffff" />
                        </g>
                    </g>

                    {/* ③ 流光：香槟金细光沿弧缓缓扫过 */}
                    <g opacity="0">
                        <animate attributeName="opacity" dur="4s" repeatCount="indefinite"
                            keyTimes="0;0.25;0.30;0.66;0.71;1" values="0;0;1;1;0;0" />
                        <circle r="20" fill={`url(#${id('th')})`}>
                            <animateMotion dur="4s" repeatCount="indefinite" rotate="0" path={FLOW_PATH}
                                keyTimes="0;0.25;0.675;1" keyPoints="0;0;1;1"
                                calcMode="spline" keySplines="0 0 1 1;0.42 0 0.2 1;0 0 1 1" />
                        </circle>
                        <circle r="10" fill={`url(#${id('tc')})`}>
                            <animateMotion dur="4s" repeatCount="indefinite" rotate="0" path={FLOW_PATH}
                                keyTimes="0;0.25;0.675;1" keyPoints="0;0;1;1"
                                calcMode="spline" keySplines="0 0 1 1;0.42 0 0.2 1;0 0 1 1" />
                        </circle>
                        <circle r="3" fill="#fffaf2">
                            <animateMotion dur="4s" repeatCount="indefinite" rotate="0" path={FLOW_PATH}
                                keyTimes="0;0.25;0.675;1" keyPoints="0;0;1;1"
                                calcMode="spline" keySplines="0 0 1 1;0.42 0 0.2 1;0 0 1 1" />
                        </circle>
                        <circle r="6" fill={`url(#${id('tc')})`} opacity=".4">
                            <animateMotion dur="4s" repeatCount="indefinite" rotate="0" path={FLOW_PATH}
                                keyTimes="0;0.27;0.70;1" keyPoints="0;0;0.95;0.95"
                                calcMode="spline" keySplines="0 0 1 1;0.42 0 0.2 1;0 0 1 1" />
                        </circle>
                    </g>

                    {/* ④ 慧眼：涟漪 + 黑水晶球反光 + 冷白星芒收尾 */}
                    <g transform="translate(326 235)">
                        <circle fill={`url(#${id('rp')})`} opacity="0">
                            <animate attributeName="r" dur="4s" repeatCount="indefinite"
                                keyTimes="0;0.675;0.87;1" values="12;12;76;76"
                                calcMode="spline" keySplines="0 0 1 1;0.16 1 0.3 1;0 0 1 1" />
                            <animate attributeName="opacity" dur="4s" repeatCount="indefinite"
                                keyTimes="0;0.675;0.78;0.90;1" values="0;0;0.6;0;0" />
                        </circle>
                        <circle r="44" fill={`url(#${id('orb')})`} opacity="0">
                            <animate attributeName="opacity" dur="4s" repeatCount="indefinite"
                                keyTimes="0;0.675;0.75;0.95;1" values="0;0;0.9;0.85;0" />
                        </circle>
                        <g opacity="0">
                            <animate attributeName="opacity" dur="4s" repeatCount="indefinite"
                                keyTimes="0;0.675;0.75;0.95;1" values="0;0;1;0.92;0" />
                            <animateTransform attributeName="transform" type="scale" dur="4s" repeatCount="indefinite"
                                keyTimes="0;0.675;0.75;0.83;1" values="0.5;0.5;1.1;1;1"
                                calcMode="spline" keySplines="0 0 1 1;0.16 1 0.3 1;0.4 0 0.2 1;0 0 1 1" />
                            <circle r="44" fill={`url(#${id('hw')})`} />
                            <path d="M0 -34 L2.3 -22 L0 -10 L-2.3 -22 Z M34 0 L22 2.3 L10 0 L22 -2.3 Z M0 34 L-2.3 22 L0 10 L2.3 22 Z M-34 0 L-22 -2.3 L-10 0 L-22 2.3 Z" fill="#ffffff" opacity=".9" />
                            <path d="M0 -22 L1.6 -14 L0 -7 L-1.6 -14 Z M22 0 L14 1.6 L7 0 L14 -1.6 Z M0 22 L-1.6 14 L0 7 L1.6 14 Z M-22 0 L-14 -1.6 L-7 0 L-14 1.6 Z" fill="#ffffff" />
                            <ellipse rx="58" ry="1" fill="#ffffff" opacity=".4" />
                            <ellipse rx="1" ry="42" fill="#ffffff" opacity=".3" />
                        </g>
                    </g>
                </g>
            ) : null}
        </svg>
    );
}
