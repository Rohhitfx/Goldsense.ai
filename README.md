# GoldSense AI

A full-stack web app that works as a paper-trading companion for XAU/USD (gold) traders. You can practice trades with virtual money, see real technical indicators, and get feedback on every closed trade. Built as an academic project (PBL).

## Features
- **Live trading dashboard** with candlestick and line charts (TradingView Lightweight Charts), using daily gold data from 1979 to 2026
- **Paper trading** with market orders, stop-loss, take-profit, a risk:reward preview and position management
- **Real technical indicators** from the dataset: RSI, MACD, Bollinger Bands, SMA and EMA
- **Market insights** that explain the indicators in plain English, using live financial news feeds
- **Trade analytics** that score each closed trade from 0 to 100 and suggest improvements
- **Price alerts** saved in the database
- **Live price feed** from MetalPriceAPI, sent to the chart through WebSockets
- Trades, positions and alerts are stored in MySQL, so they stay after a refresh

## Tech stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Zustand, Socket.IO client
- **Backend:** Node.js, Express, TypeScript, Sequelize, Socket.IO
- **Database:** MySQL
- **Data:** a 12,096-row XAU/USD dataset (1979-2026) and MetalPriceAPI for live prices

## Project structure
```
backend/    Express API, services, database models, Python scripts and datasets
frontend/   React app
startup.txt Setup and run notes
```

## How to run

**1. Install the packages**
```
cd backend
npm install
cd ../frontend
npm install
```

**2. Add your own `.env` file inside `backend/`**
```
DB_HOST=
DB_USER=
DB_PASSWORD=
DB_NAME=
PORT=
API_BASE=
METAL_PRICE_API_KEY=
FRONTEND_URL=
```
You need a MySQL database and a free API key from metalpriceapi.com.

**3. Start the backend**
```
cd backend
npm run start
```

**4. Start the frontend** (in a second terminal)
```
cd frontend
npm run dev
```

## Future improvements
- User login with separate portfolios
- Strategy backtesting on historical data
- Price forecasting with machine learning
- Better layout for mobile screens

## Author
Rohit Lande, Vaishnavi Lagad,  MCA student, Deogiri College, Chhatrapati Sambhajinagar
