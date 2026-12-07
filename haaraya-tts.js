/* ============================================================
   Haaraya - shared read-aloud voice
   window.HaarayaTTS.say(text) speaks text with the programme's
   Gemini voice (via the `tts` Edge Function, which caches each clip in
   the public `tts-cache` bucket). If that fails or is slow, it falls back
   to the device voice in British English, so a speaker button always
   says something.
   - Pass the text that should be SPOKEN (respellings already applied).
   - window.HaarayaTTS.stop() stops whatever is playing.
   Load after supabase-client.js.
   ============================================================ */
(function () {
  var FN = "tts";
  // Off until recorded clips exist: with it off, every call uses the free
  // device voice and nothing is sent to the network.
  var USE_CLIPS = !!window.HAARAYA_TTS_CLIPS;
  var WAIT_MS = 8000;        // give up on Gemini and use the device voice
  var MAX_CHARS = 600;       // must match the Edge Function
  var urls = {};             // spoken text -> clip URL, for this page visit
  var audio = null;          // the clip now playing
  var turn = 0;              // newer calls cancel older ones

  function deviceSay(text) {
    try {
      var s = window.speechSynthesis; if (!s) return;
      s.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-GB"; u.rate = 0.82; u.pitch = 1.05;
      var v = (s.getVoices() || []).find(function (x) { return /en[-_]GB/i.test(x.lang); });
      if (v) u.voice = v;
      s.speak(u);
    } catch (e) { /* ignore */ }
  }

  function stop() {
    turn++;
    try { if (audio) { audio.pause(); audio = null; } } catch (e) { /* ignore */ }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }

  function clipUrl(text) {
    if (urls[text]) return Promise.resolve(urls[text]);
    var sb = window.HaarayaSupabase;
    if (!sb || !sb.functions) return Promise.reject(new Error("no supabase"));
    var call = sb.functions.invoke(FN, { body: { text: text } }).then(function (r) {
      if (r.error || !r.data || !r.data.url) throw (r.error || new Error("no clip"));
      urls[text] = r.data.url; return r.data.url;
    });
    var late = new Promise(function (_, no) { setTimeout(function () { no(new Error("slow")); }, WAIT_MS); });
    return Promise.race([call, late]);
  }

  function say(text) {
    var t = String(text || "").replace(/\s+/g, " ").trim();
    if (!t) return;
    stop();
    var mine = turn;
    if (!USE_CLIPS || t.length > MAX_CHARS) { deviceSay(t); return; }
    clipUrl(t).then(function (url) {
      if (mine !== turn) return;
      var a = new Audio(url); audio = a;
      return a.play().catch(function () { if (mine === turn) deviceSay(t); });
    }).catch(function () { if (mine === turn) deviceSay(t); });
  }

  window.HaarayaTTS = { say: say, stop: stop, deviceSay: deviceSay };
})();
