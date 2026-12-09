/* ============================================================
   story.js — 2.0 第一人称潜水任务
   观察产卵 → 种珊瑚 → 清理海底垃圾 → 公益纪念证书
   ============================================================ */

const STORY_DEFAULT = {
  briefed: false,
  acts: { observe: false, plant: false, clean: false },
  planted: 0,
  trash: 0,
  certificate: false,
  view: 'hub'
};

function ensureStory() {
  if (!State.story || typeof State.story !== 'object') State.story = JSON.parse(JSON.stringify(STORY_DEFAULT));
  const s = State.story;
  if (!s.acts || typeof s.acts !== 'object') s.acts = { observe: false, plant: false, clean: false };
  ['observe', 'plant', 'clean'].forEach(k => { if (typeof s.acts[k] !== 'boolean') s.acts[k] = false; });
  if (typeof s.planted !== 'number') s.planted = 0;
  if (typeof s.trash !== 'number') s.trash = 0;
  if (typeof s.briefed !== 'boolean') s.briefed = false;
  if (typeof s.certificate !== 'boolean') s.certificate = false;
  if (!s.view) s.view = 'hub';
  // 老存档里已经守到过大产卵的，直接算完成第一项
  if (State.modules && State.modules.lab) s.acts.observe = true;
}

function storyAllDone() {
  ensureStory();
  return State.story.acts.observe && State.story.acts.plant && State.story.acts.clean;
}

function markStoryObserve() {
  ensureStory();
  if (!State.story.acts.observe) {
    State.story.acts.observe = true;
    saveState();
  }
}

/* ---------------- 潜点主页 ---------------- */
function renderDive() {
  const host = $('#diveBody');
  if (!host) return;
  ensureStory();
  if (State.story.view === 'plant') return renderPlantGame(host);
  if (State.story.view === 'clean') return renderCleanGame(host);

  const acts = State.story.acts;
  const doneCount = ['observe', 'plant', 'clean'].filter(k => acts[k]).length;
  const depth = doneCount * 6;
  const missions = [
    {
      id: 'observe',
      no: '01',
      img: 'var(--img-acropora)',
      title: pick('观察一次大产卵', 'Witness a mass spawn'),
      desc: pick('调四个条件，守到整片礁区在同一晚产卵。先看懂，再动手。', 'Set the four conditions and wait for the whole reef to spawn on one night. Understand first, then act.'),
      cta: acts.observe ? pick('再观察一次', 'Observe again') : pick('下潜观察', 'Dive and observe')
    },
    {
      id: 'plant',
      no: '02',
      img: 'var(--img-fish)',
      title: pick('种下 5 株珊瑚苗', 'Plant 5 coral fragments'),
      desc: pick('挑稳定的礁石把珊瑚苗放下去。沙地会被埋，藻类会抢空间。', 'Place fragments on stable rock. Sand buries them; algae compete for space.'),
      cta: acts.plant ? pick('再种一次', 'Plant again') : pick('去种珊瑚', 'Plant coral')
    },
    {
      id: 'clean',
      no: '03',
      img: 'var(--img-hero)',
      title: pick('带走海底垃圾', 'Take the trash out'),
      desc: pick('塑料瓶、渔网、包装袋缠在礁石上。把它们捡走，给珊瑚留出干净的地方。', 'Bottles, nets and wrappers snag on the reef. Clear them so coral has room to grow.'),
      cta: acts.clean ? pick('再捡一次', 'Clean again') : pick('去捡垃圾', 'Clean the reef')
    }
  ];

  const cards = missions.map((m, i) => {
    const done = acts[m.id];
    const unlocked = i === 0 || (i === 1 && acts.observe) || (i === 2 && acts.plant);
    return `
      <article class="mission-card ${done ? 'done' : ''} ${unlocked ? '' : 'locked'}" data-mission="${m.id}">
        <div class="mission-photo" style="background-image:${m.img}"></div>
        <div class="mission-shade"></div>
        <div class="mission-body">
          <span class="mission-no">${m.no}</span>
          <h3>${m.title}</h3>
          <p>${m.desc}</p>
          <span class="mission-state">${done ? pick('✓ 已完成', '✓ Done') : unlocked ? pick('待下潜', 'Ready') : pick('完成上一项后解锁', 'Finish the step above')}</span>
          <button class="btn primary" data-mission-go="${m.id}" ${unlocked ? '' : 'disabled'}>${m.cta}</button>
        </div>
      </article>`;
  }).join('');

  host.innerHTML = `
    <div class="dive-head">
      <div>
        <p class="eyebrow">${pick('下潜日志 · 大鹏湾', 'Dive log · Dapeng Bay')}</p>
        <h2>${pick('今天的水下任务', 'Today’s underwater missions')}</h2>
        <p class="dive-sub">${pick('你是今天的珊瑚礁监测潜水员。先观察，再动手。', 'You are today’s reef survey diver. Observe first, then act.')}</p>
      </div>
      <div class="depth-box">
        <span>${pick('当前深度', 'Depth')}</span>
        <b>${depth} m</b>
        <div class="depth-track"><i style="width:${Math.max(3, depth / 18 * 100)}%"></i></div>
        <em>0 — 18 m</em>
      </div>
    </div>

    <div class="mission-grid">${cards}</div>

    ${storyAllDone() ? `
      <div class="story-complete">
        <div>
          <p class="eyebrow">${pick('三项任务完成', 'All three missions complete')}</p>
          <h3>${pick('你成了一位珊瑚礁守护者', 'You are now a reef guardian')}</h3>
          <p>${pick('观察、种植、清理，你都做过了。把这张纪念证书带走。', 'You observed, planted and cleaned. Take this keepsake certificate with you.')}</p>
        </div>
        <button class="btn primary" data-cert>${pick('领取公益潜水员证书', 'Get your dive certificate')}</button>
      </div>` : ''}

    <div class="dive-foot">
      <button class="btn ghost" data-dive-nav="research">${pick('进入研究站 · 8 个板块 →', 'Enter research station · 8 sections →')}</button>
      <span>${pick('研究站里有更细的珊瑚生物学与实验。', 'The research station has deeper coral biology and experiments.')}</span>
    </div>`;

  if (typeof renderFieldNote === 'function') renderFieldNote();
  bindDive();
}

