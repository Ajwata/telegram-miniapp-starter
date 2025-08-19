(function(){
  const tg = window.Telegram?.WebApp;
  // Theme sync
  const isDark = tg?.colorScheme !== 'light';
  if(!isDark) document.documentElement.classList.add('light');

  const userBox = document.getElementById('userBox');
  const btnHaptic = document.getElementById('btnHaptic');
  const btnTheme = document.getElementById('btnTheme');

  // Expand & ready
  try {
    tg?.expand();
    tg?.ready();
  } catch(e){}

  // Show basic info
  const user = tg?.initDataUnsafe?.user || null;
  const data = {
    platform: tg?.platform || 'web',
    colorScheme: tg?.colorScheme || 'unknown',
    user: user ? {
      id: user.id, first_name: user.first_name, last_name: user.last_name, username: user.username, language_code: user.language_code
    } : null,
    initData: tg?.initData || '(empty in browser preview)'
  };
  userBox.textContent = JSON.stringify(data, null, 2);

  // Haptics
  btnHaptic?.addEventListener('click', () => {
    try { tg?.HapticFeedback?.impactOccurred('medium'); } catch(e){}
  });

  // Theme toggle (local only)
  btnTheme?.addEventListener('click', () => {
    document.documentElement.classList.toggle('light');
  });
})();