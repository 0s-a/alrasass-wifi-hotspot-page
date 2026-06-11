/* ============================================
   شبكة الرصاص — WiFi Hotspot Portal
   Main Application JavaScript
   ============================================ */

// ============================================
// نوع صفحة الدخول
// 1 = اسم مستخدم + كلمة مرور
// 2 = كلمة مرور مطابقة لاسم المستخدم
// 3 = كلمة مرور فارغة
// ============================================
var pagetype = 3;

// ============================================
// دوال المصادقة
// ============================================

/**
 * تسجيل الدخول حسب نوع الصفحة
 */
function logingo(typep, u, p) {
    if (typep == 1) {
        document.sendin.password.value = hexMD5('$(chap-id)' + p + '$(chap-challenge)');
        rem(u, p);
    } else if (typep == 2) {
        document.sendin.password.value = hexMD5('$(chap-id)' + u + '$(chap-challenge)');
        rem(u, u);
    } else if (typep == 3) {
        document.sendin.password.value = hexMD5('$(chap-id)' + "" + '$(chap-challenge)');
        rem(u, "");
    }
}

/**
 * تنفيذ عملية تسجيل الدخول
 */
function doLogin() {
    convertToArabic2(login.username);
    convertToArabic2(login.password);

    var u = document.login.username.value;
    document.sendin.username.value = u;

    var p = document.login.password.value;
    logingo(pagetype, u, p);
    setCookie("spexd", document.login.domain.value, (8640 * 30));
    document.sendin.domain.value = document.login.domain.value;

    // مؤشر التحميل
    var btn = document.getElementById('loginBtn');
    if (btn) {
        btn.classList.add('btn-loading');
        var span = btn.querySelector('span');
        if (span) span.textContent = 'جاري الدخول...';
    }

    document.sendin.submit();
    return false;
}

/**
 * إعداد الصفحة حسب نوع الدخول
 */
function loadpage(typep) {
    if (typep == 1) {
        // عرض كلمة المرور
    } else if (typep == 2 || typep == 3) {
        var imgEl = document.getElementById("img");
        if (imgEl) imgEl.style.display = "none";
        var pwdEl = document.getElementById("pwd");
        if (pwdEl) pwdEl.type = "hidden";
        var pwdGroup = document.getElementById("pwd-group");
        if (pwdGroup) pwdGroup.style.display = "none";
    }
}

// ============================================
// إدارة الكوكيز
// ============================================

function setCookie(cname, cvalue, exdays) {
    var d = new Date();
    d.setTime(d.getTime() + (exdays * 10 * 1000));
    var expires = "expires=" + d.toUTCString();
    document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
}

