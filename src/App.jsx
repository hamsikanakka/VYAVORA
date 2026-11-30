
import { useState, useEffect, useRef } from "react";
import "./App.css";

const initialProducts = [
  ["Rice", "🍚", "packets"], ["Basmati Rice", "🍚", "packets"],
  ["Wheat Flour", "🌾", "packets"], ["Toor Dal", "🫘", "packets"],
  ["Moong Dal", "🫘", "packets"], ["Chana Dal", "🫘", "packets"],
  ["Cooking Oil", "🫒", "bottles"], ["Groundnut Oil", "🫒", "bottles"],
  ["Ghee", "🧈", "jars"], ["Sugar", "🍚", "packets"],
  ["Salt", "🧂", "packets"], ["Tea Powder", "🍵", "packets"],
  ["Coffee Powder", "☕", "packets"], ["Chilli Powder", "🌶️", "packets"],
  ["Turmeric Powder", "🟡", "packets"], ["Biscuits", "🍪", "packets"],
  ["Chips", "🥔", "packets"], ["Noodles", "🍜", "packets"],
  ["Chocolate", "🍫", "pieces"], ["Bread", "🍞", "pieces"],
  ["Milk", "🥛", "packets"], ["Curd", "🥣", "packets"],
  ["Butter", "🧈", "packs"], ["Eggs", "🥚", "pieces"],
  ["Banana", "🍌", "pieces"], ["Apple", "🍎", "pieces"],
  ["Orange", "🍊", "pieces"], ["Potato", "🥔", "kg"],
  ["Onion", "🧅", "kg"], ["Tomato", "🍅", "kg"],
  ["Bath Soap", "🧼", "pieces"], ["Shampoo", "🧴", "bottles"],
  ["Toothpaste", "🪥", "pieces"], ["Detergent", "🫧", "packets"],
  ["Candles", "🕯️", "pieces"], ["Matchbox", "🔥", "pieces"],
  ["Water Bottle", "💧", "bottles"], ["Soft Drink", "🥤", "bottles"],
  ["Washing Bar", "🧼", "pieces"], ["Hand Sanitizer", "🧴", "bottles"],
  ["Fruit Jam", "🍓", "jars"], ["Honey", "🍯", "jars"],
  ["Peanuts", "🥜", "packets"], ["Papad", "🥠", "packets"],
  ["Coconut", "🥥", "pieces"], ["Garlic", "🧄", "kg"],
  ["Ginger", "🫚", "kg"], ["Coriander Powder", "🌿", "packets"],
  ["Dishwash Liquid", "🧴", "bottles"], ["Whole Toor Dal", "🫘", "packets"],
  ["Maida", "🌾", "packets"], ["Rava", "🌾", "packets"],
  ["Poha", "🍚", "packets"], ["Urad Dal", "🫘", "packets"],
  ["Masoor Dal", "🫘", "packets"], ["Rajma", "🫘", "packets"],
  ["Jaggery", "🟤", "packets"], ["Black Pepper", "🌶️", "packets"],
  ["Cumin Seeds", "🌿", "packets"], ["Mustard Seeds", "🌿", "packets"],
  ["Garam Masala", "🧂", "packets"], ["Cookies", "🍪", "packets"],
  ["Cheese", "🧀", "packs"], ["Carrot", "🥕", "kg"],
].map(([name, emoji, unit], i) => ({
  id: i + 1, name, emoji, unit, stock: 0
}));

const imageByName = {
  "Rice": "photo-1586201375761-83865001e31c",
  "Basmati Rice": "photo-1586201375761-83865001e31c",
  "Wheat Flour": "photo-1627485937980-221c88ac04f9",
  "Cooking Oil": "photo-1474979266404-7eaacbcd87c5",
  "Potato": "photo-1518977676601-b53f82aba655",
  "Tomato": "photo-1546094096-0df4bcaaa337",
  "Onion": "photo-1508747703725-719777637510",
  "Apple": "photo-1560806887-1e4cd0b6cbd6",
  "Banana": "photo-1571771894821-ce9b6c11b08e",
  "Orange": "photo-1547514701-42782101795e",
  "Bread": "photo-1509440159596-0249088772ff",
  "Milk": "photo-1563636619-e9143da7973b",
  "Eggs": "photo-1518569656558-1f25e69d93d7",
  "Carrot": "photo-1445282768818-728615cc910a",
  "Chocolate": "photo-1548907040-4d42cfcf7a8b",
};

