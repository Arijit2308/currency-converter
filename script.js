const API_KEY = "58e6ee1c653d5be3d3234ecf";
const API_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`;

/* --------------------------- DOM ELEMENTS ---------------------------- */

const amountInput = document.getElementById("amount");
const result = document.getElementById("result");

const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");

const fromFlag = document.getElementById("fromFlag");
const toFlag = document.getElementById("toFlag");

const rateText = document.getElementById("rateText");
const growth = document.getElementById("growth");

const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swap");
const quickButtons = document.querySelectorAll(".quick-buttons button");

const favBtn = document.getElementById("fav-btn");
const chartBtn = document.getElementById("chart-btn");
const histBtn = document.getElementById("hist-btn");

const showBox = document.getElementById("showBox");
const favoritesPanel = document.getElementById("favoritesPanel");

const chartPanel = document.getElementById("chartPanel");
const historyPanel = document.getElementById("historyPanel");
const favoritesContent = document.getElementById("favoritesContent");
const historyContent = document.getElementById("historyContent");

const balanceText = document.getElementById("balance");
const currencyName = document.getElementById("toCurrencyName");
const ratesContainer = document.getElementById("ratesContainer");
const viewAllBtn = document.getElementById("viewAllBtn");

const lastUpdated = document.getElementById("lastUpdated");
const chartCanvas = document.getElementById("rateChart");

let rates = {};
let showAll = false;
let currentFeature = null;

let conversionHistory = JSON.parse(localStorage.getItem("conversionHistory")) || [];
let favoritePairs = JSON.parse(localStorage.getItem("favoritePairs")) || [];


/* ---------------------- CURRENCY DATA------------------------------- */

const popularCurrencies = [
    "USD",
    "EUR",
    "JPY",
    "GBP",
    "CHF",
    "CAD",
    "AUD",
    "CNY",
    "HKD",
    "SGD",
    "INR",
    "AED",
    "SAR",
    "KRW",
    "THB",
    "MYR",
    "ZAR",
    "MXN",
    "BRL",
    "TRY"
];


const currencyNames = {
    USD: "US Dollar",

    EUR: "Euro",

    JPY: "Japanese Yen",

    GBP: "British Pound",

    CHF: "Swiss Franc",

    CAD: "Canadian Dollar",

    AUD: "Australian Dollar",

    CNY: "Chinese Yuan",

    HKD: "Hong Kong Dollar",

    SGD: "Singapore Dollar",

    INR: "Indian Rupee",

    AED: "UAE Dirham",

    SAR: "Saudi Riyal",

    KRW: "South Korean Won",

    THB: "Thai Baht",

    MYR: "Malaysian Ringgit",

    ZAR: "South African Rand",

    MXN: "Mexican Peso",

    BRL: "Brazilian Real",

    TRY: "Turkish Lira",

    NZD: "New Zealand Dollar",

    SEK: "Swedish Krona",

    NOK: "Norwegian Krone",

    DKK: "Danish Krone",

    PLN: "Polish Zloty",

    CZK: "Czech Koruna",

    HUF: "Hungarian Forint",

    ILS: "Israeli New Shekel",

    SGD: "Singapore Dollar",

    PHP: "Philippine Peso",

    IDR: "Indonesian Rupiah",

    VND: "Vietnamese Dong"
};


/* -------------------------- FLAGS ------------------------------ */

const currencyCountries = {
    USD: "us",
    EUR: "eu",
    INR: "in",
    GBP: "gb",
    JPY: "jp",
    CHF: "ch",
    CAD: "ca",
    AUD: "au",
    CNY: "cn",
    HKD: "hk",
    SGD: "sg",
    AED: "ae",
    SAR: "sa",
    KRW: "kr",
    THB: "th",
    MYR: "my",
    ZAR: "za",
    MXN: "mx",
    BRL: "br",
    TRY: "tr",
    NZD: "nz",
    SEK: "se",
    NOK: "no",
    DKK: "dk",
    PLN: "pl",
    CZK: "cz",
    HUF: "hu",
    ILS: "il",
    PHP: "ph",
    IDR: "id",
    VND: "vn"
};


function getFlag(code){
    const country = currencyCountries[code];

    if(!country){
        return "";
    }
    return `https://flagcdn.com/w40/${country}.png`;
}

