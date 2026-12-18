const msg = document.getElementById('msg');
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    stream.getTracks().forEach(t => t.stop());
    msg.className = 'ok';
    msg.textContent = 'Done. The 🎤 buttons in the TekAdvisr side panel will work now. You can close this tab.';
  })
  .catch(() => {
    msg.className = 'bad';
    msg.textContent = 'Microphone was blocked. Click the icon at the left of the address bar, allow the microphone, then reload this tab.';
  });
