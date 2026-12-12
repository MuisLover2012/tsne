// ===== editor: the Prompt tab: ask Claude (the artifact's "sample" capability) for a level or a change, and load the answer =====
(() => {
  const E = EDITOR,
    $ = id => document.getElementById(id);
  const TIERS = { quick: "Fast", default: "Balanced", complex: "Best" };
  // the codes that mean this view can never prompt: the feature is hidden
  const GONE = ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"];
  const history = [];
  let sample = null,
    ctrl = null,
    last = null,
    readme;

  // the text of content/README.md, fetched once (null if it cannot be fetched: the built-in summary is used then)
  const readmeText = async () => {
    if (readme === undefined) {
      try {
        if (location.protocol === "file:") throw new Error("no fetch from a file"); // the built-in summary is used there
        const r = await fetch("content/README.md");
        readme = r.ok ? await r.text() : null;
      } catch (e) {
        readme = null;
      }
    }
    return readme;
  };
  // show a line under the buttons
  const say = text => ($("promptStatus").textContent = text);
  // show or hide the busy state: Stop while a call runs, the other buttons when it does not
  const busy = on => {
    $("promptStop").hidden = !on;
    for (const id of ["promptMake", "promptChange", "promptRetry"]) $(id).disabled = on;
  };
  // the prompts sent this session, newest first; a click puts one back in the box
  const showHistory = () => {
    $("promptHistory").replaceChildren(
      ...history.map(q =>
        E.h(
          "li",
          { title: "Click to use again", onclick: () => (($("promptText").value = q.request), $("promptText").focus()) },
          (q.mode === "make" ? "New: " : "Change: ") + q.request,
        ),
      ),
    );
  };
  // list what the check fixed
  const showFixes = fixes => {
    $("promptFixes").replaceChildren(...(fixes.length ? fixes : ["Nothing needed fixing."]).map(f => E.h("li", {}, f)));
  };
  // the words for an error from the sample call, and whether Try again makes sense
  const failure = e => {
    const by = {
      rate_limited: ["Claude is busy right now. Try again later.", false],
      invalid_json: ["Claude's answer wasn't a level, try again.", true],
      refused: ["Claude declined this request. Try different words.", false],
      empty_completion: ["Claude sent nothing. Try again.", true],
      prompt_too_large: ["This level is too big to send with a prompt.", false],
      upstream_error: ["Claude's service had a problem. You can retry.", true],
    };
    return by[e?.code] || [e?.message || "Something went wrong.", true];
  };
  // hide the whole feature for this view
  const hideFeature = () => {
    $("promptForm").hidden = true;
    $("promptNote").hidden = false;
    $("promptNote").textContent = "Prompting is not available in this view. The rest of the editor works as before.";
    $("openPrompt").hidden = true;
  };
  // send the prompt; mode is "make" or "change"; again repeats the last one without the cache
  const run = async (mode, again) => {
    const request = again ? last.request : $("promptText").value.trim();
    if (!request) return E.toast("Write what you want first.");
    mode = again ? last.mode : mode;
    last = { mode, request };
    if (!again && history[0]?.request !== request) (history.unshift({ mode, request }), history.length > 20 && history.pop());
    showHistory();
    ctrl = new AbortController();
    const text = E.promptText({ mode, request, level: E.editorLevelData(), readme: await readmeText() });
    let got = 0;
    busy(true);
    say("Thinking...");
    $("promptRetry").hidden = $("promptShowText").hidden = true;
    $("promptRaw").value = "";
    try {
      const value = await sample.json(text, {
        signal: ctrl.signal,
        modelTier: $("promptTier").value,
        ...(again ? { cache: false } : {}),
        onText: ({ text: t }) => {
          got = t.length;
          say(`Writing... ${got} characters`);
          $("promptRaw").value = t;
          $("promptRawBox").hidden = false;
        },
      });
      const done = E.checkLevel(value, E.checkContext());
      mode === "make" ? E.addLevelFromData(done.level) : E.replaceLevel(done.level);
      showFixes(done.fixes);
      say(
        mode === "make"
          ? `New level "${done.level.id}" is open. It is a draft.`
          : "The level is changed. Undo (Ctrl+Z) brings the old one back.",
      );
    } catch (e) {
      if (e?.code === "cancelled") say("Stopped.");
      else if (GONE.includes(e?.code)) hideFeature();
      else {
        const [msg, retry] = e?.code ? failure(e) : [`Claude's answer wasn't a level, try again. (${e?.message || e})`, true];
        say(msg);
        $("promptRetry").hidden = !retry;
        if (e?.text)
          (($("promptShowText").hidden = false),
            ($("promptShowText").onclick = () => (
              ($("promptRaw").value = e.text),
              ($("promptRawBox").hidden = false),
              ($("promptRawBox").open = true)
            )));
      }
    } finally {
      ctrl = null;
      busy(false);
    }
  };
  // the sample capability, or null (the artifact page may not exist outside claude.ai)
  const findSample = async () => {
    try {
      return (await window.claude?.use?.("sample")) || null;
    } catch (e) {
      return null;
    }
  };
  // wire the tab
  document.addEventListener("DOMContentLoaded", async () => {
    $("promptForm").hidden = true;
    $("openPrompt").onclick = () => {
      document.querySelector('.tabs button[data-tab="tabPrompt"]').click();
      $("promptText").focus();
    };
    sample = await findSample();
    if (!sample) {
      $("promptNote").hidden = false;
      $("promptNote").textContent = "Prompting works in the stand-alone editor on claude.ai.";
      return;
    }
    for (const o of $("promptTier").options) o.textContent = TIERS[o.value];
    $("promptForm").hidden = false;
    $("promptMake").onclick = () => run("make");
    $("promptChange").onclick = () => run("change");
    $("promptRetry").onclick = () => run(null, true);
    $("promptStop").onclick = () => ctrl?.abort();
  });
})();
