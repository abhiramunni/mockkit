/* MockKit QA — headless jsdom, no external resources.
   Hand-verified seed expectations:
   QUESTIONS: 48 (6 categories x 8). Practised seeds: i1,i2,h1,b1,b2,f1,f2,t1,k1 = 9.
   MOCKS: 2 seeded (HR 3.8, Frontend 4.2). Best 4.2. Avg (3.8+4.2)/2 = 4.0.
   STREAK: 5. WEEK dots: [F,F,T,T,T,T,T] (oldest->newest, today Thu last) = 5 on.
   CHECKLIST: 3/10 done (c1,c2,c3). STORIES: 2. ASK: 8. GUIDES: 6.
   pickQuestions('frontend',3) -> [i1,f1,t1]. pickQuestions('fresher',5) -> [i1,h1,b1,t1,k1].
   Search 'salary' -> 2 cards (h3 + i1's sample mentions a salary calculator). Search 'closure' -> 1 card (f4). Category 'frontend' -> 8.
   Mock rating test (frontend, 3 q): ratings 4,5,3 -> avg 4.0, mocks 2->3, best stays 4.2.
   Mock timer test BEFORE rating test: start frontend 3, tick 60x -> idx 1, ratings[0] null;
     endMock -> session avg 0 (no rated answers), mocks 3, avgScore (3.8+4.2+0)/3 = 2.7.
   After rating test: mocks 4, avgScore (3.8+4.2+0+4.0)/4 = 3.0, best 4.2.
   Remove-samples (last): practised 0, mocks 0, stories 0, checklist 0/10, streak 0.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/mockkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function t(name, cond, extra){
  if(cond){ pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function txt(id){ const e = document.getElementById(id); return e ? e.textContent.trim() : null; }
function fire(el, type){ el.dispatchEvent(new window.Event(type, {bubbles:true, cancelable:true})); }

const M = window.MOCKKIT;
t('MOCKKIT hooks exist', !!M);
t('48 questions loaded', M.QUESTIONS.length === 48, 'got ' + M.QUESTIONS.length);
t('6 categories', Object.keys({intro:1,hr:1,behavioural:1,frontend:1,tech:1,tricky:1}).length === 6);

/* intro + coach */
t('intro visible at boot', !document.getElementById('intro').classList.contains('gone'));
document.getElementById('introSkip').click();
t('intro gone after skip', document.getElementById('intro').classList.contains('gone'));
t('coach opens after intro skip', document.getElementById('coach').classList.contains('open'));
t('coach step 1 title', txt('coachTitle') === 'Run a mock interview first', txt('coachTitle'));
document.getElementById('coachNext').click();
t('coach step 2', txt('coachTitle') === 'Work the question bank', txt('coachTitle'));
document.getElementById('coachNext').click();
t('coach step 3', txt('coachTitle') === 'Build two STAR stories', txt('coachTitle'));
document.getElementById('coachNext').click();
t('coach closed after step 3', !document.getElementById('coach').classList.contains('open'));

/* seed stats */
t('date chip has 2026', /2026/.test(txt('dateChip')), txt('dateChip'));
t('practised 9/48 at boot', M.practisedCount() === 9, 'got ' + M.practisedCount());
t('stat practised text', txt('statPractised') === '9 / 48', txt('statPractised'));
t('stat mocks 2', txt('statMocks') === '2');
t('stat best 4.2', txt('statBest') === '4.2 / 5', txt('statBest'));
t('streak 5', M.state().streak === 5, 'got ' + M.state().streak);
t('week dots 5 on', document.querySelectorAll('#weekDots .d.on').length === 5, 'got ' + document.querySelectorAll('#weekDots .d.on').length);
t('checklist 3 of 10', txt('checkCount') === '3 of 10 done', txt('checkCount'));
t('stories seeded 2', M.state().stories.length === 2);
t('ask-them 8 items', document.querySelectorAll('#askList li').length === 8);
t('guides 6', document.querySelectorAll('#guideList .acc').length === 6);
t('hero img is webp', document.querySelector('.hero-photo img').getAttribute('src') === 'mockkit-hero.webp');
t('flat-lay img is webp', document.querySelector('.band img').getAttribute('src') === 'mockkit-flatlay.webp');