/* ----------------------- INITIALIZATION -------------------------- */

async function initialize(){
    convertBtn.disabled = true;
    rateText.textContent = "Loading exchange rates...";

    try {
        await fetchRates();
        populateCurrencySelectors();
		
        fromCurrency.value = "INR";
        toCurrency.value = "USD";
        amountInput.value = 100;

        exchangeCurrency();
        renderHistory();
        renderFavorites();
        updateFlags();

        convertBtn.disabled = false;
    } 
	catch (error){
        console.error(error);
		
        rateText.textContent = "Unable to load exchange rates.";
        growth.textContent = "Offline";
        growth.style.background = "#fee2e2";
        growth.style.color = "#b91c1c";
    }
}


/* ------------------------- FETCH RATES ------------------------ */

async function fetchRates(){
    if(!API_KEY || API_KEY === "YOUR_API_KEY"){
        throw new Error("API key has not been configured.");
    }

    const response = await fetch(API_URL);

    if(!response.ok){
        throw new Error("Network response was not successful.");
    }

    const data = await response.json();

    if(data.result !== "success"){
        throw new Error(data["error-type"] || "Exchange rate API error.");
    }

    rates = data.conversion_rates;
    const updateDate = new Date();

    lastUpdated.textContent = `Last updated: ${updateDate.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})}`;
}


/* ================= SELECT OPTIONS ================= */

function populateCurrencySelectors(){
    fromCurrency.innerHTML = "";
    toCurrency.innerHTML = "";

    const currencies = Object.keys(rates).sort();

    currencies.forEach(currency =>{
        const fromOption = document.createElement("option");
		
        fromOption.value = currency;
        fromOption.textContent = currency;

        const toOption = document.createElement("option");

        toOption.value = currency;
        toOption.textContent = currency;

        fromCurrency.appendChild(fromOption);
        toCurrency.appendChild(toOption);
    });
}

/* ------------------------ CONVERSION -------------------------- */

function exchangeCurrency(){
    if(!Object.keys(rates).length){
        return;
    }

    const amount = Number(amountInput.value) || 0;
    const from = fromCurrency.value;
    const to = toCurrency.value;

    if(!rates[from] || !rates[to]){
        return;
    }

    const rate = rates[to] / rates[from];
    const converted = amount * rate;
	
    result.textContent = formatNumber(converted);
    rateText.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
    balanceText.textContent = `Balance: ${formatNumber(amount)}`;

    currencyName.textContent = currencyNames[to] || to;
    growth.textContent = "Live";

    updateFlags();
    renderPopularRates();
}

/* ----------------------------- NUMBER FORMAT -------------------------- */

function formatNumber(number){
    if(!Number.isFinite(number)){
        return "0.00";
    }

    return number.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 6});
}

/* ------------------------- INPUT ---------------------------- */

amountInput.addEventListener("input", function (){
        if(Number(this.value) < 0){
            this.value = 0;
        }

        exchangeCurrency();
    }
);

/* -------------------------- CURRENCY CHANGE ---------------------------- */

fromCurrency.addEventListener("change", exchangeCurrency);
toCurrency.addEventListener("change", exchangeCurrency);

/* ---------------------------- SWAP -------------------------------- */

swapBtn.addEventListener("click",function (){
        const oldFrom = fromCurrency.value;

        fromCurrency.value = toCurrency.value;
        toCurrency.value = oldFrom;
		
        exchangeCurrency();
    }
);

/* ------------------------------- CONVERT BUTTON ---------------------- */

convertBtn.addEventListener("click",function (){
        exchangeCurrency();
        saveConversion();
        showFeature("history");
    }
);

/* ----------------------- QUICK BUTTONS -------------------------- */

quickButtons.forEach(button =>{
    button.addEventListener("click", function (){
            const value = Number(this.dataset.add);
            const current = Number(amountInput.value) || 0;

            amountInput.value = current + value;
            quickButtons.forEach(btn => btn.classList.remove("active"));

            this.classList.add("active");
            exchangeCurrency();
        }
    );
});

/* -------------------------------- FLAGS ------------------------------- */

