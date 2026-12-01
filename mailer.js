require('dotenv').config();
const nodemailer = require('nodemailer');

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.example.com';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_SECURE = process.env.SMTP_SECURE === 'true' || SMTP_PORT === 465;
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';

const FROM_EMAIL = process.env.SMTP_FROM_EMAIL || 'noreply@example.com';
const FROM_NAME = process.env.SMTP_FROM_NAME || 'ServerCandy';
const SITE_URL = (process.env.SITE_URL || 'https://your-domain.example.com').replace(/\/+$/, '');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }
  return transporter;
}

// Logs emails to stdout when SMTP credentials are not configured (local development)
async function sendMail({ to, subject, html, text }) {
  if (
    !SMTP_PASS ||
    SMTP_PASS.trim() === '' ||
    SMTP_PASS === 'YOUR_SMTP_PASSWORD' ||
    SMTP_PASS === 'your_smtp_key_here'
  ) {
    console.log('\n[MAILER MOCK MODE]');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`From: "${FROM_NAME}" <${FROM_EMAIL}>`);
    if (text) console.log(`Text preview: ${text}`);
    console.log('(SMTP_PASS is not configured in .env; email was logged instead of sent.)\n');
    return { ok: true, mock: true, messageId: 'mock-' + Date.now() };
  }

  try {
    const transport = getTransporter();
    const info = await transport.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to,
      subject,
      text: text || '',
      html
    });
    console.log(`[mailer] Email sent to ${to} (MessageId: ${info.messageId})`);
    return { ok: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[mailer] Failed to send email to ${to}:`, err.message);
    throw err;
  }
}

async function sendRegistrationConfirmationEmail(email, username, token) {
  const verifyLink = `${SITE_URL}/api/verify-email?token=${encodeURIComponent(token)}`;

  const html = `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f3f4f6; margin: 0; padding: 24px; }
    .container { max-width: 540px; margin: 0 auto; background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
    .header { text-align: center; margin-bottom: 24px; }
    .title { font-size: 24px; font-weight: 700; color: #ffffff; margin: 12px 0 6px; }
    .subtitle { font-size: 14px; color: #9ca3af; margin: 0; }
    .content { font-size: 15px; line-height: 1.6; color: #d1d5db; margin-bottom: 28px; }
    .btn-container { text-align: center; margin: 30px 0; }
    .btn { display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff !important; text-decoration: none; font-weight: 600; font-size: 15px; padding: 14px 28px; border-radius: 8px; box-shadow: 0 4px 14px rgba(16,185,129,0.4); }
    .note { font-size: 13px; color: #9ca3af; margin-top: 24px; word-break: break-all; }
    .footer { text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #1f2937; padding-top: 20px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title">Создание аккаунта</div>
      <p class="subtitle">ServerCandy — Minecraft DayZ</p>
    </div>
    <div class="content">
      <p>Здравствуйте, <strong>${username}</strong>!</p>
      <p>Вы подали заявку на регистрацию аккаунта на проекте ServerCandy. Чтобы подтвердить ваш адрес электронной почты и <strong>завершить создание аккаунта</strong>, нажмите кнопку ниже:</p>
      <div class="btn-container">
        <a href="${verifyLink}" target="_blank" class="btn">Активировать аккаунт</a>
      </div>
      <p class="note">Если кнопка не нажимается, скопируйте ссылку и откройте её в браузере:<br><a href="${verifyLink}" style="color: #34d399;">${verifyLink}</a></p>
      <p class="note">Ссылка действительна в течение 24 часов. До подтверждения аккаунт не считается созданным. Если вы не запрашивали регистрацию, просто проигнорируйте это письмо.</p>
    </div>
    <div class="footer">
      &copy; 2026 ServerCandy. Все права защищены.
    </div>
  </div>
</body>
</html>
`;

  const text = `Здравствуйте, ${username}!\n\nПодтвердите ваш email для создания аккаунта на ServerCandy:\n${verifyLink}\n\nСсылка действительна 24 часа.`;

  return sendMail({
    to: email,
    subject: 'Создание аккаунта на ServerCandy',
    html,
    text
  });
}

async function sendVerificationEmail(email, username, token) {
  const verifyLink = `${SITE_URL}/api/verify-email?token=${encodeURIComponent(token)}`;

  const html = `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f3f4f6; margin: 0; padding: 24px; }
    .container { max-width: 540px; margin: 0 auto; background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
    .header { text-align: center; margin-bottom: 24px; }
    .title { font-size: 24px; font-weight: 700; color: #ffffff; margin: 12px 0 6px; }
    .subtitle { font-size: 14px; color: #9ca3af; margin: 0; }
    .content { font-size: 15px; line-height: 1.6; color: #d1d5db; margin-bottom: 28px; }
    .btn-container { text-align: center; margin: 30px 0; }
    .btn { display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #ffffff !important; text-decoration: none; font-weight: 600; font-size: 15px; padding: 14px 28px; border-radius: 8px; box-shadow: 0 4px 14px rgba(37,99,235,0.4); }
    .note { font-size: 13px; color: #9ca3af; margin-top: 24px; word-break: break-all; }
    .footer { text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #1f2937; padding-top: 20px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title">Привязка почты к аккаунту</div>
      <p class="subtitle">ServerCandy — Minecraft DayZ</p>
    </div>
    <div class="content">
      <p>Здравствуйте, <strong>${username}</strong>!</p>
      <p>К вашему аккаунту был привязан этот адрес электронной почты. Чтобы подтвердить привязку и защитить аккаунт, нажмите кнопку ниже:</p>
      <div class="btn-container">
        <a href="${verifyLink}" target="_blank" class="btn">Подтвердить почту</a>
      </div>
      <p class="note">Если кнопка не нажимается, скопируйте ссылку и вставьте её в браузер:<br><a href="${verifyLink}" style="color: #60a5fa;">${verifyLink}</a></p>
      <p class="note">Ссылка действительна в течение 24 часов.</p>
    </div>
    <div class="footer">
      &copy; 2026 ServerCandy. Все права защищены.
    </div>
  </div>
</body>
</html>
`;

  const text = `Здравствуйте, ${username}!\n\nПодтвердите ваш email для аккаунта на ServerCandy:\n${verifyLink}\n\nСсылка действительна 24 часа.`;

  return sendMail({
    to: email,
    subject: 'Подтверждение привязки почты — ServerCandy',
    html,
    text
  });
}

async function sendPasswordResetEmail(email, username, token) {
  const resetLink = `${SITE_URL}/?reset_token=${encodeURIComponent(token)}`;

  const html = `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f3f4f6; margin: 0; padding: 24px; }
    .container { max-width: 540px; margin: 0 auto; background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
    .header { text-align: center; margin-bottom: 24px; }
    .title { font-size: 24px; font-weight: 700; color: #ffffff; margin: 12px 0 6px; }
    .subtitle { font-size: 14px; color: #9ca3af; margin: 0; }
    .content { font-size: 15px; line-height: 1.6; color: #d1d5db; margin-bottom: 28px; }
    .btn-container { text-align: center; margin: 30px 0; }
    .btn { display: inline-block; background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: #ffffff !important; text-decoration: none; font-weight: 600; font-size: 15px; padding: 14px 28px; border-radius: 8px; box-shadow: 0 4px 14px rgba(220,38,38,0.4); }
    .note { font-size: 13px; color: #9ca3af; margin-top: 24px; word-break: break-all; }
    .footer { text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #1f2937; padding-top: 20px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title">Восстановление пароля</div>
      <p class="subtitle">ServerCandy — Minecraft DayZ</p>
    </div>
    <div class="content">
      <p>Здравствуйте, <strong>${username}</strong>!</p>
      <p>Мы получили запрос на сброс пароля для вашего аккаунта. Чтобы установить новый пароль, нажмите кнопку ниже:</p>
      <div class="btn-container">
        <a href="${resetLink}" target="_blank" class="btn">Сбросить пароль</a>
      </div>
      <p class="note">Если кнопка не нажимается, скопируйте ссылку и вставьте её в браузер:<br><a href="${resetLink}" style="color: #60a5fa;">${resetLink}</a></p>
      <p class="note">Ссылка действительна в течение 1 часа.<br>Если вы не запрашивали сброс пароля, не беспокойтесь — ваш пароль останется прежним. Просто проигнорируйте это письмо.</p>
    </div>
    <div class="footer">
      &copy; 2026 ServerCandy. Все права защищены.
    </div>
  </div>
</body>
</html>
`;

  const text = `Здравствуйте, ${username}!\n\nДля сброса пароля от аккаунта ServerCandy перейдите по ссылке:\n${resetLink}\n\nСсылка действительна 1 час. Если вы не запрашивали сброс, проигнорируйте это сообщение.`;

  return sendMail({
    to: email,
    subject: 'Сброс пароля — ServerCandy',
    html,
    text
  });
}

module.exports = {
  sendMail,
  sendRegistrationConfirmationEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  SITE_URL
};
