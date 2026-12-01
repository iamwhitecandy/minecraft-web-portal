require('dotenv').config();
const express    = require('express');
const bcrypt     = require('bcrypt');
const jwt        = require('jsonwebtoken');
const multer     = require('multer');
const { v4: uuidv4 } = require('uuid');
const crypto     = require('crypto');
const rateLimit  = require('express-rate-limit');
const helmet     = require('helmet');
const cors       = require('cors');
const path       = require('path');
const fs         = require('fs');
const db         = require('./db');
const mailer     = require('./mailer');

const app  = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
const SERVER_API_KEY = process.env.SERVER_API_KEY || '';

if (!JWT_SECRET) {
  console.error('[gameportal] JWT_SECRET is not set. Configure .env before starting.');
  process.exit(1);
}

const USERNAME_RE = /^[a-zA-Z0-9_]{3,16}$/;
const PASSWORD_RE = /^.{6,72}$/;
const EMAIL_RE    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SKINS_DIR = path.join(__dirname, 'public', 'skins');
const CLOAKS_DIR = path.join(__dirname, 'public', 'cloaks');
if (!fs.existsSync(SKINS_DIR)) fs.mkdirSync(SKINS_DIR, { recursive: true });
if (!fs.existsSync(CLOAKS_DIR)) fs.mkdirSync(CLOAKS_DIR, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'image/png' || file.originalname.toLowerCase().endsWith('.png')) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только изображения в формате .png.'));
    }
  }
});

function getPngDimensions(buf) {
  if (buf.length < 24) return null;
  // Check PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4E || buf[3] !== 0x47) return null;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(path.join(__dirname, 'public', 'robots.txt'));
});

app.get('/sitemap.xml', (_req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(path.join(__dirname, 'public', 'sitemap.xml'));
});

app.get('/manifest.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.sendFile(path.join(__dirname, 'public', 'manifest.json'));
});

app.get('/play', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'play.html')));
app.get('/privacy', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'privacy.html')));
app.get('/terms', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'terms.html')));
app.get('/refund', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'refund.html')));
app.get('/uninstall', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'uninstall.html')));
app.get('/contacts', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'contacts.html')));

// Default thematic skin fallback for GravitLauncher & Minecraft client
// When /skins/:file is requested and player has no custom skin, serve thematic survivor skin
app.get('/skins/:file', async (req, res, next) => {
  const file = req.params.file;
  if (!file.endsWith('.png') || file === 'icon.png') return next();

  res.setHeader('Cache-Control', 'public, max-age=60, must-revalidate');

  const filePath = path.join(SKINS_DIR, file);
  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }

  const username = file.slice(0, -4);
  try {
    const [rows] = await db.execute('SELECT skin_model FROM users WHERE username = ? LIMIT 1', [username]);
    if (rows.length > 0 && rows[0].skin_model === 'slim') {
      const slimPath = path.join(__dirname, 'public', 'img', 'alex.png');
      if (fs.existsSync(slimPath)) return res.sendFile(slimPath);
    }
  } catch (err) {
  }

  const defaultPath = path.join(__dirname, 'public', 'img', 'steve.png');
  if (fs.existsSync(defaultPath)) {
    return res.sendFile(defaultPath);
  }
  return res.status(404).end();
});

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Требуется авторизация. Выполните вход.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ ok: false, error: 'Сессия истекла. Войдите в аккаунт заново.' });
  }
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { ok: false, error: 'Слишком много попыток. Повторите через 15 минут.' }
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get(['/register/success', '/register-success', '/thank-you'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register-success.html'));
});

app.get('/download', (_req, res) => {
  const filePath = path.join(__dirname, 'public', 'downloads', 'ServerCandy.exe');
  if (fs.existsSync(filePath)) {
    return res.download(filePath, 'ServerCandy.exe');
  }
  return res.redirect('/downloads/ServerCandy.exe');
});

app.get('/download/exe', (_req, res) => {
  const filePath = path.join(__dirname, 'public', 'downloads', 'ServerCandy.exe');
  if (fs.existsSync(filePath)) {
    return res.download(filePath, 'ServerCandy.exe');
  }
  return res.redirect('/downloads/ServerCandy.exe');
});

app.get('/download/jar', (_req, res) => {
  const filePath = path.join(__dirname, 'public', 'downloads', 'ServerCandy.jar');
  if (fs.existsSync(filePath)) {
    return res.download(filePath, 'ServerCandy.jar');
  }
  return res.redirect('/downloads/ServerCandy.jar');
});

