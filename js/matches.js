/* ============================================
   شبكة الرصاص — WiFi Hotspot Portal
   ============================================ */
// تم نقل المفتاح السري إلى Cloudflare Worker (Edge Computing) لزيادة الأمان وتخطي CORS
const API_URL = 'https://football-api-proxy.royale-husam.workers.dev/';

const dictionary = {
    // البطولات الأساسية
    "World Cup": "كأس العالم",
    "Championship": "البطولة",
    "Premier League": "الدوري الإنجليزي",
    "Primera Division": "الدوري الإسباني",

    // منتخبات أوروبا
    "France": "فرنسا",
    "Germany": "ألمانيا",
    "Spain": "إسبانيا",
    "England": "إنجلترا",
    "Italy": "إيطاليا",
    "Portugal": "البرتغال",
    "Netherlands": "هولندا",
    "Belgium": "بلجيكا",
    "Croatia": "كرواتيا",
    "Switzerland": "سويسرا",
    "Bosnia and Herzegovina": "البوسنة",
    "Czechia": "التشيك",

    // منتخبات أمريكا الجنوبية
    "Brazil": "البرازيل",
    "Argentina": "الأرجنتين",
    "Uruguay": "الأوروغواي",
    "Colombia": "كولومبيا",
    "Chile": "تشيلي",
    "Ecuador": "الإكوادور",

    // منتخبات إفريقيا
    "Morocco": "المغرب",
    "Senegal": "السنغال",
    "Egypt": "مصر",
    "Algeria": "الجزائر",
    "Tunisia": "تونس",
    "Cameroon": "الكاميرون",
    "Nigeria": "نيجيريا",
    "Ghana": "غانا",

    // منتخبات آسيا
    "Saudi Arabia": "السعودية",
    "Japan": "اليابان",
    "South Korea": "كوريا الجنوبية",
    "Iran": "إيران",
    "Qatar": "قطر",
    "Australia": "أستراليا",
    "United Arab Emirates": "الإمارات",

    // منتخبات أمريكا الشمالية والوسطى
    "United States": "الولايات المتحدة",
    "Mexico": "المكسيك",
    "Canada": "كندا",
    "Costa Rica": "كوستاريكا",
    "Panama": "بنما",

    // مسابقات / بطولات
    "World Cup": "كأس العالم",
    "Copa America": "كوبا أمريكا",
    "European Championship": "بطولة أمم أوروبا",
    "Africa Cup of Nations": "كأس أمم إفريقيا",
    "UEFA Champions League": "دوري أبطال أوروبا",
    "Premier League": "الدوري الإنجليزي",
    "La Liga": "الدوري الإسباني",
    "Serie A": "الدوري الإيطالي",
    "Bundesliga": "الدوري الألماني"
};

function translateText(text) {
    return dictionary[text] || text;
}

// حالة اليوم المعروض
let currentDisplayedDate = 'today';

// إعداد تاريخ اليوم بالشكل المطلوب
function setDateHeader(dateStr = null) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateObj = dateStr ? new Date(dateStr) : new Date();
    const formatted = dateObj.toLocaleDateString('ar-EG', options);
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
        dateEl.innerText = formatted;
    }
}

// دالة لجلب التاريخ بصيغة YYYY-MM-DD
function getFormattedDate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// التنقل بين الأيام
window.changeMatchDate = function(day, btn) {
    if (currentDisplayedDate === day) return;
    currentDisplayedDate = day;

    // تحديث الأزرار
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    let dateFrom = '';
    let dateTo = '';
    
    // حساب التواريخ (API يحتاج نطاق زمني أكبر من يوم لتجنب إرجاع 0 مباريات)
    if (day === 'yesterday') {
        dateFrom = getFormattedDate(-1);
        dateTo = getFormattedDate(1);
    } else if (day === 'tomorrow') {
        dateFrom = getFormattedDate(1);
        dateTo = getFormattedDate(3);
    } else {
        dateFrom = getFormattedDate(0);
        dateTo = getFormattedDate(2);
    }

    setDateHeader(dateFrom);

    const container = document.getElementById('matches-container');
    if (container) {
        container.innerHTML = `
            <div style="text-align: center; padding: 20px; color: var(--text-muted);">
                <span class="btn-loading" style="display: inline-block; width: 24px; height: 24px; border-top-color: var(--primary);"></span>
                <br><br>جاري جلب المباريات...
            </div>`;
    }

    fetchMatches(dateFrom, dateTo);
};

// تحويل وقت المباراة إلى التوقيت المحلي (ص/م)
function formatTime(utcDateStr) {
    const date = new Date(utcDateStr);
    return date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}