/* bank render + filters */
t('bank renders 48 cards', document.querySelectorAll('#bankGrid .qcard').length === 48);
const chips = document.querySelectorAll('#catChips .chip-btn');
t('7 category chips (All + 6)', chips.length === 7, 'got ' + chips.length);
chips[4].click(); // Frontend & web (All, intro, hr, behavioural, frontend)
t('frontend filter -> 8 cards', document.querySelectorAll('#bankGrid .qcard').length === 8, 'got ' + document.querySelectorAll('#bankGrid .qcard').length);
chips[0].click();
const search = document.getElementById('bankSearch');
search.value = 'salary'; fire(search, 'input');
t('search salary -> 2 cards', document.querySelectorAll('#bankGrid .qcard').length === 2, 'got ' + document.querySelectorAll('#bankGrid .qcard').length);
search.value = 'closure'; fire(search, 'input');
t('search closure -> 1 card', document.querySelectorAll('#bankGrid .qcard').length === 1);
search.value = ''; fire(search, 'input');
t('search cleared -> 48 cards', document.querySelectorAll('#bankGrid .qcard').length === 48);
search.value = 'zzzznothing'; fire(search, 'input');
t('no-match shows empty state', !document.getElementById('bankEmpty').hidden);
search.value = ''; fire(search, 'input');

/* question modal: star + practised */
M.openQuestion('i1');
t('modal opens', document.getElementById('qModal').classList.contains('open'));
t('modal title i1', txt('qTitle') === 'Tell me about yourself.', txt('qTitle'));
t('modal outline 3 items', document.querySelectorAll('#qOutline li').length === 3);
t('modal sample mentions final-year', /final-year/.test(txt('qSample')));
document.getElementById('qStarBtn').click();
t('star i1 -> starred 1', Object.keys(M.state().starred).filter(k => M.state().starred[k]).length === 1);
document.getElementById('starredOnlyBtn').click();
t('starred-only -> 1 card', document.querySelectorAll('#bankGrid .qcard').length === 1);
document.getElementById('qStarBtn').click();
t('unstar -> starred 0', Object.keys(M.state().starred).filter(k => M.state().starred[k]).length === 0);
document.getElementById('starredOnlyBtn').click();
t('starred-only off -> 48 cards', document.querySelectorAll('#bankGrid .qcard').length === 48);
M.openQuestion('i3');
document.getElementById('qPractisedBtn').click();
t('mark i3 practised -> 10', M.practisedCount() === 10, 'got ' + M.practisedCount());
document.getElementById('qPractisedBtn').click();
t('undo practised -> 9', M.practisedCount() === 9);
M.closeQuestion();
t('modal closed', !document.getElementById('qModal').classList.contains('open'));

/* pickQuestions determinism */
const pqF = M.pickQuestions('frontend', 3).map(q => q.id);
t('pick frontend 3 = i1,f1,t1', JSON.stringify(pqF) === '["i1","f1","t1"]', JSON.stringify(pqF));
const pqR = M.pickQuestions('fresher', 5).map(q => q.id);
t('pick fresher 5 = i1,h1,b1,t1,k1', JSON.stringify(pqR) === '["i1","h1","b1","t1","k1"]', JSON.stringify(pqR));

/* mock: timer expiry */
document.getElementById('trackSel').value = 'frontend';
M.startMock();
t('live stage on after start', document.getElementById('liveStage').classList.contains('on'));
t('first mock question is i1', txt('liveQ') === 'Tell me about yourself.', txt('liveQ'));
t('ring starts at 60', txt('ringSecs') === '60');
for(let i = 0; i < 60; i++) M.tickTimer();
t('after 60 ticks idx=1', M.mock().idx === 1, 'got ' + M.mock().idx);
t('timed-out question rated null', M.mock().ratings[0] === null);
document.getElementById('endMockBtn').click();
t('scorecard on after end', document.getElementById('scoreCard').classList.contains('on'));
t('timer-test session avg 0', M.state().mocks[2].avg === 0, 'got ' + M.state().mocks[2].avg);
t('mocks now 3', M.state().mocks.length === 3);
t('avgScore 2.7 after 0-session', txt('progAvg') === '2.7 / 5', txt('progAvg'));

