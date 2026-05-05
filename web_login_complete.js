const crypto = require('crypto');
const readline = require('readline');
const { getServer, request, saveCookie } = require('./api_http.js');

function generateDeviceId() {
  return crypto.randomBytes(16).toString('hex').toUpperCase();
}

function generateSessionId() {
  return `${Date.now()}_${Math.floor(Math.random() * 1000).toString().padStart(4, '0')}`;
}

async function initWebSession() {
  const sessionData = {
    deviceId: generateDeviceId(),
    sessionId: generateSessionId(),
    _ntes_nuid: crypto.randomBytes(16).toString('hex'),
    _ntes_nnid: `${Date.now()},${Date.now()}`,
    NMTID: crypto.randomBytes(16).toString('hex')
  };

  console.log('初始化Web会话...');
  console.log('设备ID:', sessionData.deviceId);

  return sessionData;
}

async function sendWebCaptchaComplete(phone, sessionData) {
  try {
    console.log('发送验证码请求到 API server');
    return request(
      '/captcha/sent',
      {
        phone,
        ctcode: '86'
      },
      { cookie: sessionData }
    );
  } catch (error) {
    console.error('发送失败:', error);
    return error;
  }
}

async function loginWebComplete(phone, captcha, sessionData) {
  try {
    console.log('发送登录请求到 API server');
    return request(
      '/login/cellphone',
      {
        phone,
        captcha,
        countrycode: '86'
      },
      { cookie: sessionData }
    );
  } catch (error) {
    console.error('登录失败:', error);
    return error;
  }
}

async function handleSecurityCheck(redirectUrl) {
  return {
    needManualVerification: true,
    message: '需要在浏览器中完成安全验证',
    url: redirectUrl
  };
}

async function completeWebLogin() {
  console.log('=== 网易云音乐Web端完整登录流程 ===');
  console.log('API服务器:', getServer());
  console.log('');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = query => new Promise(resolve => rl.question(query, resolve));

  try {
    const sessionData = await initWebSession();
    const phone = await question('\n请输入手机号: ');

    console.log('\n正在发送验证码...');
    const sendResult = await sendWebCaptchaComplete(phone, sessionData);

    console.log('发送结果:', {
      code: sendResult.body?.code,
      data: sendResult.body?.data,
      message: sendResult.body?.message
    });

    if (sendResult.body && (sendResult.body.code === 200 || sendResult.body.data === true)) {
      console.log('验证码已发送');

      const captcha = await question('请输入收到的验证码: ');
      console.log(`验证码长度: ${captcha.length}位`);

      console.log('\n正在登录...');
      const loginResult = await loginWebComplete(phone, captcha, sessionData);

      console.log('登录结果:', {
        code: loginResult.body?.code,
        message: loginResult.body?.message || loginResult.body?.msg
      });

      if (loginResult.body?.code === 8810) {
        const securityResult = await handleSecurityCheck(loginResult.body.redirectUrl);

        if (securityResult.needManualVerification) {
          console.log('\n', securityResult.message);
          console.log('请在浏览器中访问以下链接完成验证:');
          console.log(securityResult.url);
          console.log('\n完成验证后，请重新运行此脚本');
        }
      } else if (loginResult.body?.code === 200) {
        console.log('\n登录成功');
        console.log('用户信息:', {
          userId: loginResult.body.profile?.userId,
          nickname: loginResult.body.profile?.nickname
        });

        const cookie = loginResult.body.cookie || loginResult.cookie;
        if (saveCookie('cookie_web_complete.txt', cookie)) {
          console.log('\nCookie已保存到 cookie_web_complete.txt');
        }
      } else {
        console.log('\n登录失败');
        console.log('完整响应:', loginResult.body);
      }
    } else {
      console.log('\n发送验证码失败');
      console.log('请检查手机号是否正确');
    }
  } catch (error) {
    console.error('\n发生错误:', error);
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  completeWebLogin();
}

module.exports = {
  initWebSession,
  sendWebCaptchaComplete,
  loginWebComplete,
  handleSecurityCheck,
  completeWebLogin
};
