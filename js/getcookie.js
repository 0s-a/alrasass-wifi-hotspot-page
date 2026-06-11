
        
        function saveValueToCookie(e) {
    var r = getStoredValuesFromCookie()
      , o = new Date;
    if (o.setTime(o.getTime() + 2592e6),
    o = o.toUTCString(),
    r.includes(e)) {
        var i = r.indexOf(e);
        if (-1 !== i) {
            r.splice(i, 1),
            r.push(e);
            var n = JSON.stringify(r);
            return void (document.cookie = "storedValues=" + n + ";expires=" + o)
        }
    }
    r.push(e);
    r.length > 4 && (r = r.slice(-4));
    n = JSON.stringify(r);
    document.cookie = "storedValues=" + n + ";expires=" + o
}

function getStoredValuesFromCookie() {
    var e = document.cookie;
    if (e)
        for (var r = e.split(";"), o = 0; o < r.length; o++) {
            var i = r[o].trim();
            if (0 === i.indexOf("storedValues=")) {
                var n = i.substring("storedValues=".length);
                return JSON.parse(n)
            }
        }
    return []
}

