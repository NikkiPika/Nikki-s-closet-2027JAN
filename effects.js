(function(){
  "use strict";

  var THEME_KEY = "nikkisClosetTheme";
  var toggle = document.getElementById("themeToggle");
  var themeColor = document.getElementById("themeColor");

  function currentTheme(){
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme){
    var dark = theme === "dark";
    if(dark) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    if(toggle){
      toggle.setAttribute("aria-pressed", dark ? "true" : "false");
      toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      toggle.textContent = dark ? "☀ Light" : "☾ Dark";
    }
    if(themeColor) themeColor.setAttribute("content", dark ? "#2a0a1c" : "#ff69b4");
    try{ localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); }catch(e){}
  }

  applyTheme(currentTheme());
  if(toggle){
    toggle.addEventListener("click", function(){
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }

  var trail = document.getElementById("cursorTrail");
  if(!trail) return;
  if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var glyphs = ["✦", "✧", "⋆", "✩", "★", "♡"];
  var last = 0;
  var maxBits = 28;

  function spawn(x, y){
    var now = Date.now();
    if(now - last < 22) return;
    last = now;
    if(trail.childNodes.length >= maxBits) trail.removeChild(trail.firstChild);
    var bit = document.createElement("span");
    bit.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    bit.style.left = x + "px";
    bit.style.top = y + "px";
    bit.style.fontSize = (12 + Math.random() * 10).toFixed(0) + "px";
    trail.appendChild(bit);
    setTimeout(function(){
      if(bit.parentNode) bit.parentNode.removeChild(bit);
    }, 700);
  }

  window.addEventListener("pointermove", function(e){
    if(e.pointerType === "touch") return;
    spawn(e.clientX, e.clientY);
  }, {passive:true});
  window.addEventListener("pointerdown", function(e){
    spawn(e.clientX, e.clientY);
    spawn(e.clientX + 8, e.clientY - 6);
  }, {passive:true});
  window.addEventListener("touchmove", function(e){
    var touch = e.touches && e.touches[0];
    if(touch) spawn(touch.clientX, touch.clientY);
  }, {passive:true});
})();
