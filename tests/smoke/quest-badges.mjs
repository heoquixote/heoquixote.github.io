/* Learners Quest 고난도 업적 시나리오 (로컬 검사 전용, 실제 API는 부르지 않음)
 * 특정 사람의 루틴 id가 없는 예시 계정으로, 각 조건의 바로 앞과 달성 순간, 그 뒤에도 유지되는지를 본다.
 * smoke.mjs가 데스크톱·모바일에서 한 번씩 실행하고 화면을 test-results/screens/에 남긴다.
 */
const DAILY = [0, 1, 2, 3, 4, 5, 6];
const CATS = ['study', 'health', 'work', 'teach', 'life'];
const routine = (id, title, emoji, category, xp) => ({ id, title, emoji, category, days: DAILY, start: '', end: '', from: '2026-11-01', until: '', xp, minutes: 10, active: true });
export const ROUTINES = [routine('read', '독서 20분', '📚', 'study', 100), routine('stretch', '스트레칭', '🤸', 'health', 10)];
const range = (from, to) => { const out = []; for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) out.push(new Date(t).toISOString().slice(0, 10)); return out; };
const log = (day, r) => ({ log_id: `${day}-${r.id}`, log_date: day, routine_id: r.id, title: r.title, category: r.category, kind: 'routine', xp: r.xp, minutes: 10, note: '', created_at: `${day}T05:00:00Z` });
const extra = (day, category, xp) => ({ log_id: `${day}-x-${category}`, log_date: day, routine_id: '', title: '예시 활동', category, kind: 'adhoc', xp, minutes: 30, note: '', created_at: `${day}T06:00:00Z` });
const retros = (...months) => Object.fromEntries(months.map((m) => [m, { rating: 3, answers: {}, firstSaved: `${m}-28` }]));
const customBosses = Object.fromEntries(range('2026-11-02', '2027-04-26').filter((d) => new Date(d).getUTCDay() === 1).map((d) => [d, { type: 'xp', target: 1 }]));

// 스트레칭을 놓친 날 사이가 정확히 29일이 되게 한다. 독서는 어제까지 99일 연속
const MISS = ['2026-11-01', '2026-12-01', '2026-12-31', '2027-01-30'];
const before = [
  ...range('2026-11-01', '2027-02-07').flatMap((d) => [log(d, ROUTINES[0]), ...(MISS.includes(d) ? [] : [log(d, ROUTINES[1])])]),
  ...range('2027-01-04', '2027-01-08').map((d) => extra(d, 'life', 199)), // 5일, 995 XP
  ...range('2027-01-04', '2027-01-07').map((d) => extra(d, 'work', 10)), // 4일
];
const after = [
  ...before, log('2027-02-08', ROUTINES[0]), log('2026-12-31', ROUTINES[1]),
  ...range('2027-01-11', '2027-01-15').flatMap((d) => CATS.map((c) => extra(d, c, 200))),
];
export const STAGES = [
  { name: '달성 직전', now: '2027-02-08T21:00:00+09:00', profile: { job: { line: 'study', d1: '2026-12-01' } }, retros: retros('2026-11', '2027-01'), logs: before,
    expect: { '백일의 약속': '99 / 100회', '맨몸의 러너': '29 / 30일', '마스터의 품격': true, '오각형 러너': '1 / 5종', '만능 모험가': '1 / 5종', '반년의 회고록': '1 / 6개월', '전직의 정점': '1 / 3차' } },
  { name: '달성한 날', now: '2027-02-08T21:00:00+09:00', profile: { job: { line: 'study', d1: '2026-12-01', path: 'A', d2: '2027-01-10', d3: '2027-02-08' }, bosses: customBosses }, retros: retros('2026-11', '2026-12', '2027-01'), logs: after,
    expect: { '백일의 약속': true, '맨몸의 러너': true, '연승 사냥꾼': '0 / 6주', '마스터의 품격': true, '오각형 러너': true, '만능 모험가': true, '반년의 회고록': '3 / 6개월', '전직의 정점': true } },
  { name: '석 달 쉰 뒤', now: '2027-05-02T21:00:00+09:00', profile: { job: { line: 'study', d1: '2026-12-01', path: 'A', d2: '2027-01-10', d3: '2027-02-08' } }, retros: retros('2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04'), logs: after,
    expect: { '백일의 약속': true, '맨몸의 러너': true, '마스터의 품격': true, '오각형 러너': true, '만능 모험가': true, '반년의 회고록': true, '전직의 정점': true } },
  { name: '기록 없는 새 계정', now: '2027-05-02T21:00:00+09:00', profile: {}, retros: {}, logs: [],
    expect: { '백일의 약속': '0 / 100회', '맨몸의 러너': '0 / 30일', '연승 사냥꾼': '0 / 6주', '마스터의 품격': '0 / 3시즌', '오각형 러너': '0 / 5종', '만능 모험가': '0 / 5종', '반년의 회고록': '0 / 6개월', '전직의 정점': '0 / 3차' } },
];
// 기존 22개는 이름과 순서가 그대로여야 한다
export const BASE_BADGES = ['첫 발걸음', '퍼펙트 데이', '불타는 일주일', '부엉이의 친구', '물개', 'WOD 정복자', '11월의 교단', '프로 직장인', '모험가', '100시간의 법칙', '레벨 5', '데이터 러너', '보스 슬레이어', '보스 헌터', '보스 도감', '수호자', '나에게 주는 선물', '다시 일어선 러너', '회고하는 러너', 'S급 회고', '파티 플레이', '찰떡 파티'];
const HARD = Object.keys(STAGES[3].expect);

