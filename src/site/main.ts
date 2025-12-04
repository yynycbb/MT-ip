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
  
  // 添加IP验证正则表达式
  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  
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
        document.getElementById('resultCoords').textContent = `${data.location.lat}, ${data.location.lng}`;
        
        // 组合详细地址
        let detailAddress = `${data.location.country || ''} ${data.location.province || ''} ${data.location.city || ''} ${data.location.district || ''}`.trim();
        if (data.location.detail) {
          detailAddress += ` ${data.location.detail}`;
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
    
    // 为每个结果项添加渐入动画
    const items = document.querySelectorAll('.result-item');
    items.forEach((item, index) => {
      item.style.animation = `fadeIn 0.5s ease ${index * 0.1}s both`;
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
    ret += (150.0 * Math.sin(x / 12.0 * Math.PI) + 300 * Math.sin(x / 30.0 * Math.PI)) * 2.0 / 3.0;
    return ret;
  }
  
  function updateMap(lat, lng) {
    const mapFrame = document.getElementById('mapFrame');
    
    // 转换坐标系（WGS-84 转 GCJ-02）
    const { lat: gcjLat, lng: gcjLng } = wgs84ToGcj02(parseFloat(lng), parseFloat(lat));
    
    // 使用百度地图API
    const ak = 'nSxiPohfziUaCuONe4ViUP2N'; // 百度地图API密钥，请替换为您自己的密钥
    mapFrame.src = `https://api.map.baidu.com/marker?location=${gcjLat},${gcjLng}&title=IP位置&content=IP位置&output=html&coord_type=gcj02&zoom=13&ak=${ak}`;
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
    
    const copyText = `
IP地址: ${ip}
国家: ${country}
省份: ${province}
城市: ${city}
区县: ${district}
经纬度: ${coords}
详细地址: ${detail}
   `.trim();
    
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
    const count = 10;
    const container = document.body;
    
    for (let i = 0; i < count; i++) {
      const size = Math.random() * 150 + 50;
      const particle = document.createElement('div');
      particle.className = 'particle';
      
      // 随机位置
      const x = Math.random() * 100;
      const y = Math.random() * 100;
      
      // 随机大小
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      
      // 位置和z-index
      particle.style.left = `${x}%`;
      particle.style.top = `${y}%`;
      
      // 随机动画延迟
      particle.style.animationDelay = `${Math.random() * 5}s`;
      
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
});