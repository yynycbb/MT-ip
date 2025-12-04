(() => {
  var __defProp = Object.defineProperty;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

  // worker.js
  addEventListener("fetch", (event) => {
    event.respondWith(handleRequest(event.request));
  });
  async function handleRequest(request) {
    const url = new URL(request.url);
    const method = request.method;

    // 定义 CORS 头部
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*", // 允许任何来源访问
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS", // 允许的方法
      "Access-Control-Allow-Headers": "Content-Type, Authorization", // 允许的请求头
    };

    // 处理 OPTIONS 预检请求
    if (method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders,
        status: 204 // No Content
      });
    }

    if (url.pathname === "/api/query" && method === "POST") {
      try {
        const requestData = await request.json();
        const ip = requestData.ip;
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(ip)) {
          return new Response(JSON.stringify({ error: "\u65E0\u6548\u7684IP\u5730\u5740\u683C\u5F0F" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400
          });
        }
        if (isReservedIP(ip)) {
          return new Response(JSON.stringify({ error: "\u4E0D\u652F\u6301\u67E5\u8BE2\u5185\u7F51IP\u6216\u4FDD\u7559\u5730\u5740" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400
          });
        }
        const ipLocResponse = await fetch(`https://apimobile.meituan.com/locate/v2/ip/loc?rgeo=true&ip=${ip}`);
        if (!ipLocResponse.ok) {
          return new Response(JSON.stringify({ error: `\u5730\u7406\u4F4D\u7F6EAPI\u8BF7\u6C42\u5931\u8D25: ${ipLocResponse.status}` }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 502
          });
        }
        const ipLocData = await ipLocResponse.json();
        if (!ipLocData.data) {
          return new Response(JSON.stringify({ error: "\u65E0\u6CD5\u83B7\u53D6IP\u5730\u7406\u4F4D\u7F6E\u4FE1\u606F" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          });
        }
        const lng = ipLocData.data?.lng;
        const lat = ipLocData.data?.lat;
        if (!lng || !lat) {
          return new Response(JSON.stringify({ error: "\u65E0\u6CD5\u83B7\u53D6\u7ECF\u7EAC\u5EA6\u4FE1\u606F" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          });
        }
        const detailResponse = await fetch(`https://apimobile.meituan.com/group/v1/city/latlng/${lat},${lng}?tag=0`);
        if (!detailResponse.ok) {
          return new Response(JSON.stringify({ error: `\u8BE6\u7EC6\u5730\u5740API\u8BF7\u6C42\u5931\u8D25: ${detailResponse.status}` }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 502
          });
        }
        const detailData = await detailResponse.json();
        const result = {
          ip,
          location: {
            country: ipLocData.data?.rgeo?.country || "",
            province: ipLocData.data?.rgeo?.province || "",
            city: ipLocData.data?.rgeo?.city || "",
            district: ipLocData.data?.rgeo?.district || "",
            detail: detailData.data?.detail || "",
            lat,
            lng
          }
        };
        return new Response(JSON.stringify(result), {
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500
        });
      }
    }

    // 新增：通过 URL 参数 ?ip=XXX.XXX.XXX.XXX 查询 IP 地址
    if (url.pathname === "/" && method === "GET" && url.searchParams.has("ip")) {
      try {
        const ip = url.searchParams.get("ip");
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(ip)) {
          return new Response(JSON.stringify({ error: "\u65E0\u6548\u7684IP\u5730\u5740\u683C\u5F0F" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400
          });
        }
        if (isReservedIP(ip)) {
          return new Response(JSON.stringify({ error: "\u4E0D\u652F\u6301\u67E5\u8BE2\u5185\u7F51IP\u6216\u4FDD\u7559\u5730\u5740" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400
          });
        }
        const ipLocResponse = await fetch(`https://apimobile.meituan.com/locate/v2/ip/loc?rgeo=true&ip=${ip}`);
        if (!ipLocResponse.ok) {
          return new Response(JSON.stringify({ error: `\u5730\u7406\u4F4D\u7F6EAPI\u8BF7\u6C42\u5931\u8D25: ${ipLocResponse.status}` }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 502
          });
        }
        const ipLocData = await ipLocResponse.json();
        if (!ipLocData.data) {
          return new Response(JSON.stringify({ error: "\u65E0\u6CD5\u83B7\u53D6IP\u5730\u7406\u4F4D\u7F6E\u4FE1\u606F" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          });
        }
        const lng = ipLocData.data?.lng;
        const lat = ipLocData.data?.lat;
        if (!lng || !lat) {
          return new Response(JSON.stringify({ error: "\u65E0\u6CD5\u83B7\u53D6\u7ECF\u7EAC\u5EA6\u4FE1\u606F" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          });
        }
        const detailResponse = await fetch(`https://apimobile.meituan.com/group/v1/city/latlng/${lat},${lng}?tag=0`);
        if (!detailResponse.ok) {
          return new Response(JSON.stringify({ error: `\u8BE6\u7EC6\u5730\u5740API\u8BF7\u6C42\u5931\u8D25: ${detailResponse.status}` }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 502
          });
        }
        const detailData = await detailResponse.json();
        const result = {
          ip,
          location: {
            country: ipLocData.data?.rgeo?.country || "",
            province: ipLocData.data?.rgeo?.province || "",
            city: ipLocData.data?.rgeo?.city || "",
            district: ipLocData.data?.rgeo?.district || "",
            detail: detailData.data?.detail || "",
            lat,
            lng
          }
        };
        return new Response(JSON.stringify(result), {
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500
        });
      }
    }

    if (url.pathname === "/api/clientip") {
      const clientIP = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "\u672A\u77E5IP";
      return new Response(JSON.stringify({ ip: clientIP }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
    // 对于 HTML 页面，通常不需要 CORS，但如果需要，也可以添加
    // 如果您的 HTML 页面不需要跨域访问其资源，可以移除这里的 corsHeaders
    return new Response(getHtmlContent(), {
      headers: { ...corsHeaders, "Content-Type": "text/html" }
    });
  }
  __name(handleRequest, "handleRequest");
  function isReservedIP(ip) {
    const octets = ip.split(".").map(Number);
    if (octets[0] === 10) return true;
    if (octets[0] === 172 && (octets[1] >= 16 && octets[1] <= 31)) return true;
    if (octets[0] === 192 && octets[1] === 168) return true;
    if (octets[0] === 169 && octets[1] === 254) return true;
    if (octets[0] === 127) return true;
    if (octets[0] === 0) return true;
    if (octets[0] === 100 && (octets[1] >= 64 && octets[1] <= 127)) return true;
    if (octets[0] === 192 && octets[1] === 0 && octets[2] === 0) return true;
    if (octets[0] === 192 && octets[1] === 0 && octets[2] === 2 || octets[0] === 198 && octets[1] === 51 && octets[2] === 100 || octets[0] === 203 && octets[1] === 0 && octets[2] === 113) return true;
    if (octets[0] >= 224 && octets[0] <= 239) return true;
    if (octets[0] >= 240) return true;
    if (octets[0] === 255 && octets[1] === 255 && octets[2] === 255 && octets[3] === 255) return true;
    return false;
  }
  __name(isReservedIP, "isReservedIP");
  function getHtmlContent() {
    return `
  <!DOCTYPE html>
  <html lang="zh-CN">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GeoTrack - IP 溯源系统</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;700&display=swap" rel="stylesheet">
    <style>
      :root {
        --primary-color: #6366f1;
        --secondary-color: #8b5cf6;
        --accent-color: #ec4899;
        --success-color: #10b981;
        --error-color: #ef4444;
        --bg-gradient: linear-gradient(135deg, rgba(99, 102, 241, 0.8) 0%, rgba(139, 92, 246, 0.8) 50%, rgba(236, 72, 153, 0.8) 100%);
        --card-bg: rgba(255, 255, 255, 0.1);
        --text-primary: #f8fafc;
        --text-secondary: rgba(248, 250, 252, 0.7);
        --border-radius: 16px;
        --transition-fast: 0.3s;
        --transition-slow: 0.6s;
        --box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        --box-shadow-hover: 0 15px 35px rgba(0, 0, 0, 0.25);
        --backdrop-blur: blur(20px);
        --glow-effect: 0 0 20px rgba(99, 102, 241, 0.5);
      }
  
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
  
      body {
        font-family: 'Montserrat', 'Noto Sans SC', sans-serif;
        background-color: #0f172a;
        background-image: 
          radial-gradient(circle at 20% 35%, rgba(99, 102, 241, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 75% 60%, rgba(236, 72, 153, 0.15) 0%, transparent 50%);
        background-attachment: fixed;
        min-height: 100vh;
        color: var(--text-primary);
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 20px;
        position: relative;
        overflow-x: hidden;
      }
  
      body::before {
        content: '';
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100%" height="100%" fill="none"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="20" y="20"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="40" y="40"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="60" y="60"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="80" y="80"/></svg>');
        opacity: 0.5;
        z-index: -1;
      }
  
      .container {
        width: 100%;
        max-width: 900px;
        background: var(--card-bg);
        backdrop-filter: var(--backdrop-blur);
        -webkit-backdrop-filter: var(--backdrop-blur);
        border-radius: var(--border-radius);
        padding: 40px;
        box-shadow: var(--box-shadow);
        border: 1px solid rgba(255, 255, 255, 0.1);
        transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        position: relative;
        overflow: hidden;
        z-index: 1;
      }
  
      .container::before {
        content: '';
        position: absolute;
        top: -10px;
        left: -10px;
        right: -10px;
        bottom: -10px;
        background: var(--bg-gradient);
        z-index: -1;
        filter: blur(40px);
        opacity: 0.15;
        pointer-events: none;
        animation: pulseGlow 8s ease-in-out infinite;
      }
  
      .container:hover {
        transform: translateY(-5px);
        box-shadow: var(--box-shadow-hover);
      }
  
      h1 {
        font-weight: 600;
        font-size: 2.4rem;
        background: linear-gradient(to right, var(--primary-color), var(--accent-color));
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        text-align: center;
        margin-bottom: 30px;
        letter-spacing: 1px;
        position: relative;
        display: inline-block;
        width: 100%;
      }
  
      h1::after {
        content: '';
        position: absolute;
        bottom: -10px;
        left: 50%;
        transform: translateX(-50%);
        width: 80px;
        height: 3px;
        background: linear-gradient(to right, var(--primary-color), var(--accent-color));
        border-radius: 3px;
      }
  
      .pro-badge {
        position: absolute;
        top: 15px;
        right: 15px;
        background: linear-gradient(to right, var(--primary-color), var(--accent-color));
        color: white;
        padding: 5px 12px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 1px;
        box-shadow: 0 4px 15px rgba(236, 72, 153, 0.3);
        text-transform: uppercase;
      }
  
      .input-wrapper {
        position: relative;
        margin-bottom: 30px;
      }
  
      .input-group {
        display: flex;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
        transition: transform var(--transition-fast);
      }
  
      .input-group:focus-within {
        transform: scale(1.02);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
      }
  
      input {
        flex: 1;
        padding: 18px 20px;
        border: none;
        background: rgba(255, 255, 255, 0.1);
        color: var(--text-primary);
        font-size: 1.1rem;
        font-weight: 500;
        outline: none;
        transition: background var(--transition-fast);
        font-family: inherit;
        backdrop-filter: blur(5px);
      }
  
      input::placeholder {
        color: var(--text-secondary);
        opacity: 0.8;
      }
  
      input:focus {
        background: rgba(255, 255, 255, 0.15);
      }
  
      button {
        padding: 0 30px;
        background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
        border: none;
        color: white;
        font-size: 1.1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition-fast);
        letter-spacing: 0.5px;
        position: relative;
        overflow: hidden;
        font-family: inherit;
      }
  
      button::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.7s;
      }
  
      button:hover {
        box-shadow: 0 5px 15px rgba(99, 102, 241, 0.4);
      }
  
      button:hover::before {
        left: 100%;
      }
  
      button:active {
        transform: scale(0.98);
      }
  
      .loading {
        text-align: center;
        margin: 30px 0;
        display: none;
      }
  
      .spinner {
        display: inline-block;
        position: relative;
        width: 70px;
        height: 70px;
      }
  
      .spinner div {
        position: absolute;
        border: 4px solid var(--primary-color);
        opacity: 1;
        border-radius: 50%;
        animation: ripple 1.5s cubic-bezier(0, 0.2, 0.8, 1) infinite;
      }
  
      .spinner div:nth-child(2) {
        animation-delay: -0.5s;
      }
  
      @keyframes ripple {
        0% {
          top: 32px;
          left: 32px;
          width: 0;
          height: 0;
          opacity: 1;
        }
        100% {
          top: 0px;
          left: 0px;
          width: 64px;
          height: 64px;
          opacity: 0;
        }
      }
  
      .loading-text {
        margin-top: 15px;
        color: var(--text-secondary);
        font-size: 1rem;
        font-weight: 500;
        letter-spacing: 0.5px;
        animation: pulse 1.5s infinite;
      }
  
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
      }
  
      .error {
        background-color: rgba(239, 68, 68, 0.1);
        color: var(--error-color);
        padding: 15px 20px;
        border-radius: 12px;
        margin: 20px 0;
        display: none;
        border-left: 4px solid var(--error-color);
        animation: slideInUp 0.4s ease-out;
        box-shadow: 0 4px 15px rgba(239, 68, 68, 0.2);
      }
  
      .error i {
        margin-right: 10px;
      }
  
      .result {
        margin-top: 30px;
        display: none;
        animation: fadeIn 0.8s;
      }
  
      .result-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 25px;
        padding-bottom: 15px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
  
      .result-header h2 {
        font-weight: 600;
        font-size: 1.6rem;
        background: linear-gradient(to right, var(--primary-color), var(--secondary-color));
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
  
      .copy-btn {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: var(--text-primary);
        padding: 8px 12px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: all var(--transition-fast);
        backdrop-filter: blur(5px);
      }
  
      .copy-btn:hover {
        background: rgba(255, 255, 255, 0.2);
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
      }
  
      .result-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 20px;
        margin-bottom: 25px;
      }
  
      .result-item {
        background: rgba(255, 255, 255, 0.05);
        padding: 20px;
        border-radius: 12px;
        transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        backdrop-filter: blur(5px);
        border: 1px solid rgba(255, 255, 255, 0.05);
        display: flex;
        flex-direction: column;
        position: relative;
        overflow: hidden;
      }
  
      .result-item:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        background: rgba(255, 255, 255, 0.08);
      }
  
      .result-item::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 3px;
        background: linear-gradient(to right, var(--primary-color), var(--secondary-color));
        transform: scaleX(0);
        transform-origin: left;
        transition: transform var(--transition-fast);
      }
  
      .result-item:hover::after {
        transform: scaleX(1);
      }
  
      .result-label {
        color: var(--text-secondary);
        font-size: 0.9rem;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
      }
  
      .result-label i {
        margin-right: 8px;
        color: var(--primary-color);
        font-size: 1rem;
      }
  
      .result-value {
        font-size: 1.2rem;
        font-weight: 500;
        word-break: break-word;
      }
  
      .result-value.highlight {
        background: linear-gradient(to right, var(--primary-color), var(--secondary-color));
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        font-weight: 600;
      }
  
      .divider {
        margin: 15px 0;
        height: 1px;
        background: rgba(255, 255, 255, 0.1);
        width: 100%;
      }
  
      .map-container {
        height: 300px;
        width: 100%;
        border-radius: 12px;
        overflow: hidden;
        margin-top: 25px;
        position: relative;
        box-shadow: var(--box-shadow);
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
  
      .address-box {
        background: rgba(16, 185, 129, 0.1);
        border-radius: 12px;
        padding: 20px;
        margin-top: 25px;
        border-left: 4px solid var(--success-color);
        animation: fadeIn 0.8s;
        position: relative;
        overflow: hidden;
      }
  
      .address-box::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(45deg, transparent, rgba(16, 185, 129, 0.05), transparent);
        animation: shimmer 2s infinite;
      }
  
      @keyframes shimmer {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
  
      .address-title {
        display: flex;
        align-items: center;
        margin-bottom: 15px;
        font-size: 1.1rem;
        font-weight: 600;
        color: var(--success-color);
      }
  
      .address-title i {
        margin-right: 10px;
      }
  
      .address-content {
        font-size: 1.1rem;
        line-height: 1.6;
        position: relative;
        z-index: 1;
      }
  
      .footer {
        text-align: center;
        margin-top: 40px;
        color: var(--text-secondary);
        font-size: 0.9rem;
        opacity: 0.8;
        line-height: 1.6;
      }
  
      .footer p:first-child {
        margin-bottom: 8px;
        font-weight: 500;
      }
  
      .footer a {
        color: var(--primary-color);
        text-decoration: none;
        transition: color var(--transition-fast);
      }
  
      .footer a:hover {
        color: var(--accent-color);
        text-decoration: underline;
      }
  
      .tooltip {
        position: relative;
        display: inline-block;
      }
  
      .tooltip:hover::after {
        content: attr(data-tooltip);
        position: absolute;
        bottom: 125%;
        left: 50%;
        transform: translateX(-50%);
        padding: 8px 12px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        border-radius: 6px;
        font-size: 0.85rem;
        white-space: nowrap;
        z-index: 10;
      }
  
      .tooltip:hover::before {
        content: '';
        position: absolute;
        bottom: 114%;
        left: 50%;
        transform: translateX(-50%);
        border-width: 6px;
        border-style: solid;
        border-color: rgba(0, 0, 0, 0.8) transparent transparent transparent;
        z-index: 10;
      }
  
      /* 添加抖动动画效果 */
      .shake {
        animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        transform: translate3d(0, 0, 0);
      }
  
      @keyframes shake {
        10%, 90% { transform: translate3d(-1px, 0, 0); }
        20%, 80% { transform: translate3d(2px, 0, 0); }
        30%, 50%, 70% { transform: translate3d(-3px, 0, 0); }
        40%, 60% { transform: translate3d(3px, 0, 0); }
      }
  
      /* Animations */
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
  
      @keyframes slideInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
  
      @keyframes pulseGlow {
        0%, 100% { opacity: 0.15; }
        50% { opacity: 0.3; }
      }
  
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
  
      .particle {
        position: absolute;
        border-radius: 50%;
        background: linear-gradient(to right, var(--primary-color), var(--accent-color));
        pointer-events: none;
        z-index: 0;
        opacity: 0.4;
        animation: float 6s infinite;
      }
  
      /* Responsive styles */
      @media (max-width: 768px) {
        .container {
          padding: 30px 20px;
        }
  
        h1 {
          font-size: 1.8rem;
        }
  
        .result-grid {
          grid-template-columns: 1fr;
        }
  
        .map-container {
          height: 250px;
        }
  
        .input-group {
          flex-direction: column;
          border-radius: 12px;
          overflow: hidden;
        }
  
        input {
          border-radius: 12px 12px 0 0;
          padding: 15px;
        }
  
        button {
          width: 100%;
          padding: 15px;
          border-radius: 0 0 12px 12px;
        }
      }
  
      /* Success Animation */
      .success-animation {
        display: flex;
        justify-content: center;
        margin: 30px 0;
      }
  
      .checkmark {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        display: block;
        stroke-width: 2;
        stroke: var(--success-color);
        stroke-miterlimit: 10;
        box-shadow: 0 0 20px var(--success-color);
        animation: fill 0.4s ease-in-out 0.4s forwards, scale 0.3s ease-in-out 0.9s both;
      }
  
      .checkmark__circle {
        stroke-dasharray: 166;
        stroke-dashoffset: 166;
        stroke-width: 2;
        stroke-miterlimit: 10;
        stroke: var(--success-color);
        fill: none;
        animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
      }
  
      .checkmark__check {
        transform-origin: 50% 50%;
        stroke-dasharray: 48;
        stroke-dashoffset: 48;
        animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
      }
  
      @keyframes stroke {
        100% {
          stroke-dashoffset: 0;
        }
      }
  
      @keyframes scale {
        0%, 100% {
          transform: none;
        }
        50% {
          transform: scale3d(1.1, 1.1, 1);
        }
      }
  
      @keyframes fill {
        100% {
          box-shadow: 0 0 15px var(--success-color);
          background: var(--success-color);
        }
      }
  
      /* Copy Success Animation */
      @keyframes copied {
        0% { opacity: 0; transform: translateY(10px); }
        10% { opacity: 1; transform: translateY(0); }
        90% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-10px); }
      }
  
      .copy-alert {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: rgba(16, 185, 129, 0.9);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
        z-index: 1000;
        animation: copied 2s ease-in-out forwards;
        backdrop-filter: blur(5px);
      }
  
      .copy-alert i {
        font-size: 1.2rem;
      }
      
      /* Additional styles for the interactive UX upgrades */
      
      /* Validation hints */
      .validation-hint {
        margin-top: 8px;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 0.9rem;
        font-weight: 500;
        opacity: 0;
        transform: translateY(-10px);
        transition: all 0.3s ease;
      }
      
      .validation-hint.error {
        background: rgba(239, 68, 68, 0.1);
        color: var(--error-color);
        border-left: 3px solid var(--error-color);
        opacity: 1;
        transform: translateY(0);
      }
      
      .validation-hint.success {
        background: rgba(16, 185, 129, 0.1);
        color: var(--success-color);
        border-left: 3px solid var(--success-color);
        opacity: 1;
        transform: translateY(0);
      }
      
      /* History container */
      .history-container {
        margin: 20px 0;
        padding: 15px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        backdrop-filter: blur(5px);
        border: 1px solid rgba(255, 255, 255, 0.05);
        position: relative;
      }
      
      .history-container::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(to right, var(--primary-color), var(--accent-color));
        border-radius: 2px;
        opacity: 0.3;
      }
      
      .history-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        color: var(--text-secondary);
        font-size: 0.9rem;
        font-weight: 500;
      }
      
      .history-title i {
        color: var(--primary-color);
      }
      
      .history-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      
      .history-chip {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        background: rgba(99, 102, 241, 0.1);
        border: 1px solid rgba(99, 102, 241, 0.2);
        border-radius: 20px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--text-primary);
        animation: slideInRight 0.3s ease-out;
      }
      
      .history-chip:hover {
        background: rgba(99, 102, 241, 0.2);
        border-color: rgba(99, 102, 241, 0.4);
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
      }
      
      .history-chip:active {
        transform: scale(0.95);
      }
      
      .chip-ip {
        color: var(--primary-color);
        font-family: 'Courier New', monospace;
      }
      
      .chip-remove {
        background: none;
        border: none;
        color: var(--text-secondary);
        cursor: pointer;
        padding: 2px;
        border-radius: 50%;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
      }
      
      .chip-remove:hover {
        background: rgba(239, 68, 68, 0.2);
        color: var(--error-color);
      }
      
      .chip-remove i {
        font-size: 0.7rem;
      }
      
      /* Share button */
      .share-btn {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: var(--text-primary);
        padding: 8px 12px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: all var(--transition-fast);
        backdrop-filter: blur(5px);
        margin-left: 8px;
      }
      
      .share-btn:hover {
        background: rgba(255, 255, 255, 0.2);
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
        transform: translateY(-2px);
      }
      
      .share-btn:active {
        transform: scale(0.95);
      }
      
      /* Skeleton loader */
      .skeleton-loader {
        margin-top: 30px;
        padding: 20px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        backdrop-filter: blur(5px);
        border: 1px solid rgba(255, 255, 255, 0.05);
        transition: all 0.3s ease;
      }
      
      .skeleton-header {
        margin-bottom: 25px;
        padding-bottom: 15px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
      
      .skeleton-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 20px;
        margin-bottom: 25px;
      }
      
      .skeleton-item {
        background: rgba(255, 255, 255, 0.08);
        padding: 20px;
        border-radius: 12px;
        backdrop-filter: blur(5px);
        border: 1px solid rgba(255, 255, 255, 0.05);
      }
      
      .skeleton-line {
        height: 20px;
        background: linear-gradient(90deg, 
          rgba(255, 255, 255, 0.1) 25%, 
          rgba(255, 255, 255, 0.2) 50%, 
          rgba(255, 255, 255, 0.1) 75%
        );
        background-size: 200% 100%;
        animation: skeleton-loading 1.5s infinite;
        border-radius: 4px;
      }
      
      .skeleton-address {
        background: rgba(16, 185, 129, 0.1);
        border-radius: 12px;
        padding: 20px;
        margin-top: 25px;
        border-left: 4px solid rgba(16, 185, 129, 0.3);
      }
      
      .skeleton-map {
        height: 300px;
        width: 100%;
        border-radius: 12px;
        background: linear-gradient(135deg, 
          rgba(99, 102, 241, 0.1) 0%, 
          rgba(139, 92, 246, 0.1) 50%, 
          rgba(236, 72, 153, 0.1) 100%
        );
        margin-top: 25px;
        position: relative;
        overflow: hidden;
      }
      
      .skeleton-map::after {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, 
          transparent, 
          rgba(255, 255, 255, 0.1), 
          transparent
        );
        animation: skeleton-loading 2s infinite;
      }
      
      @keyframes skeleton-loading {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      
      /* Toast notifications */
      .toast {
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.95rem;
        font-weight: 500;
        z-index: 1000;
        transform: translateX(100%);
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.1);
        min-width: 250px;
      }
      
      .toast.show {
        transform: translateX(0);
      }
      
      .toast-success {
        background: rgba(16, 185, 129, 0.9);
        color: white;
        box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
      }
      
      .toast-error {
        background: rgba(239, 68, 68, 0.9);
        color: white;
        box-shadow: 0 5px 15px rgba(239, 68, 68, 0.3);
      }
      
      .toast-info {
        background: rgba(99, 102, 241, 0.9);
        color: white;
        box-shadow: 0 5px 15px rgba(99, 102, 241, 0.3);
      }
      
      .toast i {
        font-size: 1.1rem;
        flex-shrink: 0;
      }
      
      /* Hidden utility class */
      .hidden {
        display: none !important;
      }
      
      /* Enhanced loading states */
      .loading .loading-text {
        position: relative;
      }
      
      .loading .loading-text::after {
        content: '';
        display: inline-block;
        width: 12px;
        height: 12px;
        margin-left: 8px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top: 2px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
      
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      
      /* Enhanced button states */
      button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none !important;
      }
      
      button:disabled:hover {
        box-shadow: none !important;
        transform: none !important;
      }
      
      /* Focus states for accessibility */
      input:focus,
      button:focus {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }
      
      /* Enhanced input active state */
      .input-active {
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }
      
      /* Enhanced hover effects */
      .copy-btn:active {
        transform: scale(0.95);
      }
      
      /* Animation for new history items */
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(20px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      
      /* Enhanced loading spinner for better UX */
      .spinner {
        position: relative;
      }
      
      .spinner::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 80px;
        height: 80px;
        margin: -40px 0 0 -40px;
        border: 2px solid rgba(99, 102, 241, 0.1);
        border-radius: 50%;
        animation: pulse-ring 2s infinite;
      }
      
      @keyframes pulse-ring {
        0% {
          transform: scale(0.8);
          opacity: 1;
        }
        100% {
          transform: scale(1.3);
          opacity: 0;
        }
      }
      
      /* Better error state styling */
      .error {
        position: relative;
        overflow: hidden;
      }
      
      .error::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, 
          transparent, 
          rgba(239, 68, 68, 0.1), 
          transparent
        );
        animation: error-shimmer 2s infinite;
      }
      
      @keyframes error-shimmer {
        0% { left: -100%; }
        100% { left: 100%; }
      }
      
      /* Enhanced success animation */
      .success-animation {
        position: relative;
      }
      
      .checkmark {
        filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.5));
      }
      
      /* Improved map container styling */
      .map-container {
        position: relative;
        overflow: hidden;
      }
      
      .map-container::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(45deg, 
          transparent 30%, 
          rgba(99, 102, 241, 0.05) 50%, 
          transparent 70%
        );
        pointer-events: none;
        animation: map-shimmer 3s infinite;
      }
      
      @keyframes map-shimmer {
        0% {
          transform: translateX(-100%) translateY(-100%);
        }
        100% {
          transform: translateX(100%) translateY(100%);
        }
      }
      
      /* Smooth transitions for state changes */
      .result,
      .error,
      .loading,
      .success-animation {
        transition: opacity 0.3s ease, transform 0.3s ease;
      }
      
      /* Responsive adjustments for history */
      @media (max-width: 768px) {
        .history-chips {
          gap: 6px;
        }
        
        .history-chip {
          font-size: 0.8rem;
          padding: 5px 8px;
        }
        
        .toast {
          bottom: 10px;
          right: 10px;
          left: 10px;
          min-width: auto;
        }
        
        .skeleton-grid {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="pro-badge">Pro</div>
      <h1>GeoTrack Pro</h1>
      
      <div class="input-wrapper">
        <div class="input-group">
          <input type="text" id="ipInput" placeholder="输入IP地址  例如: 123.123.123.123">
          <button id="queryBtn"><i class="fas fa-search"></i>&nbsp; 精准定位</button>
        </div>
      </div>
      
      <div class="loading" id="loading">
        <div class="spinner">
          <div></div>
          <div></div>
        </div>
        <div class="loading-text">正在查询 IP 地理位置信息...</div>
      </div>
      
      <div class="error" id="error">
        <i class="fas fa-exclamation-circle"></i>
        <span id="errorText">错误信息</span>
      </div>
      
      <div class="success-animation" id="successAnimation" style="display:none;">
        <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
          <circle class="checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
          <path class="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
        </svg>
      </div>
      
      <div class="result" id="result">
        <div class="result-header">
          <h2>查询结果</h2>
          <button class="copy-btn" id="copyResultBtn">
            <i class="fas fa-copy"></i>
            <span>复制结果</span>
          </button>
        </div>
        
        <div class="result-grid">
          <div class="result-item">
            <div class="result-label">
              <i class="fas fa-network-wired"></i>
              <span>IP 地址</span>
            </div>
            <div class="result-value highlight" id="resultIP">255.255.255.255</div>
          </div>
          
          <div class="result-item">
            <div class="result-label">
              <i class="fas fa-globe-asia"></i>
              <span>国家</span>
            </div>
            <div class="result-value" id="resultCountry">中国</div>
          </div>
          
          <div class="result-item">
            <div class="result-label">
              <i class="fas fa-map"></i>
              <span>省份</span>
            </div>
            <div class="result-value" id="resultProvince">北京市</div>
          </div>
          
          <div class="result-item">
            <div class="result-label">
              <i class="fas fa-city"></i>
              <span>城市</span>
            </div>
            <div class="result-value" id="resultCity">北京市</div>
          </div>
          
          <div class="result-item">
            <div class="result-label">
              <i class="fas fa-building"></i>
              <span>区县</span>
            </div>
            <div class="result-value" id="resultDistrict">海淀区</div>
          </div>
          
          <div class="result-item">
            <div class="result-label">
              <i class="fas fa-map-marker-alt"></i>
              <span>经纬度</span>
            </div>
            <div class="result-value" id="resultCoords">39.9042, 116.4074</div>
          </div>
        </div>
        
        <div class="address-box">
          <div class="address-title">
            <i class="fas fa-map-marked-alt"></i>
            <span>详细地址</span>
          </div>
          <div class="address-content" id="resultDetail">
            中国 北京市 海淀区 中关村
          </div>
        </div>
        
        <div class="map-container" id="mapContainer">
          <iframe id="mapFrame" width="100%" height="100%" frameborder="0" style="border:0" allowfullscreen></iframe>
        </div>
      </div>
      
      <div class="footer">
        <p>© 2025 GeoTrack | <span class="tooltip" data-tooltip="使用美团开放API提供地理位置信息">IP 溯源系统</span></p>
        <p>请勿将本服务用于侵犯他人隐私、网络攻击、商业爬取等非法用途</p>
        <p>违规使用所导致的一切后果由使用者自行承担</p>
      </div>
    </div>
    
    <script>
      // Main Application Class with State Machine
      class GeoTrackApp {
        constructor() {
          this.currentState = 'idle';
          this.currentData = null;
          this.queryHistory = [];
          this.elements = {};
          this.IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
          this.HISTORY_KEY = 'geotrack_history';
          this.MAX_HISTORY_ITEMS = 10;
          
          this.initializeElements();
          this.loadHistory();
          this.bindEvents();
          this.checkUrlParams();
          this.autoFetchClientIP();
          this.renderHistory();
        }
        
        initializeElements() {
          const elementIds = [
            'ipInput', 'queryBtn', 'loading', 'error', 'errorText', 'result',
            'successAnimation', 'copyResultBtn', 'resultIP', 'resultCountry',
            'resultProvince', 'resultCity', 'resultDistrict', 'resultCoords',
            'resultDetail', 'mapFrame', 'historyContainer', 'shareBtn'
          ];
          
          elementIds.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
              this.elements[id] = element;
            }
          });
        }
        
        bindEvents() {
          // Input events
          this.elements.ipInput?.addEventListener('input', this.handleInput.bind(this));
          this.elements.ipInput?.addEventListener('paste', this.handlePaste.bind(this));
          this.elements.ipInput?.addEventListener('keypress', this.handleKeyPress.bind(this));
          
          // Button events
          this.elements.queryBtn?.addEventListener('click', this.handleQuery.bind(this));
          this.elements.copyResultBtn?.addEventListener('click', this.copyResults.bind(this));
          
          // Share button (will be created dynamically)
          this.createShareButton();
        }
        
        createShareButton() {
          const shareBtn = document.createElement('button');
          shareBtn.className = 'share-btn';
          shareBtn.innerHTML = '<i class="fas fa-share-alt"></i> 分享';
          shareBtn.addEventListener('click', this.shareResults.bind(this));
          
          const resultHeader = document.querySelector('.result-header');
          if (resultHeader) {
            resultHeader.appendChild(shareBtn);
            this.elements.shareBtn = shareBtn;
          }
        }
        
        // State Machine Management
        setState(newState) {
          this.currentState = newState;
          this.updateUI();
        }
        
        updateUI() {
          // Hide all states first
          this.hideAllStates();
          
          switch (this.currentState) {
            case 'idle':
              this.showIdleState();
              break;
            case 'loading':
              this.showLoadingState();
              break;
            case 'success':
              this.showSuccessState();
              break;
            case 'error':
              this.showErrorState();
              break;
          }
        }
        
        hideAllStates() {
          this.elements.loading?.classList.add('hidden');
          this.elements.error?.classList.add('hidden');
          this.elements.result?.classList.add('hidden');
          this.elements.successAnimation?.classList.add('hidden');
        }
        
        showIdleState() {
          this.enableInputs();
          this.elements.queryBtn.innerHTML = '<i class="fas fa-search"></i>&nbsp; 精准定位';
        }
        
        showLoadingState() {
          this.elements.loading?.classList.remove('hidden');
          this.disableInputs();
          this.elements.queryBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>&nbsp; 查询中...';
          this.showSkeletonLoader();
        }
        
        showSuccessState() {
          this.elements.result?.classList.remove('hidden');
          this.enableInputs();
          this.elements.queryBtn.innerHTML = '<i class="fas fa-search"></i>&nbsp; 精准定位';
          this.hideSkeletonLoader();
        }
        
        showErrorState() {
          this.elements.error?.classList.remove('hidden');
          this.enableInputs();
          this.elements.queryBtn.innerHTML = '<i class="fas fa-search"></i>&nbsp; 精准定位';
          this.hideSkeletonLoader();
          
          // Add shake animation to input
          this.elements.ipInput?.classList.add('shake');
          setTimeout(() => {
            this.elements.ipInput?.classList.remove('shake');
          }, 500);
        }
        
        // Input Validation and Hints
        handleInput(e) {
          const input = e.target;
          const value = input.value.trim();
          const validationHint = this.getOrCreateValidationHint();
          
          if (value === '') {
            validationHint.textContent = '';
            validationHint.className = 'validation-hint';
            return;
          }
          
          if (!this.IP_REGEX.test(value)) {
            validationHint.textContent = '请输入有效的IP地址格式 (如: 123.123.123.123)';
            validationHint.className = 'validation-hint error';
          } else if (this.isReservedIP(value)) {
            validationHint.textContent = '不支持查询内网IP或保留地址';
            validationHint.className = 'validation-hint error';
          } else {
            validationHint.textContent = '✓ IP地址格式正确';
            validationHint.className = 'validation-hint success';
          }
        }
        
        getOrCreateValidationHint() {
          let hint = document.querySelector('.validation-hint');
          if (!hint) {
            hint = document.createElement('div');
            hint.className = 'validation-hint';
            const inputWrapper = document.querySelector('.input-wrapper');
            if (inputWrapper) {
              inputWrapper.appendChild(hint);
            }
          }
          return hint;
        }
        
        handlePaste(e) {
          e.preventDefault();
          const pastedText = e.clipboardData?.getData('text') || '';
          const ipMatch = pastedText.match(this.IP_REGEX);
          
          if (ipMatch) {
            this.elements.ipInput.value = ipMatch[0];
            this.showToast('已粘贴IP地址，正在自动查询...', 'info');
            setTimeout(() => this.handleQuery(), 500);
          } else {
            this.elements.ipInput.value = pastedText;
          }
        }
        
        handleKeyPress(e) {
          if (e.key === 'Enter') {
            this.handleQuery();
          }
        }
        
        // Query Handling
        async handleQuery() {
          const ip = this.elements.ipInput.value.trim();
          
          if (!ip) {
            this.showToast('请输入IP地址', 'error');
            return;
          }
          
          if (!this.IP_REGEX.test(ip)) {
            this.showToast('无效的IP地址格式', 'error');
            return;
          }
          
          if (this.isReservedIP(ip)) {
            this.showToast('不支持查询内网IP或保留地址', 'error');
            return;
          }
          
          await this.queryIP(ip);
        }
        
        async queryIP(ip) {
          this.setState('loading');
          
          try {
            const response = await fetch('/api/query', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ ip })
            });
            
            const data = await response.json();
            
            if (data.error) {
              this.showError(data.error);
              return;
            }
            
            this.currentData = data;
            this.addToHistory(ip, data);
            
            // Show success animation first
            await this.showSuccessAnimation();
            
            this.renderResults(data);
            this.setState('success');
            
          } catch (err) {
            this.showError('查询失败，请稍后重试');
            console.error('查询失败:', err);
          }
        }
        
        showError(message) {
          this.elements.errorText.textContent = message;
          this.setState('error');
        }
        
        // Skeleton Loader
        showSkeletonLoader() {
          const skeletonHtml = \`
            <div class="skeleton-loader">
              <div class="skeleton-header">
                <div class="skeleton-line"></div>
              </div>
              <div class="skeleton-grid">
                \${Array(6).fill(0).map(() => '<div class="skeleton-item"><div class="skeleton-line"></div></div>').join('')}
              </div>
              <div class="skeleton-address">
                <div class="skeleton-line"></div>
              </div>
              <div class="skeleton-map"></div>
            </div>
          \`;
          
          const existingSkeleton = document.querySelector('.skeleton-loader');
          if (existingSkeleton) {
            existingSkeleton.remove();
          }
          
          const resultContainer = this.elements.result;
          if (resultContainer) {
            resultContainer.insertAdjacentHTML('afterend', skeletonHtml);
          }
        }
        
        hideSkeletonLoader() {
          const skeleton = document.querySelector('.skeleton-loader');
          if (skeleton) {
            skeleton.remove();
          }
        }
        
        // Result Rendering
        renderResults(data) {
          this.elements.resultIP.textContent = data.ip;
          this.elements.resultCountry.textContent = data.location.country || '未知';
          this.elements.resultProvince.textContent = data.location.province || '未知';
          this.elements.resultCity.textContent = data.location.city || '未知';
          this.elements.resultDistrict.textContent = data.location.district || '未知';
          this.elements.resultCoords.textContent = \`\${data.location.lat}, \${data.location.lng}\`;
          
          const detailAddress = \`\${data.location.country || ''} \${data.location.province || ''} \${data.location.city || ''} \${data.location.district || ''}\`.trim();
          const fullDetail = data.location.detail ? \`\${detailAddress} \${data.location.detail}\`.trim() : detailAddress;
          this.elements.resultDetail.textContent = fullDetail || '无详细地址信息';
          
          this.updateMap(data.location.lat, data.location.lng);
          
          // Add staggered animation to result items
          const items = document.querySelectorAll('.result-item');
          items.forEach((item, index) => {
            item.style.animation = \`fadeIn 0.5s ease \${index * 0.1}s both\`;
          });
        }
        
        // History Management
        loadHistory() {
          const stored = localStorage.getItem(this.HISTORY_KEY);
          if (stored) {
            try {
              this.queryHistory = JSON.parse(stored);
            } catch (e) {
              this.queryHistory = [];
            }
          }
        }
        
        saveHistory() {
          localStorage.setItem(this.HISTORY_KEY, JSON.stringify(this.queryHistory));
        }
        
        addToHistory(ip, data) {
          const existingIndex = this.queryHistory.findIndex(item => item.ip === ip);
          
          if (existingIndex > -1) {
            this.queryHistory.splice(existingIndex, 1);
          }
          
          this.queryHistory.unshift({
            ip,
            timestamp: Date.now(),
            data
          });
          
          if (this.queryHistory.length > this.MAX_HISTORY_ITEMS) {
            this.queryHistory = this.queryHistory.slice(0, this.MAX_HISTORY_ITEMS);
          }
          
          this.saveHistory();
          this.renderHistory();
        }
        
        renderHistory() {
          let historyContainer = document.getElementById('historyContainer');
          
          if (!historyContainer) {
            historyContainer = document.createElement('div');
            historyContainer.id = 'historyContainer';
            historyContainer.className = 'history-container';
            
            const inputWrapper = document.querySelector('.input-wrapper');
            if (inputWrapper) {
              inputWrapper.insertAdjacentElement('afterend', historyContainer);
            }
          }
          
          if (this.queryHistory.length === 0) {
            historyContainer.innerHTML = '';
            return;
          }
          
          const historyHtml = \`
            <div class="history-title">
              <i class="fas fa-history"></i>
              <span>最近查询</span>
            </div>
            <div class="history-chips">
              \${this.queryHistory.map(item => \`
                <div class="history-chip" data-ip="\${item.ip}">
                  <span class="chip-ip">\${item.ip}</span>
                  <button class="chip-remove" data-ip="\${item.ip}">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              \`).join('')}
            </div>
          \`;
          
          historyContainer.innerHTML = historyHtml;
          
          // Bind chip events
          historyContainer.querySelectorAll('.history-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
              if (!e.target.closest('.chip-remove')) {
                const ip = chip.getAttribute('data-ip');
                this.elements.ipInput.value = ip;
                this.handleQuery();
              }
            });
          });
          
          historyContainer.querySelectorAll('.chip-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const ip = btn.getAttribute('data-ip');
              this.removeFromHistory(ip);
            });
          });
        }
        
        removeFromHistory(ip) {
          this.queryHistory = this.queryHistory.filter(item => item.ip !== ip);
          this.saveHistory();
          this.renderHistory();
          this.showToast('已从历史记录中移除', 'info');
        }
        
        // URL Parameter Handling
        checkUrlParams() {
          const urlParams = new URLSearchParams(window.location.search);
          const ip = urlParams.get('ip');
          
          if (ip && this.IP_REGEX.test(ip)) {
            this.elements.ipInput.value = ip;
            this.handleQuery();
          }
        }
        
        // Auto-fetch Client IP
        async autoFetchClientIP() {
          try {
            const response = await fetch('/api/clientip');
            const data = await response.json();
            
            if (data.ip && data.ip !== '未知IP') {
              this.elements.ipInput.value = data.ip;
            }
          } catch (err) {
            console.error('获取客户端IP失败:', err);
          }
        }
        
        // Copy and Share Functionality
        copyResults() {
          if (!this.currentData) return;
          
          const copyText = \`
IP地址: \${this.currentData.ip}
国家: \${this.currentData.location.country || '未知'}
省份: \${this.currentData.location.province || '未知'}
城市: \${this.currentData.location.city || '未知'}
区县: \${this.currentData.location.district || '未知'}
经纬度: \${this.currentData.location.lat}, \${this.currentData.location.lng}
详细地址: \${this.elements.resultDetail?.textContent || '未知'}
          \`.trim();
          
          navigator.clipboard.writeText(copyText).then(() => {
            this.showToast('复制成功！', 'success');
            
            const btn = this.elements.copyResultBtn;
            const originalHtml = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i><span>已复制</span>';
            
            setTimeout(() => {
              btn.innerHTML = originalHtml;
            }, 2000);
          }).catch(err => {
            console.error('复制失败:', err);
            this.showToast('复制失败', 'error');
          });
        }
        
        shareResults() {
          if (!this.currentData) return;
          
          const shareUrl = \`\${window.location.origin}?ip=\${this.currentData.ip}\`;
          
          if (navigator.share) {
            navigator.share({
              title: 'GeoTrack IP查询结果',
              text: \`IP \${this.currentData.ip} 的地理位置信息\`,
              url: shareUrl
            }).catch(err => {
              console.log('分享取消或失败:', err);
            });
          } else {
            navigator.clipboard.writeText(shareUrl).then(() => {
              this.showToast('分享链接已复制到剪贴板！', 'success');
            }).catch(err => {
              console.error('复制分享链接失败:', err);
              this.showToast('复制分享链接失败', 'error');
            });
          }
        }
        
        // Toast Notifications
        showToast(message, type = 'info') {
          const toast = document.createElement('div');
          toast.className = \`toast toast-\${type}\`;
          
          const icon = type === 'success' ? 'fa-check-circle' : 
                       type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
          
          toast.innerHTML = \`
            <i class="fas \${icon}"></i>
            <span>\${message}</span>
          \`;
          
          document.body.appendChild(toast);
          
          // Trigger animation
          requestAnimationFrame(() => {
            toast.classList.add('show');
          });
          
          setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
              if (toast.parentElement) {
                document.body.removeChild(toast);
              }
            }, 300);
          }, 3000);
        }
        
        // Utility Methods
        enableInputs() {
          this.elements.ipInput.disabled = false;
          this.elements.queryBtn.disabled = false;
        }
        
        disableInputs() {
          this.elements.ipInput.disabled = true;
          this.elements.queryBtn.disabled = true;
        }
        
        isReservedIP(ip) {
          const octets = ip.split('.').map(Number);
          
          if (octets[0] === 10) return true;
          if (octets[0] === 172 && (octets[1] >= 16 && octets[1] <= 31)) return true;
          if (octets[0] === 192 && octets[1] === 168) return true;
          if (octets[0] === 169 && octets[1] === 254) return true;
          if (octets[0] === 127) return true;
          if (octets[0] === 0) return true;
          if (octets[0] === 100 && (octets[1] >= 64 && octets[1] <= 127)) return true;
          if (octets[0] === 192 && octets[1] === 0 && octets[2] === 0) return true;
          if ((octets[0] === 192 && octets[1] === 0 && octets[2] === 2) ||
              (octets[0] === 198 && octets[1] === 51 && octets[2] === 100) ||
              (octets[0] === 203 && octets[1] === 0 && octets[2] === 113)) return true;
          if (octets[0] >= 224 && octets[0] <= 239) return true;
          if (octets[0] >= 240) return true;
          if (octets[0] === 255 && octets[1] === 255 && octets[2] === 255 && octets[3] === 255) return true;
          
          return false;
        }
        
        async showSuccessAnimation() {
          return new Promise(resolve => {
            this.elements.successAnimation.classList.remove('hidden');
            
            setTimeout(() => {
              this.elements.successAnimation.classList.add('hidden');
              resolve();
            }, 1500);
          });
        }
        
        // Map coordinate conversion (WGS-84 to GCJ-02)
        updateMap(lat, lng) {
          const mapFrame = this.elements.mapFrame;
          if (!mapFrame) return;
          
          const { lat: gcjLat, lng: gcjLng } = this.wgs84ToGcj02(parseFloat(lng), parseFloat(lat));
          
          const ak = 'nSxiPohfziUaCuONe4ViUP2N';
          mapFrame.src = \`https://api.map.baidu.com/marker?location=\${gcjLat},\${gcjLng}&title=IP位置&content=IP位置&output=html&coord_type=gcj02&zoom=13&ak=\${ak}\`;
        }
        
        wgs84ToGcj02(lng, lat) {
          const a = 6378245.0;
          const ee = 0.00669342162296594323;
          
          if (this.outOfChina(lng, lat)) {
            return { lng, lat };
          }
          
          let dLat = this.transformLat(lng - 105.0, lat - 35.0);
          let dLng = this.transformLng(lng - 105.0, lat - 35.0);
          
          const radLat = lat / 180.0 * Math.PI;
          let magic = Math.sin(radLat);
          magic = 1 - ee * magic * magic;
          
          const sqrtMagic = Math.sqrt(magic);
          dLat = (dLat * 180.0) / ((a * (1 - ee)) / (magic * sqrtMagic) * Math.PI);
          dLng = (dLng * 180.0) / (a / sqrtMagic * Math.cos(radLat) * Math.PI);
          
          return {
            lat: lat + dLat,
            lng: lng + dLng
          };
        }
        
        outOfChina(lng, lat) {
          if (lng < 72.004 || lng > 137.8347) return true;
          if (lat < 0.8293 || lat > 55.8271) return true;
          return false;
        }
        
        transformLat(x, y) {
          let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
          ret += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0;
          ret += (20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin(y / 3.0 * Math.PI)) * 2.0 / 3.0;
          ret += (160.0 * Math.sin(y / 12.0 * Math.PI) + 320 * Math.sin(y * Math.PI / 30.0)) * 2.0 / 3.0;
          return ret;
        }
        
        transformLng(x, y) {
          let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
          ret += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0;
          ret += (20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin(x / 3.0 * Math.PI)) * 2.0 / 3.0;
          ret += (150.0 * Math.sin(x / 12.0 * Math.PI) + 300.0 * Math.sin(x / 30.0 * Math.PI)) * 2.0 / 3.0;
          return ret;
        }
      }
      
      // Initialize app when DOM is ready
      document.addEventListener('DOMContentLoaded', () => {
        new GeoTrackApp();
        
        // Create background particles
        createParticles();
      });
      
      // Background particle effect
      function createParticles() {
        const count = 10;
        const container = document.body;
        
        for (let i = 0; i < count; i++) {
          const size = Math.random() * 150 + 50;
          const particle = document.createElement('div');
          particle.className = 'particle';
          
          const x = Math.random() * 100;
          const y = Math.random() * 100;
          
          particle.style.width = \`\${size}px\`;
          particle.style.height = \`\${size}px\`;
          particle.style.left = \`\${x}%\`;
          particle.style.top = \`\${y}%\`;
          particle.style.animationDelay = \`\${Math.random() * 5}s\`;
          particle.style.opacity = (Math.random() * 0.3).toFixed(2);
          
          container.appendChild(particle);
        }
      }
    </script>
  </body>
  </html>
    `;
  }
  __name(getHtmlContent, "getHtmlContent");
})();
//# sourceMappingURL=worker.js.map