function bindDive() {
  $$('[data-dive-nav="research"]').forEach(b => b.addEventListener('click', () => {
    renderHome();
    showScreen('home');
    renderHud();
  }));
  $$('[data-mission-go]').forEach(b => b.addEventListener('click', () => startMission(b.dataset.missionGo)));
  const cert = $('[data-cert]');
  if (cert) cert.addEventListener('click', openCertificate);
}

function startMission(id) {
  ensureStory();
  if (id === 'observe') {
    openModule('lab');
  } else if (id === 'plant') {
    State.story.view = 'plant';
    renderDive();
  } else if (id === 'clean') {
    State.story.view = 'clean';
    renderDive();
  }
}

/* ---------------- 种珊瑚 ---------------- */
function renderPlantGame(host) {
  const tiles = ['rock', 'sand', 'rock', 'algae', 'rock', 'slope', 'rock', 'sand', 'rock'];
  const names = {
    rock: pick('礁石', 'Rock'),
    sand: pick('沙地', 'Sand'),
    algae: pick('藻类', 'Algae'),
    slope: pick('斜坡', 'Slope')
  };
  let planted = 0;
  host.innerHTML = `
    <div class="game-head">
      <button class="btn ghost" id="storyBack">${pick('← 返回潜点', '← Back to dive')}</button>
      <div>
        <p class="eyebrow">${pick('任务 02 · 珊瑚种植', 'Mission 02 · Coral planting')}</p>
        <h2>${pick('把 5 株珊瑚苗放下去', 'Place 5 coral fragments')}</h2>
        <p>${pick('点一块基底放苗。稳定的礁石最容易活；沙地会被埋，藻类会抢空间。', 'Tap a surface to plant. Stable rock works best; sand buries the fragment and algae compete for space.')}</p>
      </div>
      <div class="plant-count"><b id="plantLeft">5</b><span>${pick('株待种', 'left')}</span></div>
    </div>
    <div class="plant-grid" id="plantGrid">
      ${tiles.map((t, i) => `<button class="plant-tile ${t}" data-good="${t === 'rock' ? '1' : '0'}" data-type="${t}" aria-label="${names[t]}">
        <span>${names[t]}</span><i></i>
      </button>`).join('')}
    </div>
    <p class="game-tip" id="plantTip">${pick('提示：礁石是深色的、表面粗糙；沙地颜色浅；藻类带绿色。', 'Hint: rock is dark and rough; sand is pale; algae looks green.')}</p>
    <div class="game-legend">
      <span><i class="lg-rock"></i>${pick('礁石 · 适合', 'Rock · good')}</span>
      <span><i class="lg-sand"></i>${pick('沙地 · 会被埋', 'Sand · buries')}</span>
      <span><i class="lg-algae"></i>${pick('藻类 · 抢空间', 'Algae · competes')}</span>
    </div>`;

  $('#storyBack').addEventListener('click', () => {
    State.story.view = 'hub';
    renderDive();
  });

  const tip = $('#plantTip');
  const leftEl = $('#plantLeft');
  $$('.plant-tile', host).forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('planted') || btn.classList.contains('bad')) return;
      if (btn.dataset.good !== '1') {
        btn.classList.add('bad');
        tip.textContent = btn.dataset.type === 'sand'
          ? pick('沙地太软，苗会被埋。换一块深色礁石。', 'Sand is too soft — the fragment would be buried. Try dark rock.')
          : pick('藻类已经占住这块地方，苗很难抢到空间。换一块。', 'Algae already holds this spot. Try another surface.');
        setTimeout(() => btn.classList.remove('bad'), 650);
        return;
      }
      btn.classList.add('planted');
      btn.innerHTML = `<span class="planted-coral">🪸</span>`;
      planted++;
      leftEl.textContent = String(5 - planted);
      tip.textContent = pick('很好，这一株稳住了。继续找礁石。', 'Nice — that one is secure. Keep looking for rock.');
      if (planted >= 5) finishPlant();
    });
  });

  function finishPlant() {
    const first = !State.story.acts.plant;
    State.story.acts.plant = true;
    State.story.planted = 5;
    State.story.view = 'hub';
    saveState();
    if (first) addMoney(1200);
    const all = storyAllDone();
    host.innerHTML = `
      <div class="game-result">
        <p class="eyebrow">${pick('任务完成', 'Mission complete')}</p>
        <h2>${pick('5 株珊瑚苗安家', '5 coral fragments settled')}</h2>
        <p>${pick('你避开了沙地和藻类，把苗放在了稳定的礁石上。接下来，它们要自己长成珊瑚。', 'You avoided sand and algae and placed the fragments on stable rock. Now they have to grow.')}</p>
        <div class="result-stats">
          <span><b>5</b>${pick(' 株存活', ' fragments')}</span>
          <span><b>+12</b>${pick(' 礁区健康', ' reef health')}</span>
        </div>
        <button class="btn primary" id="plantBack">${pick('回到潜点 →', 'Back to dive →')}</button>
      </div>`;
    $('#plantBack').addEventListener('click', () => {
      renderDive();
      if (all) setTimeout(openCertificate, 250);
    });
  }
}

