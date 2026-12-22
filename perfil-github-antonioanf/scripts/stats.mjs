// Gera stats.svg e streak.svg com dados reais do GitHub (roda no GitHub Actions).
// Sem token, usa dados de exemplo (só para pré-visualizar).
import fs from "node:fs";

const USER = "antonioanf";
const OUT = new URL("../assets/", import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const C = { bg: "#070b14", card: "#0a1120", border: "#13233f", blue: "#2563eb", light: "#60a5fa", dark: "#1e3a8a", text: "#e2e8f0", muted: "#64748b" };
const LEVELS = ["#0d1626", "#1e3a8a", "#2563eb", "#60a5fa", "#bfdbfe"];
const FONT = `ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, Consolas, monospace`;
const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

async function dados() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) return exemplo();
  const query = `query($login:String!){ user(login:$login){
    contributionsCollection{ totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
    repositories(first:100, ownerAffiliations:OWNER, isFork:false){ totalCount nodes{ stargazerCount
      languages(first:10, orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name } } } } } } }`;
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST", headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: USER } }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(JSON.stringify(j.errors || j));
  const u = j.data.user, cc = u.contributionsCollection;
  const langs = {};
  let stars = 0;
  for (const repo of u.repositories.nodes) {
    stars += repo.stargazerCount;
    for (const e of repo.languages.edges) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
  }
  return {
    commits: cc.totalCommitContributions, prs: cc.totalPullRequestContributions, issues: cc.totalIssueContributions,
    stars, repos: u.repositories.totalCount, langs,
    total: cc.contributionCalendar.totalContributions,
    days: cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, n: d.contributionCount })),
  };
}

function exemplo() {
  console.warn("⚠ Sem GH_TOKEN: usando dados de EXEMPLO (só para pré-visualizar).");
  const days = [], hoje = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(hoje); d.setDate(d.getDate() - i);
    const n = Math.random() < 0.45 ? 0 : Math.floor(Math.random() * 9);
    days.push({ date: d.toISOString().slice(0, 10), n });
  }
  return { commits: 412, prs: 18, issues: 9, stars: 14, repos: 21, langs: { TypeScript: 52, JavaScript: 21, CSS: 13, HTML: 8, Python: 6 }, total: days.reduce((a, d) => a + d.n, 0), days };
}

