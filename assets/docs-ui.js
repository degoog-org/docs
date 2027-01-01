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
