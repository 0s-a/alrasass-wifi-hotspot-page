/**
 * حفظ قيمة الكرت في الكوكيز بحيث يتم الاحتفاظ بآخر 4 كروت
 * @param {string} newCard - رقم الكرت المراد حفظه
 */
function saveValueToCookie(newCard) {
    var storedCards = getStoredValuesFromCookie();
    var date = new Date();
    
    // الصلاحية لمدة 30 يوم (2592000 ثانية = 30 يوم تقريباً 2592e6 مللي ثانية)
    date.setTime(date.getTime() + 2592e6);
    var expiresDate = date.toUTCString();

    // إذا كان الكرت موجوداً بالفعل، نزيله من موقعه القديم ونضيفه كأحدث كرت
    if (storedCards.includes(newCard)) {
        var idx = storedCards.indexOf(newCard);
        if (idx !== -1) {
            storedCards.splice(idx, 1);
            storedCards.push(newCard);
            var jsonStr = JSON.stringify(storedCards);
            document.cookie = "storedValues=" + jsonStr + ";expires=" + expiresDate + ";path=/";
            return;
        }
    }

    // إضافة الكرت الجديد
    storedCards.push(newCard);

    // الاحتفاظ بآخر 4 كروت فقط
    if (storedCards.length > 4) {
        storedCards = storedCards.slice(-4);
    }

    // تحديث الكوكيز
    var jsonStr = JSON.stringify(storedCards);
    document.cookie = "storedValues=" + jsonStr + ";expires=" + expiresDate + ";path=/";
}

/**
 * جلب قائمة الكروت السابقة المحفوظة
 * @returns {Array} مصفوفة تحتوي على أرقام الكروت
 */
function getStoredValuesFromCookie() {
    var cookiesStr = document.cookie;
    if (cookiesStr) {
        var cookiesArr = cookiesStr.split(";");
        for (var i = 0; i < cookiesArr.length; i++) {
            var c = cookiesArr[i].trim();
            if (c.indexOf("storedValues=") === 0) {
                var jsonStr = c.substring("storedValues=".length);
                try {
                    return JSON.parse(jsonStr);
                } catch (e) {
                    return [];
                }
            }
        }
    }
    return [];
}
