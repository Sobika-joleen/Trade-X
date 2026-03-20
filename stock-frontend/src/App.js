import React, { useState, useEffect } from "react";
import axios from "axios";
import StockChart from "./StockChart";
import "./App.css";

function App() {
  const [page, setPage] = useState("predict");

  const [company, setCompany] = useState("TCS.NS");
  const [prediction, setPrediction] = useState(null);
  const [history, setHistory] = useState([]);
  const [info, setInfo] = useState({});
  const [loading, setLoading] = useState(false);

  // Home dashboard data
  const [nifty, setNifty] = useState([]);
  const [bankNifty, setBankNifty] = useState([]);
  const [sensex, setSensex] = useState([]);

  // Analyse specific states
  const [analyseType, setAnalyseType] = useState("line");

  const companies = [
    "TCS.NS",
    "RELIANCE.NS",
    "INFY.NS",
    "HDFCBANK.NS",
    "ICICIBANK.NS"
  ];

  // ✅ Fetch dashboard data
  useEffect(() => {
    fetchIndex("^NSEI", setNifty);      // NIFTY 50
    fetchIndex("^NSEBANK", setBankNifty); // BANK NIFTY
    fetchIndex("^BSESN", setSensex); // SENSEX
  }, []);

  const fetchIndex = async (symbol, setter) => {
    try {
      const res = await axios.post("http://127.0.0.1:5000/predict", {
        company: symbol
      });
      setter(res.data.history.slice(-30)); // 30 days of data for cleaner charts
    } catch (err) {
      console.log(`Error loading index ${symbol}`);
    }
  };

  const handlePredict = async (selectedCompany = company) => {
    if (!selectedCompany) {
      alert("Please select a stock");
      return;
    }

    setCompany(selectedCompany); // Update if called from Analyse Quick Select
    setLoading(true);
    setPrediction(null);
    setHistory([]);
    setInfo({});

    try {
      const res = await axios.post("http://127.0.0.1:5000/predict", {
        company: selectedCompany
      });

      setPrediction(res.data.prediction);
      setHistory(res.data.history);
      if (res.data.info) {
        setInfo(res.data.info);
      }

    } catch (err) {
      alert("Error fetching data");
    }

    setLoading(false);
  };

  // 🔥 Trend logic for TradeX
  const trend =
    history.length > 1 && prediction
      ? prediction > history[history.length - 1].y
        ? "UP"
        : "DOWN"
      : "";

  const suggestion = trend === "UP" ? "BUY" : "SELL";

  // ✅ Page rendering
  const renderPage = () => {
    // 🏠 HOME DASHBOARD
    if (page === "home") {
      return (
        <div className="fade-in">
          <h1 className="page-title">Market Overview</h1>
          <div className="dashboard-grid">
            <div className="glass-card">
              <h3>NIFTY 50</h3>
              {nifty.length > 0 ? (
                <StockChart 
                  data={nifty} 
                  type="area" 
                  color="rgba(88, 166, 255, 1)" 
                  bgColor="rgba(88, 166, 255, 0.2)" 
                />
              ) : <p>Loading NIFTY...</p>}
            </div>

            <div className="glass-card">
              <h3>BANK NIFTY </h3>
              {bankNifty.length > 0 ? (
                <StockChart 
                  data={bankNifty} 
                  type="bar" 
                  color="rgba(163, 113, 247, 1)" 
                  bgColor="rgba(163, 113, 247, 0.5)" 
                />
              ) : <p>Loading BANK NIFTY...</p>}
            </div>

            <div className="glass-card">
              <h3>SENSEX </h3>
              {sensex.length > 0 ? (
                <StockChart 
                  data={sensex} 
                  type="line" 
                  color="rgba(63, 185, 80, 1)" 
                  bgColor="rgba(63, 185, 80, 0.2)" 
                />
              ) : <p>Loading SENSEX...</p>}
            </div>
          </div>
        </div>
      );
    }

    // 🔮 PREDICT PAGE (TradeX User UI)
    if (page === "predict") {
      return (
        <div className="fade-in">
          <h1 className="page-title" style={{ fontSize: "2.5rem" }}>🚀 TradeX - AI Stock Prediction System</h1>

          <button
            onClick={() => handlePredict(company)}
            style={{
              padding: "12px 24px",
              marginTop: "10px",
              background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "1.1rem",
              boxShadow: "0 4px 15px rgba(59, 130, 246, 0.4)",
              transition: "transform 0.2s"
            }}
            disabled={loading}
          >
            {loading ? "Predicting..." : "🚀 Predict Now"}
          </button>

          {/* 🔥 Cards */}
          {prediction && (
            <div style={{ display: "flex", gap: "20px", marginTop: "30px", flexWrap: "wrap" }}>
              
              <div style={cardStyle}>
                <p style={{ color: "#9ca3af", margin: "0 0 10px 0" }}>Current Price</p>
                <h2 style={{ margin: "0", fontSize: "2rem" }}>₹ {history[history.length - 1]?.y.toFixed(2)}</h2>
              </div>

              <div style={cardStyle}>
                <p style={{ color: "#9ca3af", margin: "0 0 10px 0" }}>Predicted Price</p>
                <h2 style={{ margin: "0", fontSize: "2rem" }}>₹ {prediction.toFixed(2)}</h2>
              </div>

              <div style={cardStyle}>
                <p style={{ color: "#9ca3af", margin: "0 0 10px 0" }}>Trend</p>
                <h2 style={{ margin: "0", fontSize: "2rem", color: trend === "UP" ? "#34d399" : "#f87171" }}>{trend}</h2>
              </div>

            </div>
          )}

          {/* 🔥 Suggestion */}
          {prediction && (
            <div style={{ marginTop: "30px", fontSize: "1.5rem", fontWeight: "600" }}>
              Suggestion:{" "}
              <span style={{ color: suggestion === "BUY" ? "#4ade80" : "#ef4444", textShadow: "0 0 10px rgba(0,0,0,0.5)" }}>
                {suggestion}
              </span>
            </div>
          )}

          {/* 🔥 Chart */}
          <div style={{ marginTop: "40px", background: "rgba(31, 41, 55, 0.4)", padding: "20px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
            <h3 style={{ margin: "0 0 20px 0", color: "#e5e7eb" }}>📉 Stock Trend Analysis</h3>
            {history.length > 0 && <StockChart data={history} type="area" color="rgba(45, 212, 191, 1)" bgColor="rgba(45, 212, 191, 0.2)" />}
          </div>
        </div>
      );
    }

    // 📊 ANALYSE PAGE
    if (page === "analyse") {
      const currentPrice = history.length > 0 ? history[history.length - 1].y : 0;
      const prevPrice = history.length > 1 ? history[history.length - 2].y : currentPrice;
      const change = currentPrice - prevPrice;
      const changePercent = prevPrice !== 0 ? (change / prevPrice) * 100 : 0;
      const isUp = change >= 0;

      const companyNames = {
        "TCS.NS": "Tata Consultancy Services Limited",
        "RELIANCE.NS": "Reliance Industries Limited",
        "INFY.NS": "Infosys Limited",
        "HDFCBANK.NS": "HDFC Bank Limited",
        "ICICIBANK.NS": "ICICI Bank Limited"
      };

      const fullName = companyNames[company] || company;

      // Helper function for large numbers
      const formatNumber = (num) => {
        if (!num || num === "N/A") return "N/A";
        if (num >= 1e12) return (num / 1e12).toFixed(2) + "T";
        if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
        if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
        return num.toLocaleString();
      };

      return (
        <div className="fade-in">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h1 className="page-title" style={{ margin: 0 }}>Technical Analysis</h1>
            {/* Quick load controls for Analysis */}
            <div className="controls-row" style={{ margin: 0 }}>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="styled-select"
              >
                {companies.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button className="styled-button" onClick={() => handlePredict(company)} disabled={loading}>
                {loading ? "Loading..." : "Load Data"}
              </button>
            </div>
          </div>
          
          <div className="glass-card" style={{ padding: "30px" }}>
            {history.length > 0 && (
              <>
                <div className="analysis-header">
                  <h1 className="analysis-company-name">{fullName} (NSE:{company.split('.')[0]})</h1>
                  <p className="analysis-subtitle">India · Delayed Price · Currency is INR</p>
                  
                  <div className="analysis-price-section">
                    <h2 className="analysis-price">₹ {currentPrice.toFixed(2)}</h2>
                    <span className={`analysis-change ${isUp ? 'up' : 'down'}`}>
                      {isUp ? '+' : ''}{change.toFixed(2)} ({isUp ? '+' : ''}{changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>

                <div className="analysis-tabs">
                  <div className="analysis-tab active">Overview</div>
                </div>

                <div className="analysis-content">
                  <div className="analysis-stats-container">
                    <div className="stat-row"><span className="stat-label">Previous Close</span><span className="stat-value">{info.prevClose ? `₹ ${info.prevClose}` : `₹ ${prevPrice.toFixed(2)}`}</span></div>
                    <div className="stat-row"><span className="stat-label">Open</span><span className="stat-value">{info.open ? `₹ ${info.open}` : 'N/A'}</span></div>
                    <div className="stat-row"><span className="stat-label">Volume</span><span className="stat-value">{formatNumber(info.volume)}</span></div>
                    <div className="stat-row"><span className="stat-label">Avg. Volume</span><span className="stat-value">{formatNumber(info.avgVolume)}</span></div>
                    <div className="stat-row"><span className="stat-label">Market Cap</span><span className="stat-value">{formatNumber(info.marketCap)}</span></div>
                    <div className="stat-row"><span className="stat-label">PE Ratio (TTM)</span><span className="stat-value">{info.peRatio !== "N/A" ? info.peRatio?.toFixed(2) : "N/A"}</span></div>
                    <div className="stat-row"><span className="stat-label">EPS (TTM)</span><span className="stat-value">{info.eps !== "N/A" ? info.eps?.toFixed(2) : "N/A"}</span></div>
                    <div className="stat-row"><span className="stat-label">Dividend Yield</span><span className="stat-value">{info.dividendYield !== "N/A" && info.dividendYield ? (info.dividendYield * 100).toFixed(2) + '%' : "N/A"}</span></div>
                  </div>

                  <div className="analysis-chart-container">
                    <div className="chart-time-selectors">
                      <span className="time-selector active">1M</span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
                      <div className="chart-selector" style={{ margin: 0 }}>
                        <span className={`chart-option ${analyseType === 'line' ? 'active' : ''}`} onClick={() => setAnalyseType('line')}>Line</span>
                        <span className={`chart-option ${analyseType === 'area' ? 'active' : ''}`} onClick={() => setAnalyseType('area')}>Area</span>
                        <span className={`chart-option ${analyseType === 'bar' ? 'active' : ''}`} onClick={() => setAnalyseType('bar')}>Bar</span>
                      </div>
                    </div>
                    
                    <StockChart 
                      data={history} 
                      type={analyseType} 
                      title={`${company} Price Trend`}
                      color={isUp ? "rgba(63, 185, 80, 1)" : "rgba(248, 81, 73, 1)"}
                      bgColor={isUp ? "rgba(63, 185, 80, 0.15)" : "rgba(248, 81, 73, 0.15)"}
                    />
                  </div>
                </div>
              </>
            )}

            {!history.length && !loading && (
              <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.4)" }}>
                Click 'Load Data' to view Yahoo Finance style analysis for {company}.
              </div>
            )}
            
            {loading && (
              <div style={{ textAlign: "center", padding: "40px", color: "#58a6ff" }}>
                ⏳ Fetching data and crunching numbers...
              </div>
            )}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="app-container">
      {/* 🔹 Sidebar */}
      <div className="sidebar" style={{ display: "flex", flexDirection: "column" }}>
        <h2>TRADE X </h2>

        <div className="nav-menu" style={{ flex: 1 }}>
          <div 
            className={`nav-item ${page === "home" ? "active" : ""}`}
            onClick={() => setPage("home")}
          >
            <span>🏠</span> Dashboard
          </div>
          <div 
            className={`nav-item ${page === "predict" ? "active" : ""}`}
            onClick={() => setPage("predict")}
          >
            <span>🔮</span> Predict
          </div>
          <div 
            className={`nav-item ${page === "analyse" ? "active" : ""}`}
            onClick={() => setPage("analyse")}
          >
            <span>📈</span> Analyse
          </div>
        </div>

        {/* 🔹 Select Stock Dropdown in Sidebar */}
        <div style={{ background: "rgba(0,0,0,0.2)", padding: "15px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h3 style={{ fontSize: "1rem", color: "#c9d1d9", marginBottom: "10px", marginTop: "0" }}>Select Stock</h3>
          <select
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="styled-select"
            style={{ width: "100%", background: "rgba(13, 17, 23, 0.9)" }}
          >
            {companies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 🔹 Main Content */}
      <div className="main-content">
        {renderPage()}
      </div>
    </div>
  );
}

// 🔹 Card styling
const cardStyle = {
  background: "rgba(31, 41, 55, 0.7)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
  padding: "24px",
  borderRadius: "16px",
  flex: "1 1 200px",
  textAlign: "center",
  border: "1px solid rgba(255,255,255,0.08)",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)"
};

export default App;