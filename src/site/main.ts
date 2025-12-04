// State Machine Types
type AppState = 'idle' | 'loading' | 'success' | 'error';

interface LocationData {
  ip: string;
  location: {
    country: string;
    province: string;
    city: string;
    district: string;
    detail: string;
    lat: number;
    lng: number;
  };
}

interface HistoryItem {
  ip: string;
  timestamp: number;
  data?: LocationData;
}

// Main Application Class
class GeoTrackApp {
  private currentState: AppState = 'idle';
  private currentData: LocationData | null = null;
  private queryHistory: HistoryItem[] = [];
  
  // DOM Elements
  private elements: Record<string, HTMLElement> = {};
  
  // Constants
  private readonly IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  private readonly HISTORY_KEY = 'geotrack_history';
  private readonly MAX_HISTORY_ITEMS = 10;

  constructor() {
    this.initializeElements();
    this.loadHistory();
    this.bindEvents();
    this.checkUrlParams();
    this.autoFetchClientIP();
    this.renderHistory();
  }

  private initializeElements(): void {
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

  private bindEvents(): void {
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

  private createShareButton(): void {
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
  private setState(newState: AppState): void {
    this.currentState = newState;
    this.updateUI();
  }

  private updateUI(): void {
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

  private hideAllStates(): void {
    this.elements.loading?.classList.add('hidden');
    this.elements.error?.classList.add('hidden');
    this.elements.result?.classList.add('hidden');
    this.elements.successAnimation?.classList.add('hidden');
  }

  private showIdleState(): void {
    this.enableInputs();
    this.elements.queryBtn!.innerHTML = '<i class="fas fa-search"></i>&nbsp; 精准定位';
  }

  private showLoadingState(): void {
    this.elements.loading?.classList.remove('hidden');
    this.disableInputs();
    this.elements.queryBtn!.innerHTML = '<i class="fas fa-spinner fa-spin"></i>&nbsp; 查询中...';
    this.showSkeletonLoader();
  }

  private showSuccessState(): void {
    this.elements.result?.classList.remove('hidden');
    this.enableInputs();
    this.elements.queryBtn!.innerHTML = '<i class="fas fa-search"></i>&nbsp; 精准定位';
    this.hideSkeletonLoader();
  }

  private showErrorState(): void {
    this.elements.error?.classList.remove('hidden');
    this.enableInputs();
    this.elements.queryBtn!.innerHTML = '<i class="fas fa-search"></i>&nbsp; 精准定位';
    this.hideSkeletonLoader();
    
    // Add shake animation to input
    this.elements.ipInput?.classList.add('shake');
    setTimeout(() => {
      this.elements.ipInput?.classList.remove('shake');
    }, 500);
  }

  // Input Validation and Hints
  private handleInput(e: Event): void {
    const input = e.target as HTMLInputElement;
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

  private getOrCreateValidationHint(): HTMLElement {
    let hint = document.querySelector('.validation-hint') as HTMLElement;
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

  private handlePaste(e: ClipboardEvent): void {
    e.preventDefault();
    const pastedText = e.clipboardData?.getData('text') || '';
    const ipMatch = pastedText.match(this.IP_REGEX);
    
    if (ipMatch) {
      this.elements.ipInput!.value = ipMatch[0];
      this.showToast('已粘贴IP地址，正在自动查询...', 'info');
      setTimeout(() => this.handleQuery(), 500);
    } else {
      this.elements.ipInput!.value = pastedText;
    }
  }

  private handleKeyPress(e: KeyboardEvent): void {
    if (e.key === 'Enter') {
      this.handleQuery();
    }
  }

  // Query Handling
  private async handleQuery(): Promise<void> {
    const ip = this.elements.ipInput!.value.trim();
    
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

  private async queryIP(ip: string): Promise<void> {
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

  private showError(message: string): void {
    this.elements.errorText!.textContent = message;
    this.setState('error');
  }

  // Skeleton Loader
  private showSkeletonLoader(): void {
    const skeletonHtml = `
      <div class="skeleton-loader">
        <div class="skeleton-header">
          <div class="skeleton-line"></div>
        </div>
        <div class="skeleton-grid">
          ${Array(6).fill(0).map(() => '<div class="skeleton-item"><div class="skeleton-line"></div></div>').join('')}
        </div>
        <div class="skeleton-address">
          <div class="skeleton-line"></div>
        </div>
        <div class="skeleton-map"></div>
      </div>
    `;
    
    const existingSkeleton = document.querySelector('.skeleton-loader');
    if (existingSkeleton) {
      existingSkeleton.remove();
    }
    
    const resultContainer = this.elements.result;
    if (resultContainer) {
      resultContainer.insertAdjacentHTML('afterend', skeletonHtml);
    }
  }

  private hideSkeletonLoader(): void {
    const skeleton = document.querySelector('.skeleton-loader');
    if (skeleton) {
      skeleton.remove();
    }
  }

  // Result Rendering
  private renderResults(data: LocationData): void {
    this.elements.resultIP!.textContent = data.ip;
    this.elements.resultCountry!.textContent = data.location.country || '未知';
    this.elements.resultProvince!.textContent = data.location.province || '未知';
    this.elements.resultCity!.textContent = data.location.city || '未知';
    this.elements.resultDistrict!.textContent = data.location.district || '未知';
    this.elements.resultCoords!.textContent = `${data.location.lat}, ${data.location.lng}`;
    
    const detailAddress = `${data.location.country || ''} ${data.location.province || ''} ${data.location.city || ''} ${data.location.district || ''}`.trim();
    const fullDetail = data.location.detail ? `${detailAddress} ${data.location.detail}`.trim() : detailAddress;
    this.elements.resultDetail!.textContent = fullDetail || '无详细地址信息';
    
    this.updateMap(data.location.lat, data.location.lng);
    
    // Add staggered animation to result items
    const items = document.querySelectorAll('.result-item');
    items.forEach((item, index) => {
      (item as HTMLElement).style.animation = `fadeIn 0.5s ease ${index * 0.1}s both`;
    });
  }

  // History Management
  private loadHistory(): void {
    const stored = localStorage.getItem(this.HISTORY_KEY);
    if (stored) {
      try {
        this.queryHistory = JSON.parse(stored);
      } catch (e) {
        this.queryHistory = [];
      }
    }
  }

  private saveHistory(): void {
    localStorage.setItem(this.HISTORY_KEY, JSON.stringify(this.queryHistory));
  }

  private addToHistory(ip: string, data: LocationData): void {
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

  private renderHistory(): void {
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

    const historyHtml = `
      <div class="history-title">
        <i class="fas fa-history"></i>
        <span>最近查询</span>
      </div>
      <div class="history-chips">
        ${this.queryHistory.map(item => `
          <div class="history-chip" data-ip="${item.ip}">
            <span class="chip-ip">${item.ip}</span>
            <button class="chip-remove" data-ip="${item.ip}">
              <i class="fas fa-times"></i>
            </button>
          </div>
        `).join('')}
      </div>
    `;

    historyContainer.innerHTML = historyHtml;
    
    // Bind chip events
    historyContainer.querySelectorAll('.history-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        if (!(e.target as HTMLElement).closest('.chip-remove')) {
          const ip = chip.getAttribute('data-ip')!;
          this.elements.ipInput!.value = ip;
          this.handleQuery();
        }
      });
    });
    
    historyContainer.querySelectorAll('.chip-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const ip = btn.getAttribute('data-ip')!;
        this.removeFromHistory(ip);
      });
    });
  }

  private removeFromHistory(ip: string): void {
    this.queryHistory = this.queryHistory.filter(item => item.ip !== ip);
    this.saveHistory();
    this.renderHistory();
    this.showToast('已从历史记录中移除', 'info');
  }

  // URL Parameter Handling
  private checkUrlParams(): void {
    const urlParams = new URLSearchParams(window.location.search);
    const ip = urlParams.get('ip');
    
    if (ip && this.IP_REGEX.test(ip)) {
      this.elements.ipInput!.value = ip;
      this.handleQuery();
    }
  }

  // Auto-fetch Client IP
  private async autoFetchClientIP(): Promise<void> {
    try {
      const response = await fetch('/api/clientip');
      const data = await response.json();
      
      if (data.ip && data.ip !== '未知IP') {
        this.elements.ipInput!.value = data.ip;
      }
    } catch (err) {
      console.error('获取客户端IP失败:', err);
    }
  }

  // Copy and Share Functionality
  private copyResults(): void {
    if (!this.currentData) return;
    
    const copyText = `
IP地址: ${this.currentData.ip}
国家: ${this.currentData.location.country || '未知'}
省份: ${this.currentData.location.province || '未知'}
城市: ${this.currentData.location.city || '未知'}
区县: ${this.currentData.location.district || '未知'}
经纬度: ${this.currentData.location.lat}, ${this.currentData.location.lng}
详细地址: ${this.elements.resultDetail?.textContent || '未知'}
    `.trim();

    navigator.clipboard.writeText(copyText).then(() => {
      this.showToast('复制成功！', 'success');
      
      const btn = this.elements.copyResultBtn!;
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

  private shareResults(): void {
    if (!this.currentData) return;
    
    const shareUrl = `${window.location.origin}?ip=${this.currentData.ip}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'GeoTrack IP查询结果',
        text: `IP ${this.currentData.ip} 的地理位置信息`,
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
  private showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    
    toast.innerHTML = `
      <i class="fas ${icon}"></i>
      <span>${message}</span>
    `;
    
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
  private enableInputs(): void {
    this.elements.ipInput!.disabled = false;
    this.elements.queryBtn!.disabled = false;
  }

  private disableInputs(): void {
    this.elements.ipInput!.disabled = true;
    this.elements.queryBtn!.disabled = true;
  }

  private isReservedIP(ip: string): boolean {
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

  private async showSuccessAnimation(): Promise<void> {
    return new Promise(resolve => {
      this.elements.successAnimation!.classList.remove('hidden');
      
      setTimeout(() => {
        this.elements.successAnimation!.classList.add('hidden');
        resolve();
      }, 1500);
    });
  }

  // Map coordinate conversion (WGS-84 to GCJ-02)
  private updateMap(lat: number, lng: number): void {
    const mapFrame = this.elements.mapFrame as HTMLIFrameElement;
    if (!mapFrame) return;
    
    const { lat: gcjLat, lng: gcjLng } = this.wgs84ToGcj02(parseFloat(lng.toString()), parseFloat(lat.toString()));
    
    const ak = 'nSxiPohfziUaCuONe4ViUP2N';
    mapFrame.src = `https://api.map.baidu.com/marker?location=${gcjLat},${gcjLng}&title=IP位置&content=IP位置&output=html&coord_type=gcj02&zoom=13&ak=${ak}`;
  }

  private wgs84ToGcj02(lng: number, lat: number): { lat: number; lng: number } {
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

  private outOfChina(lng: number, lat: number): boolean {
    if (lng < 72.004 || lng > 137.8347) return true;
    if (lat < 0.8293 || lat > 55.8271) return true;
    return false;
  }

  private transformLat(x: number, y: number): number {
    let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * Math.PI) + 20.0 * Math.sin(2.0 * x * Math.PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(y * Math.PI) + 40.0 * Math.sin(y / 3.0 * Math.PI)) * 2.0 / 3.0;
    ret += (160.0 * Math.sin(y / 12.0 * Math.PI) + 320 * Math.sin(y * Math.PI / 30.0)) * 2.0 / 3.0;
    return ret;
  }

  private transformLng(x: number, y: number): number {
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
function createParticles(): void {
  const count = 10;
  const container = document.body;
  
  for (let i = 0; i < count; i++) {
    const size = Math.random() * 150 + 50;
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${x}%`;
    particle.style.top = `${y}%`;
    particle.style.animationDelay = `${Math.random() * 5}s`;
    particle.style.opacity = (Math.random() * 0.3).toFixed(2);
    
    container.appendChild(particle);
  }
}