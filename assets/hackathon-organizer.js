/* Put AI to Work: who is an organizer, and the guides that open at 9:00 on 30 January 2027.
   The guides are NOT in this repository or in the page. They live in Firestore (hackathon/day), and firestore.rules
   only lets people read them once the hackathon has started (organizers can read them before). */
window.PAW = (() => {
  const C = window.CLUB_PLATFORM, F = C && C.FIREBASE, KEY = 'paw-org';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), qs = new URLSearchParams(location.search);
  const mem = { get() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }, set(v) { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {} } };
  const doc = (path, token) => fetch('https://firestore.googleapis.com/v1/projects/' + F.projectId + '/databases/(default)/documents/' + path + '?key=' + F.apiKey,
    { cache: 'no-store', headers: token ? { Authorization: 'Bearer ' + token } : {} });
  let asked = null, token = null;
  // true / false; null = couldn't check (offline)
  async function check() {
    if (local && qs.has('organizer')) return true;                       // testing on your own computer only
    try {
      // most visitors never signed in: don't load Firebase for them
      if (indexedDB.databases && !(await indexedDB.databases()).some(d => d.name === 'firebaseLocalStorageDb')) { mem.set(false); return false; }
      const fb = await C.loadFirebase(['auth']), auth = fb.auth();
      const u = await new Promise(res => { const off = auth.onAuthStateChanged(x => { off(); res(x); }); });
      if (!u) { mem.set(false); return false; }
      token = await u.getIdToken();
      const r = await doc('members/' + u.uid, token);
      if (!r.ok && r.status !== 403 && r.status !== 404) return null;
      const d = r.ok ? await r.json() : {}, yes = d.fields?.role?.stringValue === 'organizer';
      mem.set(yes); return yes;
    } catch (e) { return null; }
  }
  return {
    organizer: () => asked || (asked = check()),
    remembered: () => mem.get(),                                         // this device belonged to an organizer last time (works offline)
    // { en: {build, demo}, fr: {build, demo} }, or null while it's still closed
    async guides() {
      try {
        if (local && qs.has('organizer')) return await (await fetch('/hackathon-day.local.json', { cache: 'no-store' })).json();
        const r = await doc('hackathon/day', token); if (!r.ok) return null;
        return JSON.parse((await r.json()).fields.guides.stringValue);
      } catch (e) { return null; }
    },
  };
})();
