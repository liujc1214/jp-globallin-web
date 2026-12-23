/*
 * 官网联系表单 -> 同源 /api/contact。
 * 浏览器只请求官网，不接触邮件平台 Base URL 或站点 Key。
 */
(function () {
  'use strict';

  var API_TIMEOUT_MS = 15000;
  var RETRY_DELAYS_MS = [1000, 3000];
  var pendingAttempt = null;
  var isSubmitting = false;

  function notify(message) {
    if (window.GlobalLinToast && typeof window.GlobalLinToast.show === 'function') {
      window.GlobalLinToast.show(message);
    } else {
      window.alert(message);
    }
  }

  function codePointLength(value) {
    return Array.from(value).length;
  }

  function readValues(form) {
    var values = {};
    Array.prototype.forEach.call(form.querySelectorAll('input, textarea'), function (field) {
      if (field.name) values[field.name] = field.value.trim();
    });
    return values;
  }

  function prepareForm(form) {
    form.noValidate = true;
    var limits = {
      name: 120,
      email: 254,
      tel: 40,
      message: 10000
    };
    Object.keys(limits).forEach(function (name) {
      var field = form.querySelector('[name="' + name + '"]');
      if (field) field.maxLength = limits[name];
    });

    var email = form.querySelector('[name="email"]');
    if (email) {
      email.type = 'email';
      email.autocomplete = 'email';
    }
    var phone = form.querySelector('[name="tel"]');
    if (phone) {
      phone.type = 'tel';
      phone.inputMode = 'tel';
      phone.autocomplete = 'tel';
    }

    var emailRow = email && email.closest('.ct-field');
    var emailRequiredMark = emailRow && emailRow.querySelector('.ct-required');
    if (emailRequiredMark) emailRequiredMark.remove();

    var message = form.querySelector('[name="message"]');
    if (form.id === 'contact-form' && message) {
      var messageRow = message.closest('.ct-field');
      if (messageRow) messageRow.style.top = '692px';
      message.style.height = '212px';
    } else if (form.id === 'contact-form-m' && message) {
      message.style.top = '1639px';
      message.style.height = '487px';
    }

    var helper = document.createElement('p');
    helper.textContent = 'メールアドレスまたは電話番号のどちらかをご入力ください。';
    helper.style.cssText = form.id === 'contact-form-m'
      ? 'position:absolute;left:70px;top:1285px;margin:0;color:#042e47;font-size:20px;line-height:1.4;'
      : 'position:absolute;left:527px;top:560px;margin:0;color:#042e47;font-size:13px;line-height:1.4;';
    form.appendChild(helper);
  }

  function validate(values) {
    var fields = {};
    var message = '';
    var firstField = '';

    function mark(field, text) {
      fields[field] = true;
      if (!firstField) firstField = field;
      if (!message) message = text;
    }

    if (!values.name) {
      mark('name', 'お名前を入力してください。');
    } else if (codePointLength(values.name) > 120 || /[\u0000-\u001f\u007f-\u009f]/.test(values.name)) {
      mark('name', 'お名前は120文字以内で入力してください。');
    }
    if (!values.message) {
      mark('message', 'お問い合わせ内容を入力してください。');
    } else if (codePointLength(buildContent(values)) > 10000) {
      mark('message', 'お問い合わせ内容は10000文字以内で入力してください。');
    }

    var email = values.email || '';
    var phone = values.tel || '';
    if (!email && !phone) {
      mark('email', 'メールアドレスまたは電話番号を入力してください。');
      fields.tel = true;
    }
    if (email) {
      if (email.length < 3 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        mark('email', 'メールアドレスの形式をご確認ください。');
      }
    }
    if (phone) {
      if (codePointLength(phone) < 3 || codePointLength(phone) > 40 || !/[0-9０-９]/.test(phone) ||
          !/^[0-9０-９+()（） .\u3000\-ー]+$/.test(phone)) {
        mark('tel', '電話番号の形式をご確認ください。');
      }
    }

    return { fields: fields, firstField: firstField, message: message };
  }

  function applyValidation(form, invalidFields) {
    ['name', 'email', 'tel', 'message'].forEach(function (name) {
      var field = form.querySelector('[name="' + name + '"]');
      if (!field) return;
      var invalid = !!invalidFields[name];
      field.classList.toggle('is-invalid', invalid);
      field.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    });
  }

  function clearSuccess(form) {
    var message = form._contactSuccessMessage;
    if (message) message.hidden = true;
  }

  function resetContactForms(successfulForm) {
    [document.getElementById('contact-form'), document.getElementById('contact-form-m')]
      .filter(Boolean)
      .forEach(function (form) {
        form.reset();
        form.removeAttribute('data-validation-attempted');
        applyValidation(form, {});
        if (form !== successfulForm) clearSuccess(form);
      });
  }

  // The API has no company/address fields; retain those optional values in the
  // message body so they are not silently discarded, while keeping the JSON
  // request within the API's strict field whitelist.
  function buildContent(values) {
    var details = [];
    if (values.company) details.push('会社名: ' + values.company);
    var address = [values.address, values.address2].filter(Boolean).join(' ');
    if (address) details.push('住所: ' + address);
    if (details.length) details.push('');
    details.push(values.message || '');
    return details.join('\n').trim();
  }

  function buildPayload(values) {
    var payload = {
      title: 'ウェブサイトからのお問い合わせ',
      name: values.name,
      content: buildContent(values)
    };
    if (values.email) payload.email = values.email;
    if (values.tel) payload.phone = values.tel;
    return payload;
  }

  function uuidV4() {
    var cryptoApi = window.crypto;
    if (!cryptoApi) return null;
    if (typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID().toLowerCase();
    if (typeof cryptoApi.getRandomValues !== 'function') return null;

    var bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = Array.prototype.map.call(bytes, function (byte) {
      return byte.toString(16).padStart(2, '0');
    }).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' +
      hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function getAttempt(payload) {
    var signature = JSON.stringify(payload);
    if (pendingAttempt && pendingAttempt.signature === signature) return pendingAttempt;
    var id = uuidV4();
    if (!id) return null;
    pendingAttempt = { signature: signature, idempotencyKey: id, payload: payload };
    return pendingAttempt;
  }

  function fetchOnce(endpoint, attempt) {
    var controller = typeof window.AbortController === 'function' ? new window.AbortController() : null;
    var timeout;
    var fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': attempt.idempotencyKey
      },
      body: JSON.stringify(attempt.payload)
    };
    if (controller) fetchOptions.signal = controller.signal;

    var request;
    try {
      request = window.fetch(endpoint, fetchOptions);
    } catch (error) {
      return Promise.reject(error);
    }
    var timeoutPromise = new Promise(function (_, reject) {
      timeout = window.setTimeout(function () {
        if (controller) controller.abort();
        reject(new Error('request_timeout'));
      }, API_TIMEOUT_MS);
    });
    return Promise.race([request, timeoutPromise]).then(function (response) {
      window.clearTimeout(timeout);
      return response;
    }, function (error) {
      window.clearTimeout(timeout);
      throw error;
    });
  }

  function delay(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function isRetryableStatus(status) {
    return status === 502 || status === 503 || status === 504;
  }

  function requestWithRetry(endpoint, attempt, retryIndex) {
    return fetchOnce(endpoint, attempt).then(function (response) {
      if (response.status === 202) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          return { kind: 'success', body: body };
        });
      }
      if (isRetryableStatus(response.status) && retryIndex < RETRY_DELAYS_MS.length) {
        return delay(RETRY_DELAYS_MS[retryIndex]).then(function () {
          return requestWithRetry(endpoint, attempt, retryIndex + 1);
        });
      }
      return response.json().catch(function () { return {}; }).then(function (body) {
        return {
          kind: isRetryableStatus(response.status) ? 'temporary' : 'http',
          status: response.status,
          body: body,
          retryAfter: response.headers && response.headers.get('Retry-After')
        };
      });
    }, function () {
      if (retryIndex < RETRY_DELAYS_MS.length) {
        return delay(RETRY_DELAYS_MS[retryIndex]).then(function () {
          return requestWithRetry(endpoint, attempt, retryIndex + 1);
        });
      }
      return { kind: 'network' };
    });
  }

  function errorMessage(result) {
    var status = result.status;
    var code = result.body && result.body.error && result.body.error.code;
    if (status === 400) return '入力内容を確認してください。';
    if (status === 401) return 'お問い合わせを送信できませんでした。時間をおいて再度お試しください。';
    if (status === 403 || code === 'DOMAIN_NOT_VERIFIED' || code === 'NO_ACTIVE_RECIPIENTS') {
      return '現在お問い合わせを受け付けておりません。電話またはメールでご連絡ください。';
    }
    if (status === 409) return '送信内容を確認できませんでした。内容を確認して再度お試しください。';
    if (status === 413) return 'お問い合わせ内容が長すぎます。';
    if (status === 415) return '送信に失敗しました。時間をおいて再度お試しください。';
    if (status === 429) {
      var seconds = Number(result.retryAfter);
      return Number.isFinite(seconds) && seconds > 0
        ? '送信が集中しています。' + Math.ceil(seconds) + '秒後にもう一度お試しください。'
        : '送信が集中しています。しばらくしてからもう一度お試しください。';
    }
    return '送信に失敗しました。時間をおいて再度お試しください。';
  }

  function handleSubmit(form, submitButton) {
    if (isSubmitting) return;
    clearSuccess(form);
    var values = readValues(form);
    var validation = validate(values);
    form.dataset.validationAttempted = 'true';
    applyValidation(form, validation.fields);
    if (validation.message) {
      notify(validation.message);
      var field = form.querySelector('[name="' + validation.firstField + '"]');
      if (field && field.focus) field.focus();
      return;
    }

    var attempt = getAttempt(buildPayload(values));
    if (!attempt) {
      notify('安全な送信を開始できませんでした。HTTPS接続をご確認ください。');
      return;
    }

    var endpoint = form.getAttribute('data-api-endpoint') || '/api/contact';
    isSubmitting = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = '送信中…';
    }

    requestWithRetry(endpoint, attempt, 0).then(function (result) {
      if (result.kind === 'success') {
        pendingAttempt = null;
        resetContactForms(form);
        var successMessage = form._contactSuccessMessage;
        successMessage.textContent = 'お問い合わせを受け付けました。ありがとうございます。';
        successMessage.hidden = false;
        return;
      }
      if (result.kind === 'temporary' || result.kind === 'network' || result.status === 429) {
        // The request may have reached the platform; keep the same key for an
        // unchanged manual retry. Editing the form creates a fresh UUID.
        notify(result.kind === 'network' || result.kind === 'temporary'
          ? '送信状態を確認できませんでした。同じ内容のまま、しばらくして再度お試しください。'
          : errorMessage(result));
        return;
      }
      pendingAttempt = null;
      notify(errorMessage(result));
    }).catch(function () {
      // Unexpected client-side failures are treated as uncertain delivery.
      notify('送信状態を確認できませんでした。同じ内容のまま、しばらくして再度お試しください。');
    }).then(function () {
      window.setTimeout(function () {
        isSubmitting = false;
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = submitButton.dataset.readyLabel || '入力内容を確認する';
        }
      }, 700);
    });
  }

  function bind(form, submitButton) {
    if (!form || !submitButton) return;
    prepareForm(form);
    submitButton.dataset.readyLabel = submitButton.textContent;
    var successMessage = document.createElement('div');
    successMessage.className = 'contact-success';
    successMessage.setAttribute('role', 'status');
    successMessage.setAttribute('aria-live', 'polite');
    successMessage.hidden = true;
    form.appendChild(successMessage);
    form._contactSuccessMessage = successMessage;

    form.querySelectorAll('input, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        clearSuccess(form);
        if (form.dataset.validationAttempted !== 'true') return;
        var validation = validate(readValues(form));
        applyValidation(form, validation.fields);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      handleSubmit(form, submitButton);
    });
    // The desktop button was historically type="button"; keep click handling
    // as a fallback for existing markup while avoiding duplicate submit events.
    submitButton.addEventListener('click', function (event) {
      if (submitButton.type === 'submit') return;
      event.preventDefault();
      handleSubmit(form, submitButton);
    });
  }

  window.GlobalLinContact = { bind: bind };
  bind(document.getElementById('contact-form'), document.querySelector('#contact-form .ct-submit'));

  var mobileForm = document.getElementById('contact-form-m');
  if (mobileForm) bind(mobileForm, mobileForm.querySelector('.md-ctl-submit'));
})();
