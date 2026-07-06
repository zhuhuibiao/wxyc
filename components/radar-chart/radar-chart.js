Component({
  properties: {
    items: {
      type: Array,
      value: []
    }
  },
  data: {
    canvasSize: 500
  },
  lifetimes: {
    ready() {
      this.drawRadar();
    }
  },
  observers: {
    'items': function(val) {
      if (val && val.length > 0) {
        this.drawRadar();
      }
    }
  },
  methods: {
    drawRadar() {
      const items = this.data.items;
      if (items.length < 3) return;

      const query = wx.createSelectorQuery().in(this);
      query.select('.radar-canvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0]) return;
          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          const dpr = wx.getWindowInfo().pixelRatio;

          canvas.width = res[0].width * dpr;
          canvas.height = res[0].height * dpr;
          ctx.scale(dpr, dpr);

          const w = res[0].width;
          const h = res[0].height;
          const cx = w / 2;
          const cy = h / 2;
          const r = Math.min(cx, cy) - 30;
          const n = items.length;
          const angleStep = (Math.PI * 2) / n;
          const startAngle = -Math.PI / 2;

          // 背景网格
          const levels = [0.2, 0.4, 0.6, 0.8, 1.0];
          ctx.lineWidth = 0.5;
          for (const level of levels) {
            const lr = r * level;
            ctx.beginPath();
            for (let i = 0; i <= n; i++) {
              const angle = startAngle + angleStep * i;
              const x = cx + lr * Math.cos(angle);
              const y = cy + lr * Math.sin(angle);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.stroke();
          }

          // 轴线
          for (let i = 0; i < n; i++) {
            const angle = startAngle + angleStep * i;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
            ctx.strokeStyle = 'rgba(255,255,255,0.05)';
            ctx.stroke();
          }

          // 数据区域
          ctx.beginPath();
          for (let i = 0; i <= n; i++) {
            const idx = i % n;
            const angle = startAngle + angleStep * idx;
            const val = items[idx].value / 100;
            const x = cx + r * val * Math.cos(angle);
            const y = cy + r * val * Math.sin(angle);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();

          // 渐变填充
          const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          gradient.addColorStop(0, 'rgba(201, 169, 110, 0.4)');
          gradient.addColorStop(1, 'rgba(201, 169, 110, 0.1)');
          ctx.fillStyle = gradient;
          ctx.fill();

          // 数据边框
          ctx.strokeStyle = 'rgba(201, 169, 110, 0.8)';
          ctx.lineWidth = 2;
          ctx.stroke();

          // 数据点
          for (let i = 0; i < n; i++) {
            const angle = startAngle + angleStep * i;
            const val = items[i].value / 100;
            const x = cx + r * val * Math.cos(angle);
            const y = cy + r * val * Math.sin(angle);
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#c9a96e';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          // 标签
          ctx.fillStyle = '#e8e0d0';
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (let i = 0; i < n; i++) {
            const angle = startAngle + angleStep * i;
            const lx = cx + (r + 22) * Math.cos(angle);
            const ly = cy + (r + 22) * Math.sin(angle);
            ctx.fillText(items[i].label, lx, ly);
          }
        });
    }
  }
});
