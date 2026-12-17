export interface TranslationDictionary {
  brandName: string;
  nav: {
    charts: string;
    dashboard: string;
    demoBook: string;
    news: string;
  };
  common: {
    realMarketData: string;
    simulatedFeed: string;
    educationalOnly: string;
    searchPlaceholder: string;
    all: string;
    bullion: string;
    forex: string;
    crypto: string;
    reset: string;
    save: string;
    clear: string;
    close: string;
    fitChart: string;
    loading: string;
    noData: string;
    language: string;
    futureLanguagesNote: string;
    add: string;
    delete: string;
    active: string;
  };
  toolbar: {
    symbolSearch: string;
    addSymbol: string;
    addSymbolPlaceholder: string;
    instrumentInfo: string;
    contractSize: string;
    precision: string;
    dataFeed: string;
    range24h: string;
    moreTimeframes: string;
    chartType: string;
    chartTypes: {
      candlestick: string;
      hollow: string;
      bar: string;
      line: string;
      area: string;
      heikin_ashi: string;
      baseline: string;
    };
    indicators: string;
    alerts: string;
    replay: string;
    undo: string;
    redo: string;
    saveLayout: string;
    layoutSavedToast: string;
    screenshot: string;
    settings: string;
    fullscreen: string;
    exitFullscreen: string;
    fitChart: string;
    resetView: string;
    moreOptions: string;
    showBuySellBar: string;
    savedLayouts: string;
    layoutNamePlaceholder: string;
    loadLayout: string;
  };
  indicatorModal: {
    title: string;
    searchPlaceholder: string;
    tabs: {
      all: string;
      favorites: string;
      traditional: string;
      smc: string;
      ict: string;
      my: string;
      recent: string;
    };
    createTitle: string;
    namePlaceholder: string;
    periodLabel: string;
    typeLabel: string;
    createButton: string;
    emptyFavorites: string;
    emptyRecent: string;
    emptyMy: string;
  };
  alertModal: {
    title: string;
    createTab: string;
    historyTab: string;
    kindPrice: string;
    kindIndicator: string;
    kindDrawing: string;
    conditionAbove: string;
    conditionBelow: string;
    conditionEmaBull: string;
    conditionEmaBear: string;
    conditionRsiOb: string;
    conditionRsiOs: string;
    conditionDrawingCross: string;
    targetPrice: string;
    selectDrawing: string;
    noDrawingsAvailable: string;
    createAlert: string;
    activeAlerts: string;
    noAlerts: string;
    noHistory: string;
    triggeredAt: string;
  };
  replayBar: {
    title: string;
    pickStart: string;
    pickingHint: string;
    play: string;
    pause: string;
    stepForward: string;
    speed: string;
    exit: string;
    barProgress: string;
  };
  settingsModal: {
    title: string;
    upColor: string;
    downColor: string;
    backgroundColor: string;
    gridColor: string;
    sessionOpacity: string;
    showGrid: string;
    showVolume: string;
    showWatermark: string;
    showLeftToolbar: string;
    showZoomBar: string;
    autoScale: string;
    reverseScrollZoom: string;
    priceScaleMode: string;
    scaleNormal: string;
    scaleLog: string;
    scalePercent: string;
    savedTemplates: string;
    templateNamePlaceholder: string;
    saveTemplate: string;
    loadTemplate: string;
    resetDefaults: string;
  };
  chart: {
    indicators: string;
    ema20: string;
    ema50: string;
    sma200: string;
    bollinger: string;
    rsi14: string;
    volume: string;
    sessions: string;
    killzones: string;
    midnightOpen: string;
    smcStructure: string;
    smcFvg: string;
    smcOrderBlocks: string;
    smcLiquidity: string;
    sessionsHiddenHtf: string;
    tools: {
      cursor: string;
      hline: string;
      trendline: string;
      buyAnalysis: string;
      sellAnalysis: string;
      clearDrawings: string;
    };
    drawingHintTrendline: string;
    drawingHintHline: string;
    drawingHintPosition: string;
    ohlc: {
      open: string;
      high: string;
      low: string;
      close: string;
      volume: string;
    };
    buyButton: string;
    sellButton: string;
    entry: string;
    stopLoss: string;
    takeProfit: string;
    riskReward: string;
    lotSize: string;
    saveToDemo: string;
  };
  demo: {
    title: string;
    badge: string;
    accountProfile: string;
    newProfile: string;
    profileNamePlaceholder: string;
    selectStartingBalance: string;
    customBalance: string;
    applyBalance: string;
    virtualBalance: string;
    equity: string;
    freeMargin: string;
    usedMargin: string;
    floatingPnL: string;
    closedPnL: string;
    openPositions: string;
    pendingOrders: string;
    history: string;
    winRate: string;
    totalTrades: string;
    resetBalance: string;
    noPositions: string;
    noPositionsHint: string;
    noPendingOrders: string;
    closePosition: string;
    modifySlTp: string;
    cancelOrder: string;
    disclaimer: string;
    pnl: string;
    direction: string;
    source: string;
    orderPanel: {
      title: string;
      marketOrder: string;
      orderType: string;
      buyLimit: string;
      sellLimit: string;
      buyStop: string;
      sellStop: string;
      triggerPrice: string;
      riskPercent: string;
      estProfit: string;
      estLoss: string;
      requiredMargin: string;
      confirmOrder: string;
      insufficientMargin: string;
      orderConfirmed: string;
      pendingPlaced: string;
      drawOnChart: string;
      openTicket: string;
      activePositions: string;
      panelSize: string;
      dragSlTpHint: string;
      closeNow: string;
    };
  };
  dashboard: {
    heroTitle: string;
    heroSubtitle: string;
    openTerminal: string;
    marketSnapshot: string;
    principlesTitle: string;
    principleFree: string;
    principleNoRealMoney: string;
    principleTransparentData: string;
    principleCommunity: string;
    roadmapTitle: string;
    roadmapDesc: string;
  };
  news: {
    title: string;
    subtitle: string;
    impactHigh: string;
    impactMedium: string;
    impactLow: string;
    disclaimer: string;
  };
  marketWatch: {
    heading: string;
    addSymbol: string;
    fullscreenPanel: string;
    exitFullscreenPanel: string;
    moreOptions: string;
    compactView: string;
    detailedView: string;
    createWatchlist: string;
    renameWatchlist: string;
    deleteWatchlist: string;
    watchlistNamePlaceholder: string;
    moveUp: string;
    moveDown: string;
    removeSymbol: string;
    collapsePanel: string;
    openPanel: string;
    tabs: {
      watchlist: string;
      order: string;
      alerts: string;
      layers: string;
      news: string;
      calendar: string;
      notifications: string;
      community: string;
      help: string;
    };
    details: {
      title: string;
      marketOpen: string;
      marketClosed: string;
      bid: string;
      ask: string;
      dailyHigh: string;
      dailyLow: string;
      week52High: string;
      week52Low: string;
      volume24h: string;
      dailyRange: string;
      week52Range: string;
      unavailable52w: string;
      unavailableVol: string;
      simulatedQuoteNote: string;
    };
    assetNews: string;
    readArticle: string;
    layersEmpty: string;
    calendarTitle: string;
    notificationsTitle: string;
    markAllRead: string;
    noNotifications: string;
    communityTitle: string;
    communityDesc: string;
    helpTitle: string;
    helpShortcuts: string;
    helpDataPolicy: string;
  };
  drawingStudio: {
    searchPlaceholder: string;
    favorites: string;
    recent: string;
    collapseToolbar: string;
    expandToolbar: string;
    categories: {
      cursor: string;
      trend: string;
      channel: string;
      pitchfork: string;
      fibonacci: string;
      gann: string;
      measurement: string;
      shapes: string;
      brush_arrow: string;
      annotation: string;
      elliott: string;
    };
    actions: {
      stayInDrawing: string;
      lockAll: string;
      unlockAll: string;
      hideAll: string;
      showAll: string;
    };
    contextMenu: {
      editDrawing: string;
      duplicate: string;
      lock: string;
      unlock: string;
      hide: string;
      show: string;
      deleteSelected: string;
      deleteAll: string;
      bringForward: string;
      sendBackward: string;
      properties: string;
    };
    tools: {
      cursor: string;
      cursor_dot: string;
      cursor_arrow: string;
      eraser: string;
      trendline: string;
      ray: string;
      info_line: string;
      extended_line: string;
      trend_angle: string;
      hline: string;
      hray: string;
      vline: string;
      cross_line: string;
      parallel_channel: string;
      regression_trend: string;
      flat_top_channel: string;
      flat_bottom_channel: string;
      disjoint_channel: string;
      andrews_pitchfork: string;
      schiff_pitchfork: string;
      pitchfork: string;
      modified_schiff_pitchfork: string;
      inside_pitchfork: string;
      fib_retracement: string;
      fib_extension: string;
      fib_channel: string;
      fib_time_zone: string;
      fib_speed_arc: string;
      fib_trend_time: string;
      fib_circles: string;
      fib_spiral: string;
      fib_time_projection: string;
      fib_wedge: string;
      pitchfan: string;
      gann_box: string;
      gann_square_fixed: string;
      gann_square: string;
      gann_fan: string;
      gann_grid: string;
      gann_angles: string;
      price_range: string;
      date_range: string;
      price_date_range: string;
      bars_pattern: string;
      ghost_feed: string;
      projection_tool: string;
      measure: string;
      buy_analysis: string;
      sell_analysis: string;
      rectangle: string;
      rotated_rectangle: string;
      path: string;
      circle: string;
      ellipse: string;
      polyline: string;
      triangle: string;
      arc: string;
      curve: string;
      double_curve: string;
      brush: string;
      highlighter: string;
      arrow: string;
      arrow_marker: string;
      arrow_up: string;
      arrow_down: string;
      callout_arrow: string;
      text: string;
      callout: string;
      price_note: string;
      note: string;
      price_label: string;
      pin: string;
      table: string;
      comment: string;
      marker: string;
      signpost: string;
      flag: string;
      image: string;
      idea: string;
      elliott_impulse: string;
      elliott_corrective: string;
      elliott_abc: string;
      elliott_triangle: string;
    };
    hints: {
      clickOne: string;
      clickTwo: string;
      clickThree: string;
      clickFour: string;
      clickMulti: string;
      freehand: string;
      eraser: string;
      waveImpulse: string;
      waveAbc: string;
      finishBtn: string;
      cancelBtn: string;
      pointProgress: string;
    };
    props: {
      selected: string;
      settingsTitle: string;
      color: string;
      bgColor: string;
      thickness: string;
      lineStyle: string;
      solid: string;
      dashed: string;
      dotted: string;
      fillOpacity: string;
      extendLeft: string;
      extendRight: string;
      lock: string;
      unlock: string;
      hide: string;
      show: string;
      duplicate: string;
      delete: string;
      saveDefaults: string;
      defaultsSaved: string;
      fibLevels: string;
      addLevel: string;
      gannAngles: string;
      textLabel: string;
      imageUrl: string;
      entryColor: string;
      slColor: string;
      tpColor: string;
      positionSize: string;
      riskAmount: string;
      potentialProfit: string;
      slDistance: string;
      tpDistance: string;
      sendToDemo: string;
    };
  };
  zoom: {
    zoomIn: string;
    zoomOut: string;
    fitAllData: string;
    fitVisibleData: string;
    fitPriceScale: string;
    autoScale: string;
    resetZoom: string;
    horzZoomIn: string;
    horzZoomOut: string;
    vertZoomIn: string;
    vertZoomOut: string;
    centerPrice: string;
    restoreDefault: string;
    fullscreen: string;
    fitMenu: string;
    panMode: string;
    navTitle: string;
    minimizePanel: string;
    expandPanel: string;
    mouseHelp: string;
  };
}

