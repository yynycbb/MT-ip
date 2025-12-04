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
    <title>GeoTrack Pro - 专业IP地理位置查询系统</title>
    <meta name="description" content="精准的IP地理位置查询服务，提供详细的IP归属地信息、经纬度坐标和地图定位">
    <meta name="keywords" content="IP查询,地理位置,IP定位,网络工具,GeoTrack">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+SC:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
      /* CSS Custom Properties for Theming */
      :root {
        /* Light Theme Colors */
        --bg-primary: #ffffff;
        --bg-secondary: #f8fafc;
        --bg-tertiary: #f1f5f9;
        --text-primary: #0f172a;
        --text-secondary: #475569;
        --text-tertiary: #64748b;
        --text-inverse: #ffffff;
        --border-color: #e2e8f0;
        --border-color-subtle: #f1f5f9;
        
        /* Brand Colors */
        --primary-50: #eff6ff;
        --primary-100: #dbeafe;
        --primary-200: #bfdbfe;
        --primary-300: #93c5fd;
        --primary-400: #60a5fa;
        --primary-500: #3b82f6;
        --primary-600: #2563eb;
        --primary-700: #1d4ed8;
        --primary-800: #1e40af;
        --primary-900: #1e3a8a;
        
        --accent-50: #fdf2f8;
        --accent-100: #fce7f3;
        --accent-200: #fbcfe8;
        --accent-300: #f9a8d4;
        --accent-400: #f472b6;
        --accent-500: #ec4899;
        --accent-600: #db2777;
        --accent-700: #be185d;
        --accent-800: #9d174d;
        --accent-900: #831843;
        
        --success-50: #f0fdf4;
        --success-100: #dcfce7;
        --success-200: #bbf7d0;
        --success-300: #86efac;
        --success-400: #4ade80;
        --success-500: #22c55e;
        --success-600: #16a34a;
        --success-700: #15803d;
        --success-800: #166534;
        --success-900: #14532d;
        
        --error-50: #fef2f2;
        --error-100: #fee2e2;
        --error-200: #fecaca;
        --error-300: #fca5a5;
        --error-400: #f87171;
        --error-500: #ef4444;
        --error-600: #dc2626;
        --error-700: #b91c1c;
        --error-800: #991b1b;
        --error-900: #7f1d1d;
        
        /* Glassmorphism */
        --glass-bg: rgba(255, 255, 255, 0.8);
        --glass-border: rgba(255, 255, 255, 0.18);
        --glass-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
        --glass-backdrop: blur(20px);
        
        /* Gradients */
        --gradient-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        --gradient-accent: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        --gradient-hero: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
        --gradient-text: linear-gradient(135deg, var(--primary-600), var(--accent-600));
        --gradient-glass: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
        
        /* Typography */
        --font-sans: 'Inter', 'Noto Sans SC', system-ui, -apple-system, sans-serif;
        --font-mono: 'JetBrains Mono', 'SF Mono', Monaco, 'Cascadia Code', monospace;
        
        /* Spacing */
        --space-xs: 0.25rem;
        --space-sm: 0.5rem;
        --space-md: 1rem;
        --space-lg: 1.5rem;
        --space-xl: 2rem;
        --space-2xl: 3rem;
        --space-3xl: 4rem;
        --space-4xl: 6rem;
        
        /* Border Radius */
        --radius-sm: 0.25rem;
        --radius-md: 0.5rem;
        --radius-lg: 0.75rem;
        --radius-xl: 1rem;
        --radius-2xl: 1.5rem;
        --radius-3xl: 2rem;
        --radius-full: 9999px;
        
        /* Shadows */
        --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
        --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
        --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
        --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1);
        --shadow-2xl: 0 25px 50px rgba(0, 0, 0, 0.15);
        --shadow-glow: 0 0 20px rgba(99, 102, 241, 0.3);
        --shadow-glow-accent: 0 0 20px rgba(236, 72, 153, 0.3);
        
        /* Transitions */
        --transition-fast: 150ms ease;
        --transition-normal: 300ms ease;
        --transition-slow: 500ms ease;
        --transition-bounce: 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        
        /* Z-index */
        --z-dropdown: 1000;
        --z-sticky: 1020;
        --z-fixed: 1030;
        --z-modal-backdrop: 1040;
        --z-modal: 1050;
        --z-popover: 1060;
        --z-tooltip: 1070;
        --z-toast: 1080;
      }

      /* Dark Theme */
      [data-theme="dark"] {
        --bg-primary: #0f172a;
        --bg-secondary: #1e293b;
        --bg-tertiary: #334155;
        --text-primary: #f8fafc;
        --text-secondary: #cbd5e1;
        --text-tertiary: #94a3b8;
        --text-inverse: #0f172a;
        --border-color: #334155;
        --border-color-subtle: #1e293b;
        
        --glass-bg: rgba(15, 23, 42, 0.8);
        --glass-border: rgba(255, 255, 255, 0.1);
        --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        --gradient-glass: linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02));
      }

      /* Base Styles */
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      html {
        scroll-behavior: smooth;
        font-size: 16px;
      }

      body {
        font-family: var(--font-sans);
        background: var(--bg-primary);
        color: var(--text-primary);
        line-height: 1.6;
        min-height: 100vh;
        overflow-x: hidden;
        transition: background-color var(--transition-normal), color var(--transition-normal);
      }

      /* Background Effects */
      .background-effects {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
        overflow: hidden;
      }

      .gradient-orb {
        position: absolute;
        border-radius: 50%;
        filter: blur(80px);
        opacity: 0.5;
        animation: float 20s infinite ease-in-out;
      }

      .gradient-orb-1 {
        width: 600px;
        height: 600px;
        background: var(--gradient-primary);
        top: -200px;
        left: -200px;
        animation-delay: 0s;
      }

      .gradient-orb-2 {
        width: 500px;
        height: 500px;
        background: var(--gradient-accent);
        bottom: -150px;
        right: -150px;
        animation-delay: 5s;
      }

      .gradient-orb-3 {
        width: 400px;
        height: 400px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        animation-delay: 10s;
      }

      @keyframes float {
        0%, 100% { transform: translate(0, 0) scale(1); }
        25% { transform: translate(30px, -50px) scale(1.05); }
        50% { transform: translate(-20px, 30px) scale(0.95); }
        75% { transform: translate(40px, 20px) scale(1.02); }
      }

      /* Layout Container */
      .page-container {
        min-height: 100vh;
        display: grid;
        grid-template-rows: auto 1fr auto;
        position: relative;
      }

      /* Header Navigation */
      header {
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border-bottom: 1px solid var(--glass-border);
        position: sticky;
        top: 0;
        z-index: var(--z-sticky);
        transition: all var(--transition-normal);
      }

      nav {
        max-width: 1400px;
        margin: 0 auto;
        padding: var(--space-md) var(--space-xl);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text-primary);
        text-decoration: none;
        transition: transform var(--transition-fast);
      }

      .logo:hover {
        transform: scale(1.05);
      }

      .logo-icon {
        width: 40px;
        height: 40px;
        background: var(--gradient-primary);
        border-radius: var(--radius-lg);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .nav-actions {
        display: flex;
        align-items: center;
        gap: var(--space-md);
      }

      .theme-toggle {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-full);
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all var(--transition-normal);
        color: var(--text-primary);
      }

      .theme-toggle:hover {
        background: var(--bg-tertiary);
        transform: rotate(180deg);
      }

      /* Hero Section */
      .hero {
        padding: var(--space-4xl) var(--space-xl);
        text-align: center;
        position: relative;
        overflow: hidden;
      }

      .hero::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: var(--gradient-glass);
        pointer-events: none;
      }

      .hero-content {
        max-width: 900px;
        margin: 0 auto;
        position: relative;
        z-index: 1;
      }

      .hero-badge {
        display: inline-flex;
        align-items: center;
        gap: var(--space-sm);
        background: var(--gradient-primary);
        color: var(--text-inverse);
        padding: var(--space-sm) var(--space-lg);
        border-radius: var(--radius-full);
        font-size: 0.875rem;
        font-weight: 600;
        margin-bottom: var(--space-xl);
        box-shadow: var(--shadow-lg);
        animation: slideInDown 0.8s ease-out;
      }

      .hero-title {
        font-size: clamp(2.5rem, 5vw, 4rem);
        font-weight: 800;
        line-height: 1.1;
        margin-bottom: var(--space-xl);
        background: var(--gradient-text);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        animation: fadeInUp 0.8s ease-out 0.2s both;
      }

      .hero-subtitle {
        font-size: clamp(1.125rem, 2vw, 1.5rem);
        color: var(--text-secondary);
        margin-bottom: var(--space-2xl);
        font-weight: 400;
        animation: fadeInUp 0.8s ease-out 0.4s both;
      }

      /* Search Section */
      .search-section {
        padding: 0 var(--space-xl) var(--space-4xl);
        position: relative;
      }

      .search-card {
        max-width: 700px;
        margin: 0 auto;
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-3xl);
        padding: var(--space-2xl);
        box-shadow: var(--glass-shadow);
        position: relative;
        overflow: hidden;
        animation: fadeInUp 0.8s ease-out 0.6s both;
      }

      .search-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: var(--gradient-primary);
      }

      .search-form {
        display: flex;
        flex-direction: column;
        gap: var(--space-lg);
      }

      .input-group {
        position: relative;
        display: flex;
        align-items: stretch;
        border-radius: var(--radius-xl);
        overflow: hidden;
        background: var(--bg-secondary);
        border: 2px solid transparent;
        transition: all var(--transition-normal);
      }

      .input-group:focus-within {
        border-color: var(--primary-500);
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      .input-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 var(--space-lg);
        color: var(--text-tertiary);
      }

      .search-input {
        flex: 1;
        background: transparent;
        border: none;
        padding: var(--space-lg) var(--space-md);
        font-size: 1.125rem;
        font-family: var(--font-sans);
        color: var(--text-primary);
        outline: none;
      }

      .search-input::placeholder {
        color: var(--text-tertiary);
      }

      .search-button {
        background: var(--gradient-primary);
        color: var(--text-inverse);
        border: none;
        padding: var(--space-lg) var(--space-xl);
        font-size: 1.125rem;
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition-normal);
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        white-space: nowrap;
      }

      .search-button:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-lg);
      }

      .search-button:active {
        transform: translateY(0);
      }

      .search-button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none;
      }

      /* Trust Indicators */
      .trust-section {
        padding: var(--space-4xl) var(--space-xl);
        background: var(--bg-secondary);
      }

      .trust-container {
        max-width: 1200px;
        margin: 0 auto;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: var(--space-xl);
      }

      .trust-item {
        text-align: center;
        padding: var(--space-xl);
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-xl);
        transition: all var(--transition-normal);
      }

      .trust-item:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-xl);
      }

      .trust-icon {
        width: 60px;
        height: 60px;
        background: var(--gradient-primary);
        border-radius: var(--radius-full);
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto var(--space-lg);
        color: var(--text-inverse);
      }

      .trust-number {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: var(--space-sm);
      }

      .trust-label {
        color: var(--text-secondary);
        font-size: 0.875rem;
        font-weight: 500;
      }

      /* Features Section */
      .features-section {
        padding: var(--space-4xl) var(--space-xl);
      }

      .features-container {
        max-width: 1200px;
        margin: 0 auto;
      }

      .section-header {
        text-align: center;
        margin-bottom: var(--space-3xl);
      }

      .section-title {
        font-size: clamp(2rem, 4vw, 3rem);
        font-weight: 700;
        margin-bottom: var(--space-lg);
        background: var(--gradient-text);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .section-subtitle {
        font-size: 1.25rem;
        color: var(--text-secondary);
        max-width: 600px;
        margin: 0 auto;
      }

      .features-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: var(--space-xl);
      }

      .feature-card {
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-xl);
        padding: var(--space-2xl);
        transition: all var(--transition-normal);
        position: relative;
        overflow: hidden;
      }

      .feature-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: var(--gradient-primary);
        transform: scaleX(0);
        transform-origin: left;
        transition: transform var(--transition-normal);
      }

      .feature-card:hover::before {
        transform: scaleX(1);
      }

      .feature-card:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-xl);
      }

      .feature-icon {
        width: 50px;
        height: 50px;
        background: var(--gradient-accent);
        border-radius: var(--radius-lg);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: var(--space-lg);
        color: var(--text-inverse);
      }

      .feature-title {
        font-size: 1.25rem;
        font-weight: 600;
        margin-bottom: var(--space-md);
        color: var(--text-primary);
      }

      .feature-description {
        color: var(--text-secondary);
        line-height: 1.6;
      }

      /* Results Section */
      .results-section {
        padding: var(--space-4xl) var(--space-xl);
        background: var(--bg-secondary);
        display: none;
      }

      .results-section.active {
        display: block;
        animation: fadeIn 0.8s ease-out;
      }

      .results-container {
        max-width: 1400px;
        margin: 0 auto;
      }

      .results-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-2xl);
        margin-bottom: var(--space-2xl);
      }

      .results-info {
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-xl);
        padding: var(--space-2xl);
      }

      .results-map {
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-xl);
        padding: var(--space-lg);
        height: 500px;
        display: flex;
        flex-direction: column;
      }

      .map-frame {
        flex: 1;
        border-radius: var(--radius-lg);
        overflow: hidden;
        border: none;
        width: 100%;
      }

      .info-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: var(--space-lg);
        margin-bottom: var(--space-xl);
      }

      .info-item {
        padding: var(--space-lg);
        background: var(--bg-tertiary);
        border-radius: var(--radius-lg);
        transition: all var(--transition-normal);
      }

      .info-item:hover {
        background: var(--bg-secondary);
        transform: translateX(5px);
      }

      .info-label {
        font-size: 0.875rem;
        color: var(--text-tertiary);
        margin-bottom: var(--space-sm);
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: var(--space-sm);
      }

      .info-value {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--text-primary);
        word-break: break-word;
      }

      .info-value.highlight {
        background: var(--gradient-text);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .address-box {
        background: linear-gradient(135deg, var(--success-50), var(--success-100));
        border-left: 4px solid var(--success-500);
        border-radius: var(--radius-lg);
        padding: var(--space-xl);
        margin-bottom: var(--space-xl);
      }

      [data-theme="dark"] .address-box {
        background: linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05));
      }

      .address-title {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--success-700);
        margin-bottom: var(--space-md);
        display: flex;
        align-items: center;
        gap: var(--space-sm);
      }

      [data-theme="dark"] .address-title {
        color: var(--success-400);
      }

      .address-content {
        color: var(--text-primary);
        line-height: 1.6;
      }

      .action-buttons {
        display: flex;
        gap: var(--space-lg);
        flex-wrap: wrap;
      }

      .action-button {
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border: 1px solid var(--glass-border);
        color: var(--text-primary);
        padding: var(--space-md) var(--space-lg);
        border-radius: var(--radius-lg);
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-normal);
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        text-decoration: none;
      }

      .action-button:hover {
        background: var(--bg-tertiary);
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }

      /* Loading and States */
      .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: var(--z-modal);
      }

      .loading-overlay.active {
        display: flex;
      }

      .loading-content {
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-xl);
        padding: var(--space-2xl);
        text-align: center;
        min-width: 300px;
      }

      .loading-spinner {
        width: 50px;
        height: 50px;
        border: 3px solid var(--border-color);
        border-top: 3px solid var(--primary-500);
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto var(--space-lg);
      }

      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .error-message {
        background: var(--error-50);
        border: 1px solid var(--error-200);
        border-left: 4px solid var(--error-500);
        border-radius: var(--radius-lg);
        padding: var(--space-lg);
        margin: var(--space-lg) 0;
        display: none;
        align-items: center;
        gap: var(--space-md);
      }

      [data-theme="dark"] .error-message {
        background: rgba(239, 68, 68, 0.1);
        border-color: rgba(239, 68, 68, 0.2);
      }

      .error-message.active {
        display: flex;
      }

      .error-icon {
        color: var(--error-500);
        flex-shrink: 0;
      }

      .error-text {
        color: var(--error-700);
        flex: 1;
      }

      [data-theme="dark"] .error-text {
        color: var(--error-300);
      }

      /* Success Animation */
      .success-animation {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: var(--z-modal);
        display: none;
      }

      .success-animation.active {
        display: block;
        animation: successPop 0.6s ease-out;
      }

      @keyframes successPop {
        0% { transform: translate(-50%, -50%) scale(0); }
        50% { transform: translate(-50%, -50%) scale(1.1); }
        100% { transform: translate(-50%, -50%) scale(1); }
      }

      .success-circle {
        width: 80px;
        height: 80px;
        background: var(--success-500);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: var(--shadow-glow);
      }

      /* Footer */
      footer {
        background: var(--glass-bg);
        backdrop-filter: var(--glass-backdrop);
        -webkit-backdrop-filter: var(--glass-backdrop);
        border-top: 1px solid var(--glass-border);
        padding: var(--space-2xl) var(--space-xl);
        text-align: center;
      }

      .footer-content {
        max-width: 1200px;
        margin: 0 auto;
      }

      .footer-links {
        display: flex;
        justify-content: center;
        gap: var(--space-xl);
        margin-bottom: var(--space-lg);
        flex-wrap: wrap;
      }

      .footer-link {
        color: var(--text-secondary);
        text-decoration: none;
        transition: color var(--transition-normal);
        font-weight: 500;
      }

      .footer-link:hover {
        color: var(--primary-600);
      }

      .footer-text {
        color: var(--text-tertiary);
        font-size: 0.875rem;
        line-height: 1.6;
      }

      /* Animations */
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes slideInDown {
        from { opacity: 0; transform: translateY(-30px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes slideInRight {
        from { opacity: 0; transform: translateX(30px); }
        to { opacity: 1; transform: translateX(0); }
      }

      /* Responsive Design */
      @media (max-width: 768px) {
        :root {
          font-size: 14px;
        }

        nav {
          padding: var(--space-md);
        }

        .hero {
          padding: var(--space-2xl) var(--space-md);
        }

        .search-section {
          padding: 0 var(--space-md) var(--space-2xl);
        }

        .search-card {
          padding: var(--space-lg);
        }

        .input-group {
          flex-direction: column;
        }

        .search-button {
          width: 100%;
          justify-content: center;
        }

        .trust-section,
        .features-section,
        .results-section {
          padding: var(--space-2xl) var(--space-md);
        }

        .results-grid {
          grid-template-columns: 1fr;
        }

        .info-grid {
          grid-template-columns: 1fr;
        }

        .action-buttons {
          flex-direction: column;
        }

        .action-button {
          width: 100%;
          justify-content: center;
        }

        .footer-links {
          flex-direction: column;
          gap: var(--space-md);
        }
      }

      @media (max-width: 480px) {
        .hero-title {
          font-size: 2rem;
        }

        .hero-subtitle {
          font-size: 1rem;
        }

        .trust-container {
          grid-template-columns: 1fr;
        }

        .features-grid {
          grid-template-columns: 1fr;
        }
      }

      /* Accessibility */
      @media (prefers-reduced-motion: reduce) {
        * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }

      /* Focus Styles */
      *:focus-visible {
        outline: 2px solid var(--primary-500);
        outline-offset: 2px;
      }

      /* High Contrast Mode */
      @media (prefers-contrast: high) {
        :root {
          --border-color: #000000;
          --text-primary: #000000;
          --text-secondary: #333333;
        }

        [data-theme="dark"] {
          --border-color: #ffffff;
          --text-primary: #ffffff;
          --text-secondary: #cccccc;
        }
      }

      /* Print Styles */
      @media print {
        .background-effects,
        .loading-overlay,
        .success-animation {
          display: none !important;
        }

        body {
          background: white !important;
          color: black !important;
        }

        .glass-bg {
          background: white !important;
          backdrop-filter: none !important;
        }
      }
  
      </style>
      </head>
      <body>
      <!-- Background Effects -->
      <div class="background-effects">
        <div class="gradient-orb gradient-orb-1"></div>
        <div class="gradient-orb gradient-orb-2"></div>
        <div class="gradient-orb gradient-orb-3"></div>
      </div>

      <div class="page-container">
        <!-- Header Navigation -->
        <header>
          <nav>
            <a href="#" class="logo">
              <div class="logo-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M2 12h20"/>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
              </div>
              <span>GeoTrack Pro</span>
            </a>
            <div class="nav-actions">
              <button class="theme-toggle" id="themeToggle" aria-label="Toggle theme">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/>
                  <line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/>
                  <line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              </button>
            </div>
          </nav>
        </header>

        <!-- Main Content -->
        <main>
          <!-- Hero Section -->
          <section class="hero">
            <div class="hero-content">
              <div class="hero-badge">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span>专业级IP地理位置查询服务</span>
              </div>
              <h1 class="hero-title">精准定位全球IP地址</h1>
              <p class="hero-subtitle">提供详细的地理位置信息、经纬度坐标和实时地图定位，支持批量查询和API接入</p>
            </div>
          </section>

          <!-- Search Section -->
          <section class="search-section">
            <div class="search-card">
              <form class="search-form" id="searchForm">
                <div class="input-group">
                  <div class="input-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="ipInput"
                    class="search-input"
                    placeholder="输入IP地址，例如: 8.8.8.8"
                    autocomplete="off"
                    spellcheck="false"
                    aria-label="IP地址输入"
                    required
                  >
                  <button type="submit" class="search-button" id="searchButton">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                    <span>精准定位</span>
                  </button>
                </div>
              </form>
            </div>
          </section>

          <!-- Trust Indicators -->
          <section class="trust-section">
            <div class="trust-container">
              <div class="trust-item">
                <div class="trust-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <div class="trust-number">99.9%</div>
                <div class="trust-label">查询准确率</div>
              </div>
              <div class="trust-item">
                <div class="trust-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <div class="trust-number">10M+</div>
                <div class="trust-label">每日查询量</div>
              </div>
              <div class="trust-item">
                <div class="trust-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                    <line x1="8" y1="21" x2="16" y2="21"/>
                    <line x1="12" y1="17" x2="12" y2="21"/>
                  </svg>
                </div>
                <div class="trust-number">234</div>
                <div class="trust-label">支持国家地区</div>
              </div>
              <div class="trust-item">
                <div class="trust-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                  </svg>
                </div>
                <div class="trust-number">&lt;100ms</div>
                <div class="trust-label">平均响应时间</div>
              </div>
            </div>
          </section>

          <!-- Features Section -->
          <section class="features-section">
            <div class="features-container">
              <div class="section-header">
                <h2 class="section-title">强大功能特性</h2>
                <p class="section-subtitle">为企业级应用提供全面的IP地理位置解决方案</p>
              </div>
              <div class="features-grid">
                <div class="feature-card">
                  <div class="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"/>
                    </svg>
                  </div>
                  <h3 class="feature-title">精准定位</h3>
                  <p class="feature-description">基于多源数据融合，提供精确到城市级别的IP地理位置信息，准确率高达99.9%</p>
                </div>
                <div class="feature-card">
                  <div class="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                    </svg>
                  </div>
                  <h3 class="feature-title">全球覆盖</h3>
                  <p class="feature-description">支持全球234个国家和地区的IP查询，实时更新数据库，确保信息的时效性</p>
                </div>
                <div class="feature-card">
                  <div class="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </div>
                  <h3 class="feature-title">实时更新</h3>
                  <p class="feature-description">数据库每小时更新，确保IP分配信息的准确性和时效性，支持最新IPv6地址</p>
                </div>
                <div class="feature-card">
                  <div class="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="11" width="18" height="10" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </div>
                  <h3 class="feature-title">安全可靠</h3>
                  <p class="feature-description">采用企业级安全标准，数据传输全程加密，保护用户隐私和查询安全</p>
                </div>
                <div class="feature-card">
                  <div class="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                    </svg>
                  </div>
                  <h3 class="feature-title">极速响应</h3>
                  <p class="feature-description">分布式架构设计，全球CDN加速，平均响应时间小于100毫秒</p>
                </div>
                <div class="feature-card">
                  <div class="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                      <polyline points="10 9 9 9 8 9"/>
                    </svg>
                  </div>
                  <h3 class="feature-title">API接口</h3>
                  <p class="feature-description">提供RESTful API接口，支持JSON/XML格式，轻松集成到现有系统</p>
                </div>
              </div>
            </div>
          </section>

          <!-- Results Section -->
          <section class="results-section" id="resultsSection">
            <div class="results-container">
              <div class="section-header">
                <h2 class="section-title">查询结果</h2>
                <p class="section-subtitle">IP地址的详细地理位置信息</p>
              </div>
              <div class="results-grid">
                <div class="results-info">
                  <div class="info-grid">
                    <div class="info-item">
                      <div class="info-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                          <line x1="9" y1="9" x2="15" y2="9"/>
                          <line x1="9" y1="15" x2="15" y2="15"/>
                        </svg>
                        <span>IP 地址</span>
                      </div>
                      <div class="info-value highlight" id="resultIP">-</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="2" y1="12" x2="22" y2="12"/>
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                        </svg>
                        <span>国家</span>
                      </div>
                      <div class="info-value" id="resultCountry">-</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <span>省份</span>
                      </div>
                      <div class="info-value" id="resultProvince">-</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                        </svg>
                        <span>城市</span>
                      </div>
                      <div class="info-value" id="resultCity">-</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M3 21h18"/>
                          <path d="M5 21V7l8-4v18"/>
                          <path d="M19 21V11l-6-4"/>
                        </svg>
                        <span>区县</span>
                      </div>
                      <div class="info-value" id="resultDistrict">-</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <line x1="2" y1="2" x2="22" y2="22"/>
                          <path d="M12 12v-1"/>
                        </svg>
                        <span>经纬度</span>
                      </div>
                      <div class="info-value" id="resultCoords">-</div>
                    </div>
                  </div>

                  <div class="address-box">
                    <div class="address-title">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                      <span>详细地址</span>
                    </div>
                    <div class="address-content" id="resultDetail">
                      暂无详细地址信息
                    </div>
                  </div>

                  <div class="action-buttons">
                    <button class="action-button" id="copyButton">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                      <span>复制结果</span>
                    </button>
                    <button class="action-button" id="newSearchButton">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="23 4 23 10 17 10"/>
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                      </svg>
                      <span>重新查询</span>
                    </button>
                  </div>
                </div>

                <div class="results-map">
                  <iframe id="mapFrame" class="map-frame" allowfullscreen></iframe>
                </div>
              </div>
            </div>
          </section>
        </main>

        <!-- Footer -->
        <footer>
          <div class="footer-content">
            <div class="footer-links">
              <a href="#" class="footer-link">API文档</a>
              <a href="#" class="footer-link">使用条款</a>
              <a href="#" class="footer-link">隐私政策</a>
              <a href="#" class="footer-link">联系我们</a>
            </div>
            <div class="footer-text">
              <p>© 2025 GeoTrack Pro | 专业IP地理位置查询系统</p>
              <p>请勿将本服务用于侵犯他人隐私、网络攻击、商业爬取等非法用途</p>
              <p>违规使用所导致的一切后果由使用者自行承担</p>
            </div>
          </div>
        </footer>
      </div>

      <!-- Loading Overlay -->
      <div class="loading-overlay" id="loadingOverlay">
        <div class="loading-content">
          <div class="loading-spinner"></div>
          <p>正在查询IP地理位置信息...</p>
        </div>
      </div>

      <!-- Error Message -->
      <div class="error-message" id="errorMessage">
        <div class="error-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="error-text" id="errorText">查询失败，请稍后重试</div>
      </div>

      <!-- Success Animation -->
      <div class="success-animation" id="successAnimation">
        <div class="success-circle">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
      </div>

    <script>
      document.addEventListener('DOMContentLoaded', () => {
        // Theme Management
        const themeToggle = document.getElementById('themeToggle');
        const htmlElement = document.documentElement;
        
        // Initialize theme
        const savedTheme = localStorage.getItem('theme') || 
          (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        htmlElement.setAttribute('data-theme', savedTheme);
        
        // Theme toggle functionality
        themeToggle.addEventListener('click', () => {
          const currentTheme = htmlElement.getAttribute('data-theme');
          const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
          
          htmlElement.setAttribute('data-theme', newTheme);
          localStorage.setItem('theme', newTheme);
          
          // Update icon
          themeToggle.innerHTML = newTheme === 'dark' ? 
            \`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>\` :
            \`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>\`;
        });

        // DOM Elements
        const searchForm = document.getElementById('searchForm');
        const ipInput = document.getElementById('ipInput');
        const searchButton = document.getElementById('searchButton');
        const loadingOverlay = document.getElementById('loadingOverlay');
        const errorMessage = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        const resultsSection = document.getElementById('resultsSection');
        const successAnimation = document.getElementById('successAnimation');
        const copyButton = document.getElementById('copyButton');
        const newSearchButton = document.getElementById('newSearchButton');
        
        // IP validation regex
        const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        
        // Check if IP is reserved
        function isReservedIP(ip) {
          const octets = ip.split('.').map(Number);
          
          // Private ranges
          if (octets[0] === 10) return true;
          if (octets[0] === 172 && (octets[1] >= 16 && octets[1] <= 31)) return true;
          if (octets[0] === 192 && octets[1] === 168) return true;
          
          // Other reserved ranges
          if (octets[0] === 127) return true; // Loopback
          if (octets[0] === 169 && octets[1] === 254) return true; // APIPA
          if (octets[0] === 0) return true; // This network
          if (octets[0] >= 224 && octets[0] <= 239) return true; // Multicast
          if (octets[0] >= 240) return true; // Reserved
          
          return false;
        }
        
        // Auto-get user's current IP
        setTimeout(async () => {
          try {
            showLoading('正在获取您的IP地址...');
            
            const response = await fetch('/api/clientip');
            const data = await response.json();
            
            if (data.ip && data.ip !== '未知IP') {
              ipInput.value = data.ip;
              // Auto-query current IP
              await queryIP(data.ip);
            } else {
              hideLoading();
            }
          } catch (err) {
            console.error('获取客户端IP失败:', err);
            hideLoading();
          }
        }, 500);
        
        // Event Listeners
        searchForm.addEventListener('submit', (e) => {
          e.preventDefault();
          handleQuery();
        });
        
        copyButton.addEventListener('click', copyResults);
        newSearchButton.addEventListener('click', () => {
          resultsSection.classList.remove('active');
          ipInput.value = '';
          ipInput.focus();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        
        // Handle query
        async function handleQuery() {
          const ip = ipInput.value.trim();
          if (!ip) {
            showError('请输入有效的IP地址');
            return;
          }
          
          if (!ipRegex.test(ip)) {
            showError('无效的IP地址格式，请输入如 8.8.8.8 的IP地址');
            return;
          }
          
          if (isReservedIP(ip)) {
            showError('不支持查询内网IP或保留地址');
            return;
          }
          
          await queryIP(ip);
        }
        
        // Query IP function
        async function queryIP(ip) {
          showLoading('正在查询 IP 地理位置信息...');
          hideError();
          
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
            
            // Show success animation
            showSuccessAnimation().then(() => {
              // Fill results
              document.getElementById('resultIP').textContent = data.ip;
              document.getElementById('resultCountry').textContent = data.location.country || '未知';
              document.getElementById('resultProvince').textContent = data.location.province || '未知';
              document.getElementById('resultCity').textContent = data.location.city || '未知';
              document.getElementById('resultDistrict').textContent = data.location.district || '未知';
              document.getElementById('resultCoords').textContent = \`\${data.location.lat}, \${data.location.lng}\`;
              
              // Combine detailed address
              let detailAddress = \`\${data.location.country || ''} \${data.location.province || ''} \${data.location.city || ''} \${data.location.district || ''}\`.trim();
              if (data.location.detail) {
                detailAddress += \` \${data.location.detail}\`;
              }
              document.getElementById('resultDetail').textContent = detailAddress || '无详细地址信息';
              
              // Update map
              updateMap(data.location.lat, data.location.lng);
              
              // Show results section
              resultsSection.classList.add('active');
              resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
            
          } catch (err) {
            showError('查询失败，请稍后重试');
            console.error('查询失败:', err);
          }
        }
        
        // Loading states
        function showLoading(message = '正在查询 IP 地理位置信息...') {
          loadingOverlay.querySelector('p').textContent = message;
          loadingOverlay.classList.add('active');
          searchButton.disabled = true;
          ipInput.disabled = true;
        }
        
        function hideLoading() {
          loadingOverlay.classList.remove('active');
          searchButton.disabled = false;
          ipInput.disabled = false;
        }
        
        // Error handling
        function showError(message) {
          errorText.textContent = message;
          errorMessage.classList.add('active');
          hideLoading();
          
          // Shake effect for input
          ipInput.style.animation = 'shake 0.5s';
          setTimeout(() => {
            ipInput.style.animation = '';
          }, 500);
        }
        
        function hideError() {
          errorMessage.classList.remove('active');
        }
        
        // Success animation
        function showSuccessAnimation() {
          return new Promise(resolve => {
            successAnimation.classList.add('active');
            hideLoading();
            
            setTimeout(() => {
              successAnimation.classList.remove('active');
              resolve();
            }, 1500);
          });
        }
        
        // WGS-84 to GCJ-02 conversion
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
          if (lng < 72.004 || lng > 137.8347) return true;
          if (lat < 0.8293 || lat > 55.8271) return true;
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
        
        // Update map
        function updateMap(lat, lng) {
          const mapFrame = document.getElementById('mapFrame');
          
          // Convert coordinate system (WGS-84 to GCJ-02)
          const { lat: gcjLat, lng: gcjLng } = wgs84ToGcj02(parseFloat(lng), parseFloat(lat));
          
          // Use Baidu Maps API
          const ak = 'nSxiPohfziUaCuONe4ViUP2N';
          mapFrame.src = \`https://api.map.baidu.com/marker?location=\${gcjLat},\${gcjLng}&title=IP位置&content=IP位置&output=html&coord_type=gcj02&zoom=13&ak=\${ak}\`;
        }
        
        // Copy results
        function copyResults() {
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
          
          navigator.clipboard.writeText(copyText).then(() => {
            // Show success toast
            showToast('复制成功');
            
            // Update button temporarily
            const originalHTML = copyButton.innerHTML;
            copyButton.innerHTML = \`
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span>已复制</span>
            \`;
            
            setTimeout(() => {
              copyButton.innerHTML = originalHTML;
            }, 2000);
          }).catch(err => {
            console.error('复制失败:', err);
            showToast('复制失败', 'error');
          });
        }
        
        // Toast notification
        function showToast(message, type = 'success') {
          const toast = document.createElement('div');
          toast.className = \`toast toast-\${type}\`;
          toast.innerHTML = \`
            <div class="toast-content">
              \${type === 'success' ? 
                \`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>\` :
                \`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>\`
              }
              <span>\${message}</span>
            </div>
          \`;
          
          // Add toast styles if not already added
          if (!document.querySelector('#toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = '.toast { position: fixed; bottom: 20px; right: 20px; background: var(--glass-bg); backdrop-filter: var(--glass-backdrop); -webkit-backdrop-filter: var(--glass-backdrop); border: 1px solid var(--glass-border); border-radius: var(--radius-lg); padding: var(--space-lg); box-shadow: var(--shadow-xl); z-index: var(--z-toast); animation: slideInRight 0.3s ease-out; display: flex; align-items: center; gap: var(--space-sm); min-width: 200px; } .toast-success { border-left: 4px solid var(--success-500); } .toast-error { border-left: 4px solid var(--error-500); } .toast-content { display: flex; align-items: center; gap: var(--space-sm); color: var(--text-primary); font-weight: 500; } .toast-success .toast-content { color: var(--success-700); } .toast-error .toast-content { color: var(--error-700); } @keyframes slideOutRight { to { transform: translateX(100%); opacity: 0; } }';
            document.head.appendChild(style);
          }
          
          document.body.appendChild(toast);
          
          // Auto remove after 3 seconds
          setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
              if (toast.parentElement) {
                document.body.removeChild(toast);
              }
            }, 300);
          }, 3000);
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
