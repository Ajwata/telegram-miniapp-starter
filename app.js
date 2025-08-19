(function(){
  const tg = window.Telegram?.WebApp;
  // Theme
  const isDark = tg?.colorScheme !== 'light';
  if(!isDark) document.documentElement.classList.add('light');

  const userBox = document.getElementById('userBox');
  const btnHaptic = document.getElementById('btnHaptic');
  const btnTheme = document.getElementById('btnTheme');
  const invitedBy = document.getElementById('invitedBy');
  const btnGetLink = document.getElementById('btnGetLink');
  const energyVal = document.getElementById('energyVal');
  const btnUse = document.getElementById('btnUse');
  const btnRestore = document.getElementById('btnRestore');
  const btnBuy99 = document.getElementById('btnBuy99');
  const btnBuy299 = document.getElementById('btnBuy299');

  // Ready
  try { tg?.expand(); tg?.ready(); } catch(e){}

  // User data
  const u = tg?.initDataUnsafe?.user || null;
  const startParam = tg?.initDataUnsafe?.start_param || null;

  // show info
  const info = {
    colorScheme: tg?.colorScheme,
    user: u ? { id: u.id, first_name: u.first_name, username: u.username, language_code: u.language_code } : null,
    start_param: startParam,
    initData: tg?.initData ? '[present]' : '(empty)'
  };
  userBox.textContent = JSON.stringify(info, null, 2);

  // referral (display only)
  if (startParam) {
    invitedBy.innerHTML = 'Кто пригласил: <b>' + startParam + '</b>';
  }

  // local energy (MVP demo)
  let energy = parseInt(localStorage.getItem('energy') || '3', 10);
  function renderEnergy(){ energyVal.textContent = String(energy); }
  renderEnergy();

  btnUse?.addEventListener('click', ()=>{ if (energy>0) energy--; renderEnergy(); localStorage.setItem('energy', energy); });
  btnRestore?.addEventListener('click', ()=>{ energy++; renderEnergy(); localStorage.setItem('energy', energy); });

  // Haptics
  btnHaptic?.addEventListener('click', ()=>{ try{ tg?.HapticFeedback?.impactOccurred('medium'); }catch(e){} });

  // Theme toggle
  btnTheme?.addEventListener('click', ()=>{ document.documentElement.classList.toggle('light'); });

  // My referral link (opens chat with bot)
  btnGetLink?.addEventListener('click', ()=>{
    if (!u?.id || !tg) return;
    const botUser = tg?.initDataUnsafe?.receiver?.username || ''; // fallback пустой
    if (!botUser) { alert('Нажми /myref в боте — там есть ссылка.'); return; }
    const link = 'https://t.me/' + botUser + '?start=ref_' + u.id;
    tg.openTelegramLink(link);
  });

  // Store (Stars demo)
  function openInvoiceDemo(amount){
    alert('Оплата Stars будет подключена позже. Выбрано: ' + amount + ' Stars');
  }
  btnBuy99?.addEventListener('click', ()=>openInvoiceDemo(99));
  btnBuy299?.addEventListener('click', ()=>openInvoiceDemo(299));

})();