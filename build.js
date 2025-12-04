import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the content from the separate files
const htmlContent = readFileSync(join(__dirname, 'src', 'site', 'index.html'), 'utf8');
const cssContent = readFileSync(join(__dirname, 'src', 'site', 'styles.css'), 'utf8');
const jsContent = readFileSync(join(__dirname, 'src', 'site', 'main.ts'), 'utf8');

// Escape the content for JavaScript strings
const escapedHtml = htmlContent.replace(/`/g, '\\`').replace(/\${/g, '\\${');
const escapedCss = cssContent.replace(/`/g, '\\`').replace(/\${/g, '\\${');
const escapedJs = jsContent.replace(/`/g, '\\`').replace(/\${/g, '\\${');

// Generate the final worker.ts with inlined content
const workerContent = `// Auto-generated from modular source files
// Generated at: ${new Date().toISOString()}

// Define CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method;

    // Handle OPTIONS preflight requests
    if (method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders,
        status: 204
      });
    }

    // Route handlers
    if (url.pathname === "/api/query" && method === "POST") {
      return handleQueryAPI(request);
    }

    if (url.pathname === "/" && method === "GET" && url.searchParams.has("ip")) {
      return handleQueryByURL(request);
    }

    if (url.pathname === "/api/clientip") {
      return handleClientIP(request);
    }

    // Static asset handlers
    if (url.pathname === "/") {
      return new Response(\`${escapedHtml}\`, {
        headers: { ...corsHeaders, "Content-Type": "text/html" }
      });
    }

    if (url.pathname === "/styles.css") {
      return new Response(\`${escapedCss}\`, {
        headers: { ...corsHeaders, "Content-Type": "text/css" }
      });
    }

    if (url.pathname === "/main.js") {
      return new Response(\`${escapedJs}\`, {
        headers: { ...corsHeaders, "Content-Type": "application/javascript" }
      });
    }

    // Default to serving HTML for any other route
    return new Response(\`${escapedHtml}\`, {
      headers: { ...corsHeaders, "Content-Type": "text/html" }
    });
  }
};

async function handleQueryAPI(request) {
  try {
    const requestData = await request.json();
    const ip = requestData.ip;
    const ipRegex = /^(\\d{1,3}\\.){3}\\d{1,3}$/;
    
    if (!ipRegex.test(ip)) {
      return new Response(JSON.stringify({ error: "无效的IP地址格式" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      });
    }
    
    if (isReservedIP(ip)) {
      return new Response(JSON.stringify({ error: "不支持查询内网IP或保留地址" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      });
    }
    
    const ipLocResponse = await fetch(\`https://apimobile.meituan.com/locate/v2/ip/loc?rgeo=true&ip=\${ip}\`);
    if (!ipLocResponse.ok) {
      return new Response(JSON.stringify({ error: \`地理位置API请求失败: \${ipLocResponse.status}\` }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 502
      });
    }
    
    const ipLocData = await ipLocResponse.json();
    if (!ipLocData.data) {
      return new Response(JSON.stringify({ error: "无法获取IP地理位置信息" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
    const lng = ipLocData.data?.lng;
    const lat = ipLocData.data?.lat;
    if (!lng || !lat) {
      return new Response(JSON.stringify({ error: "无法获取经纬度信息" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
    const detailResponse = await fetch(\`https://apimobile.meituan.com/group/v1/city/latlng/\${lat},\${lng}?tag=0\`);
    if (!detailResponse.ok) {
      return new Response(JSON.stringify({ error: \`详细地址API请求失败: \${detailResponse.status}\` }), {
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

async function handleQueryByURL(request) {
  try {
    const url = new URL(request.url);
    const ip = url.searchParams.get("ip");
    const ipRegex = /^(\\d{1,3}\\.){3}\\d{1,3}$/;
    
    if (!ipRegex.test(ip)) {
      return new Response(JSON.stringify({ error: "无效的IP地址格式" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      });
    }
    
    if (isReservedIP(ip)) {
      return new Response(JSON.stringify({ error: "不支持查询内网IP或保留地址" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      });
    }
    
    const ipLocResponse = await fetch(\`https://apimobile.meituan.com/locate/v2/ip/loc?rgeo=true&ip=\${ip}\`);
    if (!ipLocResponse.ok) {
      return new Response(JSON.stringify({ error: \`地理位置API请求失败: \${ipLocResponse.status}\` }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 502
      });
    }
    
    const ipLocData = await ipLocResponse.json();
    if (!ipLocData.data) {
      return new Response(JSON.stringify({ error: "无法获取IP地理位置信息" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
    const lng = ipLocData.data?.lng;
    const lat = ipLocData.data?.lat;
    if (!lng || !lat) {
      return new Response(JSON.stringify({ error: "无法获取经纬度信息" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    
    const detailResponse = await fetch(\`https://apimobile.meituan.com/group/v1/city/latlng/\${lat},\${lng}?tag=0\`);
    if (!detailResponse.ok) {
      return new Response(JSON.stringify({ error: \`详细地址API请求失败: \${detailResponse.status}\` }), {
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

async function handleClientIP(request) {
  const clientIP = request.headers.get("CF-Connecting-IP") || 
                   request.headers.get("X-Forwarded-For") || 
                   "未知IP";
  return new Response(JSON.stringify({ ip: clientIP }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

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

// Type definitions for Cloudflare Workers (commented for JS compatibility)
// interface Env {
//   // Add any environment variables here
// }
`;

// Write the generated worker.ts
writeFileSync(join(__dirname, 'src', 'worker.ts'), workerContent);

writeFileSync(join(__dirname, 'worker.js'), workerContent);

console.log('✅ Built src/worker.ts and worker.js with inlined assets');