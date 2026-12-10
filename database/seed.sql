-- Required rows and data invariants, applied after the definitions on every
-- db:init run. Existing application data is preserved.

-- The system principal: server-side work runs as this administrator.
INSERT INTO identity.users (id, email, email_verified, name)
VALUES ('00000000-0000-4000-8000-000000000001', 'system@taibu.invalid', true, '系统')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (id, nickname, is_admin)
VALUES ('00000000-0000-4000-8000-000000000001', '系统', true)
ON CONFLICT (id) DO UPDATE SET is_admin = true WHERE public.users.is_admin IS NOT TRUE;

-- Settle unfinished runs whose checkpoint the current runtime cannot execute,
-- acting as the system principal exactly as the Agent worker does.
DO $retire$
DECLARE r public.agent_runs; message jsonb;
  old_claims text := current_setting('request.jwt.claims',true);
BEGIN
  PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
  FOR r IN SELECT * FROM public.agent_runs WHERE status IN ('queued','running','awaiting_input','cancelling')
    AND (coalesce(checkpoint->>'version','')<>'2' OR coalesce(checkpoint#>>'{durable,engine}','')<>'pi-durable/1.5.0') FOR UPDATE LOOP
    UPDATE public.agent_runs SET worker_id='engine-retirement',fence=fence+1,lease_until=now()+interval '60 seconds',status='running'
      WHERE id=r.id RETURNING * INTO r;
    message:=jsonb_set(r.public_message,'{agent}',coalesce(r.public_message->'agent','{}'::jsonb)||jsonb_build_object('error','运行版本已更新，请重新发起任务。'));
    PERFORM public.agent_finish_run(r.id,r.worker_id,r.fence,'failed',r.checkpoint,message);
    UPDATE public.agent_run_commands SET consumed=true,delivery_state='cancelled' WHERE run_id=r.id AND NOT consumed;
  END LOOP;
  PERFORM set_config('request.jwt.claims',coalesce(old_claims,''),true);
END; $retire$;

-- ─── 默认订阅套餐（大众低价三档）───
-- 固定 UUID + ON CONFLICT DO NOTHING：重复执行不会重复创建，也不会覆盖管理员在后台改过的价格/文案。
-- 价格以美元计（后台按 cnyPerUsd 汇率折算人民币收款）：$1.5≈¥11、$5≈¥36、$40≈¥292。
INSERT INTO public.subscription_plans
    (id, title, subtitle, features, price_usd, duration_unit, duration_value, purchasable, enabled, max_per_user, sort_order)
VALUES
    ('11111111-1111-4111-8111-000000000001', '体验卡', '7 天，先看看合不合你的路子',
     ARRAY['全部排盘工具', 'AI 深度解读', '7 天有效'], 1.50, 'day', 7, true, true, NULL, 1),
    ('11111111-1111-4111-8111-000000000002', '月卡', '一个月，日常问卦、看盘都够用',
     ARRAY['全部排盘工具', 'AI 深度解读', '每日额度自动刷新', '优先响应'], 5.00, 'month', 1, true, true, NULL, 2),
    ('11111111-1111-4111-8111-000000000003', '年卡', '一年，长期用得越多越省',
     ARRAY['全部排盘工具', 'AI 深度解读', '每月额度自动刷新', '优先响应', '年度专属报告'], 40.00, 'year', 1, true, true, NULL, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.subscription_plan_limits (plan_id, period, allowance_micros)
SELECT v.plan_id, v.period, v.allowance_micros
FROM (VALUES
    ('11111111-1111-4111-8111-000000000001'::uuid, 'total'::text,    1200000::bigint),
    ('11111111-1111-4111-8111-000000000002'::uuid, 'daily'::text,     500000::bigint),
    ('11111111-1111-4111-8111-000000000002'::uuid, 'monthly'::text,  8000000::bigint),
    ('11111111-1111-4111-8111-000000000003'::uuid, 'monthly'::text, 12000000::bigint),
    ('11111111-1111-4111-8111-000000000003'::uuid, 'total'::text,   80000000::bigint)
) AS v(plan_id, period, allowance_micros)
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plan_limits l WHERE l.plan_id = v.plan_id);
