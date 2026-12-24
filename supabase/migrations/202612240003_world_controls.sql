-- Add explicit simulation speed and pause controls. Pausing is an owner action;
-- the worker continues its heartbeat but does not advance world time until resumed.
alter table public.worlds alter column controls set default
  '{"sun":0.68,"cloud":0.25,"rain":0.32,"wind":0.16,"snow":0,"speed":1,"paused":false}'::jsonb;
update public.worlds set controls=controls||'{"speed":1,"paused":false}'::jsonb
where not (controls ? 'speed') or not (controls ? 'paused');
