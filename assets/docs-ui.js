document.addEventListener("DOMContentLoaded", function () {
  var layout = document.querySelector(".degoog-docs-layout");
  var page = layout ? layout.getAttribute("data-doc-page") : "";
  document.querySelectorAll(".degoog-docs-nav-item").forEach(function (link) {
    if (link.getAttribute("data-page") === page) {
      link.classList.add("degoog-docs-nav-active");
    }
  });

  var burger = document.getElementById("degoog-docs-burger");
  var sidebar = document.querySelector(".degoog-docs-sidebar");
  var nav = document.querySelector(".degoog-docs-nav");
  var mode = layout ? layout.getAttribute("data-doc-mode") : "";
  var spotKey = "degoog:docs-sidebar";

  function scroller() {
    return sidebar && sidebar.scrollHeight > sidebar.clientHeight && getComputedStyle(sidebar).overflowY === "auto" ? sidebar : nav;
  }

  function offsetIn(box, link) {
    return link.getBoundingClientRect().top - box.getBoundingClientRect().top;
  }

  function keepPlace() {
    var active = nav && nav.querySelector(".degoog-docs-nav-active");
    if (!active) return;
    var box = scroller();
    var saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(spotKey));
      sessionStorage.removeItem(spotKey);
    } catch (e) {}
    var same = saved && saved.mode === mode && nav.querySelector(saved.link);
    if (same) box.scrollTop += offsetIn(box, same) - saved.offset;
    var top = offsetIn(box, active);
    if (top < 0 || top + active.offsetHeight > box.clientHeight) {
      box.scrollTop += top - (box.clientHeight - active.offsetHeight) / 2;
    }
  }

  if (nav) {
    nav.addEventListener("click", function (event) {
      var link = event.target.closest(".degoog-docs-nav-item");
      if (!link) return;
      try {
        var name = link.hasAttribute("data-group") ? "data-group" : "data-page";
        var spot = { mode: mode, link: "[" + name + '="' + link.getAttribute(name) + '"]', offset: offsetIn(scroller(), link) };
        sessionStorage.setItem(spotKey, JSON.stringify(spot));
      } catch (e) {}
    });
  }
  keepPlace();
  var backdrop = document.getElementById("degoog-docs-backdrop");

  if (burger && sidebar && backdrop) {
    burger.addEventListener("click", function () {
      var isOpen = sidebar.classList.toggle("degoog-docs-sidebar-open");
      backdrop.style.display = isOpen ? "block" : "none";
    });

    backdrop.addEventListener("click", function () {
      sidebar.classList.remove("degoog-docs-sidebar-open");
      backdrop.style.display = "none";
    });
  }

  var themeBtn = document.getElementById("doc-theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme");
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("ade:theme", next);
      } catch (e) {}
    });
  }

  var modeSwitch = document.querySelector(".doc-mode-switch");
  if (modeSwitch) {
    modeSwitch.addEventListener("click", function (event) {
      var link = event.target.closest("[data-doc-mode]");
      if (!link) return;
      try {
        localStorage.setItem("degoog:docs-mode", link.getAttribute("data-doc-mode"));
      } catch (e) {}
    });
  }

  var examples = document.querySelectorAll("iframe.doc-example");
  function fitExample(frame, list) {
    var height = Math.ceil(list.getBoundingClientRect().height);
    frame.style.height = height + frame.offsetHeight - frame.clientHeight + "px";
  }
  function dressExample(frame) {
    var doc = frame.contentDocument;
    var list = doc && doc.getElementById("results-list");
    if (!list) return;
    doc.documentElement.setAttribute("data-theme", document.documentElement.getAttribute("data-theme"));
    doc.body.style.minHeight = "0";
    if (!list.hasAttribute("data-watched")) {
      list.setAttribute("data-watched", "");
      new frame.contentWindow.ResizeObserver(function () {
        fitExample(frame, list);
      }).observe(list);
    }
    fitExample(frame, list);
  }
  function dressExamples() {
    examples.forEach(dressExample);
  }
  examples.forEach(function (frame) {
    frame.addEventListener("load", dressExamples);
  });
  new MutationObserver(dressExamples).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  dressExamples();
});
