import React, { useState } from 'react';
export default function ContactActions() {
  const [message, setMessage] = useState('');
  const copy = async (event, label) => {
    const field = event.currentTarget.parentElement.querySelector('span');
    const value = field.textContent;
    try { await navigator.clipboard.writeText(value); setMessage(label + '已复制'); }
    catch {
      const range = document.createRange();
      range.selectNodeContents(field);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setMessage('请长按或使用系统复制功能复制' + label);
    }
  };
  return <div className="contactActions">
    <div className="contactActionButtons">
      <div><span>1483399012@qq.com</span><button type="button" onClick={event => copy(event, '邮箱')}>复制邮箱</button></div>
      <div><span>13347214948</span><a href="tel:13347214948">拨打电话</a><button type="button" onClick={event => copy(event, '手机号')}>复制手机号</button></div>
    </div>
    <p role="status" aria-live="polite" className="contactCopyStatus">{message}</p>
  </div>;
}
