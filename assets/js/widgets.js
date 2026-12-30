/* Reports how readers use the interactive widgets, through Google Tag Manager.

   Markup:   <div data-widget="pack_gap"> ... <input data-control="eps">
   Charts:   element.dispatchEvent(new CustomEvent('widget:control',
               { bubbles: true, detail: { name: 'path_point' } }))
             A control with data-control can dispatch it with no detail.

   Pushes two events to the data layer: widget_view and widget_interact. */
(() => {
  /* Wait this long after the last change, so one adjustment is one event */
  const SETTLE_MS = 1000;

  /* The Tag Manager snippet creates dataLayer straight away, before the container
     itself has loaded, and anything pushed early is kept for it. So this checks for
     dataLayer, not google_tag_manager. Without Tag Manager, it does nothing. */
  function push(event, widget, control = {}) {
    if (!Array.isArray(window.dataLayer)) return;
    window.dataLayer.push({
      event,
      widget_name: widget.dataset.widget,
      /* Tag Manager remembers old values, so unused fields are cleared on purpose */
      control_name: control.name,
      control_type: control.type,
      control_value: control.value === undefined ? undefined : String(control.value).slice(0, 100)
    });
  }

  /* Sliders and charts change many times per adjustment, so hold the latest change
     until the reader lets go and pauses */
  let pending = null;
  let timer = null;
  let pressed = false;

  function flush() {
    clearTimeout(timer);
    if (!pending) return;
    const { widget, control } = pending;
    pending = null;
    push('widget_interact', widget, control);
  }

  function settle() {
    clearTimeout(timer);
    /* Typing has no natural pause, so text waits until the reader leaves the box */
    if (pending && pending.control.type === 'text') return;
    if (pending && !pressed) timer = setTimeout(flush, SETTLE_MS);
  }

  function report(element, control) {
    const widget = element.closest('[data-widget]');
    if (!widget || !control.name) return;
    const same = pending && pending.widget === widget &&
      pending.control.name === control.name && pending.control.type === control.type;
    if (!same) flush();
    if (['slider', 'chart', 'text'].includes(control.type)) {
      pending = { widget, control };
      settle();
    } else {
      push('widget_interact', widget, control);
    }
  }

  function typeOf(element) {
    if (element.type === 'range') return 'slider';
    if (element.type === 'checkbox') return 'toggle';
    if (element.type === 'text') return 'text';
    if (element.tagName === 'SELECT' || element.type === 'radio' || element.hasAttribute('aria-pressed')) return 'option';
    return 'button';
  }

  function valueOf(element) {
    /* Never send what someone typed, since it could be anything */
    if (element.type === 'text') return undefined;
    if (element.type === 'checkbox') return element.checked ? 'on' : 'off';
    if (element.tagName === 'BUTTON') return element.dataset.controlValue;
    /* Some menus use list positions as values, so report the visible name instead */
    if (element.tagName === 'SELECT' && /^\d+$/.test(element.value)) return element.selectedOptions[0].text;
    return element.value;
  }

  const describe = (element) => ({ name: element.dataset.control, type: typeOf(element), value: valueOf(element) });

  document.addEventListener('change', (event) => {
    const element = event.target;
    if (!element.matches('[data-control]')) return;
    report(element, describe(element));
    if (element.type === 'text') flush();
  });

  /* Hold typed changes as they happen, in case the reader leaves from inside the box */
  document.addEventListener('input', (event) => {
    if (event.target.matches('input[type="text"][data-control]')) report(event.target, describe(event.target));
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-control]');
    if (button) report(button, describe(button));
  });

  document.addEventListener('widget:control', (event) => {
    const element = event.target;
    const detail = event.detail || { name: element.dataset.control, value: valueOf(element) };
    report(element, { ...detail, type: 'chart' });
  });

  window.addEventListener('pointerdown', () => { pressed = true; clearTimeout(timer); }, true);
  ['pointerup', 'pointercancel'].forEach((type) => window.addEventListener(type, () => { pressed = false; settle(); }, true));

  /* Don't lose the last change when the reader leaves */
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  /* A widget counts as seen when half of it is visible, or when it fills half the
     screen, since on a phone a tall widget may never be half visible */
  function watchViews() {
    const widgets = document.querySelectorAll('[data-widget]');
    if (!widgets.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const needed = Math.min(entry.boundingClientRect.height, window.innerHeight) / 2;
      if (!entry.isIntersecting || entry.intersectionRect.height < needed) return;
      observer.unobserve(entry.target);
      push('widget_view', entry.target);
    }), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    widgets.forEach((widget) => observer.observe(widget));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchViews);
  else watchViews();
})();