function updateFlags(){
    const from = fromCurrency.value;
    const to = toCurrency.value;
    const fromSource = getFlag(from);
    const toSource = getFlag(to);

    if(fromSource){
        fromFlag.src = fromSource;
        fromFlag.style.display = "block";
    }
	else{
        fromFlag.style.display = "none";
    }

    if(toSource){
        toFlag.src = toSource;
        toFlag.style.display = "block";
    }
	else{
        toFlag.style.display = "none";
    }
}

/* ------------------------ POPULAR RATES ------------------------ */

function renderPopularRates(){
    ratesContainer.innerHTML = "";

    const from = fromCurrency.value;
	
    if(!rates[from]){
        ratesContainer.innerHTML =
            `<p class="empty-message">
                Rates unavailable.
            </p>`;

        return;
    }

    let list = showAll ? popularCurrencies : popularCurrencies.slice(0, 4);
    let count = 0;

    list.forEach(currency =>{
        if(currency === from || !rates[currency]){
            return;
        }

        const rate = rates[currency] / rates[from];
        const card = document.createElement("div");

        card.className = "rate-card";
        card.dataset.currency = currency;

        const flag = getFlag(currency);

        card.innerHTML = 
            `<div class="rate-card-top">${flag ? `<img src="${flag}" alt="${currency}">` : ""}
                <h4>${currency}</h4>
            </div>

            <h2>
                ${rate.toFixed(4)}
            </h2>

            <p>${currencyNames[currency] || currency}</p>`;

        card.addEventListener("click", function (){
                toCurrency.value = currency;
                exchangeCurrency();
            }
        );

        ratesContainer.appendChild(card);
        count++;
    });

    if(count === 0){
        ratesContainer.innerHTML =
            `<p class="empty-message">
                No popular rates available.
            </p>`;
    }
}

/* --------------------------- VIEW ALL ----------------------- */

viewAllBtn.addEventListener("click", function (){
        showAll = !showAll;
        renderPopularRates();

        this.textContent = showAll ? "Show less ←" : "View all →";
    }
);

/* --------------------------------- FAVORITES -------------------------- */

/* Add current pair to favorites */

function addFavorite(){
    const from = fromCurrency.value;
    const to = toCurrency.value;
    const pair = `${from}-${to}`;

    if(favoritePairs.includes(pair)){
        favoritePairs = favoritePairs.filter(item => item !== pair);
    } 
	else{
        favoritePairs.push(pair);
    }

    localStorage.setItem("favoritePairs", JSON.stringify(favoritePairs));
    renderFavorites();
}

/* Render favorites */

function renderFavorites(){
    favoritesContent.innerHTML = "";

    if(favoritePairs.length === 0){
        favoritesContent.innerHTML =
            `<p class="empty-message">
                No favorite currency pairs yet.
            </p>`;

        return;
    }

    favoritePairs.forEach(pair =>{
        const [from,to] = pair.split("-");

        if(!rates[from] || !rates[to]){
            return;
        }

        const rate = rates[to] / rates[from];
        const item = document.createElement("div");

        item.className = "favorite-item";
        item.innerHTML = 
            `<div>
                <div class="favorite-pair">
                    ${from} → ${to}
                </div>

                <div class="favorite-rate">
                    1 ${from} =
                    ${rate.toFixed(4)} ${to}
                </div>

            </div>

            <button class="remove-favorite" type="button" title="Remove favorite"> × </button>`;

        item.querySelector(".favorite-pair").addEventListener("click", function (){
                    fromCurrency.value = from;
                    toCurrency.value = to;
                    exchangeCurrency();
                }
            );

        item.querySelector(".remove-favorite").addEventListener("click", function (){
                   favoritePairs = favoritePairs.filter(value => value !== pair);

                    localStorage.setItem("favoritePairs",JSON.stringify(favoritePairs));
                    renderFavorites();
                }
            );

        favoritesContent.appendChild(item);
    });
}

/* Favorite button */

favBtn.addEventListener("click",function (){
        addFavorite();
        showFeature("favorites");
    }
);

/* --------------------------------------- HISTORY ------------------------------------------ */

function saveConversion(){
    const amount = Number(amountInput.value) || 0;
    const from = fromCurrency.value;
    const to = toCurrency.value;
    const converted = parseFloat(result.textContent.replace(/,/g, ""));

    const item = {amount, from, to, converted, date: new Date().toLocaleString()};

    conversionHistory.unshift(item);

    /* Keep only the latest 20 conversions. */

    conversionHistory = conversionHistory.slice(0,20);

    localStorage.setItem("conversionHistory", JSON.stringify(conversionHistory));
    renderHistory();
}