// جلب المباريات من الخادم
async function fetchMatches(dateFrom = null, dateTo = null) {
    const container = document.getElementById('matches-container');
    if (!container) return;

    if (!dateFrom) {
        dateFrom = getFormattedDate(0);
        dateTo = getFormattedDate(2);
    }

    try {
        // إرفاق التواريخ مع الرابط
        const fetchUrl = `${API_URL}?dateFrom=${dateFrom}&dateTo=${dateTo}`;
        const response = await fetch(fetchUrl);

        if (!response.ok) {
            throw new Error("حدث خطأ في جلب البيانات. تأكد من عمل الوسيط (Worker).");
        }

        const data = await response.json();
        
        // تصفية المباريات محلياً لتطابق اليوم المطلوب فقط (لأننا جلبنا نطاق زمني أكبر)
        const targetMatches = (data.matches || []).filter(match => {
            const matchDate = new Date(match.utcDate);
            const matchYear = matchDate.getFullYear();
            const matchMonth = String(matchDate.getMonth() + 1).padStart(2, '0');
            const matchDay = String(matchDate.getDate()).padStart(2, '0');
            const localDateStr = `${matchYear}-${matchMonth}-${matchDay}`;
            return localDateStr === dateFrom;
        });

        renderMatches(targetMatches);
    } catch (error) {
        container.innerHTML = `<div class="info alert" style="text-align:center;">${error.message}</div>`;
    }
}

// تجميع وعرض المباريات في واجهة المستخدم
function renderMatches(matches) {
    const container = document.getElementById('matches-container');
    if (!container) return;

    container.innerHTML = ''; // تفريغ رسالة التحميل

    if (matches.length === 0) {
        container.innerHTML = '<div class="card text-center" style="margin-bottom:16px;">لا توجد مباريات مبرمجة لهذا اليوم.</div>';
        return;
    }

    // تجميع المباريات حسب البطولة
    const groupedMatches = matches.reduce((acc, match) => {
        const compId = match.competition.id;
        if (!acc[compId]) {
            acc[compId] = {
                name: match.competition.name,
                emblem: match.competition.emblem,
                matches: []
            };
        }
        acc[compId].matches.push(match);
        return acc;
    }, {});

    // بناء الـ HTML
    for (const compId in groupedMatches) {
        const comp = groupedMatches[compId];
        
        // رأس البطولة
        const compHeader = `
            <div class="competition-group animated fadeIn">
                <div class="competition-header">
                    <div class="comp-info">
                        <img src="${comp.emblem || 'img/logo.png'}" alt="شعار البطولة">
                        <span>${translateText(comp.name)}</span>
                    </div>
                </div>
        `;

        // بناء بطاقات المباريات للبطولة الحالية
        let matchesHTML = '';
        comp.matches.forEach(match => {
            const homeTeam = translateText(match.homeTeam.shortName || match.homeTeam.name);
            const awayTeam = translateText(match.awayTeam.shortName || match.awayTeam.name);
            // استخدام رابط احتياطي في حالة عدم وجود شعار
            const homeLogo = match.homeTeam.crest || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path></svg>';
            const awayLogo = match.awayTeam.crest || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path></svg>';
            
            // تحديد ما إذا كان سيعرض النتيجة أو الوقت
            let centerDisplay = '';
            if (match.status === 'FINISHED' || match.status === 'IN_PLAY' || match.status === 'PAUSED') {
                const homeScore = match.score.fullTime.home !== null ? match.score.fullTime.home : '-';
                const awayScore = match.score.fullTime.away !== null ? match.score.fullTime.away : '-';
                centerDisplay = `<span style="color: var(--primary); font-weight: 700; font-size: 18px; letter-spacing: 2px;">${homeScore} - ${awayScore}</span>`;
            } else {
                centerDisplay = `<span style="font-size: 13px; color: var(--text-muted);">${formatTime(match.utcDate)}</span>`;
            }

            matchesHTML += `
                <div class="match-card">
                    <div class="team home">
                        <span class="team-name">${homeTeam}</span>
                        <img src="${homeLogo}" class="team-logo" alt="${homeTeam}">
                    </div>
                    
                    <div class="match-center">
                        <div class="time-score">${centerDisplay}</div>
                    </div>
                    
                    <div class="team away">
                        <img src="${awayLogo}" class="team-logo" alt="${awayTeam}">
                        <span class="team-name">${awayTeam}</span>
                    </div>
                </div>
            `;
        });

        container.innerHTML += compHeader + matchesHTML + `</div></div>`;
    }
}

// تشغيل الوظائف عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    setDateHeader();
    fetchMatches();
});
