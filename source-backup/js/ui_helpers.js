(function () {
  function setupInfoTooltip(selector) {
    var info = document.querySelector(selector + " .ego-info");
    if (!info) return;

    var trigger = info.querySelector(".ego-info-trigger");
    var pop = info.querySelector(".ego-info-pop");
    if (!trigger || !pop) return;

    var pinned = false;
    document.body.appendChild(pop);

    function place(x, y) {
      pop.style.position = "fixed";
      var width = Math.min(300, window.innerWidth - 24);
      pop.style.width = width + "px";
      var height = pop.getBoundingClientRect().height;
      var left = Math.max(12, Math.min(x + 16, window.innerWidth - width - 12));
      var top = y + 16;
      if (top + height > window.innerHeight - 12) top = Math.max(12, y - height - 12);
      pop.style.left = left + "px";
      pop.style.top = top + "px";
    }

    function show(x, y) { pop.classList.add("show"); place(x, y); }
    function hide() { if (!pinned) pop.classList.remove("show"); }

    trigger.addEventListener("mouseenter", function (event) {
      if (!pinned && trigger.getAttribute("aria-expanded") !== "true" &&
          window.matchMedia("(hover:hover)").matches) show(event.clientX, event.clientY);
    });
    trigger.addEventListener("mousemove", function (event) {
      if (!pinned && trigger.getAttribute("aria-expanded") !== "true" &&
          pop.classList.contains("show")) place(event.clientX, event.clientY);
    });
    trigger.addEventListener("mouseleave", hide);
    trigger.addEventListener("focus", function () {
      var rect = trigger.getBoundingClientRect(); show(rect.left, rect.bottom);
    });
    trigger.addEventListener("blur", hide);

    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      pinned = !pinned;
      pop.dataset.pinned = pinned ? "true" : "false";
      trigger.setAttribute("aria-expanded", pinned ? "true" : "false");
      if (pinned) {
        var rect = trigger.getBoundingClientRect();
        var pageX = rect.left + window.scrollX, pageY = rect.bottom + window.scrollY;
        pop.style.position = "absolute";
        pop.style.width = Math.min(300, window.innerWidth - 24) + "px";
        pop.classList.add("show");
        pop.style.left = (pageX + 16) + "px";
        pop.style.top = (pageY + 16) + "px";
      } else {
        pop.style.position = "fixed";
        pop.classList.remove("show");
      }
    });

    document.addEventListener("pointerdown", function (event) {
      if (!trigger.contains(event.target) && !pop.contains(event.target)) {
        pinned = false;
        pop.dataset.pinned = "false";
        trigger.setAttribute("aria-expanded", "false");
        pop.classList.remove("show");
      }
    });
    window.addEventListener("resize", function () {
      if (pop.classList.contains("show") && !pinned) {
        var rect = trigger.getBoundingClientRect(); place(rect.left, rect.bottom);
      }
    });
    window.addEventListener("scroll", function () {
      if (pop.classList.contains("show") && !pinned) pop.classList.remove("show");
    }, true);
  }

  setupInfoTooltip("#shrineBox");
  setupInfoTooltip("#egoPanel");
  setupInfoTooltip("#blasphemyPanel");
})();