const frame = (w, h, body, css = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${FONT}">
<defs><radialGradient id="glow" cx="20%" cy="0%" r="90%"><stop offset="0" stop-color="${C.blue}" stop-opacity=".16"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient></defs>
<style>.t{fill:${C.text}} .m{fill:${C.muted}} .b{fill:${C.light}}
@keyframes pop{0%{opacity:0;transform:scale(.3)}100%{opacity:1;transform:scale(1)}}
@keyframes grow{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}
@keyframes fade{to{opacity:1}} ${css}</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${C.bg}" stroke="${C.border}"/>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="url(#glow)"/>${body}</svg>`;
const heading = (x, y, t) => `<rect x="${x}" y="${y - 11}" width="10" height="10" rx="2" fill="${C.blue}"/><text x="${x + 18}" y="${y - 1}" font-size="15" font-weight="700" class="t">${t}</text>`;
const fmt = (n) => n.toLocaleString("pt-BR");

function sequencias(days) {
  let atual = 0, maior = 0, run = 0, iniMaior = null, fimMaior = null, ini = null;
  for (const d of days) {
    if (d.n > 0) { if (!run) ini = d.date; run++; if (run > maior) { maior = run; iniMaior = ini; fimMaior = d.date; } } else run = 0;
  }
  const rev = [...days].reverse();
  let k = rev[0] && rev[0].n === 0 ? 1 : 0; // hoje sem contribuição não quebra a sequência
  for (; k < rev.length && rev[k].n > 0; k++) atual++;
  return { atual, maior, iniMaior, fimMaior };
}
const dataCurta = (s) => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : "-";

const d = await dados();

// ---------- stats.svg: barras + linguagens ----------
{
  const W = 840, H = 270;
  const bars = [["commits", d.commits], ["PRs", d.prs], ["issues", d.issues], ["stars", d.stars], ["repos", d.repos]];
  const max = Math.max(...bars.map((b) => b[1]), 1);
  let body = heading(32, 40, "stats");
  const baseY = 220, maxH = 140, bw = 52, step = 82;
  bars.forEach(([label, v], i) => {
    const x = 40 + i * step, blocks = Math.max(1, Math.round((v / max) * 14)), bh = maxH / 14;
    let g = "";
    for (let k = 0; k < blocks; k++) g += `<rect x="${x}" y="${baseY - (k + 1) * bh}" width="${bw}" height="${bh - 2}" rx="2" fill="${k === blocks - 1 ? C.light : k > blocks * 0.6 ? C.blue : C.dark}"/>`;
    body += `<g style="animation:grow .9s ${(0.1 + i * 0.12).toFixed(2)}s ease both;transform-box:fill-box;transform-origin:bottom">${g}</g>
<text x="${x + bw / 2}" y="${baseY - blocks * bh - 8}" font-size="13" font-weight="700" class="t" text-anchor="middle" style="opacity:0;animation:fade .4s ${(0.8 + i * 0.12).toFixed(2)}s forwards">${fmt(v)}</text>
<text x="${x + bw / 2}" y="${baseY + 20}" font-size="11" class="m" text-anchor="middle">${label}</text>`;
  });
  // linguagens (waffle 10x10)
  const tot = Object.values(d.langs).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(d.langs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const cores = [C.blue, C.light, "#93c5fd", C.dark, "#bfdbfe"];
  let cells = [], acc = 0;
  top.forEach(([, v], i) => { const n = Math.round((v / tot) * 100); for (let k = 0; k < n && cells.length < 100; k++) cells.push(cores[i]); acc += n; });
  while (cells.length < 100) cells.push(C.card);
  const lx = 470;
  body += `<rect x="${lx - 10}" y="18" width="1" height="230" fill="${C.border}"/>` + heading(lx + 10, 40, "languages");
  cells.forEach((c, i) => {
    const x = lx + 14 + (i % 10) * 15, y = 62 + Math.floor(i / 10) * 15;
    body += `<rect x="${x}" y="${y}" width="12" height="12" rx="2" fill="${c}" style="opacity:0;animation:pop .3s ${(0.2 + i * 0.012).toFixed(3)}s forwards;transform-box:fill-box;transform-origin:center"/>`;
  });
  top.forEach(([n, v], i) => {
    const y = 78 + i * 26;
    body += `<rect x="${lx + 186}" y="${y - 9}" width="10" height="10" rx="2" fill="${cores[i]}"/><text x="${lx + 202}" y="${y}" font-size="12" class="t">${n}</text><text x="${W - 32}" y="${y}" font-size="11" class="m" text-anchor="end">${((v / tot) * 100).toFixed(1)}%</text>`;
  });
  fs.writeFileSync(`${OUT}/stats.svg`, frame(W, H, body));
}

// ---------- streak.svg: calendário + sequências ----------
{
  const W = 840, cell = 9, gap = 2, x0 = 70, y0 = 78;
  const first = new Date(d.days[0].date + "T00:00:00Z").getUTCDay();
  const padded = Array(first).fill(null).concat(d.days);
  const weeks = Math.ceil(padded.length / 7);
  const maxN = Math.max(...d.days.map((x) => x.n), 1);
  const lvl = (n) => (n === 0 ? 0 : Math.min(4, 1 + Math.floor((n / maxN) * 3.999)));
  let body = heading(32, 40, "streak"), lastMonth = -1;
  padded.forEach((day, i) => {
    if (!day) return;
    const w = Math.floor(i / 7), r = i % 7, x = x0 + w * (cell + gap), y = y0 + r * (cell + gap);
    const m = +day.date.slice(5, 7) - 1;
    if (r === 0 && m !== lastMonth) { lastMonth = m; if (w >= 2) body += `<text x="${x}" y="${y0 - 10}" font-size="10" class="m">${MESES[m]}</text>`; }
    body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${LEVELS[lvl(day.n)]}" style="opacity:0;animation:pop .35s ${(w * 0.025).toFixed(3)}s forwards;transform-box:fill-box;transform-origin:center"><title>${day.date}: ${day.n}</title></rect>`;
  });
  ["Seg", "Qua", "Sex"].forEach((t, k) => body += `<text x="32" y="${y0 + (1 + k * 2) * (cell + gap) + 9}" font-size="10" class="m">${t}</text>`);
  const s = sequencias(d.days), rx = x0 + weeks * (cell + gap) + 22;
  const H = y0 + 7 * (cell + gap) + 46;
  body += `<g style="opacity:0;animation:fade .6s 1.2s forwards">
<text x="${rx}" y="${y0 + 8}" font-size="20" font-weight="700" class="b">${fmt(d.total)}</text>
<text x="${rx}" y="${y0 + 24}" font-size="10" class="m">contribuições no ano</text>
<text x="${rx}" y="${y0 + 52}" font-size="16" font-weight="700" class="t">${s.atual} ${s.atual === 1 ? 'dia' : 'dias'}</text>
<text x="${rx}" y="${y0 + 66}" font-size="10" class="m">sequência atual</text>
<text x="${rx}" y="${y0 + 92}" font-size="16" font-weight="700" class="t">${s.maior} ${s.maior === 1 ? 'dia' : 'dias'}</text>
<text x="${rx}" y="${y0 + 106}" font-size="10" class="m">maior · ${dataCurta(s.iniMaior)}–${dataCurta(s.fimMaior)}</text></g>
<g transform="translate(${x0},${H - 22})"><text x="0" y="0" font-size="10" class="m">menos</text>${LEVELS.map((c, k) => `<rect x="${42 + k * 14}" y="-9" width="10" height="10" rx="2" fill="${c}"/>`).join("")}<text x="${42 + 5 * 14 + 4}" y="0" font-size="10" class="m">mais</text></g>`;
  fs.writeFileSync(`${OUT}/streak.svg`, frame(W, H, body));
}
console.log("stats.svg e streak.svg gerados.");
