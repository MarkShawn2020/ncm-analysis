const readline = require('readline');
const { getServer, request, saveCookie } = require('./api_http.js');

async function sendCaptcha(phone) {
  try {
    const result = await request('/captcha/sent', {
      phone,
      ctcode: '86'
    });
    console.log('验证码发送结果:', result.body);
    return result;
  } catch (error) {
    console.error('发送验证码失败:', error);
    return null;
  }
}

async function verifyCaptcha(phone, captcha) {
  try {
    const result = await request('/captcha/verify', {
      phone,
      captcha,
      ctcode: '86'
    });
    console.log('验证码验证结果:', result.body);
    return result;
  } catch (error) {
    console.error('验证验证码失败:', error);
    return null;
  }
}

async function loginWithCaptcha(phone, captcha, countrycode = '86', cookieFile = 'cookie.txt') {
  try {
    const result = await request('/login/cellphone', {
      phone,
      captcha,
      countrycode
    });

    const cookie = result.body.cookie || result.cookie;
    console.log('登录结果:', {
      code: result.body.code,
      message: result.body.message || result.body.msg,
      hasProfile: !!result.body.profile,
      hasCookie: !!cookie
    });

    if (result.body.code === 200) {
      console.log('登录成功');
      console.log('用户ID:', result.body.profile?.userId);
      console.log('昵称:', result.body.profile?.nickname);

      if (saveCookie(cookieFile, cookie)) {
        console.log(`Cookie已保存到${cookieFile}`);
      }
    }

    return result;
  } catch (error) {
    console.error('登录失败:', error);
    return null;
  }
}

async function main() {
  console.log('=== 网易云音乐API登录测试 ===');
  console.log('API服务器:', getServer());
  console.log('');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = query => new Promise(resolve => rl.question(query, resolve));

  try {
    const phone = await question('请输入手机号: ');

    console.log('\n正在发送验证码...');
    const sendResult = await sendCaptcha(phone);

    if (sendResult && sendResult.body.code === 200) {
      const captcha = await question('请输入收到的验证码: ');

      console.log('\n正在登录...');
      const loginResult = await loginWithCaptcha(phone, captcha);

      if (loginResult && loginResult.body.code === 200) {
        console.log('\n登录成功');
      } else {
        console.log('\n登录失败，请检查日志');
      }
    } else {
      console.log('\n发送验证码失败');
    }
  } catch (error) {
    console.error('测试过程出错:', error);
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  sendCaptcha,
  verifyCaptcha,
  loginWithCaptcha
};
