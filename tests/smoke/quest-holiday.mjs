/* Learners Quest 공휴일 제외 시나리오 (로컬 검사 전용, 실제 API는 부르지 않음)
 * 2027-01-01(공휴일) 오후로 시각을 고정하고 예시 루틴으로 열어, 편집 시트에서 켠 뒤 오늘 목록에서 빠지는지 본다.
 * smoke.mjs가 데스크톱·모바일에서 한 번씩 실행하고 화면을 test-results/screens/에 남긴다.
 */
const DAILY = [0, 1, 2, 3, 4, 5, 6];
const routine = (id, title, emoji, category, days, xp) => ({ id, title, emoji, category, days, start: '', end: '', from: '2026-12-14', until: '', xp, minutes: 10, active: true });
const ROUTINES = [
  routine('work', '업무 일지 쓰기', '📝', 'work', [1, 2, 3, 4, 5], 10),
  routine('water', '물 2L 마시기', '💧', 'life', DAILY, 5),
  routine('read', '독서 20분', '📚', 'study', [1, 3, 5], 10),
];
const LOGS = [];
for (let t = Date.UTC(2026, 11, 14); t < Date.UTC(2027, 0, 1); t += 864e5) {
  const d = new Date(t), day = d.toISOString().slice(0, 10);
  for (const r of ROUTINES) if (r.days.includes(d.getUTCDay())) LOGS.push({ log_id: `${day}-${r.id}`, log_date: day, routine_id: r.id, title: r.title, category: r.category, kind: 'routine', xp: r.xp, minutes: r.minutes, note: '', created_at: `${day}T05:00:00Z` });
}

export async function questHoliday(ctx, tab, base, shot) {
  const problems = [];
  const check = (ok, detail) => { if (!ok) problems.push({ kind: '공휴일 제외', detail }); };
  let saved = null;
  tab.on('pageerror', (e) => problems.push({ kind: 'JS 예외', detail: e.message }));
  await ctx.route(/hote\.app\.n8n\.cloud/, (r) => {
    const body = r.request().postData() || '';
    const field = (k) => (body.match(new RegExp(`name="${k}"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--`)) || [])[1];
    const json = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
    if (/\/quest$/.test(r.request().url()) && field('action') === 'load') return json({ ok: true, name: '예시', isOwner: false, config: { routines: ROUTINES, profile: {}, retros: {} }, logs: LOGS });
    if (field('action') === 'config_save') { const p = JSON.parse(field('payload') || '{}'); if (p.key === 'routines') saved = p.value; return json({ ok: true }); }
    return json({ ok: false, error: 'smoke-test' });
  });
  await tab.clock.install({ time: new Date('2027-01-01T14:00:00+09:00') });
  await tab.addInitScript(() => { localStorage.setItem('dl_quest_token', 'smoke'); localStorage.setItem('dl_quest_name', '예시'); localStorage.setItem('dl_quest_season_seen_2026-12', '1'); }); // 지난달 시즌 결산 창은 이 시나리오와 무관해 이미 본 것으로 둔다
  await tab.goto(`${base}/quest/`, { waitUntil: 'load', timeout: 45000 });
  const text = (sel) => tab.locator(sel).innerText();
  const open = (name) => tab.locator(`[role=tab][data-tab="${name}"]:visible`).first().click();
  const noOverflow = async (where) => check(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${where}: 가로로 넘침`);

  await tab.waitForSelector('#questList', { state: 'visible', timeout: 10000 });
  check((await text('#questList')).includes('업무 일지'), '켜기 전에는 공휴일에도 오늘 목록에 있어야 함');
  await open('routines');
  await tab.locator('[data-edit="work"]').click();
  await tab.locator('#rfHoliday').scrollIntoViewIfNeeded();
  check(!(await tab.locator('#rfHoliday').isChecked()), '기존 루틴은 꺼진 상태로 열려야 함');
  await tab.locator('#rfHoliday').check();
  check(await tab.evaluate(() => { const s = document.getElementById('routineSheet'); return s.scrollWidth <= s.clientWidth + 1; }), '편집 시트: 가로로 넘침');
  await tab.clock.runFor(500);
  await tab.screenshot({ path: shot('edit') });
  await tab.locator('#routineForm button[type=submit]').click();
  await tab.clock.runFor(4000);
  check(JSON.stringify(saved?.find((r) => r.id === 'work')?.holidayOff) === '[{"from":"2027-01-01","to":""}]', `저장된 값: ${JSON.stringify(saved?.find((r) => r.id === 'work')?.holidayOff)}`);
  check(!!saved && saved.filter((r) => 'holidayOff' in r).length === 1, '다른 루틴에는 아무 값도 남기지 않아야 함');
  check((await text('#routineList')).includes('공휴일 제외'), '루틴 목록에 표시가 없음');
  await noOverflow('루틴 목록');
  await tab.screenshot({ path: shot('routines') });
  await open('today');
  await tab.clock.runFor(1000);
  const list = await text('#questList'), head = await text('#questProgress');
  check(!list.includes('업무 일지') && list.includes('물 2L') && list.includes('독서'), `오늘 목록: ${list.replace(/\s+/g, ' ')}`);
  check(head.includes('새해 첫날') && head.includes('업무 일지'), `오늘 안내: ${head.replace(/\s+/g, ' ')}`);
  await noOverflow('오늘의 퀘스트');
  await tab.locator('#questProgress').scrollIntoViewIfNeeded();
  await tab.screenshot({ path: shot('today') });
  return problems;
}
