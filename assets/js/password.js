document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');

    function isEarlyAccessOpen() {
        const ea = document.querySelector(".earlyAccess");
        return Boolean(ea && ea.open);
    }

    document.addEventListener('click', function(event) {
        if (!isEarlyAccessOpen() && !event.target.closest('.earlyAccess, #earlyAccessToggle')) {
            passwordInput.focus();
        }
        const errorElement = document.querySelector('.error');
        if (errorElement) {
            errorElement.textContent = '';
        }
    });
                
    // Adjust input width as user types
    passwordInput.addEventListener('input', function() {
        this.style.width = Math.max(this.value.length, 1) + "ch";
        const errorElement = document.querySelector('.error');
        if (errorElement) {
            errorElement.textContent = '';
        }
    });

    const cursorImg = document.getElementById('cursor');
    const cursorBlink = setInterval(function() {
        // Only animate the fake cursor if Early Access is NOT open
        if (!isEarlyAccessOpen() && !passwordInput.matches(':focus') && passwordInput.value === '') {
            cursorImg.style.visibility = cursorImg.style.visibility === 'hidden' ? 'visible' : 'hidden';
        } else {
            cursorImg.style.visibility = 'hidden';
        }
    }, 500);

    passwordInput.addEventListener('focus', function() {
        cursorImg.style.visibility = 'hidden'; // Use visibility instead of display

    });

    // Only autofocus if Early Access overlay is NOT open
    if (!isEarlyAccessOpen() && !/Mobi|Android|iPad|Tablet|Touch/i.test(navigator.userAgent)) {
        passwordInput.focus();
    }
    
});