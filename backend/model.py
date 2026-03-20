cache = {}

def predict_stock(company):
    import yfinance as yf
    import pandas as pd
    import numpy as np
    from prophet import Prophet
    from sklearn.preprocessing import MinMaxScaler
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Input

    # ✅ STEP 1: Check cache FIRST
    if company in cache:
        return cache[company]

    # ✅ STEP 2: Safe download
    data = yf.download(company, start="2020-01-01", progress=False, threads=False)

    if data.empty:
        raise ValueError("Invalid stock symbol or no data available")

    # ✅ Prepare dataframe
    df = data.reset_index()[['Date', 'Close']]
    df.columns = ['ds', 'y']
    df = df.dropna()

    if len(df) < 2:
        raise ValueError("Not enough data to train model")

    # ✅ Prophet
    model_p = Prophet()
    model_p.fit(df)

    future = model_p.make_future_dataframe(periods=30)
    forecast = model_p.predict(future)

    # ✅ LSTM
    scaler = MinMaxScaler()
    scaled_data = scaler.fit_transform(data['Close'].values.reshape(-1,1))

    X, y = [], []
    for i in range(60, len(scaled_data)):
        X.append(scaled_data[i-60:i])
        y.append(scaled_data[i])

    X, y = np.array(X), np.array(y)

    model_l = Sequential()
    model_l.add(Input(shape=(X.shape[1],1)))
    model_l.add(LSTM(50))
    model_l.add(Dense(1))

    model_l.compile(optimizer='adam', loss='mean_squared_error')

    # ⚡ SPEED FIX
    model_l.fit(X, y, epochs=2, batch_size=32, verbose=0)

    lstm_pred = model_l.predict(X)
    lstm_pred = scaler.inverse_transform(lstm_pred)

    prophet_pred = forecast['yhat'][-len(lstm_pred):].values
    final_pred = (lstm_pred.flatten() + prophet_pred) / 2

    history = df.tail(100).to_dict(orient="records")

    # ✅ Fetch extra info for UI
    info = {}
    try:
        ticker = yf.Ticker(company)
        raw_info = ticker.info
        info = {
            "marketCap": raw_info.get("marketCap", "N/A"),
            "peRatio": raw_info.get("trailingPE", "N/A"),
            "eps": raw_info.get("trailingEps", "N/A"),
            "dividendYield": raw_info.get("dividendYield", "N/A"),
            "volume": raw_info.get("volume", "N/A"),
            "avgVolume": raw_info.get("averageVolume", "N/A"),
            "open": raw_info.get("regularMarketOpen", "N/A"),
            "prevClose": raw_info.get("previousClose", "N/A")
        }
    except Exception as e:
        print("INFO ERROR:", e)

    # ✅ Save cache
    cache[company] = (final_pred[-1], history, info)

    return final_pred[-1], history, info