function getCookie(cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for (var i = 0; i < ca.length; i++) {
        var c = ca[i].trim();
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}

/**
 * حفظ بيانات المستخدم في الكوكيز
 */
function rem(u, p) {
    var uname = u;
    var paswd = p;
    var date = new Date();
    date.setTime(date.getTime() + (5 * 1000));
    var expires = date.toUTCString();
    date.setTime(date.getTime() + (259200 * 1000 * 33));
    var expire = date.toUTCString();
    document.cookie = 'uname=' + uname + ';expires=' + expire;
    document.cookie = 'paswd=' + paswd + ';expires=' + expire;
    document.cookie = 'error=1;expires=' + expires;
    // حفظ في قائمة الكروت السابقة
    if (typeof saveValueToCookie === 'function') {
        saveValueToCookie(uname);
    }
    return "";
}

// ============================================
// حماية من المحاولات المتكررة
// ============================================

function checkCookie() {
    var user = getCookie("hacker") || 0;
    // تعزيز: استخدام localStorage كنسخة احتياطية
    try {
        var lsVal = localStorage.getItem("hk");
        if (lsVal && Number(lsVal) > Number(user)) {
            user = lsVal;
        }
    } catch (e) { }

    if (user >= 10) {
        window.location = "hacker.html";
    } else {
        var counts = Number(user);
        setCookie("hacker", counts + 1, 30);
        try {
            localStorage.setItem("hk", counts + 1);
        } catch (e) { }
    }
}

// ============================================
// تسجيل الدخول التلقائي عبر الكوكيز
// ============================================

function getCookieu() {
    var date = new Date();
    date.setTime(date.getTime() + (5 * 1000));
    var expires = date.toUTCString();

    var SP = document.cookie.split(';');
    var uname = "";
    var paswd = "";
    for (var i = 0; i < SP.length; i++) {
        var name_value = SP[i].trim();
        var str = name_value.substring(0, 6);

        if (str.indexOf("uname") !== -1) {
            var parts = name_value.split('=');
            uname = parts[1];
        }

        if (str.indexOf("paswd") !== -1) {
            var parts = name_value.split('=');
            paswd = parts[1];
        }

        if (str.indexOf("error") !== -1) {
            return;
        }
    }

    var speed = getCookie("spexd");
    if (uname != "") {
        document.cookie = 'error=1;expires=' + expires;
        window.location.href = 'login?username=' + uname + '&domain=' + speed + '&password=' + paswd;
    }
}

// ============================================
// تحويل الأرقام العربية إلى إنجليزية
// ============================================

function convertToArabic2(enNumbers) {
    var map = {
        '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
        '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
    };
    enNumbers.value = enNumbers.value
        .replace(/[٠-٩]/g, function (d) { return map[d]; })
        .replace(/\s/g, '')
        .toLowerCase();
}

// ============================================
// النوافذ المنبثقة (Modal)
// ============================================

function showAlert(message) {
    var container = document.getElementById("alertContainer");
    var msgEl = document.getElementById("alertMessage");
    if (container && msgEl) {
        msgEl.innerHTML = message;
        container.style.display = "flex";
    }
}

function closeAlert() {
    var container = document.getElementById("alertContainer");
    var msgEl = document.getElementById("alertMessage");
    if (container) container.style.display = "none";
    if (msgEl) msgEl.innerHTML = "";
}

/**
 * عرض جدول الأسعار
 */
function price() {
    showAlert(
        '<h1>💳 أسعار الكروت</h1>' +
        '<table dir="rtl" class="table" cellpadding="2">' +
        '<tbody>' +
        '<tr>' +
        '<td class="auto-style18">السعر</td>' +
        '<td class="auto-style18">الوقت</td>' +
        '<td class="auto-style18">الصلاحية</td>' +
        '<td class="auto-style18">التحميل</td>' +
        '</tr>' +
        '<tr><td class="auto-style20"><strong>100 ريال</strong></td><td class="auto-style20"><strong>4h</strong></td><td class="auto-style20"><strong>3d</strong></td><td class="auto-style20"><strong>300 ميجا</strong></td></tr>' +
        '<tr><td class="auto-style20"><strong>150 ريال</strong></td><td class="auto-style20"><strong>6h</strong></td><td class="auto-style20"><strong>3d</strong></td><td class="auto-style20"><strong>600 ميجا</strong></td></tr>' +
        '<tr><td class="auto-style20"><strong>250 ريال</strong></td><td class="auto-style20"><strong>10h</strong></td><td class="auto-style20"><strong>5d</strong></td><td class="auto-style20"><strong>1000 ميجا</strong></td></tr>' +
        '<tr><td class="auto-style20"><strong>300 ريال</strong></td><td class="auto-style20"><strong>48h</strong></td><td class="auto-style20"><strong>2d</strong></td><td class="auto-style20"><strong>2000 ميجا</strong></td></tr>' +
        '<tr><td class="auto-style20"><strong>500 ريال</strong></td><td class="auto-style20"><strong>25h</strong></td><td class="auto-style20"><strong>12d</strong></td><td class="auto-style20"><strong>2500 ميجا</strong></td></tr>' +
        '</tbody></table>'
    );
}

/**
 * عرض قائمة الخدمات
 */
function servers() {
    showAlert(
        '<div dir="rtl" style="font-size:16px; line-height:2">' +
        '<h1>⚡ خدماتنا</h1>' +
        '<p>🏠 يوجد لدينا خدمة توصيل مودمات إلى المنازل</p>' +
        '<p>📺 بث مباشر لجميع المباريات</p>' +
        '<p>🎬 استراحة مجانية</p>' +
        '<p>🔧 تطوير مستمر وتحسين الخدمة</p>' +
        '<p>✨ والمزيد من الخدمات</p>' +
        '</div>'
    );
}

// ============================================
// نظام الإعلانات الدوّارة
// ============================================

function initAdsCarousel() {
    var imageFolder = "ads/";
    var images = ["1.jpg"];
    var interval = 3000;
    var imageContainer = document.getElementById("ads");
    if (!imageContainer) return;

    var currentIndex = 0;

    function loadCurrentImage() {
        var imagePath = imageFolder + images[currentIndex];
        imageContainer.style.backgroundImage = "url('" + imagePath + "')";
    }

    function updateImage() {
        currentIndex = (currentIndex + 1) % images.length;
        loadCurrentImage();
    }

    loadCurrentImage();
    setInterval(updateImage, interval);
}

// ============================================
// تحميل Crisp Chat
// ============================================

function loaded() {
    window.$crisp = [];
    window.CRISP_WEBSITE_ID = "3be22c2e-f1d6-40ab-9f50-23027ec36568";
    (function () {
        var d = document;
        var s = d.createElement("script");
        s.src = "https://client.crisp.chat/l.js";
        s.async = 1;
        d.getElementsByTagName("head")[0].appendChild(s);
    })();
}

// ============================================
// إعداد قائمة الكروت السابقة
// ============================================

function initPreviousCards() {
    var retrievedValues = getStoredValuesFromCookie();
    var e = document.getElementById("se");
    if (!e) return;

    e.innerHTML = '<option value="" hidden selected disabled>دخول بكرت سابق</option>';
    var t = retrievedValues.reverse();
    for (var o = 0; o < t.length; o++) {
        var n = document.createElement("option");
        n.value = t[o];
        n.text = t[o];
        if (o == 0) {
            n.text = "آخر كرت: " + t[o];
        }
        e.appendChild(n);
    }
    e.innerHTML += '<option value="relod">تحديث</option>';

    e.addEventListener("change", function (evt) {
        if (evt.target.value === "relod") {
            window.location.reload();
        } else {
            document.login.username.value = evt.target.value;
        }
    });
}

// ============================================
// تحميل السرعة المحفوظة
// ============================================

function initSavedSpeed() {
    var speedEl = document.getElementById("speed");
    if (!speedEl) return;
    var savedSpeed = getCookie("spexd");
    if (savedSpeed) {
        speedEl.value = savedSpeed;
    }
    if (speedEl.value === "") {
        speedEl.value = speedEl.firstElementChild.attributes.value.value;
    }
}
