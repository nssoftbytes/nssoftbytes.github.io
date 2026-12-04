// NS Softbytes — site behaviour
(function () {
  "use strict";
  var NL = (document.documentElement.lang || "en").indexOf("nl") === 0;
  var TXT = NL ? {
    open: "Nu aan het werk", closed: "Offline, terug om 09:00", closedTomorrow: "Offline, morgen om 09:00 terug", closedWeekend: "Offline, maandag om 09:00 terug", now: "Nu",
    fill: function (l) { return "Vul " + l + " in, dan kunnen we reageren."; },
    email: "Vul een geldig e-mailadres in, bijvoorbeeld jan@bedrijf.nl.",
    notConnected: "Dit formulier is nog niet gekoppeld. Voeg je Formspree-formulier-ID toe aan de pagina.",
    sending: "Bezig met versturen…", failed: "Je bericht is niet verstuurd. Controleer je verbinding en probeer het opnieuw.",
    menuOpen: "Menu openen", menuClose: "Menu sluiten"
  } : {
    open: "Working now", closed: "Offline, back at 09:00", closedTomorrow: "Offline, back tomorrow at 09:00", closedWeekend: "Offline, back Monday at 09:00", now: "Now",
    fill: function (l) { return "Fill in " + l + " so we can reply."; },
    email: "Enter a valid email address, for example jane@company.com.",
    notConnected: "This form isn’t connected yet. Add your Formspree form ID to the page.",
    sending: "Sending…", failed: "Your message wasn’t sent. Check your connection and try again.",
    menuOpen: "Open menu", menuClose: "Close menu"
  };

  // Header: embedded (B) at the top of the page. It scrolls away with the page,
  // then the compact floating bar (A) slides in once the visitor is reading.
  var header = document.querySelector(".site-header");
  if (header) {
    var SHOW_AFTER = 280;
    var onScroll = function () {
      var floating = window.scrollY > SHOW_AFTER;
      if (floating !== header.classList.contains("is-floating")) {
        header.classList.toggle("is-floating", floating);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var toggle = header.querySelector(".menu-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = header.classList.toggle("menu-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? TXT.menuClose : TXT.menuOpen);
      });
    }
  }

  // Office clocks
  // Office hours in local time, as minutes since midnight
  var OFFICES = {
    almere: { tz: "Europe/Amsterdam", open: 9 * 60, close: 17 * 60 + 30 },
    chennai: { tz: "Asia/Kolkata", open: 9 * 60, close: 18 * 60 },
    ottawa: { tz: "America/Toronto", open: 9 * 60, close: 17 * 60 }
  };

  function localParts(tz) {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short"
    }).formatToParts(new Date());
    var get = function (t) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value;
      return "";
    };
    return { hour: parseInt(get("hour"), 10) % 24, minute: get("minute"), hh: get("hour"), weekday: get("weekday") };
  }

  function updateClocks() {
    document.querySelectorAll("[data-office]").forEach(function (el) {
      var office = OFFICES[el.getAttribute("data-office")];
      if (!office) return;
      try {
        var p = localParts(office.tz);
        var mins = p.hour * 60 + parseInt(p.minute, 10);
        var weekend = p.weekday === "Sat" || p.weekday === "Sun";
        var open = !weekend && mins >= office.open && mins < office.close;
        var closedText = TXT.closed;
        if (!open && (weekend || (p.weekday === "Fri" && mins >= office.close))) closedText = TXT.closedWeekend;
        else if (!open && mins >= office.close) closedText = TXT.closedTomorrow;
        var time = el.querySelector("[data-time]");
        var status = el.querySelector("[data-status]");
        if (time) time.textContent = p.hh + ":" + p.minute;
        if (status) status.textContent = open ? TXT.open : closedText;
        el.classList.toggle("is-open", open);
      } catch (e) { /* older browsers: leave static text */ }
    });

    // "now" marker on the follow-the-sun timeline (CET/CEST scale)
    var marker = document.querySelector("[data-now]");
    if (marker) {
      try {
        var nl = localParts("Europe/Amsterdam");
        var pct = ((nl.hour + parseInt(nl.minute, 10) / 60) / 24) * 100;
        marker.style.left = pct + "%";
        marker.setAttribute("data-label", TXT.now + " " + nl.hh + ":" + nl.minute);
        marker.hidden = false;
      } catch (e) { marker.hidden = true; }
    }
  }
  updateClocks();
  setInterval(updateClocks, 30000);

  // Forms (contact and job applications) post to Formspree
  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var error = form.querySelector(".form-error");
    var success = form.parentNode.querySelector(".form-success");
    var button = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var required = form.querySelectorAll("[required]");
      for (var i = 0; i < required.length; i++) {
        if (!required[i].value.trim()) {
          error.textContent = TXT.fill(required[i].getAttribute("data-label"));
          required[i].focus();
          return;
        }
      }
      var email = form.querySelector('input[type="email"]');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        error.textContent = TXT.email;
        email.focus();
        return;
      }
      if (form.action.indexOf("YOUR_FORM_ID") !== -1) {
        error.textContent = TXT.notConnected;
        return;
      }
      error.textContent = "";
      button.disabled = true;
      var label = button.textContent;
      button.textContent = TXT.sending;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("status " + res.status);
          form.hidden = true;
          if (success) { success.classList.add("is-visible"); success.focus(); }
        })
        .catch(function () {
          error.textContent = TXT.failed;
        })
        .then(function () { button.disabled = false; button.textContent = label; });
    });
    form.querySelectorAll("input, textarea, select").forEach(function (f) {
      f.addEventListener("input", function () { error.textContent = ""; });
    });
  });

  // "What do you want to build?" selector (tabs)
  var picker = document.querySelector("[data-picker]");
  if (picker) {
    var tabs = Array.prototype.slice.call(picker.querySelectorAll('[role="tab"]'));
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (ev) {
        var n = null;
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
        if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (ev.key === "Home") n = tabs[0];
        if (ev.key === "End") n = tabs[tabs.length - 1];
        if (n) { ev.preventDefault(); select(n, true); }
      });
    });
  }

  // Blog topic filter
  var filters = document.querySelector("[data-filters]");
  if (filters) {
    filters.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-topic]");
      if (!btn) return;
      var topic = btn.getAttribute("data-topic");
      filters.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      document.querySelectorAll(".article[data-topic]").forEach(function (a) {
        a.hidden = topic !== "all" && a.getAttribute("data-topic") !== topic;
      });
    });
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
