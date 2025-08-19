(function(){
  const tg = window.Telegram?.WebApp;
  try{ tg?.expand(); tg?.ready(); }catch(e){}

  // Elements
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const screens = {
    girls: $('#screenGirls'),
    home: $('#screenHome'),
    store: $('#screenStore'),
    gifts: $('#screenGifts'),
    chat: $('#screenChat'),
    tasks: $('#screenTasks'),
    bag: $('#screenBag')
  };

  const bars = { energy: $('#barEnergy'), affection: $('#barAffection') };
  const refInfo = $('#refInfo');
  const girlsGrid = $('#girlsGrid');
  const bagGirls = $('#bagGirls');
  const giftsGrid = $('#giftsGrid');
  const tasksList = $('#tasksList');
  const chatBox = $('#chatBox');
  const chatInput = $('#chatInput');
  const chatSend = $('#chatSend');
  const btnWallet = $('#btnWallet');
  const btnTopUp = $('#btnTopUp');
  const btnTasks = $('#btnTasks');
  const btnGifts = $('#btnGifts');
  const btnSelectGirl = $('#btnSelectGirl');
  const girlName = $('#girlName');
  const girlDesc = $('#girlDesc');

  // Data
  const user = tg?.initDataUnsafe?.user || null;
  const startParam = tg?.initDataUnsafe?.start_param || null;
  const botUser = tg?.initDataUnsafe?.receiver?.username || '';

  const defaultState = {
    version: 3,
    userId: user?.id || 'guest',
    energy: 10,
    affection: 10,
    coins: 0,
    girlKey: 'electra',
    girls: {
      electra: { key: 'electra', name:'Electra', desc:'Дерзкая, любит лайтовый трэш и тату.', owned: true },
      angel: { key: 'angel', name:'Angel', desc:'Нежная, романтик и киберпанк-сказки.', owned: false },
      eliza: { key: 'eliza', name:'Eliza', desc:'Игривая, любит челленджи и загадки.', owned: false }
    },
    gifts: [
      { id:'rose', name:'Роза', price:10 },
      { id:'ring', name:'Кольцо', price:50 },
      { id:'coffee', name:'Кофе', price:5 }
    ],
    inventory: [],
    tasks: [
      { id:'t1', title:'Напиши 5 сообщений', progress:0, target:5, reward:5 },
      { id:'t2', title:'Пригласи друга', progress:0, target:1, reward:20 }
    ],
    invitedBy: startParam || null
  };

  const STORAGE_KEY = 'lina-app-state-' + (user?.id || 'guest');
  let state = null;

  function loadState(){
    try{ state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultState; }
    catch(e){ state = defaultState; }
  }
  function saveState(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function setActive(id){
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    (id && document.getElementById(id))?.classList.remove('hidden');
    // bottom nav
    $$('.nav button').forEach(b => b.classList.toggle('active', b.dataset.tab===id));
  }

  function renderBars(){
    bars.energy.style.width = Math.min(100, (state.energy/20)*100) + '%';
    bars.affection.style.width = Math.min(100, (state.affection/100)*100) + '%';
  }

  function renderGirls(){
    girlsGrid.innerHTML = '';
    Object.values(state.girls).forEach(g => {
      const el = document.createElement('div');
      el.className = 'girl-card';
      el.innerHTML = `<div class="girl-avatar">${g.name[0]}</div>
        <div>
          <div><b>${g.name}</b></div>
          <div class="tag">${g.owned ? 'В сумке' : 'Доступно'}</div>
        </div>`;
      el.addEventListener('click', () => {
        state.girlKey = g.key;
        girlName.textContent = g.name;
        girlDesc.textContent = g.desc;
        saveState();
      });
      girlsGrid.appendChild(el);
    });
    const selected = state.girls[state.girlKey];
    girlName.textContent = selected.name;
    girlDesc.textContent = selected.desc;
  }

  function renderBag(){
    bagGirls.innerHTML = '';
    Object.values(state.girls).filter(g=>g.owned).forEach(g => {
      const el = document.createElement('div');
      el.className = 'girl-card';
      el.innerHTML = `<div class="girl-avatar">${g.name[0]}</div>
        <div><b>${g.name}</b><div class="tag">выбрано: ${state.girlKey===g.key ? 'да' : 'нет'}</div></div>`;
      el.addEventListener('click', () => { state.girlKey = g.key; saveState(); renderBag(); });
      bagGirls.appendChild(el);
    });
  }

  function renderGifts(){
    giftsGrid.innerHTML = '';
    state.gifts.forEach(g => {
      const el = document.createElement('div');
      el.className = 'card';
      el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <div><b>${g.name}</b><div class="tag">${g.price} монет</div></div>
        <button class="primary">Подарить</button>
      </div>`;
      el.querySelector('button').addEventListener('click', () => {
        if (state.coins < g.price) {
          alert('Не хватает монет. Пополни баланс в Store.');
          return;
        }
        state.coins -= g.price;
        state.affection = Math.min(100, state.affection + Math.ceil(g.price/5));
        state.inventory.push(g.id);
        saveState(); renderBars();
        pushChat('system', `Ты подарил ${g.name}. Её сердце растаяло ❤️`);
      });
      giftsGrid.appendChild(el);
    });
  }

  function renderTasks(){
    tasksList.innerHTML = '';
    state.tasks.forEach(t => {
      const el = document.createElement('li');
      const done = t.progress>=t.target;
      el.innerHTML = `<div>
        <div><b>${t.title}</b></div>
        <div class="tag">${t.progress}/${t.target} • награда: ${t.reward}</div>
      </div>
      <button class="primary" ${done?'disabled':''}>Забрать</button>`;
      el.querySelector('button').addEventListener('click', () => {
        if (t.progress>=t.target) {
          state.coins += t.reward; t.progress = 0;
          saveState(); renderTasks();
          alert('Награда получена! +'+t.reward+' монет');
        }
      });
      tasksList.appendChild(el);
    });
  }

  function pushChat(role, text){
    const cell = document.createElement('div');
    cell.style.margin='6px 0';
    cell.style.whiteSpace='pre-wrap';
    cell.innerHTML = role==='user'
      ? `<div style="text-align:right"><span class="card" style="display:inline-block;max-width:90%">${text}</span></div>`
      : `<div style="text-align:left"><span class="card" style="display:inline-block;max-width:90%">${text}</span></div>`;
    chatBox.appendChild(cell);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function mockReply(userText){
    // Simple toy logic
    const replies = [
      'Ммм… интересно 😉 расскажи ещё.',
      'А если серьёзно, что ты ищешь?',
      'Кажется, мы начинаем понимать друг друга.',
      'Хочешь секрет? За подарки я быстро влюбляюсь 💗',
      'Ого! Это смело 😏'
    ];
    state.tasks[0].progress = Math.min(state.tasks[0].target, state.tasks[0].progress+1);
    saveState(); renderTasks();
    setTimeout(()=>pushChat('ai', replies[Math.floor(Math.random()*replies.length)]), 400);
  }

  function openStore(amount){
    // When backend ready: fetch('/api/shop/createInvoice',{method:'POST',body:JSON.stringify({amount})})
    //  .then(r=>r.json()).then(d=>tg.openInvoice(d.url));
    alert('Оплата Stars появится позже. Выбрано: '+amount+' Stars');
  }

  // Events
  btnWallet?.addEventListener('click', ()=> alert('Подключение кошелька появится позже (TON/Stars).'));
  btnTopUp?.addEventListener('click', ()=> setActive('screenStore'));
  btnTasks?.addEventListener('click', ()=> setActive('screenTasks'));
  btnGifts?.addEventListener('click', ()=> setActive('screenGifts'));
  btnSelectGirl?.addEventListener('click', ()=> setActive('screenHome'));

  chatSend?.addEventListener('click', ()=>{
    const text = (chatInput.value||'').trim();
    if(!text) return;
    pushChat('user', text);
    chatInput.value='';
    mockReply(text);
  });
  chatInput?.addEventListener('keydown', (e)=>{ if(e.key==='Enter') chatSend.click(); });

  document.querySelectorAll('.buy').forEach(b => b.addEventListener('click', ()=>{
    const amount = b.dataset.amount;
    openStore(amount);
  }));

  $$('.nav button').forEach(b => b.addEventListener('click', ()=> setActive(b.dataset.tab)));

  // Start
  loadState();
  renderBars(); renderGirls(); renderBag(); renderGifts(); renderTasks();
  setActive('screenHome');
  refInfo.textContent = 'ref: ' + (defaultState.invitedBy || '—');

  // Prefill chat
  pushChat('ai', 'Привет! Готов поиграть? Выбери подарочек или напиши мне 💬');
})();