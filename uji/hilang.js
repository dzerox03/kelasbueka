// Mencari fungsi yang ada di main tetapi hilang di cabang ini.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const AKAR = path.join(__dirname, '..'), git = (...a) => execFileSync('git', a, { cwd: AKAR, encoding: 'utf8', maxBuffer: 1e9 });
const dasar = process.env.DASAR || git('merge-base', 'HEAD', 'origin/main').trim();

const nama = (berkas, isi) => berkas.endsWith('.sql')
  ? [...isi.matchAll(/create or replace function public\.(\w+)/g)].map(m => 'sql ' + m[1])
  : [...isi.matchAll(/^(?:async )?function (\w+)|^(?:const|let) (\w+) *= *(?:async *)?(?:\([^)]*\)|\w+) *=>/gm)].map(m => m[1] || m[2])
    .concat([...isi.matchAll(/^  (?:async )?(\w+)(?:\([^)]*\) *\{|: *(?:async *)?(?:\([^)]*\)|\w+) *=>)/gm)].map(m => m[1]).filter(n => !/^(if|for|while|switch|catch|function)$/.test(n)).map(n => 'act ' + n));
const pakai = f => /^[\w-]+\.(js|html)$/.test(f) || f === 'database/kelas-bu-eka.sql';
const lama = new Set(git('ls-tree', '-r', '--name-only', dasar).split('\n').filter(pakai).flatMap(f => nama(f, git('show', dasar + ':' + f))));
const baru = new Set(git('ls-files', '-co', '--exclude-standard').split('\n').filter(f => pakai(f) && fs.existsSync(path.join(AKAR, f))).flatMap(f => nama(f, fs.readFileSync(path.join(AKAR, f), 'utf8'))));
const sengaja = new Set([...git('log', '--format=%B', dasar + '..HEAD').matchAll(/^Dihapus: *(.+)$/gm)].flatMap(m => m[1].split(/[, ]+/)));
const hilang = [...lama].filter(n => !baru.has(n) && !sengaja.has(n.split(' ').pop()));
if (hilang.length) {
  console.error('Hilang dibanding main:\n  ' + hilang.join('\n  ') + '\nBila sengaja, tulis di pesan commit: Dihapus: ' + hilang.map(n => n.split(' ').pop()).join(', '));
  process.exit(1);
}
console.log(`Tidak ada fungsi yang hilang (${lama.size} diperiksa).`);
