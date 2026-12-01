(function () {
  'use strict';

  let currentUser = null;
  let skinViewer = null;
  let currentAnimation = null;
  let autoRotate = true;

  const guestNav = document.getElementById('guest-nav');
  const userNav = document.getElementById('user-nav');
  const navUsername = document.getElementById('nav-username');
  const logoutBtn = document.getElementById('logout-btn');
  const tabLoginBtn = document.getElementById('tab-login-btn');
  const tabRegisterBtn = document.getElementById('tab-register-btn');

  const loginCard = document.getElementById('login-card');
  const registerCard = document.getElementById('register-card');
  const forgotCard = document.getElementById('forgot-card');
  const resetCard = document.getElementById('reset-card');
  const dashboardSection = document.getElementById('dashboard-section');
  const alertContainer = document.getElementById('alert-container');
  const landingHero = document.getElementById('landing-hero');
  const gallerySection = document.getElementById('gallery');
  const heroRegisterBtn = document.getElementById('hero-register-btn');

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const forgotForm = document.getElementById('forgot-form');
  const resetForm = document.getElementById('reset-form');

  const linkToRegister = document.getElementById('link-to-register');
  const linkToLogin = document.getElementById('link-to-login');
  const linkToForgot = document.getElementById('link-to-forgot');
  const linkForgotToLogin = document.getElementById('link-forgot-to-login');
  const linkResetToLogin = document.getElementById('link-reset-to-login');
  const resetTokenInput = document.getElementById('reset-token-input');
  const regEmailInput = document.getElementById('reg-email');

  const cabinetUsername = document.getElementById('cabinet-username');
  const cabinetUuid = document.getElementById('cabinet-uuid');

  const modelClassicBtn = document.getElementById('model-classic-btn');
  const modelSlimBtn = document.getElementById('model-slim-btn');

  const skinDropzone = document.getElementById('skin-dropzone');
  const skinFileInput = document.getElementById('skin-file-input');
  const capeDropzone = document.getElementById('cape-dropzone');
  const capeFileInput = document.getElementById('cape-file-input');

  const btnDeleteSkin = document.getElementById('btn-delete-skin');
  const btnDeleteCape = document.getElementById('btn-delete-cape');

  const btnRotateToggle = document.getElementById('btn-rotate-toggle');
  const btnResetCamera = document.getElementById('btn-reset-camera');

  const emailBadge = document.getElementById('email-badge');
  const emailDisplayText = document.getElementById('email-display-text');
  const emailHintText = document.getElementById('email-hint-text');
  const bindEmailForm = document.getElementById('bind-email-form');
  const profileEmailInput = document.getElementById('profile-email-input');
  const profileEmailLabel = document.getElementById('profile-email-label');
  const btnBindEmailSubmit = document.getElementById('btn-bind-email-submit');
  const resendEmailRow = document.getElementById('resend-email-row');
  const btnResendVerification = document.getElementById('btn-resend-verification');
  const changePasswordForm = document.getElementById('change-password-form');

  document.addEventListener('DOMContentLoaded', () => {
    setupAuthToggles();
    setupPasswordVisibility();
    setupDropzones();
    setupModelSwitcher();
    setupViewerControls();
    setupSecurityControls();

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('reset_token')) {
      const resetToken = urlParams.get('reset_token');
      if (resetTokenInput) resetTokenInput.value = resetToken;
      showView('reset');
    } else {
      const token = localStorage.getItem('gp_token');
      if (token) {
        loadProfile();
      } else {
        showView('login');
      }
    }
  });

  function showAlert(message, type = 'success') {
    alertContainer.className = `alert-container alert-${type}`;
    alertContainer.innerHTML = `<span>${escapeHtml(message)}</span>`;
    alertContainer.style.display = 'flex';
    setTimeout(() => {
      alertContainer.style.display = 'none';
    }, 5500);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }

  function showView(view) {
    loginCard.style.display = 'none';
    registerCard.style.display = 'none';
    if (forgotCard) forgotCard.style.display = 'none';
    if (resetCard) resetCard.style.display = 'none';
    dashboardSection.style.display = 'none';

    if (view === 'login') {
      if (landingHero) landingHero.style.display = 'grid';
      if (gallerySection) gallerySection.style.display = 'block';
      loginCard.style.display = 'block';
      guestNav.style.display = 'flex';
      userNav.style.display = 'none';
      tabLoginBtn.classList.add('active');
      tabRegisterBtn.classList.remove('active');
    } else if (view === 'register') {
      if (landingHero) landingHero.style.display = 'grid';
      if (gallerySection) gallerySection.style.display = 'block';
      registerCard.style.display = 'block';
      guestNav.style.display = 'flex';
      userNav.style.display = 'none';
      tabRegisterBtn.classList.add('active');
      tabLoginBtn.classList.remove('active');
    } else if (view === 'forgot') {
      if (landingHero) landingHero.style.display = 'none';
      if (gallerySection) gallerySection.style.display = 'none';
      if (forgotCard) forgotCard.style.display = 'block';
      guestNav.style.display = 'flex';
      userNav.style.display = 'none';
      tabLoginBtn.classList.remove('active');
      tabRegisterBtn.classList.remove('active');
    } else if (view === 'reset') {
      if (landingHero) landingHero.style.display = 'none';
      if (gallerySection) gallerySection.style.display = 'none';
      if (resetCard) resetCard.style.display = 'block';
      guestNav.style.display = 'flex';
      userNav.style.display = 'none';
      tabLoginBtn.classList.remove('active');
      tabRegisterBtn.classList.remove('active');
    } else if (view === 'dashboard') {
      if (landingHero) landingHero.style.display = 'none';
      if (gallerySection) gallerySection.style.display = 'none';
      dashboardSection.style.display = 'grid';
      guestNav.style.display = 'none';
      userNav.style.display = 'flex';
      initOrUpdateViewer();
    }
  }

  function setupAuthToggles() {
    tabLoginBtn.addEventListener('click', () => {
      showView('login');
      loginCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    tabRegisterBtn.addEventListener('click', () => {
      showView('register');
      registerCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    if (heroRegisterBtn) {
      heroRegisterBtn.addEventListener('click', () => {
        showView('register');
        registerCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    linkToRegister.addEventListener('click', (e) => { e.preventDefault(); showView('register'); });
    linkToLogin.addEventListener('click', (e) => { e.preventDefault(); showView('login'); });
    if (linkToForgot) linkToForgot.addEventListener('click', (e) => { e.preventDefault(); showView('forgot'); });
    if (linkForgotToLogin) linkForgotToLogin.addEventListener('click', (e) => { e.preventDefault(); showView('login'); });
    if (linkResetToLogin) linkResetToLogin.addEventListener('click', (e) => { e.preventDefault(); showView('login'); });

    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('gp_token');
      currentUser = null;
      showView('login');
      showAlert('Вы вышли из аккаунта.');
    });

    const regPassword = document.getElementById('reg-password');
    const strengthFill = document.getElementById('strength-fill');
    if (regPassword && strengthFill) {
      regPassword.addEventListener('input', () => {
        const val = regPassword.value;
        let score = 0;
        if (val.length >= 6) score++;
        if (val.length >= 10) score++;
        if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
        if (/[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        const percent = Math.min(100, (score / 5) * 100);
        strengthFill.style.width = percent + '%';
        if (percent <= 40) strengthFill.style.backgroundColor = '#ef4444';
        else if (percent <= 70) strengthFill.style.backgroundColor = '#f59e0b';
        else strengthFill.style.backgroundColor = '#22c55e';
      });
    }
  }

  function setupPasswordVisibility() {
    document.querySelectorAll('.eye-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (!input) return;
        const isPw = input.type === 'password';
        input.type = isPw ? 'text' : 'password';
      });
    });
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('btn-login-submit');

    if (!username || !password) {
      return showAlert('Укажите никнейм и пароль.', 'error');
    }

    setBtnLoading(btn, true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Не удалось выполнить вход.');

      localStorage.setItem('gp_token', data.token);
      currentUser = data.user;
      loadProfile();
      showAlert(`С возвращением, ${currentUser.username}!`);
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      setBtnLoading(btn, false);
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const email = regEmailInput ? regEmailInput.value.trim() : '';
    const password = document.getElementById('reg-password').value;
    const password_confirm = document.getElementById('reg-confirm').value;
    const btn = document.getElementById('btn-register-submit');

    if (!username || !email || !password || !password_confirm) {
      return showAlert('Все поля, включая Email, обязательны для заполнения.', 'error');
    }

    setBtnLoading(btn, true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, password_confirm })
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Ошибка регистрации.');

      if (data.pending) {
        registerForm.reset();
        window.location.href = `/register/success?email=${encodeURIComponent(email)}&user=${encodeURIComponent(username)}`;
      } else {
        localStorage.setItem('gp_token', data.token);
        currentUser = data.user;
        window.location.href = `/register/success?confirmed=true&user=${encodeURIComponent(username)}`;
      }
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      setBtnLoading(btn, false);
    }
  });

  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const login = document.getElementById('forgot-login').value.trim();
      const btn = document.getElementById('btn-forgot-submit');

      if (!login) {
        return showAlert('Укажите никнейм или адрес почты.', 'error');
      }

      setBtnLoading(btn, true);
      try {
        const res = await fetch('/api/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ login })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || 'Не удалось отправить запрос.');

        showAlert(data.message, 'success');
        forgotForm.reset();
      } catch (err) {
        showAlert(err.message, 'error');
      } finally {
        setBtnLoading(btn, false);
      }
    });
  }

  if (resetForm) {
    resetForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const token = resetTokenInput ? resetTokenInput.value.trim() : '';
      const password = document.getElementById('reset-password').value;
      const password_confirm = document.getElementById('reset-confirm').value;
      const btn = document.getElementById('btn-reset-submit');

      if (!token) {
        return showAlert('Токен сброса пароля отсутствует.', 'error');
      }
      if (!password || !password_confirm) {
        return showAlert('Заполните оба поля пароля.', 'error');
      }
      if (password !== password_confirm) {
        return showAlert('Пароли не совпадают.', 'error');
      }

      setBtnLoading(btn, true);
      try {
        const res = await fetch('/api/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, password, password_confirm })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || 'Не удалось сбросить пароль.');

        showAlert(data.message || 'Пароль успешно изменен! Выполните вход.', 'success');
        resetForm.reset();
        try {
          window.history.replaceState(null, '', window.location.pathname);
        } catch (e) {}
        showView('login');
      } catch (err) {
        showAlert(err.message, 'error');
      } finally {
        setBtnLoading(btn, false);
      }
    });
  }

  function setBtnLoading(btn, loading) {
    if (!btn) return;
    const label = btn.querySelector('.btn-label');
    const spinner = btn.querySelector('.btn-spinner');
    if (loading) {
      btn.disabled = true;
      if (label) label.style.opacity = '0.5';
      if (spinner) spinner.style.display = 'inline-block';
    } else {
      btn.disabled = false;
      if (label) label.style.opacity = '1';
      if (spinner) spinner.style.display = 'none';
    }
  }

  async function loadProfile() {
    const token = localStorage.getItem('gp_token');
    if (!token) return showView('login');

    try {
      const res = await fetch('/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Не удалось загрузить профиль.');

      currentUser = data.user;
      navUsername.textContent = currentUser.username;
      cabinetUsername.textContent = currentUser.username;
      cabinetUuid.textContent = `UUID: ${currentUser.uuid}`;

      const isSlim = currentUser.skinModel === 'slim';
      modelSlimBtn.classList.toggle('active', isSlim);
      modelClassicBtn.classList.toggle('active', !isSlim);

      updateEmailSecurityUI();

      showView('dashboard');
    } catch (err) {
      localStorage.removeItem('gp_token');
      showView('login');
      showAlert(err.message, 'error');
    }
  }

  function updateEmailSecurityUI() {
    if (!currentUser || !emailBadge) return;
    const hasEmail = Boolean(currentUser.email);
    const isVerified = Boolean(currentUser.emailVerified);

    if (!hasEmail) {
      emailBadge.className = 'email-badge badge-none';
      emailBadge.textContent = 'Не привязан ⚠️';
      if (emailDisplayText) emailDisplayText.textContent = 'Почта отсутствует';
      if (emailHintText) {
        emailHintText.textContent = 'Привяжите email, чтобы обезопасить аккаунт и иметь возможность восстанавливать пароль.';
      }
      if (profileEmailLabel) profileEmailLabel.textContent = 'Привязать Email';
      if (profileEmailInput) {
        profileEmailInput.value = '';
        profileEmailInput.placeholder = 'player@example.com';
      }
      if (resendEmailRow) resendEmailRow.style.display = 'none';
    } else if (!isVerified) {
      emailBadge.className = 'email-badge badge-pending';
      emailBadge.textContent = 'Ожидает подтверждения ⏳';
      if (emailDisplayText) emailDisplayText.textContent = currentUser.email;
      if (emailHintText) {
        emailHintText.textContent = `Письмо со ссылкой для активации отправлено на ${currentUser.email}. Проверьте входящие или папку «Спам».`;
      }
      if (profileEmailLabel) profileEmailLabel.textContent = 'Изменить Email';
      if (profileEmailInput) profileEmailInput.value = currentUser.email;
      if (resendEmailRow) resendEmailRow.style.display = 'block';
    } else {
      emailBadge.className = 'email-badge badge-verified';
      emailBadge.textContent = 'Подтвержден ✅';
      if (emailDisplayText) emailDisplayText.textContent = currentUser.email;
      if (emailHintText) {
        emailHintText.textContent = 'Аккаунт подтвержден и защищен. На эту почту можно получать ссылки сброса пароля.';
      }
      if (profileEmailLabel) profileEmailLabel.textContent = 'Изменить Email';
      if (profileEmailInput) profileEmailInput.value = currentUser.email;
      if (resendEmailRow) resendEmailRow.style.display = 'none';
    }
  }

  function setupSecurityControls() {
    if (bindEmailForm) {
      bindEmailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = profileEmailInput ? profileEmailInput.value.trim() : '';
        if (!email) return showAlert('Введите адрес электронной почты.', 'error');

        setBtnLoading(btnBindEmailSubmit, true);
        try {
          const token = localStorage.getItem('gp_token');
          const res = await fetch('/api/profile/bind-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ email })
          });
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || 'Не удалось сохранить почту.');

          currentUser.email = data.email;
          currentUser.emailVerified = false;
          updateEmailSecurityUI();
          showAlert(data.message || 'Email сохранен!', 'success');
        } catch (err) {
          showAlert(err.message, 'error');
        } finally {
          setBtnLoading(btnBindEmailSubmit, false);
        }
      });
    }

    if (btnResendVerification) {
      btnResendVerification.addEventListener('click', async () => {
        const token = localStorage.getItem('gp_token');
        btnResendVerification.disabled = true;
        try {
          const res = await fetch('/api/resend-verification', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || 'Не удалось отправить письмо.');
          showAlert(data.message || 'Письмо отправлено!', 'success');
        } catch (err) {
          showAlert(err.message, 'error');
        } finally {
          btnResendVerification.disabled = false;
        }
      });
    }

    if (changePasswordForm) {
      changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const old_password = document.getElementById('cp-old').value;
        const new_password = document.getElementById('cp-new').value;
        const new_password_confirm = document.getElementById('cp-confirm').value;
        const btn = document.getElementById('btn-change-password-submit');

        if (!old_password || !new_password || !new_password_confirm) {
          return showAlert('Заполните все поля для смены пароля.', 'error');
        }
        if (new_password !== new_password_confirm) {
          return showAlert('Новые пароли не совпадают.', 'error');
        }

        setBtnLoading(btn, true);
        try {
          const token = localStorage.getItem('gp_token');
          const res = await fetch('/api/change-password', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ old_password, new_password, new_password_confirm })
          });
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || 'Не удалось изменить пароль.');

          showAlert(data.message || 'Пароль успешно изменен!', 'success');
          changePasswordForm.reset();
        } catch (err) {
          showAlert(err.message, 'error');
        } finally {
          setBtnLoading(btn, false);
        }
      });
    }
  }

  function getDefaultSkinUrl(model) {
    const isSlim = model === 'slim' || (!model && currentUser && currentUser.skinModel === 'slim');
    return isSlim ? '/img/alex.png?v=3' : '/img/steve.png?v=3';
  }

  function initOrUpdateViewer() {
    const canvas = document.getElementById('skin_container');
    if (!canvas) return;

    const defaultSkin = getDefaultSkinUrl();
    const skinUrl = currentUser && currentUser.hasSkin ? currentUser.skinUrl : defaultSkin;
    const capeUrl = currentUser && currentUser.hasCape ? currentUser.capeUrl : null;
    const modelType = (currentUser && currentUser.skinModel === 'slim') ? 'slim' : 'default';

    if (!skinViewer) {
      try {
        skinViewer = new skinview3d.SkinViewer({
          canvas: canvas,
          width: canvas.clientWidth || 400,
          height: canvas.clientHeight || 420,
          skin: skinUrl,
          cape: capeUrl,
          model: modelType
        });

        skinViewer.camera.position.set(0, 0, 65);
        skinViewer.autoRotate = autoRotate;
        skinViewer.autoRotateSpeed = 0.8;

        skinViewer.animation = new skinview3d.IdleAnimation();
        skinViewer.animation.speed = 0.8;

        window.addEventListener('resize', () => {
          if (skinViewer && canvas.parentElement) {
            skinViewer.width = canvas.parentElement.clientWidth;
            skinViewer.height = canvas.parentElement.clientHeight;
          }
        });
      } catch (e) {
        console.error('3D SkinViewer error:', e);
      }
    } else {
      skinViewer.loadSkin(skinUrl, { model: modelType });
      if (capeUrl) skinViewer.loadCape(capeUrl);
      else skinViewer.resetCape();
    }
  }

  function createWaveAnimation() {
    return new skinview3d.FunctionAnimation((player, time) => {
      player.skin.rightArm.rotation.x = -2.7 + Math.sin(time * 2) * 0.1;
      player.skin.rightArm.rotation.z = 0.4 + Math.sin(time * 6) * 0.35;
      player.skin.leftArm.rotation.x = Math.sin(time * 1.5) * 0.08;
      player.skin.head.rotation.y = Math.sin(time * 1.5) * 0.15;
    });
  }

  function setupViewerControls() {
    document.querySelectorAll('[data-anim]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-anim]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (!skinViewer) return;

        const animType = btn.getAttribute('data-anim');
        if (animType === 'walk') {
          skinViewer.animation = new skinview3d.WalkingAnimation();
          skinViewer.animation.speed = 0.8;
        } else if (animType === 'run') {
          skinViewer.animation = new skinview3d.RunningAnimation();
          skinViewer.animation.speed = 1.0;
        } else if (animType === 'wave') {
          skinViewer.animation = createWaveAnimation();
        } else if (animType === 'fly') {
          skinViewer.animation = new skinview3d.FlyingAnimation();
          skinViewer.animation.speed = 0.8;
        } else {
          skinViewer.animation = new skinview3d.IdleAnimation();
          skinViewer.animation.speed = 0.8;
        }
      });
    });

    btnRotateToggle.addEventListener('click', () => {
      autoRotate = !autoRotate;
      if (skinViewer) skinViewer.autoRotate = autoRotate;
      btnRotateToggle.textContent = `Автовращение: ${autoRotate ? 'ВКЛ' : 'ВЫКЛ'}`;
      btnRotateToggle.classList.toggle('active', autoRotate);
    });

    btnResetCamera.addEventListener('click', () => {
      if (skinViewer) {
        skinViewer.camera.position.set(0, 0, 65);
        skinViewer.camera.lookAt(0, 0, 0);
      }
    });
  }

  function setupModelSwitcher() {
    modelClassicBtn.addEventListener('click', () => updateModel('classic'));
    modelSlimBtn.addEventListener('click', () => updateModel('slim'));
  }

  async function updateModel(model) {
    const token = localStorage.getItem('gp_token');
    if (!token) return;

    try {
      const res = await fetch('/api/model', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ model })
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Не удалось обновить модель.');

      currentUser.skinModel = model;
      modelSlimBtn.classList.toggle('active', model === 'slim');
      modelClassicBtn.classList.toggle('active', model === 'classic');

      if (skinViewer) {
        const skinUrl = currentUser.hasSkin ? currentUser.skinUrl : getDefaultSkinUrl(model);
        skinViewer.loadSkin(skinUrl, { model: model === 'slim' ? 'slim' : 'default' });
      }
      showAlert(`Модель обновлена: ${model === 'slim' ? 'Узкая (Alex)' : 'Классическая (Steve)'}!`);
    } catch (err) {
      showAlert(err.message, 'error');
    }
  }

  function setupDropzones() {
    skinDropzone.addEventListener('click', () => skinFileInput.click());
    skinFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) uploadSkin(e.target.files[0]);
    });
    setupDragEvents(skinDropzone, uploadSkin);

    capeDropzone.addEventListener('click', () => capeFileInput.click());
    capeFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) uploadCape(e.target.files[0]);
    });
    setupDragEvents(capeDropzone, uploadCape);

    btnDeleteSkin.addEventListener('click', async () => {
      const token = localStorage.getItem('gp_token');
      if (!confirm('Сбросить текущий скин на стандартный?')) return;
      try {
        const res = await fetch('/api/skin', {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);

        currentUser.hasSkin = false;
        currentUser.skinUrl = null;
        if (skinViewer) {
          const defaultSkin = getDefaultSkinUrl();
          const modelType = (currentUser.skinModel === 'slim') ? 'slim' : 'default';
          skinViewer.loadSkin(defaultSkin, { model: modelType });
        }
        showAlert('Скин сброшен на стандартный.');
      } catch (err) {
        showAlert(err.message, 'error');
      }
    });

    btnDeleteCape.addEventListener('click', async () => {
      const token = localStorage.getItem('gp_token');
      if (!confirm('Удалить ваш текущий плащ?')) return;
      try {
        const res = await fetch('/api/cape', {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);

        currentUser.hasCape = false;
        currentUser.capeUrl = null;
        if (skinViewer) skinViewer.resetCape();
        showAlert('Плащ удалён.');
      } catch (err) {
        showAlert(err.message, 'error');
      }
    });
  }

  function setupDragEvents(el, handler) {
    ['dragenter', 'dragover'].forEach(name => {
      el.addEventListener(name, (e) => {
        e.preventDefault();
        el.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach(name => {
      el.addEventListener(name, (e) => {
        e.preventDefault();
        el.classList.remove('dragover');
      });
    });
    el.addEventListener('drop', (e) => {
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handler(e.dataTransfer.files[0]);
      }
    });
  }

  async function uploadSkin(file) {
    if (!file.name.toLowerCase().endsWith('.png')) {
      return showAlert('Выберите корректное изображение в формате .png.', 'error');
    }

    const token = localStorage.getItem('gp_token');
    const formData = new FormData();
    formData.append('skin', file);

    try {
      const res = await fetch('/api/skin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Не удалось загрузить скин.');

      currentUser.hasSkin = true;
      currentUser.skinUrl = data.skinUrl;
      if (skinViewer) {
        skinViewer.loadSkin(data.skinUrl, { model: currentUser.skinModel === 'slim' ? 'slim' : 'default' });
      }
      showAlert('Скин успешно загружен и обновлён!');
    } catch (err) {
      showAlert(err.message, 'error');
    }
  }

  async function uploadCape(file) {
    if (!file.name.toLowerCase().endsWith('.png')) {
      return showAlert('Выберите корректное изображение в формате .png.', 'error');
    }

    const token = localStorage.getItem('gp_token');
    const formData = new FormData();
    formData.append('cape', file);

    try {
      const res = await fetch('/api/cape/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Не удалось загрузить плащ.');

      currentUser.hasCape = true;
      currentUser.capeUrl = data.capeUrl;
      if (skinViewer) skinViewer.loadCape(data.capeUrl);
      showAlert('Плащ успешно загружен!');
    } catch (err) {
      showAlert(err.message, 'error');
    }
  }

})();
