<!-- Shared E-LIST signup dialog -->
<dialog class="earlyAccess" id="eListDialog" aria-labelledby="curationHead">
    <div class="earlyAccessForm">
        <button type="button" id="close" class="eListClose" aria-label="Close E-LIST">X</button>
        <div id="sideImgBox">
            <img src="/assets/images/logoBlack.png?v=3" id="sideImg" width="1440" height="1440" alt="Curation1">
        </div>
        <form id="signupForm" action="/api/brevo-signup.php" method="post" novalidate>
            <h2 id="curationHead">curation1</h2>
            <div class="eListField">
                <label class="eListVisuallyHidden" for="email">Email Address</label>
                <input type="email" id="email" name="email" autocomplete="email" placeholder="Email Address" required>
            </div>
            <div class="eListField">
                <label class="eListVisuallyHidden" for="phone">Phone Number (optional)</label>
                <div id="phoneWrapper">
                    <select id="countryCode" aria-label="Country calling code" autocomplete="tel-country-code">
                    <option value="+1" data-country="USA">+1 (USA)</option>
                    <option value="+44" data-country="UK">+44 (UK)</option>
                    <option value="+91" data-country="India">+91 (India)</option>
                    <option value="+61" data-country="Australia">+61 (Australia)</option>
                    <option value="+33" data-country="France">+33 (France)</option>
                    <option value="+49" data-country="Germany">+49 (Germany)</option>
                    <option value="+55" data-country="Brazil">+55 (Brazil)</option>
                    <option value="+81" data-country="Japan">+81 (Japan)</option>
                    <option value="+34" data-country="Spain">+34 (Spain)</option>
                    <option value="+7" data-country="Russia">+7 (Russia)</option>
                    <option value="+226" data-country="Burkina Faso">+226 (Burkina Faso)</option>
                    <option value="+213" data-country="Algeria">+213 (Algeria)</option>
                    <option value="+54" data-country="Argentina">+54 (Argentina)</option>
                    <option value="+375" data-country="Belarus">+375 (Belarus)</option>
                    <option value="+359" data-country="Bulgaria">+359 (Bulgaria)</option>
                    <option value="+387" data-country="Bosnia and Herzegovina">+387 (Bosnia and Herzegovina)</option>
                    <option value="+1-246" data-country="Barbados">+1-246 (Barbados)</option>
                    <option value="+254" data-country="Kenya">+254 (Kenya)</option>
                    <option value="+1-242" data-country="Bahamas">+1-242 (Bahamas)</option>
                    <option value="+506" data-country="Costa Rica">+506 (Costa Rica)</option>
                    <option value="+855" data-country="Cambodia">+855 (Cambodia)</option>
                    <option value="+225" data-country="Ivory Coast">+225 (Ivory Coast)</option>
                    <option value="+57" data-country="Colombia">+57 (Colombia)</option>
                    <option value="+255" data-country="Tanzania">+255 (Tanzania)</option>
                    <option value="+233" data-country="Ghana">+233 (Ghana)</option>
                    <option value="+1-767" data-country="Dominica">+1-767 (Dominica)</option>
                    <option value="+1-758" data-country="Saint Lucia">+1-758 (Saint Lucia)</option>
                    </select>
                    <input type="tel" id="phone" name="phone" autocomplete="tel-national" inputmode="tel" placeholder="Phone Number">
                </div>
            </div>
            <div class="consentBlock">
                <input type="checkbox" id="smsOptIn" name="smsOptIn">
                <label for="smsOptIn" class="textCol">
                    By checking this box and clicking 'JOIN' you consent to receive future product drop
                    alerts via SMS from curation1. Reply STOP to opt out. Reply HELP for help. Message and
                    data rates may apply. Message frequency may vary.
                </label>
            </div>
            <div class="consentBlock">
                <input type="checkbox" id="termsOptIn" required>
                <label for="termsOptIn" class="textCol">
                    I agree to the <a href="/static/terms.html">Terms and Conditions</a> and
                    <a href="/static/privacy.html">Privacy Policy</a>. Your mobile information
                    will not be sold or shared with third parties for promotional purposes.
                </label>
            </div>
            <p class="eListStatus" id="eListStatus" role="status" aria-live="polite" hidden></p>
            <button id="earlyAccessButton" type="submit">JOIN</button>
        </form>
    </div>
</dialog>
