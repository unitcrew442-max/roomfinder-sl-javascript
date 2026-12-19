/* ==========================================================================
   RoomFinder SL – contact.js
   Contact form with validation. There is no server behind this student
   project, so a valid message is stored in the browser (localStorage) and a
   thank-you panel replaces the form.
   Concepts: events, DOM manipulation, functions, conditions.
   ========================================================================== */
(function (RF) {
  'use strict';

  var form = RF.qs('#contact-form');
  if (!form) { return; }

  var v = RF.validate.rules;
  var message = RF.qs('#c-message');
  var counter = RF.qs('#message-count');

  function updateCount() { counter.textContent = message.value.length + ' / 500'; }
  message.addEventListener('input', updateCount);
  updateCount();

  var validator = RF.validate.attach(form, [
    { name: 'name', errorId: 'c-name-error', rules: [
      v.required('Please enter your name.'),
      v.minLength(2, 'Your name should be at least 2 characters.'),
      v.maxLength(60, 'Your name should be 60 characters or fewer.')
    ] },
    { name: 'email', errorId: 'c-email-error', rules: [
      v.required('Please enter your email address so we can reply.'),
      v.email('That email address does not look right. It should look like name@example.com.')
    ] },
    { name: 'message', errorId: 'c-message-error', rules: [
      v.required('Please tell us how we can help.'),
      v.minLength(10, 'Please write at least 10 characters so we understand your question.'),
      v.maxLength(500, 'Please keep your message to 500 characters or fewer.')
    ] }
  ], function () {
    var saved = RF.store.get('rfsl.messages', []);
    saved.push({
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      message: message.value.trim(),
      sentAt: new Date().toISOString()
    });
    RF.store.set('rfsl.messages', saved);

    RF.qs('#thanks-name').textContent = form.elements.name.value.trim().split(/\s+/)[0];
    RF.qs('#thanks-email').textContent = form.elements.email.value.trim();
    form.hidden = true;
    RF.qs('#contact-success').hidden = false;
    RF.qs('#contact-success h2').focus();
  });

  RF.qs('#send-another').addEventListener('click', function () {
    form.reset();
    validator.reset();
    updateCount();
    RF.qs('#contact-success').hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})(window.RF);
