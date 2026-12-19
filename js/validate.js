/* ==========================================================================
   RoomFinder SL – validate.js
   Feature 5a: reusable form validation.
   Each form describes its fields as a list of rules; this file runs the
   rules, shows an error under the field, marks it aria-invalid, and on
   submit focuses the first mistake.  Used by the booking and contact forms.
   Concepts: functions, conditions, events, DOM manipulation, regular
   expressions.
   ========================================================================== */
(function (RF) {
  'use strict';

  /* A rule is a function: (text) => '' when fine, or an error message.
     Rules other than `required` ignore empty text, so "optional but must be
     valid if filled in" works by simply leaving `required` out. */
  var rules = {
    required: function (message) {
      return function (value) { return value.trim() ? '' : message; };
    },
    minLength: function (n, message) {
      return function (value) { return !value.trim() || value.trim().length >= n ? '' : message; };
    },
    maxLength: function (n, message) {
      return function (value) { return value.trim().length <= n ? '' : message; };
    },
    pattern: function (regex, message) {
      return function (value) { return !value.trim() || regex.test(value.trim()) ? '' : message; };
    },
    /* Sierra Leone numbers: +232 76 123 456, 076 123 456 or 76123456 */
    phone: function (message) {
      return function (value) {
        if (!value.trim()) { return ''; }
        var digits = value.replace(/[\s()-]/g, '');
        return /^(\+232|00232|0)?\d{8}$/.test(digits) ? '' : message;
      };
    },
    email: function (message) {
      return function (value) {
        return !value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : message;
      };
    }
  };

  /* defs: [{ name, errorId, rules: [fn, ...] }]  (name = the field's name attribute) */
  function attach(form, defs, onValid) {
    form.noValidate = true;               // we show our own, friendlier messages
    var status = RF.qs('[data-form-status]', form);

    var items = defs.map(function (def) {
      var controls = RF.qsa('[name="' + def.name + '"]', form);
      return {
        def: def,
        controls: controls,
        errorEl: RF.qs('#' + def.errorId, form),
        wrap: controls[0].closest('fieldset, .field'),
        touched: false
      };
    });

    function valueOf(item) {
      var first = item.controls[0];
      if (first.type === 'radio') {
        var picked = item.controls.filter(function (c) { return c.checked; })[0];
        return picked ? picked.value : '';
      }
      return first.value;
    }

    function show(item, message) {
      item.errorEl.textContent = message;
      item.errorEl.hidden = false;
      item.wrap.classList.add('is-invalid');
      var describedBy = item.wrap.tagName === 'FIELDSET' ? item.wrap : null;
      if (describedBy) { describedBy.setAttribute('aria-describedby', item.errorEl.id); }
      item.controls.forEach(function (c) {
        c.setAttribute('aria-invalid', 'true');
        if (!describedBy) { c.setAttribute('aria-describedby', item.errorEl.id); }
      });
    }

    function clear(item) {
      item.errorEl.textContent = '';
      item.errorEl.hidden = true;
      item.wrap.classList.remove('is-invalid');
      item.controls.forEach(function (c) { c.removeAttribute('aria-invalid'); });
    }

    /* Run one field's rules; stop at the first failure. Returns true when valid. */
    function check(item) {
      var value = valueOf(item);
      for (var i = 0; i < item.def.rules.length; i++) {
        var message = item.def.rules[i](value);
        if (message) { show(item, message); return false; }
      }
      clear(item);
      return true;
    }

    items.forEach(function (item) {
      item.controls.forEach(function (control) {
        var isChoice = control.type === 'radio';
        /* Text fields: check when the visitor leaves the field, then re-check
           while they correct it. Radio groups: check on every change. */
        control.addEventListener(isChoice ? 'change' : 'blur', function () { item.touched = true; check(item); });
        if (!isChoice) {
          control.addEventListener('input', function () { if (item.touched) { check(item); } });
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var invalid = items.filter(function (item) { item.touched = true; return !check(item); });

      if (invalid.length) {
        if (status) {
          status.textContent = 'Please fix ' + invalid.length + (invalid.length === 1 ? ' problem' : ' problems') + ' below.';
          status.hidden = false;
        }
        invalid[0].controls[0].focus();
        return;
      }
      if (status) { status.hidden = true; status.textContent = ''; }
      onValid();
    });

    return {
      /* Show a server-style error on one field, e.g. "slot already booked" */
      fail: function (name, message) {
        var item = items.filter(function (i) { return i.def.name === name; })[0];
        show(item, message);
        item.controls[0].focus();
      },
      reset: function () {
        items.forEach(function (item) { item.touched = false; clear(item); });
        if (status) { status.hidden = true; }
      }
    };
  }

  RF.validate = { rules: rules, attach: attach };
})(window.RF);