export async function questBadges(ctx, tab, base, shot) {
  const problems = [], first = STAGES[0];
  const check = (ok, detail) => { if (!ok) problems.push({ kind: '고난도 업적', detail }); };
  tab.on('pageerror', (e) => problems.push({ kind: 'JS 예외', detail: e.message }));
  await ctx.route(/hote\.app\.n8n\.cloud/, (r) => {
    const json = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
    if (/\/quest$/.test(r.request().url()) && /name="action"\r\n\r\nload\r\n/.test(r.request().postData() || '')) return json({ ok: true, name: '예시', isOwner: false, config: { routines: ROUTINES, profile: first.profile, retros: first.retros }, logs: first.logs });
    return json({ ok: false, error: 'smoke-test' });
  });
  await tab.clock.install({ time: new Date(first.now) });
  await tab.addInitScript(() => { localStorage.setItem('dl_quest_token', 'smoke'); localStorage.setItem('dl_quest_name', '예시'); for (const m of ['2027-01', '2027-04']) localStorage.setItem(`dl_quest_season_seen_${m}`, '1'); }); // 시즌 결산 창은 이 시나리오와 무관하다
  await tab.goto(`${base}/quest/#stats`, { waitUntil: 'load', timeout: 45000 });
  await tab.waitForSelector('#badges .badge', { state: 'visible', timeout: 10000 });
  await tab.clock.runFor(4000);

  const read = () => tab.evaluate(() => ({
    count: document.getElementById('badgeCount').textContent,
    cards: [...document.querySelectorAll('#badges .badge')].map((b) => ({ name: b.querySelector('.n').textContent, on: b.classList.contains('on'), now: b.querySelector('.h b')?.textContent || '' })),
    bossRun: window.__quest.computeAll().bosses.reduce((a, b) => { if (b.custom || (!b.defeated && !b.over)) return a; a.run = b.defeated ? a.run + 1 : 0; a.best = Math.max(a.best, a.run); return a; }, { run: 0, best: 0 }).best,
    overflow: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('#badges .badge')].some((b) => b.scrollWidth > b.clientWidth + 1),
  }));
  for (const s of STAGES) {
    if (s !== first) {
      await tab.clock.setSystemTime(new Date(s.now));
      await tab.evaluate((d) => { Object.assign(window.__quest.state, d); window.__quest.renderAll(); }, { logs: s.logs, profile: s.profile, retros: s.retros });
    }
    const got = await read();
    check(got.cards.map((c) => c.name).join() === [...BASE_BADGES, ...HARD].join(), `${s.name}: 업적 목록이 다름 (${got.cards.map((c) => c.name).join(', ')})`);
    check(got.count === `${got.cards.filter((c) => c.on).length} / ${BASE_BADGES.length + HARD.length}`, `${s.name}: 개수 표시 ${got.count}`);
    for (const [name, want] of Object.entries({ '연승 사냥꾼': got.bossRun >= 6 ? true : `${got.bossRun} / 6주`, ...s.expect })) {
      const c = got.cards.find((x) => x.name === name);
      check(c && (want === true ? c.on && !c.now : !c.on && c.now.endsWith(` ${want}`)), `${s.name}: ${name} 기대 ${want === true ? '달성' : want}, 실제 ${c?.on ? '달성' : c?.now}`);
    }
    check(!got.overflow, `${s.name}: 가로로 넘침`);
    if (s === first) {
      await tab.locator('#badges').scrollIntoViewIfNeeded();
      await tab.locator('.panel:has(#badges)').screenshot({ path: shot('panel') });
      await tab.locator('.badges-sep').evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 140));
      await tab.screenshot({ path: shot('hard') });
    }
  }
  return problems;
}
