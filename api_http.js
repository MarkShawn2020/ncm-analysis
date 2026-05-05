const fs = require('fs');

function getServer() {
  return (process.env.NETEASE_API_SERVER || 'http://localhost:3000').replace(/\/+$/, '');
}

function serializeCookie(cookie) {
  if (!cookie) {
    return '';
  }

  if (typeof cookie === 'string') {
    return cookie;
  }

  return Object.entries(cookie)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}=${value}`)
    .join('; ');
}

function getSetCookies(headers) {
  if (typeof headers.getSetCookie === 'function') {
    return headers.getSetCookie();
  }

  const setCookie = headers.get('set-cookie');
  return setCookie ? setCookie.split(/,(?=\s*[^;,\s]+=)/).map(item => item.trim()) : [];
}

async function request(endpoint, params = {}, options = {}) {
  const method = options.method || 'GET';
  const url = new URL(endpoint, `${getServer()}/`);
  const headers = {
    Accept: 'application/json'
  };

  const cookie = serializeCookie(options.cookie);
  if (cookie) {
    headers.Cookie = cookie;
  }

  const init = { method, headers };

  if (method === 'GET') {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
  } else {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    init.body = new URLSearchParams(params);
  }

  const response = await fetch(url, init);
  let body;
  try {
    body = await response.json();
  } catch {
    body = { code: response.status, message: await response.text() };
  }

  return {
    body,
    cookie: getSetCookies(response.headers),
    status: response.status
  };
}

function saveCookie(file, cookies) {
  if (!cookies || cookies.length === 0) {
    return false;
  }

  const cookieString = Array.isArray(cookies) ? cookies.join(';') : cookies;
  fs.writeFileSync(file, cookieString, 'utf-8');
  return true;
}

module.exports = {
  getServer,
  request,
  saveCookie
};
