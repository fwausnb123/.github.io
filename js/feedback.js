// 站内提交：保留失败时的原文，便于重试。
const form = document.forms.feedback;
const statusText = document.getElementById('feedback-status');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.elements.message.value.trim()) {
    statusText.textContent = '请先写下反馈内容。';
    form.elements.message.focus();
    return;
  }
  const button = form.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  statusText.textContent = '正在发送…';
  try {
    const data = new FormData(form);
    if (FEEDBACK_ENDPOINT) {
      data.delete('form-name');
      data.delete('bot-field');
      const response = await fetch(FEEDBACK_ENDPOINT, {
        method: 'POST', body: data, headers: { Accept: 'application/json' }
      });
      if (!response.ok || !(await response.json()).ok) throw new Error();
    } else {
      // Netlify Forms 接管 POST，并返回平台自己的提交结果页。
      // 普通静态服务器无法收件，此时保留原文并给出明确提示。
      const response = await fetch(location.href, { method: 'POST', body: new URLSearchParams(data) });
      if (!response.ok || !response.headers.has('x-nf-request-id')) throw new Error();
      const result = await response.text();
      if (!/thank you/i.test(result) || /name=["']form-name["']/i.test(result)) throw new Error();
    }
    form.reset();
    statusText.textContent = '反馈已发送，谢谢！';
  } catch {
    statusText.textContent = '发送未确认，内容已保留。请稍后重试。';
  } finally {
    button.disabled = false;
  }
});
