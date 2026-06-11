# 男生关系信誉分 MVP

这是一个关系信誉分 demo，不是生产级征信、投诉或身份认证系统。核心流程是：女生拥有 100 点终身信任额度，可以向男生发送背书请求；男生接受后才计入男生公开摘要；女生撤回后男生分数下降，但女生已经使用的额度不会返还。

## 本地运行

1. 安装依赖：

```bash
npm install
```

如果 Windows PowerShell 提示 `npm.ps1` 被执行策略拦截，可以改用：

```bash
npm.cmd install
```

2. 创建环境变量文件：

```bash
copy .env.example .env.local
```

3. 启动开发服务器：

```bash
npm run dev
```

浏览器打开 `http://localhost:3000`。

4. 本地检查：

```bash
npm test
npm run build
```

## Supabase 项目设置

本项目使用 Supabase Auth、Supabase Postgres、`@supabase/ssr`。前端只使用 publishable key，不需要 service role key，也不需要本地 Supabase CLI。

在 Supabase 控制台中确认：

1. Auth 的 Email 登录方式已启用。
2. 本地开发时，Site URL 可设置为 `http://localhost:3000`。
3. 如果开启邮箱验证，把 Redirect URL 加上 `http://localhost:3000/auth/callback`。
4. 为了最快完成手动 demo，也可以在 Auth 设置中临时关闭邮箱确认。

## 执行数据库 SQL

1. 打开 Supabase 控制台。
2. 进入 SQL Editor。
3. 打开本仓库的 `supabase/schema.sql`。
4. 复制全部 SQL 到 SQL Editor。
5. 点击 Run。

这份 SQL 会创建：

- `profiles` 用户资料表。
- `score_requests` 背书请求表。
- `app_gender`、`relationship_type`、`score_request_status` 三个枚举。
- RLS 策略。
- `create_score_request`、`respond_score_request`、`revoke_score_request`、`get_my_wallet`、`get_male_summary` 五个 RPC 函数。

## 必需环境变量

本地 `.env.local` 和 Vercel 都需要设置：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://ieiahvhgmjojvfpvvyho.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_PlYcLwMPkUVonP36NuN-0Q_57GDndc2
```

本 demo 不需要 `DATABASE_URL` 或 `DIRECT_URL` 才能运行，因为数据库结构通过 Supabase SQL Editor 手动执行。

## 手动测试流程

1. 打开首页，进入登录页。
2. 创建女生账号。
3. 完成 onboarding，性别选择“女生”。
4. 在另一个浏览器或无痕窗口创建男生账号。
5. 完成 onboarding，性别选择“男生”。
6. 回到女生账号，在仪表盘选择男生，发送 10 分背书请求。
7. 女生钱包可用额度应从 100 变为 90。
8. 回到男生账号，仪表盘应看到待确认请求。
9. 男生点击接受。
10. 男生总分应变为 10，支持人数应变为 1。
11. 回到女生账号，点击“撤回背书”。
12. 男生总分应变为 0，撤回次数应变为 1，女生可用额度仍为 90。

## 部署到 Vercel

1. 把代码推送到 GitHub。
2. 在 Vercel 新建项目并导入该仓库。
3. Framework Preset 选择 Next.js。
4. 在 Environment Variables 中添加：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
5. 部署后，把 Vercel 域名加入 Supabase Auth 的 Site URL 或 Redirect URLs，例如：
   - `https://你的域名.vercel.app`
   - `https://你的域名.vercel.app/auth/callback`
6. 重新部署或重启项目后访问线上地址。

## 已知限制

- 这是 demo，不做真实征信、实名、身份证、手机号、证据上传或投诉文本。
- 没有负面标签、惩罚分、节日积分、支付、后台管理或云同步。
- 男生公开页只展示汇总，不展示给分人列表。
- 分数变更依赖 Supabase RPC 和 RLS；不要在前端加入 service role key。
- 如果 Supabase Auth 开启邮箱确认，测试账号必须先完成邮件验证。
