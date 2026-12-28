// Database contoh, server kecil pengganti Supabase, dan peramban untuk uji.js.
const http = require('http'), fs = require('fs'), path = require('path'), { Client, Pool } = require('pg'), { chromium } = require('playwright');
const AKAR = path.join(__dirname, '..'), PG = process.env.PG || 'postgres://postgres:postgres@127.0.0.1:5432/postgres', NAMA_DB = process.env.NAMA_DB || 'kbe_uji';
const HARI_INI = '2026-12-10T09:00:00+07:00', pustaka = f => fs.readFileSync(path.join(__dirname, 'node_modules', f), 'utf8');
let pool, server, browser, asal;

exports.siapkanDatabase = async () => {
  const c = new Client({ connectionString: PG }); await c.connect();
  await c.query(`drop database if exists ${NAMA_DB} with (force)`); await c.query('create database ' + NAMA_DB);
  for (const r of ['anon', 'authenticated', 'service_role']) await c.query(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${r}') then create role ${r} nologin; end if; end $$`);
  await c.end();
  const u = new URL(PG); u.pathname = '/' + NAMA_DB;
  pool = new Pool({ connectionString: u.href, max: 8 });
  // bagian Supabase yang dipakai skrip
  await pool.query(`create schema extensions; grant usage on schema extensions, public to anon, authenticated, service_role;
    create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint); create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text)`);
};
exports.jalankanSql = async f => { const c = await pool.connect(); try { await c.query(fs.readFileSync(path.join(__dirname, f), 'utf8')); } finally { c.release(true); } };
exports.q = async (s, a) => (await pool.query(s, a)).rows;

/** Memanggil fungsi database seperti aplikasi: sebagai anon, atau peran lain bila disebut. */
const rpc = exports.rpc = async (fn, a = {}, peran = 'anon') => {
  const c = await pool.connect();
  try {
    await c.query('begin'); await c.query('set local role ' + peran); await c.query("set local statement_timeout = '3s'");
    const k = Object.keys(a), f = (await c.query("select proargnames n, array(select format_type(z, null) from unnest(proargtypes::oid[]) z) t from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [fn]))
      .rows.find(x => k.every(z => (x.n || []).includes(z)));
    if (!f) throw new Error('Could not find the function public.' + fn);
    const tipe = z => f.t[f.n.indexOf(z)];
    const x = await c.query(`select public.${fn}(${k.map((z, i) => `${z} => $${i + 1}::${tipe(z)}`).join(',')}) as r`, k.map(z => (a[z] != null && /json/.test(tipe(z)) ? JSON.stringify(a[z]) : a[z])));
    await c.query('commit');
    return x.rows[0].r;
  } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
};

exports.nyalakan = async () => {
  const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/json' };
  server = http.createServer((q, r) => {
    const p = path.join(AKAR, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'));
    fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[p.split('.').pop()] || 'text/plain' }); r.end(e ? '' : d); });
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  asal = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch();
};
exports.matikan = async () => { if (browser) await browser.close(); if (server) server.close(); if (pool) await pool.end(); };

/** Membuka aplikasi di layar HP 360 piksel. Semua alamat luar ditutup; Supabase dijawab database contoh. galat = kesalahan di halaman. */
exports.buka = async (peran, user, sandi, jam = HARI_INI) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', timezoneId: 'Asia/Jakarta', locale: 'id-ID', acceptDownloads: true, reducedMotion: 'reduce' });
  await ctx.clock.install({ time: new Date(jam) });
  ctx.setDefaultTimeout(15000);
  const p = await ctx.newPage(), galat = [];
  p.on('pageerror', e => galat.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) galat.push(m.text()); });
  await p.addInitScript(() => { window.jumlahKunciLayar = 0; const w = { request: async () => { window.jumlahKunciLayar++; return { released: false, release: async function () { this.released = true; } }; } }; Object.defineProperty(navigator, 'wakeLock', { value: w }); });
  await p.route('**/*', async r => {
    const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (u.startsWith(asal)) return r.continue();
    if (/supabase/.test(u) && /cdn/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: pustaka('@supabase/supabase-js/dist/umd/supabase.js') });
    if (/xlsx/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: pustaka('xlsx/dist/xlsx.full.min.js') });
    const m = u.match(/\/rest\/v1\/rpc\/(\w+)/);
    if (!m) return r.abort();
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    const [status, isi] = await rpc(m[1], JSON.parse(r.request().postData() || '{}')).then(x => [200, x], e => [400, { message: e.message, code: e.code }]);
    return r.fulfill({ status: status, headers: H, contentType: 'application/json', body: JSON.stringify(isi === undefined ? null : isi) }).catch(() => {});
  });
  await p.goto(asal);
  await p.click(`#segRole button[data-role="${peran}"]`); await p.fill('#inUser', user); await p.fill('#inPass', sandi); await p.click('#btnLogin');
  await p.waitForSelector('#vApp:not([hidden])'); await p.waitForSelector('#main > *');
  return { p: p, galat: galat, tutup: () => ctx.close() };
};
