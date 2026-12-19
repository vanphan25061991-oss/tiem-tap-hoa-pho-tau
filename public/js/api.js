// Full-Stack API Client for Email OTP Auth, SQLite Cloud Save & Leaderboard

async function req(url, opts = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    throw new Error(data.error || `Lỗi kết nối (${res.status})`);
  }
  return data;
}

export const api = {
  me() {
    return req('/api/auth/me', { method: 'GET' });
  },
  requestOtp(email, mode = 'save') {
    return req('/api/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ email, mode }),
    });
  },
  verifyOtp(email, code, state = null, overwrite = false) {
    return req('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code, state, overwrite }),
    });
  },
  logout() {
    return req('/api/auth/logout', { method: 'POST' });
  },
  getSave() {
    return req('/api/save', { method: 'GET' });
  },
  putSave(state) {
    return req('/api/save', {
      method: 'PUT',
      body: JSON.stringify({ state }),
    });
  },
  deleteSave() {
    return req('/api/save', { method: 'DELETE' });
  },
  leaderboard() {
    return req('/api/leaderboard', { method: 'GET' });
  },
};