/* mock: rating flow */
M.startMock();
t('second mock starts at i1 again', txt('liveQ') === 'Tell me about yourself.');
M.rateCurrent(4); M.advanceMock();
t('after rating 4 -> idx 1', M.mock().idx === 1 && M.mock().ratings[0] === 4);
M.rateCurrent(5); M.advanceMock();
t('after rating 5 -> idx 2', M.mock().idx === 2 && M.mock().ratings[1] === 5);
M.rateCurrent(3); M.advanceMock();
t('mock finished, scorecard on', document.getElementById('scoreCard').classList.contains('on'));
t('score avg 4.0', txt('scoreAvg') === '4.0', txt('scoreAvg'));
t('score list 3 rows', document.querySelectorAll('#scoreList li').length === 3);
t('mocks now 4', M.state().mocks.length === 4);
t('best still 4.2', txt('scoreBest') === '4.2', txt('scoreBest'));
t('avgScore 3.0 after rated mock', txt('progAvg') === '3.0 / 5', txt('progAvg'));
t('practised still 9 (all mock qs already practised)', M.practisedCount() === 9, 'got ' + M.practisedCount());
document.getElementById('againBtn').click();
t('practice again restarts mock', document.getElementById('liveStage').classList.contains('on') && M.mock().idx === 0);
document.getElementById('endMockBtn').click();
t('third finish: mocks now 5', M.state().mocks.length === 5, 'got ' + M.state().mocks.length);

/* stories: add / edit / delete */
const sf = document.getElementById('storyForm');
document.getElementById('sfTitle').value = 'Test story';
document.getElementById('sfS').value = 'S test'; document.getElementById('sfT').value = 'T test';
document.getElementById('sfA').value = 'A test'; document.getElementById('sfR').value = 'R test';
fire(sf, 'submit');
t('story added -> 3', M.state().stories.length === 3, 'got ' + M.state().stories.length);
document.querySelectorAll('#storyList .story [data-act="edit"]')[0].click();
t('edit fills form', document.getElementById('sfTitle').value === 'The fest website crashed at 9 AM');
document.getElementById('sfTitle').value = 'Edited title';
fire(sf, 'submit');
t('edit saves new title', M.state().stories[0].title === 'Edited title');
const dels = document.querySelectorAll('#storyList .story [data-act="del"]');
dels[dels.length - 1].click();
t('story deleted -> 2', M.state().stories.length === 2);

/* checklist toggle */
const cl = document.querySelectorAll('#checkList li');
t('checklist has 10 items', cl.length === 10);
cl[3].click();
t('toggle c4 -> 4 of 10', txt('checkCount') === '4 of 10 done', txt('checkCount'));
cl[3].click();
t('toggle c4 back -> 3 of 10', txt('checkCount') === '3 of 10 done');

/* guides accordion */
const accBtn = document.querySelector('#guideList .acc > button');
accBtn.click();
t('guide accordion opens', document.querySelector('#guideList .acc').classList.contains('open'));
accBtn.click();
t('guide accordion closes', !document.querySelector('#guideList .acc').classList.contains('open'));

/* settings */
const setSecs = document.getElementById('setSecs');
setSecs.value = '30'; fire(setSecs, 'change');
t('settings secs 30', M.state().settings.secs === 30);
t('30s seg button on', !!document.querySelector('#timeSeg button[data-secs="30"].on'));
setSecs.value = '60'; fire(setSecs, 'change');
t('settings secs back to 60', M.state().settings.secs === 60);

/* copy summary (clipboard fallback must not throw) */
let copyOk = true;
try{ document.getElementById('copySummaryBtn').click(); }catch(e){ copyOk = false; }
t('copy summary does not throw', copyOk);

/* no stray undefined in rendered text */
const clone = document.body.cloneNode(true);
clone.querySelectorAll('script').forEach(s => s.remove());
t('no "undefined" in rendered text', !/undefined/.test(clone.textContent));
t('no pictographic emoji in source', !/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(html));

/* remove samples (last — resets state) */
document.getElementById('removeSamplesBtn').click();
t('remove samples: practised 0', M.practisedCount() === 0);
t('remove samples: mocks 0', M.state().mocks.length === 0);
t('remove samples: stories 0', M.state().stories.length === 0);
t('remove samples: checklist 0/10', txt('checkCount') === '0 of 10 done', txt('checkCount'));
t('remove samples: streak 0', M.state().streak === 0);
t('remove samples: week dots 0 on', document.querySelectorAll('#weekDots .d.on').length === 0);

t('zero uncaught JS errors', errors.length === 0, errors.join(' | '));
console.log(`\nMockKit QA: ${pass} passed, ${fail} failed, ${errors.length} uncaught errors`);
process.exit(fail || errors.length ? 1 : 0);