/* ---------------- 捡海底垃圾 ---------------- */
const TRASH_ITEMS = [
  { e: '🥤', x: 18, y: 62, fact: ['塑料杯要几百年才分解，还会碎成微塑料。', 'A plastic cup takes centuries to break down and sheds microplastics.'] },
  { e: '🛍️', x: 38, y: 38, fact: ['塑料袋容易被珊瑚误当成食物。', 'Plastic bags are easily mistaken for food by coral.'] },
  { e: '🥫', x: 62, y: 56, fact: ['金属罐会生锈，碎片会割伤珊瑚组织。', 'Metal cans rust, and sharp edges can cut coral tissue.'] },
  { e: '🧴', x: 76, y: 32, fact: ['防晒霜瓶子留在海里，会继续释放化学物质。', 'A sunscreen bottle left in the sea keeps leaching chemicals.'] },
  { e: '🪢', x: 28, y: 28, fact: ['一段绳子也可能缠住小鱼和甲壳类。', 'Even a short rope can entangle small fish and crustaceans.'] },
  { e: '🎣', x: 55, y: 22, fact: ['幽灵渔具是海洋里最难清理的垃圾之一。', 'Ghost fishing gear is some of the hardest marine litter to remove.'] },
  { e: '🥡', x: 70, y: 70, fact: ['外卖盒会碎成小块，被珊瑚虫吞进去。', 'Takeaway boxes break into bits that polyps can swallow.'] },
  { e: '🧃', x: 12, y: 42, fact: ['饮料盒里的塑料膜，回收时很难分开。', 'The plastic lining in drink cartons is hard to separate for recycling.'] }
];

