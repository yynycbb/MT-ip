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
        /* Color tokens with dark mode support */
        --primary-color: #6366f1;
        --primary-hover: #5558e3;
        --secondary-color: #8b5cf6;
        --accent-color: #ec4899;
        --success-color: #10b981;
        --error-color: #ef4444;
        --warning-color: #f59e0b;
        
        /* Background tokens */
        --bg-primary: #0f172a;
        --bg-secondary: #1e293b;
        --bg-tertiary: #334155;
        --bg-card: rgba(255, 255, 255, 0.08);
        --bg-glass: rgba(255, 255, 255, 0.05);
        
        /* Text tokens with contrast ≥4.5:1 */
        --text-primary: #f8fafc;
        --text-secondary: rgba(248, 250, 252, 0.8);
        --text-muted: rgba(248, 250, 252, 0.6);
        --text-inverse: #0f172a;
        
        /* Border tokens */
        --border-primary: rgba(255, 255, 255, 0.1);
        --border-secondary: rgba(255, 255, 255, 0.05);
        --border-focus: var(--primary-color);
        
        /* Shadow tokens */
        --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);
        --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.15);
        --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.2);
        --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.25);
        --shadow-glow: 0 0 24px rgba(99, 102, 241, 0.3);
        
        /* Gradient tokens */
        --gradient-primary: linear-gradient(135deg, rgba(99, 102, 241, 0.8) 0%, rgba(139, 92, 246, 0.8) 50%, rgba(236, 72, 153, 0.8) 100%);
        --gradient-button: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
        --gradient-accent: linear-gradient(135deg, var(--primary-color), var(--accent-color));
        
        /* Spacing tokens */
        --space-xs: clamp(0.25rem, 2vw, 0.5rem);
        --space-sm: clamp(0.5rem, 3vw, 0.75rem);
        --space-md: clamp(0.75rem, 4vw, 1rem);
        --space-lg: clamp(1rem, 5vw, 1.5rem);
        --space-xl: clamp(1.5rem, 6vw, 2rem);
        --space-2xl: clamp(2rem, 8vw, 3rem);
        
        /* Typography tokens with clamp() */
        --text-xs: clamp(0.75rem, 2vw, 0.875rem);
        --text-sm: clamp(0.875rem, 2.5vw, 1rem);
        --text-base: clamp(1rem, 3vw, 1.125rem);
        --text-lg: clamp(1.125rem, 3.5vw, 1.25rem);
        --text-xl: clamp(1.25rem, 4vw, 1.5rem);
        --text-2xl: clamp(1.5rem, 5vw, 2rem);
        --text-3xl: clamp(1.875rem, 6vw, 2.5rem);
        --text-4xl: clamp(2.25rem, 7vw, 3rem);
        
        /* Border radius tokens */
        --radius-sm: clamp(0.375rem, 2vw, 0.5rem);
        --radius-md: clamp(0.5rem, 3vw, 0.75rem);
        --radius-lg: clamp(0.75rem, 4vw, 1rem);
        --radius-xl: clamp(1rem, 5vw, 1.25rem);
        
        /* Transition tokens */
        --transition-fast: 0.2s ease-out;
        --transition-normal: 0.3s ease-out;
        --transition-slow: 0.5s ease-out;
        
        /* Z-index tokens */
        --z-dropdown: 100;
        --z-sticky: 200;
        --z-fixed: 300;
        --z-modal: 400;
        --z-toast: 500;
        
        /* Touch target sizes (minimum 44px) */
        --touch-target-sm: 44px;
        --touch-target-md: 48px;
        --touch-target-lg: 52px;
        
        /* Safe area insets */
        --safe-area-top: env(safe-area-inset-top, 0);
        --safe-area-right: env(safe-area-inset-right, 0);
        --safe-area-bottom: env(safe-area-inset-bottom, 0);
        --safe-area-left: env(safe-area-inset-left, 0);
      }
      
      /* Dark mode support */
      @media (prefers-color-scheme: light) {
        :root {
          --bg-primary: #ffffff;
          --bg-secondary: #f8fafc;
          --bg-tertiary: #f1f5f9;
          --bg-card: rgba(255, 255, 255, 0.9);
          --bg-glass: rgba(255, 255, 255, 0.7);
          --text-primary: #0f172a;
          --text-secondary: rgba(15, 23, 42, 0.8);
          --text-muted: rgba(15, 23, 42, 0.6);
          --text-inverse: #f8fafc;
          --border-primary: rgba(15, 23, 42, 0.1);
          --border-secondary: rgba(15, 23, 42, 0.05);
          --shadow-sm: 0 2px 8px rgba(15, 23, 42, 0.08);
          --shadow-md: 0 4px 16px rgba(15, 23, 42, 0.12);
          --shadow-lg: 0 8px 32px rgba(15, 23, 42, 0.16);
          --shadow-xl: 0 16px 48px rgba(15, 23, 42, 0.2);
        }
      }
      
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      
      html {
        font-size: 16px;
        scroll-behavior: smooth;
        -webkit-text-size-adjust: 100%;
        -moz-text-size-adjust: 100%;
        text-size-adjust: 100%;
      }
      
      body {
        font-family: 'Montserrat', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: var(--bg-primary);
        background-image: 
          radial-gradient(circle at 20% 35%, rgba(99, 102, 241, 0.12) 0%, transparent 50%),
          radial-gradient(circle at 75% 60%, rgba(236, 72, 153, 0.12) 0%, transparent 50%);
        background-attachment: fixed;
        min-height: 100vh;
        color: var(--text-primary);
        line-height: 1.6;
        overflow-x: hidden;
        position: relative;
      }
  
      body::before {
        content: '';
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100%" height="100%" fill="none"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="20" y="20"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="40" y="40"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="60" y="60"/><rect width="1" height="1" fill="rgba(255,255,255,0.03)" x="80" y="80"/></svg>');
        opacity: 0.3;
        z-index: -1;
      }
      
      /* Main container with responsive layout */
      .container {
        width: 100%;
        max-width: min(1200px, 95vw);
        margin: 0 auto;
        padding: var(--space-xl);
        padding-top: calc(var(--space-2xl) + var(--safe-area-top));
        padding-bottom: calc(var(--space-xl) + var(--safe-area-bottom));
        background: var(--bg-card);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-radius: var(--radius-xl);
        border: 1px solid var(--border-primary);
        box-shadow: var(--shadow-lg);
        transition: transform var(--transition-normal), box-shadow var(--transition-normal);
        position: relative;
        overflow: hidden;
        z-index: 1;
        display: grid;
        grid-template-columns: 1fr;
        gap: var(--space-lg);
      }
      
      /* Container glow effect */
      .container::before {
        content: '';
        position: absolute;
        top: -10px;
        left: -10px;
        right: -10px;
        bottom: -10px;
        background: var(--gradient-primary);
        z-index: -1;
        filter: blur(40px);
        opacity: 0.1;
        pointer-events: none;
        animation: pulseGlow 8s ease-in-out infinite;
      }
      
      .container:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-xl);
      }
      
      /* Typography with clamp() */
      h1 {
        font-weight: 600;
        font-size: var(--text-4xl);
        font-weight: 700;
        background: var(--gradient-accent);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        text-align: center;
        margin-bottom: var(--space-xl);
        letter-spacing: -0.02em;
        line-height: 1.2;
        position: relative;
        display: inline-block;
        width: 100%;
        grid-column: 1 / -1;
      }
      
      h1::after {
        content: '';
        position: absolute;
        bottom: calc(-1 * var(--space-sm));
        left: 50%;
        transform: translateX(-50%);
        width: clamp(60px, 10vw, 100px);
        height: 3px;
        background: var(--gradient-accent);
        border-radius: 3px;
      }
      
      /* Pro badge */
      .pro-badge {
        position: absolute;
        top: var(--space-md);
        right: var(--space-md);
        background: var(--gradient-button);
        color: white;
        padding: var(--space-xs) var(--space-md);
        border-radius: 20px;
        font-size: var(--text-xs);
        font-weight: 600;
        letter-spacing: 0.05em;
        box-shadow: var(--shadow-md);
        text-transform: uppercase;
        z-index: 10;
      }
      
      /* Input section */
      .input-wrapper {
        position: relative;
        margin-bottom: var(--space-lg);
        grid-column: 1 / -1;
      }
      
      .input-group {
        display: grid;
        grid-template-columns: 1fr auto;
        border-radius: var(--radius-lg);
        overflow: hidden;
        box-shadow: var(--shadow-md);
        transition: transform var(--transition-normal), box-shadow var(--transition-normal);
        background: var(--bg-glass);
        border: 1px solid var(--border-secondary);
      }
      
      .input-group:focus-within {
        transform: scale(1.01);
        box-shadow: var(--shadow-lg);
        border-color: var(--border-focus);
      }
      
      input {
        width: 100%;
        padding: var(--space-lg) var(--space-md);
        padding-left: var(--space-lg);
        border: none;
        background: transparent;
        color: var(--text-primary);
        font-size: var(--text-base);
        font-weight: 500;
        outline: none;
        transition: all var(--transition-normal);
        font-family: inherit;
        min-height: var(--touch-target-md);
      }
      
      input::placeholder {
        color: var(--text-muted);
        opacity: 1;
      }
      
      input:focus {
        background: rgba(255, 255, 255, 0.05);
      }
      
      button {
        padding: var(--space-md) var(--space-xl);
        background: var(--gradient-button);
        border: none;
        color: white;
        font-size: var(--text-base);
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition-normal);
        letter-spacing: 0.02em;
        position: relative;
        overflow: hidden;
        font-family: inherit;
        min-height: var(--touch-target-md);
        min-width: var(--touch-target-lg);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-xs);
        white-space: nowrap;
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
        transform: translateY(-1px);
        box-shadow: var(--shadow-glow);
      }
      
      button:hover::before {
        left: 100%;
      }
      
      button:active {
        transform: scale(0.98);
      }
      
      button:disabled {
        opacity: 0.7;
        cursor: not-allowed;
        transform: none;
      }
      
      /* Loading state */
      .loading {
        text-align: center;
        margin: var(--space-xl) 0;
        display: none;
        grid-column: 1 / -1;
      }
      
      .spinner {
        display: inline-block;
        position: relative;
        width: clamp(60px, 15vw, 80px);
        height: clamp(60px, 15vw, 80px);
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
        margin-top: var(--space-md);
        color: var(--text-secondary);
        font-size: var(--text-base);
        font-weight: 500;
        letter-spacing: 0.02em;
        animation: pulse 1.5s infinite;
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
      }
      
      /* Error state */
      .error {
        background: rgba(239, 68, 68, 0.1);
        color: var(--error-color);
        padding: var(--space-lg);
        border-radius: var(--radius-lg);
        margin: var(--space-lg) 0;
        display: none;
        border-left: 4px solid var(--error-color);
        animation: slideInUp 0.4s ease-out;
        box-shadow: var(--shadow-md);
        grid-column: 1 / -1;
      }
      
      .error i {
        margin-right: var(--space-sm);
      }
      
      /* Success animation */
      .success-animation {
        display: flex;
        justify-content: center;
        margin: var(--space-xl) 0;
        grid-column: 1 / -1;
      }
      
      .checkmark {
        width: clamp(60px, 15vw, 80px);
        height: clamp(60px, 15vw, 80px);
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
  
      /* Results section with responsive tabs */
      .result {
        display: none;
        animation: fadeIn 0.8s;
        grid-column: 1 / -1;
      }
      
      .result-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: var(--space-lg);
        padding-bottom: var(--space-md);
        border-bottom: 1px solid var(--border-primary);
        flex-wrap: wrap;
        gap: var(--space-md);
      }
      
      .result-header h2 {
        font-weight: 600;
        font-size: var(--text-2xl);
        background: var(--gradient-accent);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      
      .copy-btn {
        background: var(--bg-glass);
        border: 1px solid var(--border-secondary);
        color: var(--text-primary);
        padding: var(--space-sm) var(--space-md);
        border-radius: var(--radius-md);
        cursor: pointer;
        font-size: var(--text-sm);
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        transition: all var(--transition-normal);
        backdrop-filter: blur(5px);
        min-height: var(--touch-target-sm);
        min-width: var(--touch-target-md);
        justify-content: center;
      }
      
      .copy-btn:hover {
        background: var(--bg-tertiary);
        box-shadow: var(--shadow-sm);
        transform: translateY(-1px);
      }
      
      .copy-btn:active {
        transform: scale(0.98);
      }
      
      /* Tab navigation for mobile */
      .result-tabs {
        display: none;
        margin-bottom: var(--space-lg);
        background: var(--bg-glass);
        border-radius: var(--radius-lg);
        padding: var(--space-xs);
        border: 1px solid var(--border-secondary);
      }
      
      .tab-list {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-xs);
      }
      
      .tab-button {
        padding: var(--space-md);
        background: transparent;
        border: none;
        color: var(--text-secondary);
        font-size: var(--text-sm);
        font-weight: 500;
        cursor: pointer;
        border-radius: var(--radius-md);
        transition: all var(--transition-normal);
        min-height: var(--touch-target-sm);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-xs);
      }
      
      .tab-button.active {
        background: var(--gradient-button);
        color: white;
        box-shadow: var(--shadow-sm);
      }
      
      .tab-button:hover:not(.active) {
        background: var(--bg-tertiary);
        color: var(--text-primary);
      }
      
      .tab-content {
        display: none;
      }
      
      .tab-content.active {
        display: block;
        animation: fadeIn 0.3s ease-out;
      }
      
      /* Results grid layout */
      .result-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: var(--space-lg);
        margin-bottom: var(--space-lg);
      }
      
      .result-item {
        background: var(--bg-glass);
        padding: var(--space-lg);
        border-radius: var(--radius-lg);
        transition: all var(--transition-normal);
        backdrop-filter: blur(5px);
        border: 1px solid var(--border-secondary);
        display: flex;
        flex-direction: column;
        position: relative;
        overflow: hidden;
      }
      
      .result-item:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
        background: var(--bg-tertiary);
      }
      
      .result-item::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 3px;
        background: var(--gradient-accent);
        transform: scaleX(0);
        transform-origin: left;
        transition: transform var(--transition-normal);
      }
      
      .result-item:hover::after {
        transform: scaleX(1);
      }
      
      .result-label {
        color: var(--text-secondary);
        font-size: var(--text-sm);
        margin-bottom: var(--space-sm);
        display: flex;
        align-items: center;
        font-weight: 500;
      }
      
      .result-label i {
        margin-right: var(--space-sm);
        color: var(--primary-color);
        font-size: var(--text-base);
      }
      
      .result-value {
        font-size: var(--text-lg);
        font-weight: 500;
        word-break: break-word;
        line-height: 1.4;
      }
      
      .result-value.highlight {
        background: var(--gradient-accent);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        font-weight: 600;
      }
      
      /* Divider */
      .divider {
        margin: var(--space-lg) 0;
        height: 1px;
        background: var(--border-primary);
        width: 100%;
      }
      
      /* Address box */
      .address-box {
        background: rgba(16, 185, 129, 0.1);
        border-radius: var(--radius-lg);
        padding: var(--space-lg);
        margin-top: var(--space-lg);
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
        margin-bottom: var(--space-md);
        font-size: var(--text-lg);
        font-weight: 600;
        color: var(--success-color);
      }
      
      .address-title i {
        margin-right: var(--space-sm);
      }
      
      .address-content {
        font-size: var(--text-base);
        line-height: 1.6;
        position: relative;
        z-index: 1;
      }
      
      /* Map container */
      .map-container {
        height: clamp(250px, 40vh, 400px);
        width: 100%;
        border-radius: var(--radius-lg);
        overflow: hidden;
        margin-top: var(--space-lg);
        position: relative;
        box-shadow: var(--shadow-lg);
        border: 1px solid var(--border-primary);
      }
      
      .map-container iframe {
        width: 100%;
        height: 100%;
        border: none;
      }
      
      /* Footer */
      .footer {
        text-align: center;
        margin-top: var(--space-2xl);
        color: var(--text-muted);
        font-size: var(--text-sm);
        opacity: 0.8;
        line-height: 1.6;
        grid-column: 1 / -1;
      }
      
      .footer p:first-child {
        margin-bottom: var(--space-sm);
        font-weight: 500;
      }
      
      .footer a {
        color: var(--primary-color);
        text-decoration: none;
        transition: color var(--transition-normal);
      }
      
      .footer a:hover {
        color: var(--accent-color);
        text-decoration: underline;
      }
      
      /* Tooltip */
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
        padding: var(--space-sm) var(--space-md);
        background: rgba(0, 0, 0, 0.9);
        color: white;
        border-radius: var(--radius-sm);
        font-size: var(--text-xs);
        white-space: nowrap;
        z-index: var(--z-dropdown);
        max-width: 200px;
        white-space: normal;
        text-align: center;
      }
      
      .tooltip:hover::before {
        content: '';
        position: absolute;
        bottom: 114%;
        left: 50%;
        transform: translateX(-50%);
        border-width: 6px;
        border-style: solid;
        border-color: rgba(0, 0, 0, 0.9) transparent transparent transparent;
        z-index: var(--z-dropdown);
      }
      
      /* Shake animation */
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
      
      /* Core animations */
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      @keyframes slideInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      @keyframes pulseGlow {
        0%, 100% { opacity: 0.1; }
        50% { opacity: 0.2; }
      }
      
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
      
      /* Background particles */
      .particle {
        position: fixed;
        border-radius: 50%;
        background: var(--gradient-accent);
        pointer-events: none;
        z-index: 0;
        opacity: 0.4;
        animation: float 6s infinite;
      }
      
      /* Copy success notification */
      @keyframes copied {
        0% { opacity: 0; transform: translateY(10px); }
        10% { opacity: 1; transform: translateY(0); }
        90% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-10px); }
      }
      
      .copy-alert {
        position: fixed;
        bottom: var(--space-lg);
        right: var(--space-lg);
        background: var(--success-color);
        color: white;
        padding: var(--space-md) var(--space-lg);
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        box-shadow: var(--shadow-lg);
        z-index: var(--z-toast);
        animation: copied 2s ease-in-out forwards;
        backdrop-filter: blur(5px);
        max-width: calc(100vw - var(--space-xl) * 2);
      }
      
      .copy-alert i {
        font-size: var(--text-lg);
      }
  
      /* Responsive design system */
      
      /* Large desktop (1200px+) */
      @media (min-width: 1200px) {
        .container {
          max-width: 1100px;
        }
        
        .result-grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      
      /* Desktop (1024px - 1199px) */
      @media (max-width: 1199px) and (min-width: 1024px) {
        .container {
          max-width: 960px;
        }
        
        .result-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      
      /* Tablet (768px - 1023px) */
      @media (max-width: 1023px) and (min-width: 768px) {
        .container {
          padding: var(--space-xl) var(--space-lg);
        }
        
        .result-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-md);
        }
        
        h1 {
          font-size: var(--text-3xl);
        }
        
        .input-group {
          grid-template-columns: 1fr auto;
        }
      }
      
      /* Mobile large (600px - 767px) */
      @media (max-width: 767px) and (min-width: 600px) {
        body {
          padding: 0;
        }
        
        .container {
          padding: var(--space-lg);
          padding-top: calc(var(--space-xl) + var(--safe-area-top));
          padding-bottom: calc(var(--space-lg) + var(--safe-area-bottom));
          border-radius: var(--radius-lg) var(--radius-lg) 0 0;
          min-height: 100vh;
          margin: 0;
          max-width: 100%;
        }
        
        h1 {
          font-size: var(--text-2xl);
          margin-bottom: var(--space-lg);
        }
        
        .pro-badge {
          top: var(--space-sm);
          right: var(--space-sm);
          padding: var(--space-xs) var(--space-sm);
          font-size: 0.7rem;
        }
        
        .input-group {
          grid-template-columns: 1fr;
          gap: var(--space-sm);
        }
        
        input {
          padding: var(--space-md);
          border-radius: var(--radius-md);
        }
        
        button {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          min-height: var(--touch-target-lg);
        }
        
        .result-grid {
          grid-template-columns: 1fr;
          gap: var(--space-md);
        }
        
        .result-item {
          padding: var(--space-md);
        }
        
        .map-container {
          height: clamp(200px, 35vh, 300px);
        }
        
        .copy-alert {
          bottom: var(--space-md);
          right: var(--space-md);
          left: var(--space-md);
          max-width: none;
        }
      }
      
      /* Mobile medium (480px - 599px) */
      @media (max-width: 599px) and (min-width: 480px) {
        body {
          padding: 0;
        }
        
        .container {
          padding: var(--space-md);
          padding-top: calc(var(--space-xl) + var(--safe-area-top));
          padding-bottom: calc(var(--space-md) + var(--safe-area-bottom));
          border-radius: var(--radius-lg) var(--radius-lg) 0 0;
          min-height: 100vh;
          margin: 0;
          max-width: 100%;
        }
        
        h1 {
          font-size: var(--text-2xl);
          margin-bottom: var(--space-lg);
        }
        
        .pro-badge {
          display: none;
        }
        
        .input-group {
          grid-template-columns: 1fr;
          gap: var(--space-sm);
        }
        
        input {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          font-size: var(--text-base);
        }
        
        button {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          min-height: var(--touch-target-lg);
          font-size: var(--text-base);
        }
        
        .result-grid {
          grid-template-columns: 1fr;
          gap: var(--space-sm);
        }
        
        .result-item {
          padding: var(--space-md);
        }
        
        .result-header {
          flex-direction: column;
          align-items: stretch;
          gap: var(--space-md);
        }
        
        .copy-btn {
          width: 100%;
          justify-content: center;
        }
        
        .map-container {
          height: clamp(200px, 35vh, 280px);
        }
        
        .copy-alert {
          bottom: var(--space-md);
          right: var(--space-md);
          left: var(--space-md);
          max-width: none;
        }
      }
      
      /* Mobile small (375px - 479px) */
      @media (max-width: 479px) and (min-width: 375px) {
        body {
          padding: 0;
        }
        
        .container {
          padding: var(--space-md);
          padding-top: calc(var(--space-lg) + var(--safe-area-top));
          padding-bottom: calc(var(--space-md) + var(--safe-area-bottom));
          border-radius: var(--radius-md) var(--radius-md) 0 0;
          min-height: 100vh;
          margin: 0;
          max-width: 100%;
        }
        
        h1 {
          font-size: var(--text-xl);
          margin-bottom: var(--space-md);
        }
        
        .pro-badge {
          display: none;
        }
        
        .input-group {
          grid-template-columns: 1fr;
          gap: var(--space-xs);
        }
        
        input {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
        }
        
        button {
          padding: var(--space-md);
          border-radius: var(--radius-md);
          min-height: var(--touch-target-lg);
          font-size: var(--text-sm);
        }
        
        .result-grid {
          grid-template-columns: 1fr;
          gap: var(--space-sm);
        }
        
        .result-item {
          padding: var(--space-md);
        }
        
        .result-header {
          flex-direction: column;
          align-items: stretch;
          gap: var(--space-sm);
        }
        
        .copy-btn {
          width: 100%;
          justify-content: center;
        }
        
        .map-container {
          height: clamp(180px, 30vh, 250px);
        }
        
        .copy-alert {
          bottom: var(--space-md);
          right: var(--space-md);
          left: var(--space-md);
          max-width: none;
        }
        
        /* Enable tabs for mobile */
        .result-tabs {
          display: block;
        }
        
        .tab-content:not(.active) {
          display: none;
        }
        
        .address-box, .map-container {
          margin-top: var(--space-md);
        }
      }
      
      /* Mobile extra small (≤374px) */
      @media (max-width: 374px) {
        body {
          padding: 0;
          font-size: 14px;
        }
        
        .container {
          padding: var(--space-sm);
          padding-top: calc(var(--space-lg) + var(--safe-area-top));
          padding-bottom: calc(var(--space-sm) + var(--safe-area-bottom));
          border-radius: var(--radius-sm) var(--radius-sm) 0 0;
          min-height: 100vh;
          margin: 0;
          max-width: 100%;
        }
        
        h1 {
          font-size: var(--text-lg);
          margin-bottom: var(--space-md);
        }
        
        .pro-badge {
          display: none;
        }
        
        .input-group {
          grid-template-columns: 1fr;
          gap: 0;
        }
        
        input {
          padding: var(--space-md);
          border-radius: var(--radius-sm) var(--radius-sm) 0 0;
          font-size: var(--text-sm);
        }
        
        button {
          padding: var(--space-md);
          border-radius: 0 0 var(--radius-sm) var(--radius-sm);
          min-height: var(--touch-target-lg);
          font-size: var(--text-sm);
        }
        
        .result-grid {
          grid-template-columns: 1fr;
          gap: var(--space-xs);
        }
        
        .result-item {
          padding: var(--space-sm);
        }
        
        .result-header {
          flex-direction: column;
          align-items: stretch;
          gap: var(--space-sm);
        }
        
        .copy-btn {
          width: 100%;
          justify-content: center;
          padding: var(--space-sm);
        }
        
        .map-container {
          height: clamp(160px, 25vh, 220px);
        }
        
        .copy-alert {
          bottom: var(--space-sm);
          right: var(--space-sm);
          left: var(--space-sm);
          max-width: none;
          padding: var(--space-sm);
        }
        
        /* Enable tabs for mobile */
        .result-tabs {
          display: block;
        }
        
        .tab-content:not(.active) {
          display: none;
        }
        
        .address-box, .map-container {
          margin-top: var(--space-sm);
        }
        
        .address-box {
          padding: var(--space-sm);
        }
        
        .tab-button {
          padding: var(--space-sm);
          font-size: var(--text-xs);
        }
      }
      
      /* Landscape orientation adjustments */
      @media (max-height: 500px) and (orientation: landscape) {
        .container {
          padding-top: var(--space-md);
          padding-bottom: var(--space-md);
          min-height: auto;
        }
        
        h1 {
          font-size: var(--text-xl);
          margin-bottom: var(--space-md);
        }
        
        .map-container {
          height: clamp(120px, 20vh, 180px);
        }
        
        .particle {
          display: none;
        }
      }
      
      /* Touch device optimizations */
      @media (hover: none) and (pointer: coarse) {
        button, .copy-btn, .tab-button {
          min-height: var(--touch-target-lg);
        }
        
        .result-item:hover,
        button:hover,
        .copy-btn:hover,
        .tab-button:hover {
          transform: none;
        }
        
        button:active,
        .copy-btn:active,
        .tab-button:active {
          transform: scale(0.95);
        }
      }
      
      /* High DPI displays */
      @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
        .container::before {
          filter: blur(60px);
        }
        
        .particle {
          filter: blur(0.5px);
        }
      }
      
      /* Reduced motion preferences */
      @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
        
        .particle {
          display: none;
        }
      }
      
      /* Print styles */
      @media print {
        body {
          background: white;
          color: black;
        }
        
        .container {
          box-shadow: none;
          border: 1px solid #ccc;
          background: white;
        }
        
        .particle,
        .result-tabs,
        .copy-btn,
        .pro-badge,
        .map-container {
          display: none !important;
        }
        
        .tab-content {
          display: block !important;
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
        
        <!-- Tab navigation for mobile -->
        <div class="result-tabs">
          <div class="tab-list">
            <button class="tab-button active" data-tab="details">
              <i class="fas fa-info-circle"></i>
              <span>详细信息</span>
            </button>
            <button class="tab-button" data-tab="map">
              <i class="fas fa-map"></i>
              <span>地图位置</span>
            </button>
          </div>
        </div>
        
        <!-- Tab content -->
        <div class="tab-content active" id="details-tab">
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
        </div>
        
        <div class="tab-content" id="map-tab">
          <div class="map-container" id="mapContainer">
            <iframe id="mapFrame" width="100%" height="100%" frameborder="0" style="border:0" allowfullscreen></iframe>
          </div>
        </div>
      </div>
      
      <div class="footer">
        <p>© 2025 GeoTrack | <span class="tooltip" data-tooltip="使用美团开放API提供地理位置信息">IP 溯源系统</span></p>
        <p>请勿将本服务用于侵犯他人隐私、网络攻击、商业爬取等非法用途</p>
        <p>违规使用所导致的一切后果由使用者自行承担</p>
      </div>
    </div>
    
    <script>
        document.addEventListener('DOMContentLoaded', () => {
          // 添加背景粒子效果
          createParticles();
          
          const ipInput = document.getElementById('ipInput');
          const queryBtn = document.getElementById('queryBtn');
          const loading = document.getElementById('loading');
          const error = document.getElementById('error');
          const errorText = document.getElementById('errorText');
          const result = document.getElementById('result');
          const successAnimation = document.getElementById('successAnimation');
          const copyResultBtn = document.getElementById('copyResultBtn');
          
          // Tab functionality
          const tabButtons = document.querySelectorAll('.tab-button');
          const tabContents = document.querySelectorAll('.tab-content');
          
          // 添加IP验证正则表达式
          const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
          
          // Tab switching functionality
          tabButtons.forEach(button => {
            button.addEventListener('click', () => {
              const targetTab = button.getAttribute('data-tab');
              
              // Remove active class from all buttons and contents
              tabButtons.forEach(btn => btn.classList.remove('active'));
              tabContents.forEach(content => content.classList.remove('active'));
              
              // Add active class to clicked button and corresponding content
              button.classList.add('active');
              document.getElementById(\`\${targetTab}-tab\`).classList.add('active');
            });
          });
          
          // 检查 IP 是否为内网地址或保留地址
          function isReservedIP(ip) {
            // 将 IP 地址分割为四个部分
            const octets = ip.split('.').map(Number);
            
            // 内网地址检查
            // 10.0.0.0/8
            if (octets[0] === 10) return true;
            
            // 172.16.0.0/12
            if (octets[0] === 172 && (octets[1] >= 16 && octets[1] <= 31)) return true;
            
            // 192.168.0.0/16
            if (octets[0] === 192 && octets[1] === 168) return true;
            
            // 169.254.0.0/16 (APIPA)
            if (octets[0] === 169 && octets[1] === 254) return true;
            
            // 其他保留地址
            // 127.0.0.0/8 (环回地址)
            if (octets[0] === 127) return true;
            
            // 0.0.0.0/8
            if (octets[0] === 0) return true;
            
            // 100.64.0.0/10 (运营商NAT)
            if (octets[0] === 100 && (octets[1] >= 64 && octets[1] <= 127)) return true;
            
            // 192.0.0.0/24
            if (octets[0] === 192 && octets[1] === 0 && octets[2] === 0) return true;
            
            // 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 (文档和示例)
            if (
              (octets[0] === 192 && octets[1] === 0 && octets[2] === 2) ||
              (octets[0] === 198 && octets[1] === 51 && octets[2] === 100) ||
              (octets[0] === 203 && octets[1] === 0 && octets[2] === 113)
            ) return true;
            
            // 224.0.0.0/4 (多播地址)
            if (octets[0] >= 224 && octets[0] <= 239) return true;
            
            // 240.0.0.0/4 (保留用于将来使用和研究)
            if (octets[0] >= 240) return true;
            
            // 255.255.255.255 (广播地址)
            if (octets[0] === 255 && octets[1] === 255 && octets[2] === 255 && octets[3] === 255) return true;
            
            return false;
          }
          
          // 自动获取用户当前IP
          setTimeout(async () => {
            try {
              showLoading('正在获取您的IP地址...');
              
              const response = await fetch('/api/clientip');
              const data = await response.json();
              
              if (data.ip && data.ip !== '未知IP') {
                ipInput.value = data.ip;
                // 自动查询当前IP
                queryIP(data.ip);
              } else {
                hideLoading();
              }
            } catch (err) {
              console.error('获取客户端IP失败:', err);
              hideLoading();
            }
          }, 500);
          
          // 输入框添加回车事件处理
          ipInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
              handleQuery();
            }
          });
          
          // 查询按钮点击事件
          queryBtn.addEventListener('click', handleQuery);
          
          // 复制结果按钮点击事件
          copyResultBtn.addEventListener('click', copyResults);
          
          function handleQuery() {
            const ip = ipInput.value.trim();
            if (!ip) {
              showError('请输入有效的IP地址');
              return;
            }
            
            // 前端验证IP格式
            if (!ipRegex.test(ip)) {
              showError('无效的IP地址格式，请输入如 123.123.123.123 的IP地址');
              return;
            }
            
            // 前端检查内网IP和保留地址
            if (isReservedIP(ip)) {
              showError('不支持查询内网IP或保留地址');
              return;
            }
            
            queryIP(ip);
          }
          
          async function queryIP(ip) {
            // 显示加载状态
            showLoading('正在查询 IP 地理位置信息...');
            hideError();
            hideResult();
            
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
                showError(data.error);
                return;
              }
              
              // 显示成功动画
              showSuccessAnimation().then(() => {
                // 填充结果
                document.getElementById('resultIP').textContent = data.ip;
                document.getElementById('resultCountry').textContent = data.location.country || '未知';
                document.getElementById('resultProvince').textContent = data.location.province || '未知';
                document.getElementById('resultCity').textContent = data.location.city || '未知';
                document.getElementById('resultDistrict').textContent = data.location.district || '未知';
                document.getElementById('resultCoords').textContent = \`\${data.location.lat}, \${data.location.lng}\`;
                
                // 组合详细地址
                let detailAddress = \`\${data.location.country || ''} \${data.location.province || ''} \${data.location.city || ''} \${data.location.district || ''}\`.trim();
                if (data.location.detail) {
                  detailAddress += \` \${data.location.detail}\`;
                }
                document.getElementById('resultDetail').textContent = detailAddress || '无详细地址信息';
                
                // 更新地图
                updateMap(data.location.lat, data.location.lng);
                
                // 显示结果
                showResult();
              });
              
            } catch (err) {
              showError('查询失败，请稍后重试');
              console.error('查询失败:', err);
            }
          }
          
          function showLoading(message = '正在查询 IP 地理位置信息...') {
            document.querySelector('.loading-text').textContent = message;
            loading.style.display = 'block';
            // 禁用按钮和输入框
            queryBtn.disabled = true;
            ipInput.disabled = true;
            // 添加加载状态样式
            queryBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>&nbsp; 查询中...';
          }
          
          function hideLoading() {
            loading.style.display = 'none';
            // 启用按钮和输入框
            queryBtn.disabled = false;
            ipInput.disabled = false;
            // 恢复按钮文本
            queryBtn.innerHTML = '<i class="fas fa-search"></i>&nbsp; 精准定位';
          }
          
          function showError(message) {
            errorText.textContent = message;
            error.style.display = 'block';
            hideLoading();
            
            // 添加抖动效果
            ipInput.classList.add('shake');
            setTimeout(() => ipInput.classList.remove('shake'), 500);
          }
          
          function hideError() {
            error.style.display = 'none';
          }
          
          function showResult() {
            result.style.display = 'block';
            
            // On mobile, ensure we're on the details tab initially
            if (window.innerWidth <= 479) {
              tabButtons.forEach(btn => btn.classList.remove('active'));
              tabContents.forEach(content => content.classList.remove('active'));
              
              const detailsTab = document.querySelector('[data-tab="details"]');
              const detailsContent = document.getElementById('details-tab');
              
              if (detailsTab && detailsContent) {
                detailsTab.classList.add('active');
                detailsContent.classList.add('active');
              }
            }
            
            // 为每个结果项添加渐入动画
            const items = document.querySelectorAll('.result-item');
            items.forEach((item, index) => {
              item.style.animation = \`fadeIn 0.5s ease \${index * 0.1}s both\`;
            });
          }
          
          function hideResult() {
            result.style.display = 'none';
          }
          
          function showSuccessAnimation() {
            return new Promise(resolve => {
              successAnimation.style.display = 'flex';
              hideLoading();
              
              // 1.5秒后隐藏成功动画并显示结果
              setTimeout(() => {
                successAnimation.style.display = 'none';
                resolve();
              }, 1500);
            });
          }
        
        // WGS-84 转 GCJ-02（用于百度地图，处理坐标偏移）
        function wgs84ToGcj02(lng, lat) {
          const a = 6378245.0;
          const ee = 0.00669342162296594323;
          
          if (outOfChina(lng, lat)) {
            return { lng: lng, lat: lat };
          }
          
          let dLat = transformLat(lng - 105.0, lat - 35.0);
          let dLng = transformLng(lng - 105.0, lat - 35.0);
          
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
        
        function outOfChina(lng, lat) {
          if (lng < 72.004 || lng > 137.8347) {
            return true;
          }
          if (lat < 0.8293 || lat > 55.8271) {
            return true;
          }
          return false;
        }
        
        function transformLat(x, y) {
          let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
          ret += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0;
          ret += (20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin(y / 3.0 * Math.PI)) * 2.0 / 3.0;
          ret += (160.0 * Math.sin(y / 12.0 * Math.PI) + 320 * Math.sin(y * Math.PI / 30.0)) * 2.0 / 3.0;
          return ret;
        }
        
        function transformLng(x, y) {
          let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
          ret += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0;
          ret += (20.0 * Math.sin(x * Math.PI) + 40.0 * Math.sin(x / 3.0 * Math.PI)) * 2.0 / 3.0;
          ret += (150.0 * Math.sin(x / 12.0 * Math.PI) + 300.0 * Math.sin(x / 30.0 * Math.PI)) * 2.0 / 3.0;
          return ret;
        }
        
        function updateMap(lat, lng) {
          const mapFrame = document.getElementById('mapFrame');
          
          // 转换坐标系（WGS-84 转 GCJ-02）
          const { lat: gcjLat, lng: gcjLng } = wgs84ToGcj02(parseFloat(lng), parseFloat(lat));
          
          // 使用百度地图API
          const ak = 'nSxiPohfziUaCuONe4ViUP2N'; // 百度地图API密钥，请替换为您自己的密钥
          mapFrame.src = \`https://api.map.baidu.com/marker?location=\${gcjLat},\${gcjLng}&title=IP位置&content=IP位置&output=html&coord_type=gcj02&zoom=13&ak=\${ak}\`;
        }
        
        function copyResults() {
          // 构建要复制的文本
          const ip = document.getElementById('resultIP').textContent;
          const country = document.getElementById('resultCountry').textContent;
          const province = document.getElementById('resultProvince').textContent;
          const city = document.getElementById('resultCity').textContent;
          const district = document.getElementById('resultDistrict').textContent;
          const coords = document.getElementById('resultCoords').textContent;
          const detail = document.getElementById('resultDetail').textContent;
          
          const copyText = \`
          IP地址: \${ip}
  国家: \${country}
  省份: \${province}
  城市: \${city}
  区县: \${district}
  经纬度: \${coords}
  详细地址: \${detail}
         \`.trim();
          
          // 复制到剪贴板
          navigator.clipboard.writeText(copyText).then(() => {
            // 显示复制成功提示
            const alert = document.createElement('div');
            alert.className = 'copy-alert';
            alert.innerHTML = '<i class="fas fa-check-circle"></i><span>复制成功</span>';
            document.body.appendChild(alert);
            
            // 2秒后自动移除提示
            setTimeout(() => {
              if (alert && alert.parentElement) {
                document.body.removeChild(alert);
              }
            }, 2000);
            
            // 更新按钮文本
            copyResultBtn.innerHTML = '<i class="fas fa-check"></i><span>已复制</span>';
            
            // 1.5秒后恢复按钮文本
            setTimeout(() => {
              copyResultBtn.innerHTML = '<i class="fas fa-copy"></i><span>复制结果</span>';
            }, 1500);
          }).catch(err => {
            console.error('复制失败:', err);
          });
        }
        
          // 创建背景粒子效果
          function createParticles() {
            // Reduce particle count on mobile for performance
            const count = window.innerWidth <= 768 ? 5 : 10;
            const container = document.body;
            
            for (let i = 0; i < count; i++) {
              const size = Math.random() * 150 + 50;
              const particle = document.createElement('div');
              particle.className = 'particle';
              
              // 随机位置
              const x = Math.random() * 100;
              const y = Math.random() * 100;
              
              // 随机大小
              particle.style.width = \`\${size}px\`;
              particle.style.height = \`\${size}px\`;
              
              // 位置和z-index
              particle.style.left = \`\${x}%\`;
              particle.style.top = \`\${y}%\`;
              
              // 随机动画延迟
              particle.style.animationDelay = \`\${Math.random() * 5}s\`;
              
              // 透明度
              particle.style.opacity = (Math.random() * 0.3).toFixed(2);
              
              container.appendChild(particle);
            }
          }
          
          // 添加输入动画
          ipInput.addEventListener('focus', () => {
            ipInput.classList.add('input-active');
          });
          
          ipInput.addEventListener('blur', () => {
            ipInput.classList.remove('input-active');
          });
          
          // 添加自动检测暗黑模式
          const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
          if (prefersDarkScheme.matches) {
            document.documentElement.setAttribute('data-theme', 'dark');
          } else {
            document.documentElement.setAttribute('data-theme', 'light');
          }
          
          // Handle window resize for responsive behavior
          let resizeTimeout;
          window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
              // Re-evaluate responsive behavior on resize
              if (window.innerWidth > 479) {
                // On desktop, show both tabs content
                tabContents.forEach(content => content.classList.add('active'));
                if (tabButtons.length > 0) {
                  tabButtons.forEach(btn => btn.classList.remove('active'));
                }
              }
            }, 250);
          });
          
          // Add touch-friendly scrolling for mobile
          if ('ontouchstart' in window) {
            document.body.style.webkitOverflowScrolling = 'touch';
          }
        });
    </script>
  </body>
  </html>
    `;
  }
  __name(getHtmlContent, "getHtmlContent");
})();
//# sourceMappingURL=worker.js.map
