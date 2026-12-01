(function () {
  'use strict';

  const STORAGE_KEY = 'gp_demo_profile_v1';
  const DEMO_TOKEN = 'demo-jwt-servercandy-local';
  const USERNAME_RE = /^[a-zA-Z0-9_]{3,16}$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // --- Bilingual Dictionary (EN default, RU supported via ?lang=ru or toggle) ---
  const DICT = {
    en: {
      pageTitle: 'ServerCandy — Post-Apocalyptic Survival Server on Fabric 1.21.1 | 3D Skin Cabinet',
      demoBanner: 'Interactive Portal Demo — running locally in browser with mocked API',
      quickToCabinet: 'Open 3D Cabinet',
      quickToLanding: '← Back to Landing',
      brandDisclaimer: 'NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT. Independent fan project ServerCandy is not affiliated with Mojang Synergies AB or Microsoft.',
      brandSub: 'Survival • Fabric 1.21.1',
      navWorld: 'Game World',
      navFeatures: 'Features',
      navHowToPlay: 'How to Play',
      navDiscordTitle: 'ServerCandy Discord Community',
      navSignIn: 'Sign In',
      navRegister: 'Register',
      navSignOut: 'Sign Out',

      heroBadge: 'Fabric 1.21.1 Survival World • Free to Play',
      heroTitle: 'ServerCandy Post-Apocalyptic Survival Server',
      heroDesc: 'Explore ruined cities and winter wastelands, scavenge gear, drive vehicles, and build clan bases. An independent non-commercial community project with a built-in 3D skin cabinet.',
      heroCreateAccount: 'Create Account',
      heroConnect: 'Connect to Server →',

      loginTitle: 'Sign In',
      loginDesc: 'Sign in to manage your 3D skin, cape, and profile security settings.',
      labelUsername: 'Username',
      phUsername: 'Your username',
      labelPassword: 'Password',
      phPassword: 'Password',
      ariaShowPassword: 'Show password',
      linkForgot: 'Forgot password?',
      btnEnterCabinet: 'Enter Cabinet',
      btnDemoLogin: 'Enter as Demo Player',
      footerNoAccount: "Don't have an account yet?",
      footerRegisterLink: 'Register →',

      regTitle: 'Create Account',
      regDesc: 'Register an account to access the ServerCandy server and player cabinet.',
      regUsernameHint: '3 to 16 characters: Latin letters, digits, and underscore (_).',
      labelEmail: 'Email',
      regEmailHint: 'Used for account confirmation and password recovery.',
      phMin6: 'At least 6 characters',
      labelConfirmPassword: 'Confirm Password',
      phRepeatPassword: 'Repeat password',
      btnCreateAccount: 'Create Account',
      footerHasAccount: 'Already have an account?',
      footerSignInLink: 'Sign in here →',

      forgotTitle: 'Reset Password',
      forgotDesc: 'Enter your username or email address and we will send a password reset link.',
      labelUsernameOrEmail: 'Username or Email',
      phUsernameOrEmail: 'YourNickname or player@example.com',
      btnSendReset: 'Send Reset Link',
      backToSignIn: '← Back to Sign In',

      resetTitle: 'New Password',
      resetDesc: 'Choose a strong new password for your account.',
      labelNewPassword: 'New Password',
      labelConfirmNewPassword: 'Confirm New Password',
      btnSaveNewPassword: 'Save New Password',

      statusReady: 'Ready to Play',
      uuidLoading: 'UUID: loading...',
      canvasHint: 'Drag to rotate · Scroll to zoom',
      animIdle: 'Idle',
      animIdleTitle: 'Idle stance',
      animWalk: 'Walk',
      animWalkTitle: 'Walking animation',
      animRun: 'Run',
      animRunTitle: 'Running animation',
      animWave: 'Wave',
      animWaveTitle: 'Wave animation',
      autoRotateTitle: 'Toggle auto-rotation',
      autoRotateOn: 'Auto-rotate: ON',
      autoRotateOff: 'Auto-rotate: OFF',
      resetCamera: 'Reset camera',
      resetCameraTitle: 'Reset camera view',

      launcherTitle: 'ServerCandy Launcher Client',
      launcherDesc: 'Launch the client and sign in with your username to join the server. Portable build: <a href="./uninstall.html" style="color: #38bdf8; text-decoration: none;">uninstall guide</a>.',
      dlWin: 'Windows (.exe) • 7.6 MB',
      dlJar: 'Universal (.jar) • 7.5 MB',

      armModelTitle: 'Character Arm Model',
      armModelDesc: 'Choose standard Steve arms (4px) or slim Alex arms (3px).',
      modelClassicName: 'Classic (Steve)',
      modelClassicMeta: 'Standard 4px width',
      modelSlimName: 'Slim (Alex)',
      modelSlimMeta: 'Slim 3px arms',

      skinTitle: 'Skin Texture',
      skinDesc: 'Standard .png texture file (64×64 or 64×32 px).',
      btnResetSkin: 'Reset Skin',
      btnResetSkinTitle: 'Reset to default skin',
      skinDropText: '<strong>Click to browse</strong> or drag a skin PNG here',
      skinDropMeta: 'PNG up to 2 MB (64×64 px)',
      presetSkinLabel: 'Try a preset:',
      presetTactical: 'Tactical',
      presetSurvivor: 'Survivor',
      presetMedic: 'Medic',

      capeTitle: 'Character Cape',
      capeDesc: 'Optional cape texture (.png, 64×32 px).',
      btnRemoveCape: 'Remove Cape',
      btnRemoveCapeTitle: 'Remove cape',
      capeDropText: '<strong>Click to browse</strong> or drag a cape PNG here',
      capeDropMeta: 'PNG up to 2 MB (64×32 px)',
      presetCapeLabel: 'Quick test:',
      presetCapeTry: 'Try ServerCandy Cape (64×32)',

      secTitle: 'Security & Email',
      secDesc: 'Link your email address, verify ownership, and change your account password.',
      labelLinkEmail: 'Link Email',
      labelChangeEmail: 'Change Email',
      btnSave: 'Save',
      btnResendVerify: 'Resend verification email',
      changePwTitle: 'Change Password',
      labelCurPw: 'Current Password',
      phCurPw: 'Current password',
      phRepeatShort: 'Repeat',
      btnUpdatePassword: 'Update Password',

      emailNoneBadge: 'Not linked',
      emailNoneDisplay: 'No email linked',
      emailNoneHint: 'Link an email address to secure your account and enable password recovery.',
      emailPendingBadge: 'Pending verification',
      emailPendingHint: 'A verification link has been sent to {email}. Check your inbox or spam folder.',
      emailVerifiedBadge: 'Verified',
      emailVerifiedHint: 'Account verified and protected. Password reset links can be sent to this address.',

      galleryBadge: 'World Atmosphere',
      galleryTitle: 'Locations & Survival on ServerCandy',
      gallerySubtitle: 'A detailed post-apocalyptic map featuring abandoned city blocks, industrial facilities, frozen forests, and high-value loot zones.',
      gal1Title: 'Abandoned Cities & Industrial Zones',
      gal1Text: 'Multi-story ruins, highways lined with wrecked vehicles, and industrial halls packed with rare gear.',
      gal2Title: 'Harsh Winter & Campfire Shelters',
      gal2Text: 'Snow-covered forests, residential blocks, and campfire outposts to survive the freezing night.',
      gal3Title: 'Reconnaissance & Supply Runs',
      gal3Text: 'High-rise rooftops, tool crates, and strategic traversal routes linking map sectors.',
      gal4Title: 'Community & Team Play',
      gal4Text: 'Form squads, fortify shelters, and share supplies with your allies.',

      featBadge: 'Project Highlights',
      featTitle: 'Why Players Choose ServerCandy',
      featSubtitle: 'ServerCandy is an independent post-apocalyptic world built on Fabric 1.21.1 with a balanced economy, deep survival mechanics, and a welcoming community.',
      feat1Title: 'Fabric 1.21.1 & High FPS',
      feat1Text: 'An optimized modern modpack delivering steady framerates, fast chunk loading, and smooth animations even on modest hardware.',
      feat2Title: 'DayZ Atmosphere & Arsenal',
      feat2Text: 'A wide range of gear, weapon attachments, armor, medical supplies, and high-risk map sectors with rare survival loot.',
      feat3Title: 'Drivable Vehicles & Transport',
      feat3Text: 'Working vehicles for fast cross-map travel, supply transport, and coordinated squad expeditions.',
      feat4Title: 'Ready-to-Play Modpack',
      feat4Text: 'No manual mod archives or dependency troubleshooting — the community client automatically provisions the exact game environment.',
      feat5Title: 'Free 3D Skins & Capes',
      feat5Text: 'A web-based Player Cabinet with real-time WebGL 3D preview, Classic and Slim arm models, and custom cape uploads.',
      feat6Title: 'Clans, Bases & Economy',
      feat6Text: 'Team up with fellow survivors, fortify bases, trade resources, and explore hazardous zones together.',

      faqBadge: 'Knowledge Base',
      faqTitle: 'Frequently Asked Questions (FAQ)',
      faqSubtitle: 'Everything you need to know for a smooth start on ServerCandy.',
      faq1Q: 'How do I start playing on ServerCandy?',
      faq1A: 'Register an account on this portal and visit the <a href="./play.html" style="color: #38bdf8;">How to Play</a> section for system requirements, security notes, and step-by-step connection instructions.',
      faq2Q: 'Is ServerCandy free to play?',
      faq2A: 'Yes. Core gameplay, portal registration, and custom skin and cape uploads are completely free (Free-to-Play with no paid subscriptions).',
      faq3Q: 'How do I upload a custom skin or cape?',
      faq3A: 'Sign in to your account, open the Player Cabinet, select a PNG skin file from your device, and upload it. Changes appear immediately in the 3D viewer and in-game.',
      faq4Q: 'Where can I ask questions or report issues?',
      faq4A: 'Email support at <a href="mailto:support@example.com" style="color: #38bdf8;">support@example.com</a> or open a ticket in our <a href="https://discord.gg/YOUR_INVITE" target="_blank" rel="noopener noreferrer" style="color: #38bdf8;">Discord community</a>.',

      footHome: 'Home',
      footPrivacy: 'Privacy Policy',
      footTerms: 'Terms of Use',
      footRefund: 'Refund Policy',
      footUninstall: 'Uninstall Guide',
      footContacts: 'Contacts & Support',
      footerDisclaimer: 'NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.<br />Minecraft is a trademark of Mojang Synergies AB. Independent fan project ServerCandy is not affiliated with Mojang or Microsoft.',
      footerCopy: 'ServerCandy © 2026. Support: support@example.com',

      // Dynamic messages & mock API responses
      msgSignedOut: 'You have signed out.',
      msgEnterCreds: 'Please enter both username and password.',
      msgLoginFailed: 'Failed to sign in.',
      msgWelcomeBack: 'Welcome back, {username}!',
      msgRegFieldsReq: 'All fields including Email are required.',
      msgRegFailed: 'Registration error.',
      msgEnterLoginOrEmail: 'Please enter your username or email address.',
      msgReqFailed: 'Failed to send request.',
      msgResetTokenMissing: 'Password reset token is missing.',
      msgFillBothPw: 'Please fill in both password fields.',
      msgPwMismatch: 'Passwords do not match.',
      msgResetFailed: 'Failed to reset password.',
      msgResetOk: 'Password changed successfully. You can now sign in.',
      msgProfileFailed: 'Failed to load profile.',
      msgEnterEmail: 'Please enter an email address.',
      msgEmailSaveFailed: 'Failed to save email.',
      msgEmailSaved: 'Email saved.',
      msgMailSendFailed: 'Failed to send email.',
      msgMailSent: 'Verification email sent.',
      msgFillAllCp: 'Please fill in all password change fields.',
      msgNewPwMismatch: 'New passwords do not match.',
      msgCpFailed: 'Failed to update password.',
      msgCpOk: 'Password updated successfully.',
      msgModelFailed: 'Failed to update arm model.',
      msgModelUpdated: 'Arm model updated: {model}',
      confirmResetSkin: 'Reset your current skin to default?',
      msgSkinReset: 'Skin reset to default.',
      confirmDeleteCape: 'Remove your current cape?',
      msgCapeRemoved: 'Cape removed.',
      msgSelectPng: 'Please choose a valid .png image file.',
      msgSkinUploadFailed: 'Failed to upload skin.',
      msgSkinUploaded: 'Skin uploaded and updated!',
      msgCapeUploadFailed: 'Failed to upload cape.',
      msgCapeUploaded: 'Cape uploaded!',
      msgPresetLoadErr: 'Failed to load preset skin.',
      msgLauncherDemo: 'GitHub Pages Demo: launcher binaries (.exe / .jar) are excluded from the static showcase.',

      apiReadFileErr: 'Failed to read file.',
      apiReqFields: 'Please fill in all required fields.',
      apiBadUsername: 'Username must be 3 to 16 characters (Latin letters, digits, and _).',
      apiBadEmail: 'Please enter a valid email address.',
      apiBadPwLen: 'Password must be between 6 and 72 characters.',
      apiRegCreated: 'Account "{username}" created in local demo mode.',
      apiForgotOk: 'Demo mode: password reset link dispatch simulated.',
      apiResetOk: 'Password updated (local demo). You can now sign in.',
      apiAuthRequired: 'Authentication required. Please sign in.',
      apiInvalidEmail: 'Invalid email address.',
      apiBindEmailOk: 'Email {email} saved (demo mode simulates confirmation email locally).',
      apiNoEmailBound: 'No email address linked to this account.',
      apiResendOk: 'Verification email re-sent to {email} (demo simulation).',
      apiNewPwLen: 'New password must be between 6 and 72 characters.',
      apiCpOk: 'Password updated (local demo).',
      apiInvalidModel: 'Model must be "classic" or "slim".',
      apiSelectSkinPng: 'Select a PNG skin file.',
      apiInvalidPng: 'Invalid PNG image format.',
      apiInvalidSkinSize: 'Invalid skin dimensions ({w}x{h}). Supported: 64x64, 64x32, or 128x128 px.',
      apiSkinUploaded: 'Skin uploaded and updated (local preview).',
      apiSelectCapePng: 'Select a PNG cape file.',
      apiInvalidCapeSize: 'Invalid cape dimensions ({w}x{h}). Supported: 64x32 or 128x64 px.',
      apiCapeUploaded: 'Cape uploaded (local preview).',
      apiUnknownRoute: 'Unknown demo endpoint: {route}'
    },
    ru: {
      pageTitle: 'ServerCandy — Постапокалиптический игровой сервер на Fabric 1.21.1 | Выживание, Скины, Кланы',
      demoBanner: '⚡ Интерактивное демо портала — локальные данные в браузере',
      quickToCabinet: 'Открыть 3D-кабинет',
      quickToLanding: '← На лендинг',
      brandDisclaimer: 'NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT. Независимый фанатский проект ServerCandy не связан с Mojang Synergies AB или Microsoft.',
      brandSub: 'Выживание • Fabric 1.21.1',
      navWorld: 'Мир игры',
      navFeatures: 'Особенности',
      navHowToPlay: 'Как начать играть',
      navDiscordTitle: 'Discord сообщество ServerCandy',
      navSignIn: 'Войти',
      navRegister: 'Регистрация',
      navSignOut: 'Выйти',

      heroBadge: 'Мир выживания Fabric 1.21.1 • Бесплатный доступ',
      heroTitle: 'Постапокалиптический сервер выживания ServerCandy',
      heroDesc: 'Исследуйте разрушенные города и зимние пустоши, добывайте снаряжение, используйте транспорт и создавайте клановые базы. Независимый некоммерческий фан-проект с собственным 3D-кабинетом скинов.',
      heroCreateAccount: 'Создать аккаунт',
      heroConnect: 'Подключение к серверу →',

      loginTitle: 'Вход в аккаунт',
      loginDesc: 'Авторизуйтесь для управления 3D-скином, плащом и настройками профиля.',
      labelUsername: 'Никнейм',
      phUsername: 'Ваш никнейм',
      labelPassword: 'Пароль',
      phPassword: 'Пароль',
      ariaShowPassword: 'Показать пароль',
      linkForgot: 'Забыли пароль?',
      btnEnterCabinet: 'Войти в кабинет',
      btnDemoLogin: '⚡ Войти как демо-игрок',
      footerNoAccount: 'Ещё нет аккаунта?',
      footerRegisterLink: 'Зарегистрироваться →',

      regTitle: 'Создать аккаунт',
      regDesc: 'Регистрация учётной записи для доступа к серверу ServerCandy и личному кабинету.',
      regUsernameHint: 'От 3 до 16 символов: латинские буквы, цифры и символ _.',
      labelEmail: 'Email (Почта)',
      regEmailHint: 'Для подтверждения аккаунта и восстановления пароля.',
      phMin6: 'Минимум 6 символов',
      labelConfirmPassword: 'Повторите пароль',
      phRepeatPassword: 'Повторите пароль',
      btnCreateAccount: 'Создать аккаунт',
      footerHasAccount: 'Уже есть аккаунт?',
      footerSignInLink: 'Войти здесь →',

      forgotTitle: 'Сброс пароля',
      forgotDesc: 'Введите ваш никнейм или почту, и мы отправим ссылку для сброса пароля.',
      labelUsernameOrEmail: 'Никнейм или Email',
      phUsernameOrEmail: 'YourNickname или player@example.com',
      btnSendReset: 'Отправить ссылку на почту',
      backToSignIn: '← Вернуться ко входу',

      resetTitle: 'Новый пароль',
      resetDesc: 'Придумайте новый надёжный пароль для вашего аккаунта.',
      labelNewPassword: 'Новый пароль',
      labelConfirmNewPassword: 'Повторите новый пароль',
      btnSaveNewPassword: 'Сохранить новый пароль',

      statusReady: 'Готов к игре',
      uuidLoading: 'UUID: загрузка...',
      canvasHint: 'Зажмите мышь для вращения · Колёсико — масштаб',
      animIdle: 'Обычный',
      animIdleTitle: 'Стойка',
      animWalk: 'Ходьба',
      animWalkTitle: 'Анимация ходьбы',
      animRun: 'Бег',
      animRunTitle: 'Анимация бега',
      animWave: 'Махать',
      animWaveTitle: 'Приветствие',
      autoRotateTitle: 'Включить или выключить автовращение',
      autoRotateOn: 'Автовращение: ВКЛ',
      autoRotateOff: 'Автовращение: ВЫКЛ',
      resetCamera: 'Сброс камеры',
      resetCameraTitle: 'Сбросить ракурс камеры',

      launcherTitle: '📥 Клиент подключения ServerCandy',
      launcherDesc: 'Запустите лаунчер и авторизуйтесь под своим ником для входа на сервер. Программа портативна: <a href="./uninstall.html" style="color: #38bdf8; text-decoration: none;">инструкция по удалению</a>.',
      dlWin: 'Windows (.exe) • 7.6 МБ',
      dlJar: 'Универсальный (.jar) • 7.5 МБ',

      armModelTitle: 'Модель рук персонажа',
      armModelDesc: 'Выберите стандартный тип рук Steve (4px) или тонкие руки Alex (3px).',
      modelClassicName: 'Классическая (Steve)',
      modelClassicMeta: 'Стандартная ширина 4px',
      modelSlimName: 'Узкая (Alex)',
      modelSlimMeta: 'Тонкие руки 3px',

      skinTitle: 'Текстура скина',
      skinDesc: 'Стандартный файл формата .png (64×64 или 64×32 px).',
      btnResetSkin: 'Сбросить скин',
      btnResetSkinTitle: 'Сбросить на стандартный скин',
      skinDropText: '<strong>Нажмите для выбора</strong> или перетащите PNG скина',
      skinDropMeta: 'PNG до 2 МБ (64×64 px)',
      presetSkinLabel: 'Примерить скин:',
      presetTactical: 'Тактик',
      presetSurvivor: 'Выживший',
      presetMedic: 'Медик',

      capeTitle: 'Плащ персонажа',
      capeDesc: 'Дополнительная текстура плаща (.png, 64×32 px).',
      btnRemoveCape: 'Удалить плащ',
      btnRemoveCapeTitle: 'Удалить плащ',
      capeDropText: '<strong>Нажмите для выбора</strong> или перетащите PNG плаща',
      capeDropMeta: 'PNG до 2 МБ (64×32 px)',
      presetCapeLabel: 'Быстрый тест:',
      presetCapeTry: 'Примерить плащ ServerCandy (64×32)',

      secTitle: 'Безопасность и Email',
      secDesc: 'Привязка почты, подтверждение и смена пароля аккаунта.',
      labelLinkEmail: 'Привязать Email',
      labelChangeEmail: 'Изменить Email',
      btnSave: 'Сохранить',
      btnResendVerify: 'Отправить подтверждение повторно',
      changePwTitle: 'Смена пароля',
      labelCurPw: 'Текущий пароль',
      phCurPw: 'Текущий пароль',
      phRepeatShort: 'Повторите',
      btnUpdatePassword: 'Обновить пароль',

      emailNoneBadge: 'Не привязан ⚠️',
      emailNoneDisplay: 'Почта отсутствует',
      emailNoneHint: 'Привяжите email, чтобы обезопасить аккаунт и иметь возможность восстанавливать пароль.',
      emailPendingBadge: 'Ожидает подтверждения ⏳',
      emailPendingHint: 'Письмо со ссылкой для активации отправлено на {email}. Проверьте входящие или папку «Спам».',
      emailVerifiedBadge: 'Подтвержден ✅',
      emailVerifiedHint: 'Аккаунт подтвержден и защищен. На эту почту можно получать ссылки сброса пароля.',

      galleryBadge: '🗺️ Атмосфера мира',
      galleryTitle: 'Локации и выживание на ServerCandy',
      gallerySubtitle: 'Проработанная постапокалиптическая карта с заброшенными кварталами, промышленными объектами, зимними лесами и зонами с ценными ресурсами.',
      gal1Title: 'Заброшенные города и промзона',
      gal1Text: 'Многоэтажные руины, дороги с брошенным транспортом и промышленные корпуса, полные редкой экипировки.',
      gal2Title: 'Суровая зима и привалы',
      gal2Text: 'Заснеженные леса, жилые массивы и стоянки у костра, где можно переждать холодную ночь.',
      gal3Title: 'Разведка и поиск припасов',
      gal3Text: 'Высотные крыши, ящики с инструментами и стратегические маршруты между секторами карты.',
      gal4Title: 'Сообщество и командная игра',
      gal4Text: 'Объединяйтесь в группы, стройте убежища и делитесь ресурсами с союзниками.',

      featBadge: '🔥 Особенности проекта',
      featTitle: 'Почему выбирают игровой сервер ServerCandy',
      featSubtitle: 'ServerCandy — независимый постапокалиптический мир на базе Fabric 1.21.1 со сбалансированной экономикой, продуманной механикой выживания и дружелюбным комьюнити.',
      feat1Title: 'Fabric 1.21.1 и высокий FPS',
      feat1Text: 'Оптимизированная современная сборка со стабильной частотой кадров, быстрой прогрузкой чанков и плавной анимацией даже на слабых ПК.',
      feat2Title: 'DayZ-атмосфера и арсенал',
      feat2Text: 'Разнообразие снаряжения, модулей, брони, медикаментов и опасных секторов карты с редким лутом для выживания.',
      feat3Title: 'Транспорт и техника',
      feat3Text: 'Рабочие автомобили для быстрого перемещения между точками карты, перевозки припасов и совместных вылазок.',
      feat4Title: 'Готовая сборка без сложной настройки',
      feat4Text: 'Не нужно вручную собирать архивы модификаций и настраивать зависимости — клиент сообщества автоматически подготавливает нужную среду игры.',
      feat5Title: '3D-скины и плащи бесплатно',
      feat5Text: 'Удобный Личный кабинет прямо на сайте с мгновенным 3D-предпросмотром, поддержкой Classic и Slim моделей и загрузкой плащей.',
      feat6Title: 'Кланы, базы и экономика',
      feat6Text: 'Объединяйтесь с другими выжившими, укрепляйте базы, обменивайтесь ресурсами и исследуйте опасные территории вместе.',

      faqBadge: '❓ База знаний',
      faqTitle: 'Часто задаваемые вопросы (FAQ)',
      faqSubtitle: 'Всё, что нужно знать для комфортного старта на проекте ServerCandy.',
      faq1Q: 'Как начать играть на сервере ServerCandy?',
      faq1A: 'Зарегистрируйте аккаунт на сайте и откройте раздел <a href="./play.html" style="color: #38bdf8;">«Как начать играть»</a> — там собраны системные требования, правила безопасности и пошаговая инструкция по подключению.',
      faq2Q: 'Бесплатна ли игра на сервере?',
      faq2A: 'Да! Основной игровой процесс, регистрация на портале и загрузка собственных скинов и плащей полностью бесплатны (модель Free-to-Play без платных подписок).',
      faq3Q: 'Как установить свой скин или плащ?',
      faq3A: 'Войдите в свой аккаунт на сайте, перейдите в «Личный кабинет», выберите PNG-файл скина на компьютере и загрузите его. Изменения сразу отобразятся в 3D-просмотре и в игре.',
      faq4Q: 'Куда обратиться с вопросом или по поводу ошибок?',
      faq4A: 'Вы можете написать на почту поддержки <a href="mailto:support@example.com" style="color: #38bdf8;">support@example.com</a> или открыть тикет в нашем <a href="https://discord.gg/YOUR_INVITE" target="_blank" rel="noopener noreferrer" style="color: #38bdf8;">Discord-сообществе</a>.',

      footHome: 'Главная',
      footPrivacy: 'Политика конфиденциальности',
      footTerms: 'Условия использования',
      footRefund: 'Правила возврата',
      footUninstall: 'Удаление клиента',
      footContacts: 'Контакты и поддержка',
      footerDisclaimer: 'NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.<br />Minecraft является товарным знаком Mojang Synergies AB. Независимый любительский проект ServerCandy не связан с Mojang или Microsoft.',
      footerCopy: 'ServerCandy © 2026. Служба поддержки: support@example.com',

      msgSignedOut: 'Вы вышли из аккаунта.',
      msgEnterCreds: 'Укажите никнейм и пароль.',
      msgLoginFailed: 'Не удалось выполнить вход.',
      msgWelcomeBack: 'С возвращением, {username}!',
      msgRegFieldsReq: 'Все поля, включая Email, обязательны для заполнения.',
      msgRegFailed: 'Ошибка регистрации.',
      msgEnterLoginOrEmail: 'Укажите никнейм или адрес почты.',
      msgReqFailed: 'Не удалось отправить запрос.',
      msgResetTokenMissing: 'Токен сброса пароля отсутствует.',
      msgFillBothPw: 'Заполните оба поля пароля.',
      msgPwMismatch: 'Пароли не совпадают.',
      msgResetFailed: 'Не удалось сбросить пароль.',
      msgResetOk: 'Пароль успешно изменён! Выполните вход.',
      msgProfileFailed: 'Не удалось загрузить профиль.',
      msgEnterEmail: 'Введите адрес электронной почты.',
      msgEmailSaveFailed: 'Не удалось сохранить почту.',
      msgEmailSaved: 'Email сохранён!',
      msgMailSendFailed: 'Не удалось отправить письмо.',
      msgMailSent: 'Письмо отправлено!',
      msgFillAllCp: 'Заполните все поля для смены пароля.',
      msgNewPwMismatch: 'Новые пароли не совпадают.',
      msgCpFailed: 'Не удалось изменить пароль.',
      msgCpOk: 'Пароль успешно изменён!',
      msgModelFailed: 'Не удалось обновить модель.',
      msgModelUpdated: 'Модель обновлена: {model}!',
      confirmResetSkin: 'Сбросить текущий скин на стандартный?',
      msgSkinReset: 'Скин сброшен на стандартный.',
      confirmDeleteCape: 'Удалить ваш текущий плащ?',
      msgCapeRemoved: 'Плащ удалён.',
      msgSelectPng: 'Выберите корректное изображение в формате .png.',
      msgSkinUploadFailed: 'Не удалось загрузить скин.',
      msgSkinUploaded: 'Скин успешно загружен и обновлён!',
      msgCapeUploadFailed: 'Не удалось загрузить плащ.',
      msgCapeUploaded: 'Плащ успешно загружен!',
      msgPresetLoadErr: 'Не удалось загрузить пресет скина.',
      msgLauncherDemo: 'Демо-режим на GitHub Pages: бинарные файлы лаунчера (.exe / .jar) исключены из статической витрины.',

      apiReadFileErr: 'Не удалось прочитать файл.',
      apiReqFields: 'Заполните все обязательные поля.',
      apiBadUsername: 'Никнейм должен быть от 3 до 16 символов (только латиница, цифры и _).',
      apiBadEmail: 'Укажите корректный адрес электронной почты.',
      apiBadPwLen: 'Пароль должен быть от 6 до 72 символов.',
      apiRegCreated: 'Аккаунт «{username}» создан в локальном демо-режиме!',
      apiForgotOk: 'Демо-режим: отправка ссылки для сброса пароля эмулирована успешно.',
      apiResetOk: 'Пароль успешно изменён (локальное демо)! Теперь вы можете выполнить вход.',
      apiAuthRequired: 'Требуется авторизация. Выполните вход.',
      apiInvalidEmail: 'Некорректный адрес электронной почты.',
      apiBindEmailOk: 'Почта {email} сохранена! (В демо-режиме отправка письма подтверждения эмулируется локально.)',
      apiNoEmailBound: 'К аккаунту не привязана почта.',
      apiResendOk: 'Письмо с подтверждением повторно отправлено на {email} (демо-эмуляция).',
      apiNewPwLen: 'Новый пароль должен быть от 6 до 72 символов.',
      apiCpOk: 'Пароль успешно обновлён (локальное демо)!',
      apiInvalidModel: 'Модель должна быть "classic" или "slim".',
      apiSelectSkinPng: 'Выберите PNG-файл скина.',
      apiInvalidPng: 'Некорректный формат PNG-изображения.',
      apiInvalidSkinSize: 'Неверный размер скина ({w}x{h}). Поддерживаются 64x64, 64x32 или 128x128 px.',
      apiSkinUploaded: 'Скин успешно загружен и обновлён (локальный предпросмотр)!',
      apiSelectCapePng: 'Выберите PNG-файл плаща.',
      apiInvalidCapeSize: 'Неверный размер плаща ({w}x{h}). Поддерживаются 64x32 или 128x64 px.',
      apiCapeUploaded: 'Плащ успешно загружен (локальный предпросмотр)!',
      apiUnknownRoute: 'Неизвестный демо-маршрут: {route}'
    }
  };

  const initParams = new URLSearchParams(window.location.search);
  const urlLang = (initParams.get('lang') || '').toLowerCase();
  let currentLang = urlLang === 'ru' ? 'ru' : 'en';

  function t(key, vars) {
    const pack = DICT[currentLang] || DICT.en;
    let str = pack[key] !== undefined ? pack[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
    if (vars && typeof str === 'string') {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return str;
  }

  function applyDomTranslations() {
    document.documentElement.lang = currentLang;
    document.title = t('pageTitle');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const k = el.getAttribute('data-i18n-html');
      if (k) el.innerHTML = t(k);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (k) el.setAttribute('placeholder', t(k));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const k = el.getAttribute('data-i18n-title');
      if (k) el.setAttribute('title', t(k));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const k = el.getAttribute('data-i18n-aria');
      if (k) el.setAttribute('aria-label', t(k));
    });

    document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-switch') === currentLang);
    });
  }

  function setLang(lang, updateUrl) {
    const next = lang === 'ru' ? 'ru' : 'en';
    currentLang = next;
    applyDomTranslations();
    if (updateUrl) {
      try {
        const u = new URL(window.location.href);
        u.searchParams.set('lang', next);
        window.history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (_) {}
    }
    window.dispatchEvent(new CustomEvent('gp:langchange', { detail: { lang: currentLang } }));
  }

  window.GP_I18N = {
    getLang: () => currentLang,
    setLang,
    t,
    applyDomTranslations
  };

  // --- Local Profile State ---
  function makeDefaultProfile() {
    return {
      username: 'SurvivorDemo',
      uuid: '7f9c4e12-3b8a-4d1f-9c2e-8a6b5f104e2a',
      email: 'survivor@demo.local',
      emailVerified: true,
      balance: 250,
      skinModel: 'classic',
      createdAt: '2026-03-14T18:20:00.000Z',
      hasSkin: false,
      hasCape: false,
      skinUrl: null,
      capeUrl: null
    };
  }

  let profileState = loadProfileState();

  function loadProfileState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.username === 'string') {
          return Object.assign(makeDefaultProfile(), parsed);
        }
      }
    } catch (_) {}
    return makeDefaultProfile();
  }

  function saveProfileState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profileState));
    } catch (_) {
      // Ignore quota errors for large custom data URLs; in-memory state still works
    }
  }

  function makeUuidFromName(name) {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    const str = String(name || 'player').toLowerCase();
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    const hex = (n) => (n >>> 0).toString(16).padStart(8, '0');
    const a = hex(h1);
    const b = hex(h2);
    const c = hex(h1 ^ 0x9e3779b9);
    const d = hex(h2 ^ 0x85ebca6b);
    return `${a}-${b.slice(0, 4)}-4${b.slice(5, 8)}-a${c.slice(1, 4)}-${c.slice(4, 8)}${d}`;
  }

  // Handle query params BEFORE app.js DOMContentLoaded runs
  const demoParam = (initParams.get('demo') || initParams.get('view') || '').toLowerCase();

  if (demoParam === 'cabinet' || demoParam === 'dashboard') {
    localStorage.setItem('gp_token', DEMO_TOKEN);
    saveProfileState();
  } else if (demoParam === 'landing' || demoParam === 'login' || demoParam === 'register' || demoParam === 'forgot') {
    localStorage.removeItem('gp_token');
  }

  function jsonResponse(payload, status = 200) {
    return Promise.resolve(
      new Response(JSON.stringify(payload), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      })
    );
  }

  async function parseJsonBody(init) {
    if (!init || !init.body) return {};
    if (typeof init.body === 'string') {
      try {
        return JSON.parse(init.body);
      } catch (_) {
        return {};
      }
    }
    return {};
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(t('apiReadFileErr')));
      reader.readAsDataURL(file);
    });
  }

  function readPngDimensions(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const buf = new Uint8Array(reader.result);
          if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4E || buf[3] !== 0x47) {
            return resolve(null);
          }
          const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
          resolve({ width: view.getUint32(16, false), height: view.getUint32(20, false) });
        } catch (_) {
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsArrayBuffer(file.slice(0, 64));
    });
  }

  function getAuthToken(init) {
    if (!init || !init.headers) return null;
    if (init.headers instanceof Headers) {
      return init.headers.get('Authorization') || init.headers.get('authorization');
    }
    return init.headers.Authorization || init.headers.authorization || null;
  }

  function isAuthorized(init) {
    const auth = getAuthToken(init);
    return Boolean(auth && auth.startsWith('Bearer '));
  }

  const originalFetch = window.fetch.bind(window);

  window.fetch = async function (input, init) {
    const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
    let pathname = rawUrl;
    try {
      const parsed = new URL(rawUrl, window.location.origin);
      pathname = parsed.pathname;
    } catch (_) {}

    const apiIdx = pathname.indexOf('/api/');
    if (apiIdx === -1) {
      return originalFetch(input, init);
    }

    const route = pathname.slice(apiIdx);
    const method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();

    await new Promise((r) => setTimeout(r, 80));

    // POST /api/login
    if (route === '/api/login' && method === 'POST') {
      const body = await parseJsonBody(init);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      if (!username || !password) {
        return jsonResponse({ ok: false, error: t('msgEnterCreds') }, 400);
      }
      if (profileState.username.toLowerCase() !== username.toLowerCase()) {
        profileState.username = username;
        profileState.uuid = makeUuidFromName(username);
        if (!profileState.email) {
          profileState.email = `${username.toLowerCase().replace(/[^a-z0-9]/g, '') || 'player'}@demo.local`;
        }
        saveProfileState();
      }
      return jsonResponse({
        ok: true,
        token: DEMO_TOKEN,
        user: Object.assign({}, profileState)
      });
    }

    // POST /api/register
    if (route === '/api/register' && method === 'POST') {
      const body = await parseJsonBody(init);
      const username = String(body.username || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const password_confirm = String(body.password_confirm || '');

      if (!username || !email || !password || !password_confirm) {
        return jsonResponse({ ok: false, error: t('apiReqFields') }, 400);
      }
      if (!USERNAME_RE.test(username)) {
        return jsonResponse({ ok: false, error: t('apiBadUsername') }, 400);
      }
      if (!EMAIL_RE.test(email)) {
        return jsonResponse({ ok: false, error: t('apiBadEmail') }, 400);
      }
      if (password.length < 6 || password.length > 72) {
        return jsonResponse({ ok: false, error: t('apiBadPwLen') }, 400);
      }
      if (password !== password_confirm) {
        return jsonResponse({ ok: false, error: t('msgPwMismatch') }, 400);
      }

      profileState = Object.assign(makeDefaultProfile(), {
        username,
        uuid: makeUuidFromName(username),
        email,
        emailVerified: true,
        createdAt: new Date().toISOString()
      });
      saveProfileState();

      return jsonResponse({
        ok: true,
        pending: false,
        token: DEMO_TOKEN,
        user: Object.assign({}, profileState),
        message: t('apiRegCreated', { username })
      });
    }

    // POST /api/forgot-password
    if (route === '/api/forgot-password' && method === 'POST') {
      const body = await parseJsonBody(init);
      if (!body.login || !String(body.login).trim()) {
        return jsonResponse({ ok: false, error: t('msgEnterLoginOrEmail') }, 400);
      }
      return jsonResponse({ ok: true, message: t('apiForgotOk') });
    }

    // POST /api/reset-password
    if (route === '/api/reset-password' && method === 'POST') {
      const body = await parseJsonBody(init);
      const pw = String(body.password || '');
      const pw2 = String(body.password_confirm || '');
      if (pw.length < 6) {
        return jsonResponse({ ok: false, error: t('apiBadPwLen') }, 400);
      }
      if (pw !== pw2) {
        return jsonResponse({ ok: false, error: t('msgPwMismatch') }, 400);
      }
      return jsonResponse({ ok: true, message: t('apiResetOk') });
    }

    // GET /api/check/:username
    if (route.startsWith('/api/check/') && method === 'GET') {
      const candidate = decodeURIComponent(route.slice('/api/check/'.length));
      if (!USERNAME_RE.test(candidate)) {
        return jsonResponse({ available: false, reason: 'invalid' });
      }
      return jsonResponse({ available: true });
    }

    // Authenticated routes below
    if (!isAuthorized(init)) {
      return jsonResponse({ ok: false, error: t('apiAuthRequired') }, 401);
    }

    // GET /api/profile
    if (route === '/api/profile' && method === 'GET') {
      return jsonResponse({
        ok: true,
        user: Object.assign({}, profileState)
      });
    }

    // POST /api/profile/bind-email
    if (route === '/api/profile/bind-email' && method === 'POST') {
      const body = await parseJsonBody(init);
      const cleanEmail = String(body.email || '').trim().toLowerCase();
      if (!EMAIL_RE.test(cleanEmail)) {
        return jsonResponse({ ok: false, error: t('apiInvalidEmail') }, 400);
      }
      profileState.email = cleanEmail;
      profileState.emailVerified = false;
      saveProfileState();
      return jsonResponse({
        ok: true,
        email: cleanEmail,
        emailVerified: false,
        message: t('apiBindEmailOk', { email: cleanEmail })
      });
    }

    // POST /api/resend-verification
    if (route === '/api/resend-verification' && method === 'POST') {
      if (!profileState.email) {
        return jsonResponse({ ok: false, error: t('apiNoEmailBound') }, 400);
      }
      return jsonResponse({
        ok: true,
        message: t('apiResendOk', { email: profileState.email })
      });
    }

    // POST /api/change-password
    if (route === '/api/change-password' && method === 'POST') {
      const body = await parseJsonBody(init);
      const oldPw = String(body.old_password || '');
      const newPw = String(body.new_password || '');
      const newPw2 = String(body.new_password_confirm || '');
      if (!oldPw || !newPw || !newPw2) {
        return jsonResponse({ ok: false, error: t('msgFillAllCp') }, 400);
      }
      if (newPw.length < 6 || newPw.length > 72) {
        return jsonResponse({ ok: false, error: t('apiNewPwLen') }, 400);
      }
      if (newPw !== newPw2) {
        return jsonResponse({ ok: false, error: t('msgNewPwMismatch') }, 400);
      }
      return jsonResponse({ ok: true, message: t('apiCpOk') });
    }

    // POST /api/model
    if (route === '/api/model' && method === 'POST') {
      const body = await parseJsonBody(init);
      const model = body.model;
      if (model !== 'classic' && model !== 'slim') {
        return jsonResponse({ ok: false, error: t('apiInvalidModel') }, 400);
      }
      profileState.skinModel = model;
      saveProfileState();
      return jsonResponse({ ok: true, model });
    }

    // DELETE /api/skin
    if (route === '/api/skin' && method === 'DELETE') {
      profileState.hasSkin = false;
      profileState.skinUrl = null;
      saveProfileState();
      return jsonResponse({ ok: true, message: t('msgSkinReset') });
    }

    // DELETE /api/cape
    if (route === '/api/cape' && method === 'DELETE') {
      profileState.hasCape = false;
      profileState.capeUrl = null;
      saveProfileState();
      return jsonResponse({ ok: true, message: t('msgCapeRemoved') });
    }

    // POST /api/skin/upload
    if (route === '/api/skin/upload' && method === 'POST') {
      const file = init && init.body instanceof FormData ? init.body.get('skin') : null;
      if (!file) {
        return jsonResponse({ ok: false, error: t('apiSelectSkinPng') }, 400);
      }
      const dims = await readPngDimensions(file);
      if (!dims) {
        return jsonResponse({ ok: false, error: t('apiInvalidPng') }, 400);
      }
      const valid =
        (dims.width === 64 && dims.height === 64) ||
        (dims.width === 64 && dims.height === 32) ||
        (dims.width === 128 && dims.height === 128);
      if (!valid) {
        return jsonResponse({
          ok: false,
          error: t('apiInvalidSkinSize', { w: dims.width, h: dims.height })
        }, 400);
      }
      const dataUrl = await readFileAsDataUrl(file);
      profileState.hasSkin = true;
      profileState.skinUrl = dataUrl;
      saveProfileState();
      return jsonResponse({
        ok: true,
        message: t('apiSkinUploaded'),
        skinUrl: dataUrl
      });
    }

    // POST /api/cape/upload
    if (route === '/api/cape/upload' && method === 'POST') {
      const file = init && init.body instanceof FormData ? init.body.get('cape') : null;
      if (!file) {
        return jsonResponse({ ok: false, error: t('apiSelectCapePng') }, 400);
      }
      const dims = await readPngDimensions(file);
      if (!dims) {
        return jsonResponse({ ok: false, error: t('apiInvalidPng') }, 400);
      }
      const valid =
        (dims.width === 64 && dims.height === 32) ||
        (dims.width === 22 && dims.height === 17) ||
        (dims.width === 128 && dims.height === 64);
      if (!valid) {
        return jsonResponse({
          ok: false,
          error: t('apiInvalidCapeSize', { w: dims.width, h: dims.height })
        }, 400);
      }
      const dataUrl = await readFileAsDataUrl(file);
      profileState.hasCape = true;
      profileState.capeUrl = dataUrl;
      saveProfileState();
      return jsonResponse({
        ok: true,
        message: t('apiCapeUploaded'),
        capeUrl: dataUrl
      });
    }

    return jsonResponse({ ok: false, error: t('apiUnknownRoute', { route }) }, 404);
  };

  function generateDemoCapeBlob() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 64, 32);

    ctx.fillStyle = '#18142c';
    ctx.fillRect(0, 0, 22, 17);

    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(1, 1, 10, 1);
    ctx.fillRect(1, 16, 10, 1);
    ctx.fillRect(1, 1, 1, 16);
    ctx.fillRect(10, 1, 1, 16);

    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(5, 4, 2, 1);
    ctx.fillRect(4, 5, 4, 2);
    ctx.fillRect(3, 7, 6, 3);
    ctx.fillRect(4, 10, 4, 2);
    ctx.fillRect(5, 12, 2, 1);

    ctx.fillStyle = '#ddd6fe';
    ctx.fillRect(5, 6, 2, 4);

    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(2, 14, 8, 1);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  function triggerFileInputWithFile(inputEl, file) {
    if (!inputEl || !file) return;
    try {
      const dt = new DataTransfer();
      dt.items.add(file);
      inputEl.files = dt.files;
      inputEl.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (_) {}
  }

  function showDemoBannerAlert(msg, type = 'success') {
    const alertContainer = document.getElementById('alert-container');
    if (alertContainer) {
      alertContainer.className = `alert-container alert-${type}`;
      alertContainer.textContent = msg;
      alertContainer.style.display = 'flex';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        alertContainer.style.display = 'none';
      }, 5500);
    }
  }

  // Wire up interactive demo conveniences once DOM & app.js are initialized
  document.addEventListener('DOMContentLoaded', () => {
    // Wire up EN | RU language toggle buttons
    document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.getAttribute('data-lang-switch'), true);
      });
    });

    // Apply initial translations right away (needed immediately if ?lang=ru)
    applyDomTranslations();

    setTimeout(() => {
      // Support ?view=register / ?view=forgot for clean screenshot states
      if (demoParam === 'register') {
        const link = document.getElementById('link-to-register');
        if (link) link.click();
      } else if (demoParam === 'forgot') {
        const link = document.getElementById('link-to-forgot');
        if (link) link.click();
      }

      // Quick "Enter as Demo Player" button
      const demoLoginBtn = document.getElementById('btn-demo-login');
      const loginForm = document.getElementById('login-form');
      if (demoLoginBtn && loginForm) {
        demoLoginBtn.addEventListener('click', () => {
          const u = document.getElementById('login-username');
          const p = document.getElementById('login-password');
          if (u) u.value = profileState.username || 'SurvivorDemo';
          if (p) p.value = 'demo1234';
          loginForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        });
      }

      // Top notice bar quick switcher between Landing and 3D Cabinet
      const quickCabinetLink = document.getElementById('demo-quick-cabinet-link');
      const dashboardEl = document.getElementById('dashboard-section');
      const syncQuickLinkLabel = () => {
        if (!quickCabinetLink) return;
        const isInCabinet = dashboardEl && dashboardEl.style.display !== 'none';
        quickCabinetLink.textContent = isInCabinet ? t('quickToLanding') : t('quickToCabinet');
      };
      if (quickCabinetLink) {
        syncQuickLinkLabel();
        if (dashboardEl && typeof MutationObserver !== 'undefined') {
          new MutationObserver(syncQuickLinkLabel).observe(dashboardEl, {
            attributes: true,
            attributeFilter: ['style']
          });
        }
        window.addEventListener('gp:langchange', syncQuickLinkLabel);
        quickCabinetLink.addEventListener('click', (e) => {
          e.preventDefault();
          const isInCabinet = dashboardEl && dashboardEl.style.display !== 'none';
          if (isInCabinet) {
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) logoutBtn.click();
          } else {
            if (demoLoginBtn) {
              demoLoginBtn.click();
            } else {
              window.location.href = `./index.html?demo=cabinet&lang=${currentLang}`;
            }
          }
        });
      }

      // Demo skin presets inside the Skin card (for visitors without a PNG skin on disk)
      const skinDropzone = document.getElementById('skin-dropzone');
      const skinFileInput = document.getElementById('skin-file-input');
      if (skinDropzone && skinFileInput && !document.getElementById('demo-skin-presets')) {
        const row = document.createElement('div');
        row.id = 'demo-skin-presets';
        row.className = 'demo-preset-row';
        row.innerHTML =
          '<span class="demo-preset-label" data-i18n="presetSkinLabel">Try a preset:</span>' +
          '<button type="button" class="demo-preset-btn" data-skin-preset="./img/tactical.png" data-i18n="presetTactical">Tactical</button>' +
          '<button type="button" class="demo-preset-btn" data-skin-preset="./img/steve.png" data-i18n="presetSurvivor">Survivor</button>' +
          '<button type="button" class="demo-preset-btn" data-skin-preset="./img/alex.png" data-i18n="presetMedic">Medic</button>';
        skinDropzone.insertAdjacentElement('afterend', row);

        row.querySelectorAll('[data-skin-preset]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const url = btn.getAttribute('data-skin-preset');
            try {
              const res = await originalFetch(url);
              const blob = await res.blob();
              const file = new File([blob], 'preset-skin.png', { type: 'image/png' });
              triggerFileInputWithFile(skinFileInput, file);
            } catch (_) {
              showDemoBannerAlert(t('msgPresetLoadErr'), 'error');
            }
          });
        });
      }

      // Demo cape preset inside the Cape card
      const capeDropzone = document.getElementById('cape-dropzone');
      const capeFileInput = document.getElementById('cape-file-input');
      if (capeDropzone && capeFileInput && !document.getElementById('demo-cape-presets')) {
        const row = document.createElement('div');
        row.id = 'demo-cape-presets';
        row.className = 'demo-preset-row';
        row.innerHTML =
          '<span class="demo-preset-label" data-i18n="presetCapeLabel">Quick test:</span>' +
          '<button type="button" class="demo-preset-btn" id="btn-demo-cape-try" data-i18n="presetCapeTry">Try ServerCandy Cape (64×32)</button>';
        capeDropzone.insertAdjacentElement('afterend', row);

        const tryCapeBtn = document.getElementById('btn-demo-cape-try');
        if (tryCapeBtn) {
          tryCapeBtn.addEventListener('click', async () => {
            const blob = await generateDemoCapeBlob();
            if (blob) {
              const file = new File([blob], 'servercandy-cape.png', { type: 'image/png' });
              triggerFileInputWithFile(capeFileInput, file);
            }
          });
        }
      }

      // Re-apply translations so dynamically inserted preset chips pick up currentLang
      applyDomTranslations();
      window.dispatchEvent(new CustomEvent('gp:langchange', { detail: { lang: currentLang } }));

      // Gracefully intercept launcher binary download links (not bundled in GitHub Pages demo)
      document.querySelectorAll('a[href*="downloads/"]').forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          showDemoBannerAlert(t('msgLauncherDemo'));
        });
      });
    }, 0);
  });
})();