export const en: TranslationDictionary = {
  brandName: 'SMART BULLION FX',
  nav: {
    charts: 'Charts',
    dashboard: 'Dashboard',
    demoBook: 'Demo Book',
    news: 'News',
  },
  common: {
    realMarketData: 'Real Market Data',
    simulatedFeed: 'Simulated Educational Feed',
    educationalOnly: 'Educational Analysis Only · No Real-Money Trading',
    searchPlaceholder: 'Filter pairs...',
    all: 'All',
    bullion: 'Bullion',
    forex: 'Forex',
    crypto: 'Crypto',
    reset: 'Reset',
    save: 'Save',
    clear: 'Clear',
    close: 'Close',
    fitChart: 'Fit Chart',
    loading: 'Loading market data...',
    noData: 'No records yet',
    language: 'Language',
    futureLanguagesNote: 'Future locales ready: Arabic, Hindi, Spanish, French, Portuguese, Chinese',
    add: 'Add',
    delete: 'Delete',
    active: 'Active',
  },
  toolbar: {
    symbolSearch: 'Search symbol or pair...',
    addSymbol: 'Add Symbol',
    addSymbolPlaceholder: 'e.g. SOLUSD, AUDUSD, XPTUSD',
    instrumentInfo: 'Instrument Details',
    contractSize: 'Contract Size',
    precision: 'Price Precision',
    dataFeed: 'Data Feed',
    range24h: '24h Range',
    moreTimeframes: 'More timeframes',
    chartType: 'Chart Type',
    chartTypes: {
      candlestick: 'Candlesticks',
      hollow: 'Hollow Candles',
      bar: 'Bars (OHLC)',
      line: 'Line',
      area: 'Area',
      heikin_ashi: 'Heikin Ashi',
      baseline: 'Baseline',
    },
    indicators: 'Indicators',
    alerts: 'Alert',
    replay: 'Replay',
    undo: 'Undo',
    redo: 'Redo',
    saveLayout: 'Save Layout',
    layoutSavedToast: 'Chart layout saved',
    screenshot: 'Take Screenshot',
    settings: 'Chart Settings',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    fitChart: 'Fit Chart',
    resetView: 'Reset View',
    moreOptions: 'More Options',
    showBuySellBar: 'Show Buy/Sell Buttons',
    savedLayouts: 'Saved Layouts',
    layoutNamePlaceholder: 'Layout name (e.g. Gold NY Setup)',
    loadLayout: 'Load',
  },
  indicatorModal: {
    title: 'Indicators & Studies',
    searchPlaceholder: 'Search Traditional, SMC, ICT or custom indicators...',
    tabs: {
      all: 'All',
      favorites: 'Favorites',
      traditional: 'Traditional',
      smc: 'SMC',
      ict: 'ICT',
      my: 'My Indicators',
      recent: 'Recently Used',
    },
    createTitle: 'Create Custom Moving Average Indicator',
    namePlaceholder: 'Indicator Name (e.g. Gold Fast EMA 9)',
    periodLabel: 'Period',
    typeLabel: 'Type',
    createButton: 'Add Indicator',
    emptyFavorites: 'Star any indicator to keep it in Favorites.',
    emptyRecent: 'Toggle any indicator to track recently used studies.',
    emptyMy: 'Create your own custom EMA or SMA indicator above.',
  },
  alertModal: {
    title: 'Chart Alerts',
    createTab: 'Create & Active',
    historyTab: 'Alert History',
    kindPrice: 'Price Alert',
    kindIndicator: 'Indicator Alert',
    kindDrawing: 'Drawing Alert',
    conditionAbove: 'Crosses Above',
    conditionBelow: 'Crosses Below',
    conditionEmaBull: 'EMA 20 Crosses Above EMA 50',
    conditionEmaBear: 'EMA 20 Crosses Below EMA 50',
    conditionRsiOb: 'RSI (14) Above 70',
    conditionRsiOs: 'RSI (14) Below 30',
    conditionDrawingCross: 'Price Touches Drawn Level',
    targetPrice: 'Target Price',
    selectDrawing: 'Select Chart Drawing',
    noDrawingsAvailable: 'Draw a horizontal line or Buy/Sell level on the chart first.',
    createAlert: 'Create Alert',
    activeAlerts: 'Configured Alerts',
    noAlerts: 'No active alerts for this symbol yet.',
    noHistory: 'No alerts have triggered yet.',
    triggeredAt: 'Triggered at',
  },
  replayBar: {
    title: 'Bar Replay',
    pickStart: 'Pick Start Bar',
    pickingHint: 'Click any historical candle on the chart to start Replay from there',
    play: 'Play',
    pause: 'Pause',
    stepForward: 'Step',
    speed: 'Speed',
    exit: 'Exit Replay',
    barProgress: 'Bar',
  },
  settingsModal: {
    title: 'Chart Settings',
    upColor: 'Bullish Candle Color',
    downColor: 'Bearish Candle Color',
    backgroundColor: 'Chart Background Color',
    gridColor: 'Grid Line Color',
    sessionOpacity: 'Session Band Opacity',
    showGrid: 'Show Chart Grid Lines',
    showVolume: 'Show Volume Histogram',
    showWatermark: 'Show Symbol Watermark',
    showLeftToolbar: 'Show Left Drawing Toolbar',
    showZoomBar: 'Show Bottom Zoom Bar',
    autoScale: 'Auto-Scale Price Axis',
    reverseScrollZoom: 'Reverse Mouse Wheel Zoom',
    priceScaleMode: 'Price Scale Mode',
    scaleNormal: 'Regular',
    scaleLog: 'Logarithmic',
    scalePercent: 'Percentage',
    savedTemplates: 'Chart Templates',
    templateNamePlaceholder: 'Template name (e.g. SMC Dark Gold)',
    saveTemplate: 'Save Template',
    loadTemplate: 'Apply',
    resetDefaults: 'Reset Default Settings',
  },
  chart: {
    indicators: 'Indicators',
    ema20: 'EMA 20',
    ema50: 'EMA 50',
    sma200: 'SMA 200',
    bollinger: 'Bollinger Bands (20, 2)',
    rsi14: 'RSI (14)',
    volume: 'Volume',
    sessions: 'ICT Sessions (Asian / London / NY)',
    killzones: 'ICT Killzones (London / NY AM)',
    midnightOpen: 'ICT Midnight Open (00:00 UTC)',
    smcStructure: 'SMC Market Structure (BOS / CHoCH)',
    smcFvg: 'SMC Fair Value Gaps (FVG)',
    smcOrderBlocks: 'SMC Order Blocks (OB)',
    smcLiquidity: 'SMC Liquidity (EQH / EQL)',
    sessionsHiddenHtf: 'Intraday sessions hidden on D1/3D/W1/1M for clean chart readability',
    tools: {
      cursor: 'Crosshair',
      hline: 'Horizontal Line',
      trendline: 'Trendline',
      buyAnalysis: 'Buy Analysis (Long)',
      sellAnalysis: 'Sell Analysis (Short)',
      clearDrawings: 'Clear Drawings',
    },
    drawingHintTrendline: 'Click two points on the chart to draw a trendline',
    drawingHintHline: 'Click any price level on the chart to place a horizontal line',
    drawingHintPosition: 'Click on the chart to place an entry zone and evaluate Risk:Reward',
    ohlc: {
      open: 'O',
      high: 'H',
      low: 'L',
      close: 'C',
      volume: 'Vol',
    },
    buyButton: 'Buy Analysis',
    sellButton: 'Sell Analysis',
    entry: 'Entry',
    stopLoss: 'Stop Loss',
    takeProfit: 'Take Profit',
    riskReward: 'Risk : Reward',
    lotSize: 'Virtual Lot',
    saveToDemo: 'Log Virtual Analysis',
  },
  demo: {
    title: 'DEMO ACCOUNT — Virtual Paper Trading',
    badge: 'DEMO ACCOUNT',
    accountProfile: 'Demo Trader Profile',
    newProfile: 'New Profile',
    profileNamePlaceholder: 'Trader profile name...',
    selectStartingBalance: 'Starting Demo Balance',
    customBalance: 'Custom ($1,000–$100,000)',
    applyBalance: 'Set Balance',
    virtualBalance: 'Balance',
    equity: 'Equity',
    freeMargin: 'Free Margin',
    usedMargin: 'Used Margin',
    floatingPnL: 'Floating P&L',
    closedPnL: 'Closed P&L',
    openPositions: 'Open Positions',
    pendingOrders: 'Pending Orders',
    history: 'Trade History',
    winRate: 'Win Rate',
    totalTrades: 'Total Trades',
    resetBalance: 'Reset Demo Account',
    noPositions: 'No open demo positions',
    noPositionsHint: 'Use the upper-left BUY or SELL demo buttons on the chart to place simulated market or pending orders.',
    noPendingOrders: 'No pending demo orders',
    closePosition: 'Close Position',
    modifySlTp: 'Edit SL/TP',
    cancelOrder: 'Cancel Order',
    disclaimer: 'DEMO ACCOUNT ONLY — Simulated virtual paper trading for educational chart analysis. Zero real money, zero broker connection.',
    pnl: 'P&L',
    direction: 'Side',
    source: 'Feed',
    orderPanel: {
      title: 'Demo Order Ticket',
      marketOrder: 'Market Execution',
      orderType: 'Order Type',
      buyLimit: 'Buy Limit',
      sellLimit: 'Sell Limit',
      buyStop: 'Buy Stop',
      sellStop: 'Sell Stop',
      triggerPrice: 'Trigger / Entry Price',
      riskPercent: 'Risk %',
      estProfit: 'Est. Profit (TP)',
      estLoss: 'Est. Loss (SL)',
      requiredMargin: 'Margin Req.',
      confirmOrder: 'Confirm Demo Order',
      insufficientMargin: 'Insufficient Free Margin for this lot size.',
      orderConfirmed: 'Demo position opened',
      pendingPlaced: 'Pending demo order placed',
      drawOnChart: 'Show zone on chart',
      openTicket: 'Order Ticket',
      activePositions: 'Active Demo Positions',
      panelSize: 'Panel Size',
      dragSlTpHint: 'Drag SL / TP lines on chart',
      closeNow: 'Close',
    },
  },
  dashboard: {
    heroTitle: 'International Bullion, Forex & Crypto Charting Workspace',
    heroSubtitle:
      'Analyze XAUUSD, XAGUSD, major Forex pairs, and Cryptocurrency with transparent data feeds, Smart Money Concepts, and a risk-free virtual demo balance.',
    openTerminal: 'Open Chart Terminal',
    marketSnapshot: 'Market Watchlist Snapshot',
    principlesTitle: 'Core Platform Principles',
    principleFree: 'Core technical charting, drawing tools, and SMC/ICT libraries remain free for learners.',
    principleNoRealMoney: 'Zero real-money trading, zero deposits, zero withdrawals, and zero broker order routing.',
    principleTransparentData: 'Real live feeds are explicitly separated from simulated educational feeds on every chart.',
    principleCommunity: 'Multilingual architecture ready for global educational trading ideas and user indicators.',
    roadmapTitle: 'Foundation Active — Next Modules',
    roadmapDesc:
      'Step 02 delivers the interactive chart engine, Buy/Sell analysis tools, D1/W1-safe ICT sessions, bilingual UI, and virtual demo tracking. Community ideas, indicator marketplace, and user accounts follow in upcoming phases.',
  },
  news: {
    title: 'Financial News & Market Briefings',
    subtitle: 'Educational macro context for Gold, Silver, Forex, and Digital Assets.',
    impactHigh: 'High Impact',
    impactMedium: 'Medium Impact',
    impactLow: 'Low Impact',
    disclaimer: 'Educational summaries only — not investment advice or trading signals.',
  },
  marketWatch: {
    heading: 'Watchlist',
    addSymbol: 'Add Symbol',
    fullscreenPanel: 'Expand Panel',
    exitFullscreenPanel: 'Restore Panel',
    moreOptions: 'Watchlist Options',
    compactView: 'Compact View',
    detailedView: 'Detailed View',
    createWatchlist: 'New Watchlist',
    renameWatchlist: 'Rename Watchlist',
    deleteWatchlist: 'Delete Watchlist',
    watchlistNamePlaceholder: 'Watchlist name...',
    moveUp: 'Move Up',
    moveDown: 'Move Down',
    removeSymbol: 'Remove from Watchlist',
    collapsePanel: 'Collapse Right Panel',
    openPanel: 'Market Watch',
    tabs: {
      watchlist: 'Watchlist',
      order: 'Order Ticket',
      alerts: 'Alerts',
      layers: 'Object Tree',
      news: 'News',
      calendar: 'Economic Calendar',
      notifications: 'Notifications',
      community: 'Community',
      help: 'Help',
    },
    details: {
      title: 'Asset Details',
      marketOpen: 'Market Open',
      marketClosed: 'Market Closed',
      bid: 'Bid',
      ask: 'Ask',
      dailyHigh: 'Daily High',
      dailyLow: 'Daily Low',
      week52High: '52W High',
      week52Low: '52W Low',
      volume24h: '24h Volume',
      dailyRange: 'Daily Range',
      week52Range: '52-Week Range',
      unavailable52w: '52-week history unavailable without a licensed feed',
      unavailableVol: 'Unavailable',
      simulatedQuoteNote: 'Simulated development quote — not a live market price',
    },
    assetNews: 'Related Market News',
    readArticle: 'Read Source',
    layersEmpty: 'No active indicators or drawings on this chart.',
    calendarTitle: 'Economic Calendar',
    notificationsTitle: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No notifications yet.',
    communityTitle: 'Educational Community',
    communityDesc: 'Public chart ideas and peer commentary will connect here in the Community phase. Always treat analyses as educational.',
    helpTitle: 'Workspace Guide & Data Policy',
    helpShortcuts: 'Shortcuts: Ctrl+Z (Undo), Ctrl+Y (Redo), Wheel (Horizontal Zoom), Drag Price Axis (Vertical Scale), Double-Click Axis (Reset Price Scale), Double-Click Chart (Fit).',
    helpDataPolicy: 'Crypto feeds use public exchange endpoints when available. Gold, Silver, and Forex run on clearly labeled simulated development feeds with zero real-money trading.',
  },
  drawingStudio: {
    searchPlaceholder: 'Search 45+ drawing tools...',
    favorites: 'Favorites',
    recent: 'Recently Used',
    collapseToolbar: 'Collapse Drawing Bar',
    expandToolbar: 'Expand Drawing Bar',
    categories: {
      cursor: 'Cursor Tools',
      trend: 'Trend Line Tools',
      channel: 'Channel Tools',
      pitchfork: 'Pitchfork Tools',
      fibonacci: 'Fibonacci Tools',
      gann: 'Gann Tools',
      measurement: 'Measurement Tools',
      shapes: 'Geometric Shapes',
      brush_arrow: 'Brush & Arrow Tools',
      annotation: 'Text & Annotations',
      elliott: 'Elliott Wave',
    },
    actions: {
      stayInDrawing: 'Stay in Drawing Mode',
      lockAll: 'Lock All Drawings',
      unlockAll: 'Unlock All Drawings',
      hideAll: 'Hide All Drawings',
      showAll: 'Show All Drawings',
    },
    contextMenu: {
      editDrawing: 'Edit Drawing',
      duplicate: 'Duplicate',
      lock: 'Lock Drawing',
      unlock: 'Unlock Drawing',
      hide: 'Hide Drawing',
      show: 'Show Drawing',
      deleteSelected: 'Delete Selected',
      deleteAll: 'Delete All Drawings',
      bringForward: 'Bring Forward',
      sendBackward: 'Send Backward',
      properties: 'Drawing Properties',
    },
    tools: {
      cursor: 'Crosshair',
      cursor_dot: 'Dot Cursor',
      cursor_arrow: 'Arrow Cursor',
      eraser: 'Eraser (Click drawing to delete)',
      trendline: 'Trend Line',
      ray: 'Ray',
      info_line: 'Info Line',
      extended_line: 'Extended Line',
      trend_angle: 'Trend Angle',
      hline: 'Horizontal Line',
      hray: 'Horizontal Ray',
      vline: 'Vertical Line',
      cross_line: 'Cross Line',
      parallel_channel: 'Parallel Channel',
      regression_trend: 'Regression Trend',
      flat_top_channel: 'Flat Top Channel',
      flat_bottom_channel: 'Flat Bottom Channel',
      disjoint_channel: 'Disjoint Channel',
      andrews_pitchfork: 'Andrews Pitchfork',
      schiff_pitchfork: 'Schiff Pitchfork',
      pitchfork: 'Pitchfork',
      modified_schiff_pitchfork: 'Modified Schiff Pitchfork',
      inside_pitchfork: 'Inside Pitchfork',
      fib_retracement: 'Fibonacci Retracement',
      fib_extension: 'Trend-Based Fib Extension',
      fib_channel: 'Fibonacci Channel',
      fib_time_zone: 'Fibonacci Time Zone',
      fib_speed_arc: 'Fib Speed Resistance Arcs',
      fib_trend_time: 'Trend-Based Fib Time',
      fib_circles: 'Fibonacci Circles',
      fib_spiral: 'Fibonacci Spiral',
      fib_time_projection: 'Fibonacci Time Projection',
      fib_wedge: 'Fibonacci Wedge',
      pitchfan: 'Fibonacci Pitchfan',
      gann_box: 'Gann Box',
      gann_square_fixed: 'Gann Square Fixed',
      gann_square: 'Gann Square',
      gann_fan: 'Gann Fan',
      gann_grid: 'Gann Grid',
      gann_angles: 'Gann Angles',
      price_range: 'Price Range',
      date_range: 'Date Range',
      price_date_range: 'Price & Date Range',
      bars_pattern: 'Bars Pattern',
      ghost_feed: 'Ghost Feed',
      projection_tool: 'Projection Tool',
      measure: 'Ruler / Measure',
      buy_analysis: 'Long Position',
      sell_analysis: 'Short Position',
      rectangle: 'Rectangle',
      rotated_rectangle: 'Rotated Rectangle',
      path: 'Path',
      circle: 'Circle',
      ellipse: 'Ellipse',
      polyline: 'Polyline',
      triangle: 'Triangle',
      arc: 'Arc',
      curve: 'Curve',
      double_curve: 'Double Curve',
      brush: 'Brush',
      highlighter: 'Highlighter',
      arrow: 'Arrow',
      arrow_marker: 'Arrow Marker',
      arrow_up: 'Arrow Up',
      arrow_down: 'Arrow Down',
      callout_arrow: 'Callout Arrow',
      text: 'Text',
      callout: 'Callout',
      price_note: 'Price Note',
      note: 'Note',
      price_label: 'Price Label',
      pin: 'Pin',
      table: 'Analysis Table',
      comment: 'Comment',
      marker: 'Marker',
      signpost: 'Signpost',
      flag: 'Flag',
      image: 'Image Frame',
      idea: 'Idea Pin',
      elliott_impulse: 'Elliott Impulse Wave (12345)',
      elliott_corrective: 'Elliott Corrective Wave',
      elliott_abc: 'ABC Correction (ABC)',
      elliott_triangle: 'Elliott Triangle Wave (ABCDE)',
    },
    hints: {
      clickOne: 'Click once on the chart to place anchor',
      clickTwo: 'Click start and end points on the chart',
      clickThree: 'Click 3 anchor points on the chart',
      clickFour: 'Click 4 anchor points on the chart',
      clickMulti: 'Click points sequentially, then double-click or press Finish',
      freehand: 'Click and drag on the chart to sketch smoothly',
      eraser: 'Click any unlocked drawing on the chart to erase it',
      waveImpulse: 'Click 6 points (0-1-2-3-4-5) to plot Impulse Wave',
      waveAbc: 'Click 4 points (0-A-B-C) to plot ABC Correction',
      finishBtn: 'Finish',
      cancelBtn: 'Cancel',
      pointProgress: 'Points placed',
    },
    props: {
      selected: 'Drawing Properties',
      settingsTitle: 'Drawing Settings & Style',
      color: 'Line / Stroke Color',
      bgColor: 'Background / Fill Color',
      thickness: 'Width',
      lineStyle: 'Style',
      solid: 'Solid',
      dashed: 'Dashed',
      dotted: 'Dotted',
      fillOpacity: 'Fill %',
      extendLeft: 'Extend Left',
      extendRight: 'Extend Right',
      lock: 'Lock',
      unlock: 'Unlock',
      hide: 'Hide',
      show: 'Show',
      duplicate: 'Duplicate',
      delete: 'Delete',
      saveDefaults: 'Save Preferences',
      defaultsSaved: 'Drawing preferences saved',
      fibLevels: 'Fib Levels',
      addLevel: 'Add Level',
      gannAngles: 'Gann Angles',
      textLabel: 'Label / Text',
      imageUrl: 'Image URL (optional)',
      entryColor: 'Entry Line Color',
      slColor: 'Stop Loss Line Color',
      tpColor: 'Take Profit Line Color',
      positionSize: 'Position Size (Lots)',
      riskAmount: 'Risk Amount',
      potentialProfit: 'Potential Profit',
      slDistance: 'Distance to SL',
      tpDistance: 'Distance to TP',
      sendToDemo: 'Open Demo Order',
    },
  },
  zoom: {
    zoomIn: 'Zoom In (+)',
    zoomOut: 'Zoom Out (-)',
    fitAllData: 'Fit All Data',
    fitVisibleData: 'Fit Visible Data',
    fitPriceScale: 'Fit Price Scale',
    autoScale: 'Auto Scale',
    resetZoom: 'Reset Zoom',
    horzZoomIn: 'Horizontal Zoom +',
    horzZoomOut: 'Horizontal Zoom -',
    vertZoomIn: 'Vertical Zoom +',
    vertZoomOut: 'Vertical Zoom -',
    centerPrice: 'Center Current Price',
    restoreDefault: 'Restore Default View',
    fullscreen: 'Fullscreen Chart',
    fitMenu: 'Fit Options',
    panMode: 'Pan Mode',
    navTitle: 'Chart Nav',
    minimizePanel: 'Minimize Navigation Panel',
    expandPanel: 'Expand Navigation Panel',
    mouseHelp: 'Wheel: Horz Zoom · Shift+Wheel: Vert Zoom · Drag Bg: Pan · Dbl-Click: Fit/Auto',
  },
};
