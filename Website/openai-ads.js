/**
 * OpenAI Ads (ChatGPT Ads) pixel.
 * One synchronous copy is loaded from <head> on public pages.
 * The loader bails out if oaiq already exists, and this file bails out
 * if it runs twice, so the pixel is initialized once per page.
 *
 * lead_created is measured only after a confirmed estimate request:
 * the quote form arms a one-time flag, and the next page (thank-you)
 * sends the event after init. The AI assistant calls
 * saOaiMeasureLeadCreated() when the server reports leadSubmitted.
 * The event payload is type only — no name, email, phone, or address.
 * A tel: click sends callsfromwebiste once, with no phone number.
 * Tracking errors are swallowed so forms, chat, and calls keep working.
 */
(function (w, d, s, u) {
  if (w.__SA_OAIQ_BOOTED) return;
  w.__SA_OAIQ_BOOTED = true;

  if (!w.oaiq) {
    var q = function () {
      q.q.push(arguments);
    };
    q.q = [];
    w.oaiq = q;
    var j = d.createElement(s);
    j.async = 1;
    j.src = u;
    var f = d.getElementsByTagName(s)[0];
    if (f && f.parentNode) f.parentNode.insertBefore(j, f);
    else (d.head || d.documentElement).appendChild(j);
  }

  w.oaiq("init", {
    pixelId: "Fnk4rQVfLn9xjkUfZW9gfA",
    debug: false,
  });

  var FLAG = "sa_oai_lead_pending";

  function measureLeadCreated() {
    try {
      if (typeof w.oaiq !== "function") return;
      w.oaiq("measure", "lead_created", { type: "customer_action" });
    } catch (err) {
      if (w.console && typeof w.console.warn === "function") {
        w.console.warn("[openai-ads] lead_created skipped", err);
      }
    }
  }

  w.saOaiArmLeadCreated = function () {
    try {
      w.sessionStorage.setItem(FLAG, "1");
    } catch (err) {}
  };

  w.saOaiMeasureLeadCreated = function () {
    measureLeadCreated();
  };

  try {
    if (w.sessionStorage.getItem(FLAG) === "1") {
      w.sessionStorage.removeItem(FLAG);
      measureLeadCreated();
    }
  } catch (err) {}

  // One document listener, capture phase, so it sees tel: links in the
  // header, footer, mobile menu, Call Now buttons, service pages, and
  // any link inserted later. It does not preventDefault or stopPropagation.
  var seenCallClicks = typeof WeakSet === "function" ? new WeakSet() : null;

  function measureCallFromWebsite() {
    try {
      if (typeof w.oaiq !== "function") return;
      w.oaiq(
        "measure",
        "custom",
        { type: "custom" },
        { custom_event_name: "callsfromwebiste" }
      );
    } catch (err) {
      if (w.console && typeof w.console.warn === "function") {
        w.console.warn("[openai-ads] callsfromwebiste skipped", err);
      }
    }
  }

  function telAnchorFromClick(ev) {
    var node = ev && ev.target;
    if (!node) return null;
    if (node.nodeType !== 1) node = node.parentElement;
    if (!node || typeof node.closest !== "function") return null;
    var link = node.closest("a[href]");
    if (!link) return null;
    var href = link.getAttribute("href") || "";
    if (!/^tel:/i.test(href)) return null;
    return link;
  }

  d.addEventListener(
    "click",
    function (ev) {
      if (!ev || (ev.button && ev.button !== 0)) return;
      if (!telAnchorFromClick(ev)) return;
      if (seenCallClicks) {
        if (seenCallClicks.has(ev)) return;
        seenCallClicks.add(ev);
      }
      measureCallFromWebsite();
    },
    true
  );
})(window, document, "script", "https://bzrcdn.openai.com/sdk/oaiq.min.js");
