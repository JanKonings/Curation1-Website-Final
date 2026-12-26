// Shared E-LIST dialog and submission logic for every page that includes it.
(() => {
    const dialog = document.getElementById('eListDialog');
    const trigger = document.getElementById('earlyAccessToggle');
    const form = document.getElementById('signupForm');
    if (!dialog || !trigger || !form) return;

    const closeButton = document.getElementById('close');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const countryCode = document.getElementById('countryCode');
    const smsOptIn = document.getElementById('smsOptIn');
    const termsOptIn = document.getElementById('termsOptIn');
    const joinButton = document.getElementById('earlyAccessButton');
    const status = document.getElementById('eListStatus');
    let pending = false;

    function showStatus(message, state = 'error') {
        status.textContent = message;
        status.dataset.state = state;
        status.hidden = !message;
    }

    trigger.addEventListener('click', () => {
        if (dialog.open) return;
        dialog.showModal();
        document.body.classList.add('eListOpen');
        trigger.setAttribute('aria-expanded', 'true');
        // Keep mobile keyboards from opening before the visitor chooses a field.
        closeButton.focus({ preventScroll: true });
    });

    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
        document.body.classList.remove('eListOpen');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus({ preventScroll: true });
    });

    function syncPhoneRequirement() {
        phone.required = smsOptIn.checked;
    }
    smsOptIn.addEventListener('change', syncPhoneRequirement);
    syncPhoneRequirement();

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (pending) return;
        showStatus('');

        if (!email.value.trim() || !email.validity.valid) {
            showStatus('Please enter a valid email address.');
            email.focus();
            return;
        }
        let fullPhone = '';
        if (smsOptIn.checked) {
            const rawPhone = phone.value.trim();
            const digits = rawPhone.replace(/[\s().-]/g, '');
            const prefix = countryCode.value.replace(/\D/g, '');
            if (!/^\d{1,14}$/.test(digits) || !prefix || (prefix + digits).length > 15) {
                showStatus('Please enter a valid phone number for SMS alerts.');
                phone.focus();
                return;
            }
            fullPhone = `+${prefix}${digits}`;
        }
        if (!termsOptIn.checked) {
            showStatus('Please agree to the Terms and Conditions and Privacy Policy.');
            termsOptIn.focus();
            return;
        }
        pending = true;
        joinButton.disabled = true;
        joinButton.textContent = 'JOINING…';
        form.setAttribute('aria-busy', 'true');
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    email: email.value.trim(),
                    phone: fullPhone,
                    smsOptIn: smsOptIn.checked ? '1' : '0',
                }),
            });
            const message = await response.text();
            if (response.status === 409 && message.trim() === 'SMS_CONFLICT') {
                showStatus('Unable to register this phone number. Try a different number or uncheck SMS consent to join with email only.');
                return;
            }
            if (!response.ok || message.trim() !== 'Success') throw new Error('Signup failed');
            form.reset();
            syncPhoneRequirement();
            showStatus("You're subscribed!", 'success');
        } catch {
            showStatus('Something went wrong. Please try again.');
        } finally {
            pending = false;
            joinButton.disabled = false;
            joinButton.textContent = 'JOIN';
            form.removeAttribute('aria-busy');
        }
    });
})();