app.post('/api/register', authLimiter, async (req, res) => {
  try {
    const { username, email, password, password_confirm } = req.body;

    if (!username || !email || !password || !password_confirm) {
      return res.status(400).json({ ok: false, error: 'Заполните все обязательные поля.' });
    }
    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        ok: false,
        error: 'Никнейм должен быть от 3 до 16 символов (только латиница, цифры и _).'
      });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ ok: false, error: 'Укажите корректный адрес электронной почты.' });
    }
    if (!PASSWORD_RE.test(password)) {
      return res.status(400).json({ ok: false, error: 'Пароль должен быть от 6 до 72 символов.' });
    }
    if (password !== password_confirm) {
      return res.status(400).json({ ok: false, error: 'Пароли не совпадают.' });
    }

    const [existingUser] = await db.execute('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [username]);
    if (existingUser.length > 0) {
      return res.status(409).json({ ok: false, error: 'Пользователь с таким никнеймом уже зарегистрирован.' });
    }

    const [existingEmail] = await db.execute('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [cleanEmail]);
    if (existingEmail.length > 0) {
      return res.status(409).json({ ok: false, error: 'Аккаунт с таким адресом почты уже существует.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 часа

    await db.execute(
      'DELETE FROM pending_registrations WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)',
      [username, cleanEmail]
    );

    await db.execute(
      'INSERT INTO pending_registrations (token, username, email, password_hash, expires_at) VALUES (?, ?, ?, ?, ?)',
      [token, username, cleanEmail, hash, expiresAt]
    );

    try {
      await mailer.sendRegistrationConfirmationEmail(cleanEmail, username, token);
    } catch (mailErr) {
      console.error('[register mailer error]', mailErr.message);
    }

    return res.status(200).json({
      ok: true,
      pending: true,
      email: cleanEmail,
      username,
      message: `Заявка принята! Мы отправили письмо с подтверждением на ${cleanEmail}. Перейдите по ссылке в письме, чтобы завершить создание аккаунта.`
    });

  } catch (err) {
    console.error('[register error]', err);
    return res.status(500).json({ ok: false, error: 'Ошибка сервера при регистрации. Повторите попытку позже.' });
  }
});

app.get('/api/verify-email', async (req, res) => {
  const token = req.query.token;
  if (!token || typeof token !== 'string') {
    return res.status(400).send(renderVerifyResultHtml(false, 'Некорректная ссылка подтверждения.'));
  }

  try {
    const cleanToken = token.trim();

    const [pendingRows] = await db.execute(
      'SELECT id, username, email, password_hash, expires_at FROM pending_registrations WHERE token = ? LIMIT 1',
      [cleanToken]
    );

    if (pendingRows.length > 0) {
      const pending = pendingRows[0];

      if (pending.expires_at && new Date(pending.expires_at) < new Date()) {
        await db.execute('DELETE FROM pending_registrations WHERE id = ?', [pending.id]);
        return res.status(400).send(renderVerifyResultHtml(false, 'Срок действия ссылки истек (24 часа). Пожалуйста, пройдите регистрацию заново.'));
      }

      const [conflictUser] = await db.execute('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [pending.username]);
      if (conflictUser.length > 0) {
        await db.execute('DELETE FROM pending_registrations WHERE id = ?', [pending.id]);
        return res.status(409).send(renderVerifyResultHtml(false, 'К сожалению, этот никнейм уже был занят другим игроком.'));
      }

      const uuid = uuidv4();
      await db.execute(
        `INSERT INTO users (username, email, email_verified, password, uuid, accessToken, serverID, hwidId, skin_model)
         VALUES (?, ?, 1, ?, ?, NULL, NULL, NULL, 'classic')`,
        [pending.username, pending.email, pending.password_hash, uuid]
      );

      await db.execute('DELETE FROM pending_registrations WHERE id = ?', [pending.id]);

      return res.send(renderVerifyResultHtml(
        true,
        `Аккаунт "${pending.username}" успешно создан и активирован! Теперь вы можете войти в игру через лаунчер или на сайте.`
      ));
    }

    const [userRows] = await db.execute(
      'SELECT id, username, email, email_verified, verification_expires FROM users WHERE verification_token = ? LIMIT 1',
      [cleanToken]
    );

    if (userRows.length > 0) {
      const user = userRows[0];
      if (user.verification_expires && new Date(user.verification_expires) < new Date()) {
        return res.status(400).send(renderVerifyResultHtml(false, 'Срок действия ссылки истек (24 часа). Запросите новое письмо в личном кабинете.'));
      }

      await db.execute(
        'UPDATE users SET email_verified = 1, verification_token = NULL, verification_expires = NULL WHERE id = ?',
        [user.id]
      );

      return res.send(renderVerifyResultHtml(true, `Почта ${user.email} успешно подтверждена! Аккаунт "${user.username}" защищен.`));
    }

    return res.status(400).send(renderVerifyResultHtml(false, 'Ссылка подтверждения недействительна или уже использована.'));

  } catch (err) {
    console.error('[verify-email error]', err);
    return res.status(500).send(renderVerifyResultHtml(false, 'Ошибка сервера при подтверждении почты.'));
  }
});

function renderVerifyResultHtml(isSuccess, message) {
  const title = isSuccess ? 'Успешно!' : 'Ошибка подтверждения';
  const icon = isSuccess ? '✅' : '❌';
  const color = isSuccess ? '#22c55e' : '#ef4444';
  const redirectMeta = isSuccess ? '<meta http-equiv="refresh" content="5;url=/" />' : '';

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — ServerCandy</title>
  ${redirectMeta}
  <style>
    body { margin: 0; background: #0b0f19; color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; box-sizing: border-box; }
    .card { max-width: 480px; width: 100%; background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 36px; text-align: center; box-shadow: 0 15px 35px rgba(0,0,0,0.6); }
    .icon { font-size: 54px; margin-bottom: 16px; }
    h1 { font-size: 24px; margin: 0 0 12px; color: ${color}; }
    p { font-size: 15px; color: #9ca3af; line-height: 1.6; margin: 0 0 28px; }
    .btn { display: inline-block; background: #2563eb; color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; font-size: 15px; transition: background 0.2s; }
    .btn:hover { background: #1d4ed8; }
    .hint { font-size: 13px; color: #6b7280; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">${icon}</div>
    <h1>${title}</h1>
    <p>${message}</p>
    <a href="/" class="btn">Войти в аккаунт</a>
    ${isSuccess ? '<div class="hint">Автоматический переход на сайт через 5 секунд...</div>' : ''}
  </div>
</body>
</html>`;
}

app.post('/api/resend-verification', authLimiter, async (req, res) => {
  try {
    let username = null;
    let email = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
        username = decoded.username;
      } catch (e) {}
    }

    if (!username && req.body.login) {
      username = req.body.login.trim();
    }

    if (!username) {
      return res.status(400).json({ ok: false, error: 'Укажите никнейм или почту.' });
    }

    const [pendingRows] = await db.execute(
      'SELECT id, username, email FROM pending_registrations WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1',
      [username, username]
    );

    if (pendingRows.length > 0) {
      const p = pendingRows[0];
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await db.execute('UPDATE pending_registrations SET token = ?, expires_at = ? WHERE id = ?', [token, expiresAt, p.id]);
      await mailer.sendRegistrationConfirmationEmail(p.email, p.username, token);
      return res.json({ ok: true, message: `Письмо для создания аккаунта повторно отправлено на ${p.email}!` });
    }

    const [rows] = await db.execute(
      'SELECT id, username, email, email_verified FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1',
      [username, username]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Заявка или аккаунт с такими данными не найдены.' });
    }

    const user = rows[0];
    if (!user.email) {
      return res.status(400).json({ ok: false, error: 'К аккаунту не привязана почта. Добавьте её в личном кабинете.' });
    }
    if (user.email_verified) {
      return res.status(400).json({ ok: false, error: 'Почта уже подтверждена.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await db.execute(
      'UPDATE users SET verification_token = ?, verification_expires = ? WHERE id = ?',
      [verificationToken, verificationExpires, user.id]
    );

    await mailer.sendVerificationEmail(user.email, user.username, verificationToken);

    return res.json({ ok: true, message: `Письмо с подтверждением отправлено на ${user.email}!` });
  } catch (err) {
    console.error('[resend-verification error]', err);
    return res.status(500).json({ ok: false, error: 'Не удалось отправить письмо. Попробуйте позже.' });
  }
});

app.post('/api/forgot-password', authLimiter, async (req, res) => {
  try {
    const { login } = req.body;
    if (!login || typeof login !== 'string') {
      return res.status(400).json({ ok: false, error: 'Укажите никнейм или адрес почты.' });
    }

    const cleanLogin = login.trim();
    const [rows] = await db.execute(
      'SELECT id, username, email FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) LIMIT 1',
      [cleanLogin, cleanLogin]
    );

    if (rows.length > 0 && rows[0].email) {
      const user = rows[0];
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await db.execute(
        'UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?',
        [resetToken, resetExpires, user.id]
      );

      try {
        await mailer.sendPasswordResetEmail(user.email, user.username, resetToken);
      } catch (mErr) {
        console.error('[forgot-password mailer error]', mErr);
      }
    }

    // Always return success message for user security privacy
    return res.json({
      ok: true,
      message: 'Если такой аккаунт существует и к нему привязана почта, ссылка для сброса пароля отправлена.'
    });
  } catch (err) {
    console.error('[forgot-password error]', err);
    return res.status(500).json({ ok: false, error: 'Ошибка сервера. Попробуйте позже.' });
  }
});

app.post('/api/reset-password', authLimiter, async (req, res) => {
  try {
    const { token, password, password_confirm } = req.body;
    if (!token || !password || !password_confirm) {
      return res.status(400).json({ ok: false, error: 'Все поля обязательны для заполнения.' });
    }
    if (!PASSWORD_RE.test(password)) {
      return res.status(400).json({ ok: false, error: 'Пароль должен быть от 6 до 72 символов.' });
    }
    if (password !== password_confirm) {
      return res.status(400).json({ ok: false, error: 'Пароли не совпадают.' });
    }

    const [rows] = await db.execute(
      'SELECT id, username, reset_expires FROM users WHERE reset_token = ? LIMIT 1',
      [token.trim()]
    );

    if (rows.length === 0) {
      return res.status(400).json({ ok: false, error: 'Ссылка сброса пароля недействительна или уже использована.' });
    }

    const user = rows[0];
    if (user.reset_expires && new Date(user.reset_expires) < new Date()) {
      return res.status(400).json({ ok: false, error: 'Срок действия ссылки истек (1 час). Запросите сброс пароля заново.' });
    }

    const hash = await bcrypt.hash(password, 10);
    await db.execute(
      'UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
      [hash, user.id]
    );

    return res.json({ ok: true, message: 'Пароль успешно изменен! Теперь вы можете войти с новым паролем.' });
  } catch (err) {
    console.error('[reset-password error]', err);
    return res.status(500).json({ ok: false, error: 'Ошибка сервера при смене пароля.' });
  }
});

app.post('/api/change-password', requireAuth, async (req, res) => {
  try {
    const { old_password, new_password, new_password_confirm } = req.body;
    if (!old_password || !new_password || !new_password_confirm) {
      return res.status(400).json({ ok: false, error: 'Заполните все поля смены пароля.' });
    }
    if (!PASSWORD_RE.test(new_password)) {
      return res.status(400).json({ ok: false, error: 'Новый пароль должен быть от 6 до 72 символов.' });
    }
    if (new_password !== new_password_confirm) {
      return res.status(400).json({ ok: false, error: 'Новые пароли не совпадают.' });
    }

    const [rows] = await db.execute(
      'SELECT id, password FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1',
      [req.user.username]
    );
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Пользователь не найден.' });
    }

    const user = rows[0];
    const match = await bcrypt.compare(old_password, user.password);
    if (!match) {
      return res.status(400).json({ ok: false, error: 'Неверный текущий пароль.' });
    }

    const hash = await bcrypt.hash(new_password, 10);
    await db.execute('UPDATE users SET password = ? WHERE id = ?', [hash, user.id]);

    return res.json({ ok: true, message: 'Пароль успешно обновлен!' });
  } catch (err) {
    console.error('[change-password error]', err);
    return res.status(500).json({ ok: false, error: 'Ошибка сервера при смене пароля.' });
  }
});

app.post('/api/profile/bind-email', requireAuth, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ ok: false, error: 'Укажите адрес электронной почты.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ ok: false, error: 'Некорректный адрес электронной почты.' });
    }

    const [existing] = await db.execute(
      'SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND LOWER(username) != LOWER(?) LIMIT 1',
      [cleanEmail, req.user.username]
    );
    if (existing.length > 0) {
      return res.status(409).json({ ok: false, error: 'Этот адрес почты уже привязан к другому аккаунту.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await db.execute(
      'UPDATE users SET email = ?, email_verified = 0, verification_token = ?, verification_expires = ? WHERE LOWER(username) = LOWER(?)',
      [cleanEmail, verificationToken, verificationExpires, req.user.username]
    );

    try {
      await mailer.sendVerificationEmail(cleanEmail, req.user.username, verificationToken);
    } catch (mErr) {
      console.error('[bind-email mailer error]', mErr.message);
    }

    return res.json({
      ok: true,
      email: cleanEmail,
      emailVerified: false,
      message: `Почта сохранена! Письмо со ссылкой для подтверждения отправлено на ${cleanEmail}.`
    });
  } catch (err) {
    console.error('[bind-email error]', err);
    return res.status(500).json({ ok: false, error: 'Ошибка при сохранении почты.' });
  }
});

app.post('/api/login', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ ok: false, error: 'Укажите никнейм и пароль.' });
    }

    const [rows] = await db.execute(
      'SELECT id, username, password, uuid, email, email_verified, skin_model, balance, created_at FROM users WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      const [pending] = await db.execute(
        'SELECT id, email FROM pending_registrations WHERE LOWER(username) = LOWER(?) LIMIT 1',
        [username]
      );
      if (pending.length > 0) {
        return res.status(403).json({
          ok: false,
          error: `Аккаунт еще не создан! Мы отправили письмо со ссылкой для создания аккаунта на ${pending[0].email}. Перейдите по ней в письме.`
        });
      }
      return res.status(401).json({ ok: false, error: 'Неверный логин или пароль.' });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ ok: false, error: 'Неверный логин или пароль.' });
    }

    const token = jwt.sign({ username: user.username, uuid: user.uuid }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      ok: true,
      token,
      user: {
        username: user.username,
        uuid: user.uuid,
        email: user.email || null,
        emailVerified: Boolean(user.email_verified),
        balance: user.balance || 0,
        skinModel: user.skin_model || 'classic',
        createdAt: user.created_at
      }
    });

  } catch (err) {
    console.error('[login error]', err);
    return res.status(500).json({ ok: false, error: 'Ошибка сервера. Попробуйте позже.' });
  }
});

app.get('/api/profile', requireAuth, async (req, res) => {
  try {
    const { username } = req.user;
    const [rows] = await db.execute(
      'SELECT id, username, uuid, email, email_verified, balance, skin_model, created_at FROM users WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Пользователь не найден.' });
    }

    const user = rows[0];
    const hasSkin = fs.existsSync(path.join(SKINS_DIR, `${username}.png`));
    const hasCape = fs.existsSync(path.join(CLOAKS_DIR, `${username}.png`));

    return res.json({
      ok: true,
      user: {
        username: user.username,
        uuid: user.uuid,
        email: user.email || null,
        emailVerified: Boolean(user.email_verified),
        balance: user.balance || 0,
        skinModel: user.skin_model || 'classic',
        createdAt: user.created_at,
        hasSkin,
        hasCape,
        skinUrl: hasSkin ? `/skins/${username}.png?t=${Date.now()}` : null,
        capeUrl: hasCape ? `/cloaks/${username}.png?t=${Date.now()}` : null
      }
    });
  } catch (err) {
    console.error('[profile error]', err);
    return res.status(500).json({ ok: false, error: 'Ошибка сервера.' });
  }
});

app.post('/api/skin/upload', requireAuth, upload.single('skin'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'Выберите PNG-файл скина.' });
    }

    const dims = getPngDimensions(req.file.buffer);
    if (!dims) {
      return res.status(400).json({ ok: false, error: 'Некорректный формат PNG-изображения.' });
    }

    const validDims = (dims.width === 64 && dims.height === 64) || (dims.width === 64 && dims.height === 32) || (dims.width === 128 && dims.height === 128);
    if (!validDims) {
      return res.status(400).json({
        ok: false,
        error: `Неверный размер скина (${dims.width}x${dims.height}). Поддерживаются форматы 64x64, 64x32 или 128x128 px.`
      });
    }

    const username = req.user.username;
    const skinPath = path.join(SKINS_DIR, `${username}.png`);
    fs.writeFileSync(skinPath, req.file.buffer);

    return res.json({
      ok: true,
      message: 'Скин успешно загружен и обновлён!',
      skinUrl: `/skins/${username}.png?t=${Date.now()}`
    });
  } catch (err) {
    console.error('[skin upload error]', err);
    return res.status(500).json({ ok: false, error: 'Не удалось загрузить скин.' });
  }
});

app.post('/api/cape/upload', requireAuth, upload.single('cape'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'Выберите PNG-файл плаща.' });
    }

    const dims = getPngDimensions(req.file.buffer);
    if (!dims) {
      return res.status(400).json({ ok: false, error: 'Некорректный формат PNG-изображения.' });
    }

    const validDims = (dims.width === 64 && dims.height === 32) || (dims.width === 22 && dims.height === 17) || (dims.width === 128 && dims.height === 64);
    if (!validDims) {
      return res.status(400).json({
        ok: false,
        error: `Неверный размер плаща (${dims.width}x${dims.height}). Поддерживаются форматы 64x32 или 128x64 px.`
      });
    }

    const username = req.user.username;
    const capePath = path.join(CLOAKS_DIR, `${username}.png`);
    fs.writeFileSync(capePath, req.file.buffer);

    return res.json({
      ok: true,
      message: 'Плащ успешно загружен!',
      capeUrl: `/cloaks/${username}.png?t=${Date.now()}`
    });
  } catch (err) {
    console.error('[cape upload error]', err);
    return res.status(500).json({ ok: false, error: 'Не удалось загрузить плащ.' });
  }
});

app.delete('/api/skin', requireAuth, async (req, res) => {
  try {
    const username = req.user.username;
    const skinPath = path.join(SKINS_DIR, `${username}.png`);
    if (fs.existsSync(skinPath)) fs.unlinkSync(skinPath);
    return res.json({ ok: true, message: 'Скин сброшен на стандартный.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Не удалось сбросить скин.' });
  }
});

app.delete('/api/cape', requireAuth, async (req, res) => {
  try {
    const username = req.user.username;
    const capePath = path.join(CLOAKS_DIR, `${username}.png`);
    if (fs.existsSync(capePath)) fs.unlinkSync(capePath);
    return res.json({ ok: true, message: 'Плащ удалён.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Не удалось удалить плащ.' });
  }
});

app.post('/api/model', requireAuth, async (req, res) => {
  try {
    const { model } = req.body;
    if (model !== 'classic' && model !== 'slim') {
      return res.status(400).json({ ok: false, error: 'Модель должна быть "classic" или "slim".' });
    }
    const username = req.user.username;
    await db.execute('UPDATE users SET skin_model = ? WHERE username = ?', [model, username]);
    return res.json({ ok: true, model });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Не удалось обновить модель.' });
  }
});

app.get('/api/check/:username', async (req, res) => {
  const { username } = req.params;
  if (!USERNAME_RE.test(username)) {
    return res.json({ available: false, reason: 'invalid' });
  }
  const [rows] = await db.execute('SELECT id FROM users WHERE username = ?', [username]);
  res.json({ available: rows.length === 0 });
});

async function initBillingTables() {
  try {
    await db.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS balance INT NOT NULL DEFAULT 0;");
    await db.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_id BIGINT DEFAULT NULL UNIQUE;");

    await db.execute(`
      CREATE TABLE IF NOT EXISTS donate_purchases (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(64) NOT NULL,
        item_id VARCHAR(64) NOT NULL,
        cost INT NOT NULL,
        tx_id VARCHAR(128) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_username (username),
        INDEX idx_tx_id (tx_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS donate_transfers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        from_username VARCHAR(64) NOT NULL,
        to_username VARCHAR(64) NOT NULL,
        amount INT NOT NULL,
        tx_id VARCHAR(128) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_from (from_username),
        INDEX idx_to (to_username),
        INDEX idx_tx (tx_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('[gameportal] Billing tables (donate_purchases, donate_transfers) verified.');
  } catch (err) {
    console.error('[gameportal] Error initializing billing tables:', err.message);
  }
}

function requireServerApiKey(req, res, next) {
  if (!SERVER_API_KEY) {
    return res.status(503).json({ ok: false, error: 'Server API key is not configured.' });
  }
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Unauthorized: Missing API token.' });
  }
  const token = authHeader.split(' ')[1];
  const tokenBuf = Buffer.from(token);
  const keyBuf = Buffer.from(SERVER_API_KEY);
  if (tokenBuf.length !== keyBuf.length || !crypto.timingSafeEqual(tokenBuf, keyBuf)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized: Invalid server API key.' });
  }
  next();
}

const serverApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  message: { ok: false, error: 'Too many requests to Server API.' }
});

app.get('/api/server/balance', serverApiLimiter, requireServerApiKey, async (req, res) => {
  try {
    const username = req.query.username;
    if (!username || typeof username !== 'string') {
      return res.status(400).json({ ok: false, error: 'Username is required.' });
    }
    const [rows] = await db.execute(
      'SELECT id, username, balance FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1',
      [username.trim()]
    );
    if (rows.length === 0) {
      return res.json({ ok: true, username: username.trim(), balance: 0, exists: false });
    }
    return res.json({ ok: true, username: rows[0].username, balance: rows[0].balance || 0, exists: true });
  } catch (err) {
    console.error('[ServerAPI] Error fetching balance:', err);
    return res.status(500).json({ ok: false, error: 'Database error.' });
  }
});

app.post('/api/server/add-balance', serverApiLimiter, requireServerApiKey, async (req, res) => {
  try {
    const { username, amount } = req.body;
    if (!username || typeof amount !== 'number') {
      return res.status(400).json({ ok: false, error: 'Invalid parameters: username, amount required.' });
    }
    const cleanUser = username.trim();
    const [userRows] = await db.execute(
      'SELECT id, username, balance FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1',
      [cleanUser]
    );
    if (userRows.length === 0) {
      await db.execute(
        'INSERT INTO users (username, password, balance, created_at) VALUES (?, ?, ?, NOW())',
        [cleanUser, 'IN_GAME_USER', amount]
      );
      return res.json({ ok: true, username: cleanUser, new_balance: amount, created: true });
    }
    const user = userRows[0];
    const newBal = (user.balance || 0) + amount;
    await db.execute('UPDATE users SET balance = ? WHERE id = ?', [newBal, user.id]);
    return res.json({ ok: true, username: user.username, new_balance: newBal });
  } catch (err) {
    console.error('[ServerAPI] Error adding balance:', err);
    return res.status(500).json({ ok: false, error: 'Database error.' });
  }
});

app.post('/api/server/set-balance', serverApiLimiter, requireServerApiKey, async (req, res) => {
  try {
    const { username, balance } = req.body;
    if (!username || typeof balance !== 'number') {
      return res.status(400).json({ ok: false, error: 'Invalid parameters: username, balance required.' });
    }
    const cleanUser = username.trim();
    const [userRows] = await db.execute(
      'SELECT id, username, balance FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1',
      [cleanUser]
    );
    const newBal = Math.max(0, balance);
    if (userRows.length === 0) {
      await db.execute(
        'INSERT INTO users (username, password, balance, created_at) VALUES (?, ?, ?, NOW())',
        [cleanUser, 'IN_GAME_USER', newBal]
      );
      return res.json({ ok: true, username: cleanUser, new_balance: newBal, created: true });
    }
    const user = userRows[0];
    await db.execute('UPDATE users SET balance = ? WHERE id = ?', [newBal, user.id]);
    return res.json({ ok: true, username: user.username, new_balance: newBal });
  } catch (err) {
    console.error('[ServerAPI] Error setting balance:', err);
    return res.status(500).json({ ok: false, error: 'Database error.' });
  }
});

app.post('/api/server/purchase', serverApiLimiter, requireServerApiKey, async (req, res) => {
  let conn;
  try {
    const { username, item_id, cost, tx_id } = req.body;
    if (!username || !item_id || typeof cost !== 'number' || cost <= 0 || !tx_id) {
      return res.status(400).json({ ok: false, error: 'Invalid parameters: username, item_id, cost (> 0), tx_id required.' });
    }

    conn = await db.getConnection();
    await conn.beginTransaction();

    const [existingTx] = await conn.execute(
      'SELECT id, cost, created_at FROM donate_purchases WHERE tx_id = ? LIMIT 1',
      [tx_id]
    );
    if (existingTx.length > 0) {
      await conn.commit();
      return res.json({ ok: true, duplicated: true, message: 'Transaction already processed.' });
    }

    const [userRows] = await conn.execute(
      'SELECT id, username, balance FROM users WHERE LOWER(username) = LOWER(?) FOR UPDATE',
      [username.trim()]
    );
    if (userRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ ok: false, error: 'user_not_found', message: `Игрок '${username}' не найден.` });
    }

    const user = userRows[0];
    const currentBalance = user.balance || 0;
    if (currentBalance < cost) {
      await conn.rollback();
      return res.status(400).json({
        ok: false,
        error: 'insufficient_funds',
        current_balance: currentBalance,
        required: cost,
        message: 'Недостаточно Candy Coins для покупки.'
      });
    }

    const newBalance = currentBalance - cost;
    await conn.execute('UPDATE users SET balance = ? WHERE id = ?', [newBalance, user.id]);

    await conn.execute(
      'INSERT INTO donate_purchases (username, item_id, cost, tx_id, created_at) VALUES (?, ?, ?, ?, NOW())',
      [user.username, item_id, cost, tx_id]
    );

    await conn.commit();
    return res.json({
      ok: true,
      username: user.username,
      item_id,
      cost,
      new_balance: newBalance,
      tx_id
    });
  } catch (err) {
    if (conn) await conn.rollback();
    console.error('[ServerAPI] Purchase error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error.' });
  } finally {
    if (conn) conn.release();
  }
});

app.post('/api/server/transfer', serverApiLimiter, requireServerApiKey, async (req, res) => {
  let conn;
  try {
    const { from_username, to_username, amount, tx_id } = req.body;
    if (!from_username || !to_username || typeof amount !== 'number' || amount <= 0 || !tx_id) {
      return res.status(400).json({ ok: false, error: 'Invalid parameters: from_username, to_username, amount (> 0), tx_id required.' });
    }
    if (from_username.trim().toLowerCase() === to_username.trim().toLowerCase()) {
      return res.status(400).json({ ok: false, error: 'cannot_transfer_to_self', message: 'Нельзя переводить монеты самому себе.' });
    }

    conn = await db.getConnection();
    await conn.beginTransaction();

    const [existingTx] = await conn.execute(
      'SELECT id FROM donate_transfers WHERE tx_id = ? LIMIT 1',
      [tx_id]
    );
    if (existingTx.length > 0) {
      await conn.commit();
      return res.json({ ok: true, duplicated: true, message: 'Transfer already processed.' });
    }

    const [senderRows] = await conn.execute(
      'SELECT id, username, balance FROM users WHERE LOWER(username) = LOWER(?) FOR UPDATE',
      [from_username.trim()]
    );
    if (senderRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ ok: false, error: 'sender_not_found', message: `Отправитель '${from_username}' не найден.` });
    }

    const [recipRows] = await conn.execute(
      'SELECT id, username, balance FROM users WHERE LOWER(username) = LOWER(?) FOR UPDATE',
      [to_username.trim()]
    );
    if (recipRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ ok: false, error: 'recipient_not_found', message: `Получатель '${to_username}' не найден.` });
    }

    const sender = senderRows[0];
    const recip = recipRows[0];
    const senderBalance = sender.balance || 0;

    if (senderBalance < amount) {
      await conn.rollback();
      return res.status(400).json({
        ok: false,
        error: 'insufficient_funds',
        current_balance: senderBalance,
        required: amount,
        message: 'Недостаточно Candy Coins для перевода.'
      });
    }

    const senderNewBalance = senderBalance - amount;
    const recipNewBalance = (recip.balance || 0) + amount;

    await conn.execute('UPDATE users SET balance = ? WHERE id = ?', [senderNewBalance, sender.id]);
    await conn.execute('UPDATE users SET balance = ? WHERE id = ?', [recipNewBalance, recip.id]);

    await conn.execute(
      'INSERT INTO donate_transfers (from_username, to_username, amount, tx_id, created_at) VALUES (?, ?, ?, ?, NOW())',
      [sender.username, recip.username, amount, tx_id]
    );

    await conn.commit();
    return res.json({
      ok: true,
      from_username: sender.username,
      to_username: recip.username,
      amount,
      sender_new_balance: senderNewBalance,
      tx_id
    });
  } catch (err) {
    if (conn) await conn.rollback();
    console.error('[ServerAPI] Transfer error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error.' });
  } finally {
    if (conn) conn.release();
  }
});

async function initAuthEmailTables() {
  const alterColumns = [
    "ALTER TABLE users ADD COLUMN email VARCHAR(255) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN verification_token VARCHAR(255) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN verification_expires DATETIME DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN reset_token VARCHAR(255) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN reset_expires DATETIME DEFAULT NULL"
  ];

  for (const q of alterColumns) {
    try {
      await db.execute(q);
    } catch (err) {
      if (err.errno !== 1060 && err.code !== 'ER_DUP_FIELDNAME') {
        // Silently skip if column already exists
      }
    }
  }

  // Pending registrations queue: accounts are created in `users` ONLY after email verification link is clicked!
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS pending_registrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        token VARCHAR(255) NOT NULL UNIQUE,
        username VARCHAR(64) NOT NULL,
        email VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL,
        INDEX idx_token (token),
        INDEX idx_username (username),
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  } catch (err) {
    console.error('[gameportal] pending_registrations init note:', err.message);
  }

  console.log('[gameportal] Auth & email security columns and pending_registrations queue verified.');
}

app.listen(PORT, async () => {
  console.log(`[gameportal] Running at http://localhost:${PORT}`);
  await initBillingTables();
  await initAuthEmailTables();
});
