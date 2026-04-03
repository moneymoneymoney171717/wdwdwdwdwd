!function(){"use strict";
const e={marquee:".announcement__bar-holder--marquee",
    slide:"[data-slide]",slider:"[data-slider]",
    ticker:"ticker-bar",tickerSlide:".announcement__slide"};
    
    customElements.get("announcement-bar")||customElements.define("announcement-bar",
        class extends HTMLElement{constructor(){super(),this.slider=this.querySelector(e.slider),this.slidesCount=this.querySelectorAll(e.tickerSlide).length,this.resizeEvent=e=>this.resize(e)}connectedCallback(){this.addEventListener("theme:slider:loaded",(()=>{this.querySelectorAll(e.tickerBar)?.forEach((e=>{e.dispatchEvent(new CustomEvent("theme:ticker:refresh"))}))})),this.addEventListener("theme:countdown:hide",(t=>{if(window.Shopify.designMode)return;const s=t.target.closest(e.marquee);if(this.slidesCount<2){this.querySelector(e.ticker).style.display="none"}if(s){const s=t.target.closest(e.tickerSlide);this.removeTickerText(s)}else{const s=t.target.closest(e.slide);this.removeSlide(s)}})),this.addEventListener("theme:countdown:expire",(()=>{this.querySelectorAll(e.ticker)?.forEach((e=>{e.dispatchEvent(new CustomEvent("theme:ticker:refresh"))}))})),document.addEventListener("theme:resize:width",this.resizeEvent),document.dispatchEvent(new CustomEvent("theme:announcement:init",{bubbles:!0}))}resize(){this.slider.dispatchEvent(new CustomEvent("theme:slider:init",{bubbles:!1})),this.slider.dispatchEvent(new CustomEvent("theme:slider:reposition",{bubbles:!1}))}removeSlide(e){this.slider.dispatchEvent(new CustomEvent("theme:slider:remove-slide",{bubbles:!1,detail:{slide:e}}))}removeTickerText(t){const s=t.closest(e.ticker);t.remove(),s.dispatchEvent(new CustomEvent("theme:ticker:refresh"))}disconnectedCallback(){document.removeEventListener("theme:resize:width",this.sliderResizeEvent)}})}();

// ── Vertical Announcement Slider ───────────────────────────────────────────
(function () {
  'use strict';

  function initVerticalSlider(track) {
  const slides = Array.from(track.querySelectorAll('.v-announcement__slide'));
  if (slides.length <= 1) {
    if (slides.length === 1) slides[0].style.opacity = '1';
    return;
  }

  const speed = parseInt(track.dataset.speed, 10) || 7000;
  const container = track.parentElement;
  let currentIndex = 0;
  let timer = null;
  let isAnimating = false;

  function showSlide(index) {
    slides.forEach(function (slide) {
      slide.classList.remove('v-slide--active', 'v-slide--exit');
    });
    slides[index].classList.add('v-slide--active');
  }

  function next() {
    if (isAnimating) return;
    isAnimating = true;

    const current = slides[currentIndex];
    const nextIndex = (currentIndex + 1) % slides.length;
    const next = slides[nextIndex];

    // Posiciona o próximo abaixo
    next.style.transform = 'translateY(100%)';
    next.style.opacity = '1';
    next.classList.add('v-slide--active');

    // Força reflow
    void next.offsetHeight;

    // Anima os dois
    current.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s ease';
    next.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s ease';

    current.style.transform = 'translateY(-100%)';
    current.style.opacity = '0';
    next.style.transform = 'translateY(0)';

    setTimeout(function () {
      current.classList.remove('v-slide--active');
      current.style.transition = 'none';
      current.style.transform = 'translateY(100%)';
      current.style.opacity = '0';
      currentIndex = nextIndex;
      isAnimating = false;
    }, 620);
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(next, speed);
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  // Setup inicial — todos escondidos excepto o primeiro
  slides.forEach(function (slide) {
    slide.style.position = 'absolute';
    slide.style.top = '0';
    slide.style.left = '0';
    slide.style.width = '100%';
    slide.style.height = '100%';
    slide.style.display = 'flex';
    slide.style.alignItems = 'center';
    slide.style.justifyContent = 'center';
    slide.style.opacity = '0';
    slide.style.transform = 'translateY(100%)';
    slide.style.transition = 'none';
  });

  // Primeiro slide visível
  slides[0].style.opacity = '1';
  slides[0].style.transform = 'translateY(0)';
  slides[0].classList.add('v-slide--active');

  container.addEventListener('mouseenter', stopTimer);
  container.addEventListener('mouseleave', startTimer);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    showSlide(0);
    return;
  }

  const bar = track.closest('announcement-bar');
  if (bar) {
    bar.addEventListener('theme:block:select', function (ev) {
      stopTimer();
      const id = ev.detail?.blockId;
      const idx = slides.findIndex(function(s) { return s.dataset.blockId === id; });
      if (idx !== -1) showSlide(idx);
    });
    bar.addEventListener('theme:block:deselect', startTimer);
  }

  startTimer();
}

  function initAll() {
    document.querySelectorAll('[data-v-track]').forEach(function (track) {
      if (!track.dataset.vsInit) {
        track.dataset.vsInit = 'true';
        initVerticalSlider(track);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

})();