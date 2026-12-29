/* Reports widget use to Google Analytics.

   Buttons:  <button data-action="reset">, plus data-value="..." when several buttons share an action.
   Controls: sliders, switches, menus and radio buttons need nothing extra. They are named after
             their ID (radio buttons: their name) without the widget's own ID in front, so
             "widget-stop-detection-eps" is reported as "eps".

   Everything is caught at the document, so buttons a widget adds later are included. */
(() => {
  function send(widget, action, value) {
    const details = { widget_name: widget.dataset.widget, widget_action: action };
    if (value !== undefined) details.widget_value = String(value);
    if (typeof window.gtag === 'function') window.gtag('event', 'widget_interaction', details);
    /* Google Tag Manager without gtag */
    else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: 'widget_interaction', widget_value: undefined, ...details });
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-widget] [data-action]');
    if (button) send(button.closest('[data-widget]'), button.dataset.action, button.dataset.value);
  });

  /* "change" fires once when a slider is released, not on every step of the drag */
  document.addEventListener('change', (event) => {
    const input = event.target;
    const widget = input.closest('[data-widget]');
    if (!widget) return;
    const name = (input.type === 'radio' ? input.name : input.id).replace(`${widget.id}-`, '');
    send(widget, name, input.type === 'checkbox' ? (input.checked ? 'on' : 'off') : input.value);
  });
})();