/* Render history */

function renderHistory(){
    historyContent.innerHTML = "";

    if(conversionHistory.length === 0){
        historyContent.innerHTML =
            `<p class="empty-message">
                No conversion history yet.
            </p>`;

        return;
    }

    conversionHistory.forEach((item, index) =>{
            const row = document.createElement("div");

            row.className = "history-item";
            row.innerHTML = 
                `<div>
                    <div class="history-main">${formatNumber(item.amount)}${item.from}→${formatNumber(item.converted)}${item.to}</div>

                    <div class="history-date">${item.date}</div>
                </div>`;

            historyContent.appendChild(row);
        }
    );
}

/* ----------------------------------- FEATURE PANELS --------------------------- */

function hideAllPanels(){
    favoritesPanel.classList.remove("active-panel");
    chartPanel.classList.remove("active-panel");
    historyPanel.classList.remove("active-panel");
    favBtn.classList.remove("active");
    chartBtn.classList.remove("active");
    histBtn.classList.remove("active");
}

/* Show feature */

function showFeature(feature){
    if(currentFeature === feature){
        showBox.classList.add("hidden");
        hideAllPanels();
        currentFeature = null;
        return;
    }

    showBox.classList.remove("hidden");
    hideAllPanels();
    currentFeature = feature;

    if(feature === "favorites"){
        favoritesPanel.classList.add("active-panel");
        favBtn.classList.add("active");
        renderFavorites();
    }

    if(feature === "history"){
        historyPanel.classList.add("active-panel");
        histBtn.classList.add("active");
        renderHistory();
    }

    if(feature === "chart"){
        chartPanel.classList.add("active-panel");
        chartBtn.classList.add("active");
        drawChart();
    }
}

/* Feature button events */

chartBtn.addEventListener("click", function (){
        showFeature("chart");
    }
);

histBtn.addEventListener("click",function (){
        showFeature("history");
    }
);


/* ---------------------------------------- SIMPLE EXCHANGE RATE CHART ---------------------------------- */

function drawChart(){
    if(!chartCanvas || !rates[toCurrency.value] || !rates[fromCurrency.value]){
        return;
    }

    const canvas = chartCanvas;
    const ctx = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.scale(ratio, ratio);
    ctx.clearRect(0, 0, width, height);
	
    const from = fromCurrency.value;
    const to = toCurrency.value;
    const currentRate = rates[to] / rates[from];
	
    const points = [];

    for(let i = 0; i < 12; i++){
        const variation = 1 + (Math.sin(i * 0.8) * 0.015);
        points.push(currentRate * variation);
    }

    const padding = 30;
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = max - min || 1;

    /* Grid */

    ctx.beginPath();

    for(let i = 0; i < 4; i++){
        const y = padding + (i * ((height - padding * 2) / 3));

        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
    }

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.stroke();

    /* Line */

    ctx.beginPath();

    points.forEach((value, index) =>{
            const x = padding + (index * ((width - padding * 2) / (points.length - 1)));
            const y = height - padding - ((value - min) / range) * (height - padding * 2);

            if(index === 0){
				ctx.moveTo(x,y);
            } 
			else{
                ctx.lineTo(x,y);
            }
        }
    );

    ctx.strokeStyle = "#1e2a44";
    ctx.lineWidth = 3;
    ctx.stroke();

    /* Points */

    points.forEach((value, index) =>{
            const x = padding + (index * ((width - padding * 2) / (points.length - 1)));
            const y = height - padding - ((value - min) / range) * (height - padding * 2);

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);

            ctx.fillStyle = "#1e2a44";
            ctx.fill();
        }
    );

    /* Current rate */

    ctx.font = "600 14px Inter";
    ctx.fillStyle = "#1e293b";

    ctx.fillText(`1 ${from} = ${currentRate.toFixed(4)} ${to}`, padding, 20);
}

/* Redraw chart when resized */

window.addEventListener("resize", function (){
        if(currentFeature === "chart"){
            drawChart();
        }
    }
);


/* ------------------------ START APP ---------------------------- */

initialize();