function App() {
  const [language, setLanguage] = useState("te-IN");
  const [heardText, setHeardText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [listening, setListening] = useState(false);
  const [saleInput, setSaleInput] = useState("");
  const [sales, setSales] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vyavora-sales") || "[]"); }
    catch { return []; }
  });
  const [products, setProducts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("vyavora-products"));
      if (Array.isArray(saved) && saved.length) {
        return saved.map((p, i) => ({
          ...p,
          id: p.id ?? i + 1,
          emoji: p.emoji || "📦",
          unit: p.unit || "packets",
          stock: Number(p.stock || 0)
        }));
      }
    } catch {}
    return initialProducts;
  });
  const recognitionRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("vyavora-sales", JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem("vyavora-products", JSON.stringify(products));
  }, [products]);

  const totalSales = sales.reduce((sum, s) => sum + Number(s.amount || 0), 0);
  const totalItems = sales.reduce((sum, s) => sum + Number(s.quantity || 0), 0);
  const stockTotal = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);

  const t = (en, te, hi) =>
    language === "te-IN" ? te : language === "hi-IN" ? hi : en;

  const speakReply = (message) => {
    if (!message || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = language;
    utterance.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v =>
      v.lang.toLowerCase().startsWith(language.slice(0, 2))
    );
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  const respond = (message) => {
    setReplyText(message);
    speakReply(message);
  };

  const handleCommand = (text) => {
    const amountMatch =
      text.match(/(?:₹|rs\.?|rupees?|రూపాయలు?|రూపాయల|రూపాయలు|రూపాయలు|रुपये?)\s*(\d+)/i) ||
      text.match(/(\d+)\s*(?:rupees?|రూపాయలు?|रुपये?)/i) ||
      text.match(/(\d+)/);

    const quantityMatch = text.match(/(\d+)/);
    const amount = amountMatch ? Number(amountMatch[1]) : 0;
    const quantity = quantityMatch ? Number(quantityMatch[1]) : 1;

    if (!amount) {
      respond(t(
        "Please tell the sale amount, for example 100 rupees.",
        "దయచేసి అమ్మకం మొత్తం చెప్పండి. ఉదాహరణకు 100 రూపాయలు.",
        "कृपया बिक्री की रकम बताइए। उदाहरण: 100 रुपये।"
      ));
      return;
    }

    const sale = {
      id: Date.now(),
      amount,
      quantity,
      text,
      date: new Date().toISOString()
    };
    setSales(old => [...old, sale]);

    respond(t(
      `Sale recorded. Amount ${amount} rupees.`,
      `అమ్మకం నమోదు అయింది. మొత్తం ${amount} రూపాయలు.`,
      `बिक्री दर्ज हो गई। कुल ${amount} रुपये।`
    ));
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Chrome or Edge browser lo open cheyyandi.");
      return;
    }

    recognitionRef.current?.abort();
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setHeardText(text);
      handleCommand(text);
    };
    recognition.onerror = (event) => {
      setListening(false);
      console.error("Speech recognition:", event.error);
    };
    recognition.start();
  };

  const addTypedSale = () => {
    if (!saleInput.trim()) return;
    setHeardText(saleInput);
    handleCommand(saleInput);
    setSaleInput("");
  };

  const repeatReply = () => speakReply(replyText);

  const updateStock = (id, value) => {
    setProducts(old => old.map(p =>
      p.id === id ? { ...p, stock: Math.max(0, Number(value) || 0) } : p
    ));
  };

  const navItems = [
    ["⌂", "Dashboard", "#dashboard"],
    ["▦", "Inventory", "#inventory"],
    ["↗", "Sales History", "#sales"],
    ["♙", "Customers", "#customers"],
    ["▤", "Reports", "#reports"]
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand-mark">V</div>
        <h2>VYAVORA</h2>
        <p className="brand-sub">SMART KIRANA</p>
        <h4>WORKSPACE</h4>
        <nav>
          {navItems.map(([icon, label, href]) =>
            <a href={href} key={label}><span>{icon}</span>{label}</a>
          )}
        </nav>
        <div className="side-bottom">
          <p>Your shop, simplified.</p>
          <small>VYAVORA VERSION 4.0</small>
        </div>
      </aside>

      <main className="main" id="dashboard">
        <header className="topbar">
          <div>
            <small>YOUR BUSINESS WORKSPACE</small>
            <p>YOUR BUSINESS OVERVIEW</p>
          </div>
          <div className="languages">
            <button className={language === "en-IN" ? "active" : ""} onClick={() => setLanguage("en-IN")}>English</button>
            <button className={language === "te-IN" ? "active" : ""} onClick={() => setLanguage("te-IN")}>తెలుగు</button>
            <button className={language === "hi-IN" ? "active" : ""} onClick={() => setLanguage("hi-IN")}>हिन्दी</button>
          </div>
        </header>

        <section className="welcome">
          <span className="eyebrow">YOUR BUSINESS OVERVIEW</span>
          <h1>{t("Good day, Shopkeeper! 👋", "నమస్కారం, షాప్‌కీపర్! 👋", "नमस्ते, दुकानदार! 👋")}</h1>
          <p>{t("Here's what's happening in your shop today.", "ఈరోజు మీ షాప్‌లో జరిగే వివరాలు.", "आज आपकी दुकान का हाल।")}</p>
        </section>

        <section className="stats">
          <div className="stat-card"><span>💰 {t("Total Earnings", "మొత్తం ఆదాయం", "कुल कमाई")}</span><strong>₹{totalSales}</strong></div>
          <div className="stat-card"><span>📈 {t("Today's Sales", "నేటి అమ్మకాలు", "आज की बिक्री")}</span><strong>₹{totalSales}</strong></div>
          <div className="stat-card"><span>🛒 {t("Items Sold", "అమ్మిన వస్తువులు", "बेची गई वस्तुएँ")}</span><strong>{totalItems}</strong></div>
          <div className="stat-card"><span>📦 {t("Products in Stock", "స్టాక్‌లో వస్తువులు", "स्टॉक में सामान")}</span><strong>{stockTotal}</strong></div>
          <div className="stat-card"><span>🕒 {t("Pending Payments", "పెండింగ్ చెల్లింపులు", "बाकी भुगतान")}</span><strong>₹0</strong></div>
          <div className="stat-card"><span>👥 {t("Customers with Due", "బాకీ ఉన్న కస్టమర్లు", "उधार वाले ग्राहक")}</span><strong>0</strong></div>
        </section>

        <section className="panel voice-panel">
          <span className="tag">🎙 VOICE POWERED</span>
          <h2>{t("Record a sale", "అమ్మకాన్ని నమోదు చేయండి", "बिक्री दर्ज करें")}</h2>
          <div className="mic-icon">🎙️</div>
          <h3>{t("Just say what you sold.", "మీరు అమ్మిన వస్తువును చెప్పండి.", "बस बताइए आपने क्या बेचा।")}</h3>
          <p>{t("Speak in English, Telugu or Hindi.", "తెలుగు, ఇంగ్లీష్ లేదా హిందీలో మాట్లాడండి.", "हिंदी, तेलुगु या अंग्रेज़ी में बोलें।")}</p>
          <button className="primary-btn" onClick={startListening}>
            {listening ? "🔴 Listening..." : "🎤 " + t("Start Speaking", "మాట్లాడండి", "बोलना शुरू करें")}
          </button>
          <p className="example">“I sold 2 rice packets for 100 rupees.”</p>
          <div className="divider"><span>OR</span></div>
          <h3>{t("Or type your sale", "లేదా అమ్మకాన్ని టైప్ చేయండి", "या बिक्री लिखें")}</h3>
          <div className="sale-input">
            <input value={saleInput} onChange={e => setSaleInput(e.target.value)} placeholder="2 rice packets for 100 rupees" />
            <button onClick={addTypedSale}>Understand</button>
          </div>
          {heardText && <div className="heard"><b>You said:</b> {heardText}</div>}
          {replyText && <div className="reply"><b>VYAVORA:</b> {replyText}<button onClick={repeatReply}>🔁 Repeat Reply</button></div>}
        </section>

        <section className="panel" id="sales">
          <div className="section-heading"><div><span className="eyebrow">PERFORMANCE</span><h2>Sales overview</h2></div><span className="chart-icon">📊</span></div>
          <strong className="big-total">₹{totalSales}</strong>
          <p className="muted">Lifetime sales value</p>
          <div className="week-bars">
            {[35, 55, 42, 75, 48, 65, 88].map((height, i) =>
              <div className="bar-wrap" key={i}><div className="bar" style={{height: `${height}%`}}></div><small>{["Tue","Wed","Thu","Fri","Sat","Sun","Mon"][i]}</small></div>
            )}
          </div>
          <div className="sales-summary"><span>Transactions: {sales.length} · Items sold: {totalItems}</span><span>Collected: ₹{totalSales} · Due: ₹0</span></div>
          <h3>Recent transactions</h3>
          {sales.slice().reverse().slice(0, 10).map(sale =>
            <div className="transaction" key={sale.id}><span>{sale.text}</span><b>₹{sale.amount}</b></div>
          )}
          {sales.length === 0 && <p className="muted">No new sales recorded yet.</p>}
        </section>

        <section className="panel" id="inventory">
          <div className="section-heading"><div><span className="eyebrow">STOCK ALERTS</span><h2>Inventory products</h2></div><span className="chart-icon">📦</span></div>
          <div className="product-grid">
            {products.map(product => (
              <div className="product-card" key={product.id}>
                {imageByName[product.name] ? (
                  <img
                    src={`https://images.unsplash.com/${imageByName[product.name]}?auto=format&fit=crop&w=240&q=80`}
                    alt={product.name}
                    onError={e => { e.currentTarget.style.display = "none"; }}
                  />
                ) : <div className="product-emoji">{product.emoji || "📦"}</div>}
                <strong>{product.name}</strong>
                <span>{product.stock} {product.unit}</span>
                <label>Update stock</label>
                <input type="number" min="0" value={product.stock} onChange={e => updateStock(product.id, e.target.value)} />
              </div>
            ))}
          </div>
        </section>

        <section className="panel" id="customers">
          <h2>Customers</h2>
          <p className="muted">Customer due tracking can be added here.</p>
        </section>

        <section className="panel" id="reports">
          <h2>Reports</h2>
          <p className="muted">Your recorded sales total is ₹{totalSales}.</p>
        </section>

        <footer>VYAVORA · Made for smarter small businesses.</footer>
      </main>
    </div>
  );
}

export default App;
