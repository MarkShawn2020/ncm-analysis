const readline = require('readline');
const { getServer, request, saveCookie } = require('./api_http.js');

async function sendWebCaptcha(phone) {
  try {
    console.log('使用API服务器发送验证码...');
    const result = await request('/captcha/sent', {
      phone,
      ctcode: '86'
    });
    console.log('验证码发送结果:', result.body);
    return result;
  } catch (error) {
    console.error('发送验证码失败:', error.body || error);
    return null;
  }
}

async function loginWebWithCaptcha(phone, captcha, countrycode = '86') {
  try {
    console.log('使用API服务器登录...');
    const result = await request('/login/cellphone', {
      phone,
      captcha,
      countrycode
    });

    const cookie = result.body.cookie || result.cookie;
    console.log('登录响应:', {
      code: result.body.code,
      message: result.body.message || result.body.msg,
      hasProfile: !!result.body.profile,
      hasCookie: !!cookie
    });

    if (result.body.code === 8810) {
      console.log('\n遇到安全检查，可能需要额外验证');
      console.log('重定向URL:', result.body.redirectUrl);
    }

    if (result.body.code === 200) {
      console.log('\n登录成功');
      console.log('用户ID:', result.body.profile?.userId);
      console.log('昵称:', result.body.profile?.nickname);

      if (saveCookie('cookie_web.txt', cookie)) {
        console.log('Cookie已保存到cookie_web.txt');
      }
    }

    return result;
  } catch (error) {
    console.error('登录失败:', error.body || error);
    return null;
  }
}

async function tryAlternativeLogin(phone, captcha) {
  console.log('\n尝试备用登录方式...');
  return loginWebWithCaptcha(phone, captcha);
}

async function main() {
  console.log('=== 网易云音乐Web端API登录测试 ===');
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
    const sendResult = await sendWebCaptcha(phone);

    if (sendResult && (sendResult.body.code === 200 || sendResult.body.data === true)) {
      console.log('验证码已发送');

      const captcha = await question('请输入收到的验证码: ');
      console.log(`收到的验证码长度: ${captcha.length}位`);

      console.log('\n正在登录...');
      let loginResult = await loginWebWithCaptcha(phone, captcha);

      if (!loginResult || loginResult.body.code !== 200) {
        loginResult = await tryAlternativeLogin(phone, captcha);
      }

      if (loginResult && loginResult.body.code === 200) {
        console.log('\n登录成功');
      } else {
        console.log('\n所有登录方式均失败，请检查验证码、风控验证和网络环境');
      }
    } else {
      console.log('\n发送验证码失败');
      console.log('错误信息:', sendResult?.body);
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
  sendWebCaptcha,
  loginWebWithCaptcha,
  tryAlternativeLogin
};
