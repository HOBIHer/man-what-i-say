# Goal: build MVP demo for “男生关系信誉分”

Build a working MVP demo in this repo. This is a demo, not a production credit/reporting system.

## Stack

Use:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth + Supabase Postgres
- @supabase/ssr
- Environment variables:
    NEXT_PUBLIC_SUPABASE_URL=https://ieiahvhgmjojvfpvvyho.supabase.co
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_PlYcLwMPkUVonP36NuN-0Q_57GDndc2

    Connection string
    postgresql://postgres:ljq15168442626@db.ieiahvhgmjojvfpvvyho.supabase.co:5432/postgres

    # Connect to Postgres via the shared transaction-mode pooler (IPv4-only)
    DATABASE_URL="postgresql://postgres.ieiahvhgmjojvfpvvyho:ljq15168442626@aws-1-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"

    # Connect to Postgres via the shared session-mode pooler (used for migrations)
    DIRECT_URL="postgresql://postgres.ieiahvhgmjojvfpvvyho:ljq15168442626@aws-1-us-east-1.pooler.supabase.com:5432/postgres"

Do not use Supabase secret key or service role key in frontend code.
Do not require local Supabase CLI.
Generate SQL that I can copy into Supabase SQL Editor.

## Product concept

This is a relationship reputation demo.

Core rule:

A female user has 100 lifetime trust points. She can give points to a male user, but the points only count after the male user accepts.

If she later revokes the endorsement:
- the male user's score goes down
- her own used points do not come back

There is no punishment score in this MVP.
There are no holiday points in this MVP.
There is no payment in this MVP.
There is no ID card, real-name display, phone number, complaint text, evidence upload, or negative label in this MVP.

## User roles

Every signed-in user must complete onboarding:
- display_name
- gender: "female" or "male"

A user can only have one profile.

Female users can:
- see their remaining lifetime points
- search/list male users
- create a score request for a male user
- see outgoing requests
- revoke accepted endorsements

Male users can:
- see their own score summary
- see pending score requests
- accept or decline pending score requests
- see accepted/revoked endorsement history involving them

Authenticated users can view a male public summary page, but not raw private records unless they are the giver or receiver.

## Score math

Each female user starts with 100 lifetime points.

Used points:
sum(points) where giver_id = current user and status in:
- pending
- accepted
- revoked

Available points:
100 - used points

Male total score:
sum(points) where receiver_id = male user and status = accepted

Supporter count:
count distinct giver_id where receiver_id = male user and status = accepted

Average accepted points:
male total score / supporter count

Revoked count:
count rows where receiver_id = male user and status = revoked

Pending requests do not count toward male score, but they reserve female points.
Declined requests do not count and do not reserve female points.
Revoked requests do not count toward male score, but still count as used female points.

## Database

Create `supabase/schema.sql`.

Use public schema.

Create enums:
- app_gender: female, male
- relationship_type: ambiguous, dating, long_term, cohabitation, marriage, other
- score_request_status: pending, accepted, declined, revoked

Create table: public.profiles
Fields:
- id uuid primary key references auth.users(id) on delete cascade
- display_name text not null
- gender app_gender not null
- created_at timestamptz default now()
- updated_at timestamptz default now()

Create table: public.score_requests
Fields:
- id uuid primary key default gen_random_uuid()
- giver_id uuid not null references public.profiles(id) on delete cascade
- receiver_id uuid not null references public.profiles(id) on delete cascade
- points integer not null check points between 1 and 100
- relationship_type relationship_type not null
- status score_request_status not null default 'pending'
- created_at timestamptz default now()
- responded_at timestamptz
- revoked_at timestamptz
- check giver_id <> receiver_id

Add useful indexes.

Enable RLS on both tables.

RLS:
- profiles:
  - authenticated users can select profiles
  - user can insert only their own profile
  - user can update only their own profile
- score_requests:
  - users can select rows only when they are giver or receiver
  - do not allow direct client insert/update/delete
  - all mutations should go through RPC functions

Create RPC functions:
1. create_score_request(p_receiver_id uuid, p_points integer, p_relationship_type relationship_type)
   - current user must exist in profiles
   - current user must be female
   - receiver must exist and be male
   - points must be 1..100
   - female must have enough available points
   - insert pending score request
   - return inserted row

2. respond_score_request(p_request_id uuid, p_accept boolean)
   - current user must be receiver
   - request must be pending
   - if accept: status accepted, responded_at now()
   - if decline: status declined, responded_at now()
   - return updated row

3. revoke_score_request(p_request_id uuid)
   - current user must be giver
   - request must be accepted
   - update status revoked, revoked_at now()
   - do not restore points
   - return updated row

4. get_my_wallet()
   - return total_points 100, used_points, available_points

5. get_male_summary(p_male_id uuid)
   - return male_id, display_name, total_score, supporter_count, average_points, revoked_count

Use security definer functions carefully. Set search_path = public. Validate auth.uid() inside functions.

## Pages

Implement these routes:

### `/`
Landing page.
Explain the product in one sentence，fancy and fashion landing page!:
“男人查，查男人”

Show buttons:
- Sign in
- Dashboard

### `/onboarding`
If signed in but no profile, show onboarding form:
- display_name
- gender selector
After save, redirect to dashboard.

### `/dashboard`
If no profile, redirect to onboarding.

For female:
- show wallet: 100 total, used, available
- show list/search of male users
- form to create score request:
  - male user
  - points
  - relationship type
- outgoing requests list:
  - pending
  - accepted
  - declined
  - revoked
- for accepted rows, show “撤回背书” button

For male:
- show personal score summary
- show pending requests with accept/decline buttons
- show accepted/revoked history involving him
- show shareable profile link `/m/[id]`

### `/m/[id]`
Male summary page for authenticated users:
- display name
- total score
- supporter count
- average accepted points
- revoked count
- simple explanation: “该分数来自双方确认过的关系背书。”

No raw giver identity list on this page.

## UX

Keep UI simple, clean, mobile-friendly.
Use Chinese copy.
Use cards, buttons, and clear empty states.
Show toast or inline success/error messages.
Handle loading states.
Show friendly errors for:
- not enough points
- wrong role
- request already not pending
- missing profile

## Code quality

Use typed Supabase clients from the starter if available.
Keep database calls in small reusable functions where reasonable.
Do not over-engineer.
Do not add payment, upload, admin panel, or real-name identity.

## README 

Update README.md with:
必须完全使用中文完成README
1. What this demo does
2. Local setup
3. Supabase project setup
4. How to run `supabase/schema.sql` in SQL Editor
5. Required env vars
6. How to test the female-to-male scoring flow
7. How to deploy to Vercel
8. Known limitations

## Acceptance criteria

Stop only when:
- `npm run build` passes
- README has setup instructions
- `supabase/schema.sql` exists
- user can complete this manual flow:

1. Create female account
2. Complete onboarding as female
3. Create male account in another browser/incognito
4. Complete onboarding as male
5. Female sends 10-point request to male
6. Female available points becomes 90
7. Male sees pending request
8. Male accepts
9. Male score becomes 10, supporter count becomes 1
10. Female revokes endorsement
11. Male score becomes 0, revoked count becomes 1
12. Female available points stays 90

If build fails, fix it.
If TypeScript errors occur, fix them.
If Supabase function usage is inconsistent, fix it.
Keep implementation minimal and demo-focused.