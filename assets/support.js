const b = document.getElementById('copy');
b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.m); b.textContent = 'Email address copied'; } catch { b.textContent = 'Select the address above to copy it'; } };