function renderCleanGame(host) {
  let left = TRASH_ITEMS.length;
  let got = 0;
  let time = 60;
  let timer = null;

  host.innerHTML = `
    <div class="game-head">
      <button class="btn ghost" id="storyBack">${pick('← 返回潜点', '← Back to dive')}</button>
      <div>
        <p class="eyebrow">${pick('任务 03 · 海底清洁', 'Mission 03 · Reef clean-up')}</p>
        <h2>${pick('把缠在礁石上的垃圾带走', 'Clear the litter off the reef')}</h2>
        <p>${pick('点垃圾就能捡起来。每捡一件，海水的压力就少一点。', 'Tap a piece of litter to pick it up. Every item takes a little pressure off the reef.')}</p>
      </div>
      <div class="clean-count"><b id="trashLeft">8</b><span>${pick('件待清理', 'left')}</span></div>
    </div>
    <div class="clean-hud">
      <span>${pick('氧气', 'Air')} <b id="cleanTime">60</b>s</span>
      <div class="clean-bar"><i id="cleanBar" style="width:100%"></i></div>
    </div>
    <div class="clean-scene" id="cleanScene">
      <div class="clean-scan"></div>
      ${TRASH_ITEMS.map((t, i) => `<button class="trash-item" style="left:${t.x}%;top:${t.y}%" data-i="${i}" aria-label="${pick('海底垃圾', 'Marine litter')}">${t.e}</button>`).join('')}
    </div>
    <p class="game-tip" id="cleanTip">${pick('慢慢来，氧气够用。先捡离你最近的。', 'Take your time — there is enough air. Start with the nearest piece.')}</p>`;

  const timeEl = $('#cleanTime');
  const bar = $('#cleanBar');
  const leftEl = $('#trashLeft');
  const tip = $('#cleanTip');
  const scene = $('#cleanScene');

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function end(success) {
    stop();
    if (success) {
      const first = !State.story.acts.clean;
      State.story.acts.clean = true;
      State.story.trash = 8;
      State.story.view = 'hub';
      saveState();
      if (first) addMoney(1000);
      const all = storyAllDone();
      host.innerHTML = `
        <div class="game-result">
          <p class="eyebrow">${pick('任务完成', 'Mission complete')}</p>
          <h2>${pick('海底干净了', 'The reef is clear')}</h2>
          <p>${pick('你带走了 8 件垃圾。对整片海来说这只是一小袋，但对这块礁石，是实实在在的空间。', 'You removed 8 pieces of litter. It is one small bag for the ocean, but real space for this reef.')}</p>
          <div class="result-stats">
            <span><b>8</b>${pick(' 件垃圾', ' pieces')}</span>
            <span><b>-1</b>${pick(' 海洋压力', ' ocean pressure')}</span>
          </div>
          <button class="btn primary" id="cleanBack">${pick('回到潜点 →', 'Back to dive →')}</button>
        </div>`;
      $('#cleanBack').addEventListener('click', () => {
        renderDive();
        if (all) setTimeout(openCertificate, 250);
      });
    } else {
      host.innerHTML = `
        <div class="game-result">
          <p class="eyebrow">${pick('先上浮', 'Time to surface')}</p>
          <h2>${pick('氧气见底了', 'Out of air')}</h2>
          <p>${pick('你带走了 ' + got + ' 件垃圾，还差 ' + left + ' 件。休息一下，再潜一次。', 'You removed ' + got + ' pieces; ' + left + ' still remain. Take a breath and dive again.')}</p>
          <button class="btn primary" id="cleanRetry">${pick('再潜一次 →', 'Dive again →')}</button>
          <button class="btn ghost" id="cleanQuit">${pick('回到潜点', 'Back to dive')}</button>
        </div>`;
      $('#cleanRetry').addEventListener('click', () => { State.story.view = 'clean'; renderDive(); });
      $('#cleanQuit').addEventListener('click', () => { State.story.view = 'hub'; renderDive(); });
    }
  }

  $('#storyBack').addEventListener('click', () => { stop(); State.story.view = 'hub'; renderDive(); });
  $$('.trash-item', scene).forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('picked')) return;
      btn.classList.add('picked');
      const item = TRASH_ITEMS[Number(btn.dataset.i)];
      got++; left--;
      leftEl.textContent = String(left);
      tip.textContent = pick(item.fact[0], item.fact[1]);
      if (left <= 0) end(true);
    });
  });

  timer = setInterval(() => {
    time--;
    if (timeEl) timeEl.textContent = String(Math.max(0, time));
    if (bar) bar.style.width = Math.max(0, time / 60 * 100) + '%';
    if (time <= 0) end(false);
  }, 1000);
}

/* ---------------- 证书 ---------------- */
function openCertificate() {
  ensureStory();
  if (!storyAllDone()) return;
  const first = !State.story.certificate;
  State.story.certificate = true;
  saveState();
  if (first) addMoney(5000);
  openModal(`
    <div class="story-cert">
      <p class="kicker">${pick('公益潜水员纪念证书', 'Volunteer diver certificate')}</p>
      <h2>${pick('珊瑚礁守护者', 'Reef Guardian')}</h2>
      <p>${pick('你完成了今天的三项水下任务：', 'You completed all three underwater missions:')}</p>
      <ul class="cert-list">
        <li>${pick('观察一次珊瑚大产卵', 'Witnessed a mass coral spawn')}</li>
        <li>${pick('种下 5 株珊瑚苗', 'Planted 5 coral fragments')}</li>
        <li>${pick('带走 8 件海底垃圾', 'Removed 8 pieces of marine litter')}</li>
      </ul>
      <div class="cert-seal">🪸</div>
      <p class="small muted">${pick('大鹏湾 · 珊瑚礁产卵实验室 2.0', 'Dapeng Bay · Coral Spawning Lab 2.0')}</p>
      <div class="modal-actions"><button class="btn primary" data-close>${pick('收下证书', 'Keep it')}</button></div>
    </div>
  `);
  toast(pick('公益潜水员证书已收进档案。', 'Your volunteer diver certificate is saved.'), 3200);
}
