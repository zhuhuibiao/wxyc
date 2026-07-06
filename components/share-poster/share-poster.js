const { toHex } = require('../../utils/colors');
const { UI_COLORS, WUXING_HEX } = require('../../utils/wuxing');

Component({
  properties: {
    profileData: { type: Object, value: null },
    type: { type: String, value: 'bazi' } // 'bazi' | 'match' | 'daily-match'
  },
  data: {
    canvasWidth: 375,
    canvasHeight: 1150
  },
  methods: {
    async generatePoster() {
      const query = this.createSelectorQuery();
      const canvasNode = await new Promise((resolve) => {
        query.select('#posterCanvas')
          .fields({ node: true, size: true })
          .exec((res) => resolve(res[0]));
      });

      if (!canvasNode) {
        wx.showToast({ title: '生成失败', icon: 'none' });
        return;
      }

      const { node: canvas, width, height } = canvasNode;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getWindowInfo().pixelRatio;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      // 底色：古书卷轴色
      ctx.fillStyle = '#f7f2e8';
      ctx.fillRect(0, 0, width, height);

      // 背景暗纹
      this.drawBgPattern(ctx, width, height);

      // 外层双线边框 + 云纹角
      this.drawBorder(ctx, width, height);

      // 顶部品牌
      ctx.fillStyle = '#5c3d2e';
      ctx.font = 'bold 26px "Noto Serif SC", "Songti SC", "SimSun", serif';
      ctx.textAlign = 'center';
      ctx.fillText('星纪运程', width / 2, 56);

      // 副标题线 + 装饰
      ctx.strokeStyle = UI_COLORS.ACCENT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(90, 70);
      ctx.lineTo(width - 90, 70);
      ctx.stroke();
      ctx.font = '13px "Noto Serif SC", "Songti SC", serif';
      ctx.fillStyle = UI_COLORS.ACCENT_DEEP;
      const subtitle = this.data.type === 'match' ? '—— 缘分合盘 ——' : '—— 八字命盘 ——';
      ctx.fillText(subtitle, width / 2, 90);

      if (!this.data.profileData) {
        ctx.font = '12px sans-serif';
        ctx.fillStyle = UI_COLORS.TEXT_MUTED;
        ctx.fillText('仅供娱乐参考，切勿轻信，珍视现实生活', width / 2, height - 24);
        return this.exportCanvas(canvas, ctx, width, height, dpr);
      }

      if (this.data.type === 'match') {
        await this.drawMatchPoster(ctx, width, height);
      } else if (this.data.type === 'daily-match') {
        await this.drawDailyMatchPoster(ctx, width, height);
      } else {
        await this.drawBaziPoster(ctx, width, height);
      }

      return this.exportCanvas(canvas, ctx, width, height, dpr);
    },

    drawBgPattern(ctx, w, h) {
      ctx.save();
      ctx.globalAlpha = 0.04;
      ctx.strokeStyle = UI_COLORS.TEXT_SECONDARY;
      ctx.lineWidth = 0.6;
      const step = 28;
      for (let x = 0; x < w; x += step) {
        for (let y = 0; y < h; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    drawBorder(ctx, w, h) {
      const m = 16; // margin
      const c = 20; // corner cloud size

      // 双线框
      ctx.strokeStyle = UI_COLORS.ACCENT;
      ctx.lineWidth = 2;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      ctx.strokeRect(m + 4, m + 4, w - (m + 4) * 2, h - (m + 4) * 2);

      // 四只角小圆点
      const corners = [
        [m + 2, m + 2], [w - m - 2, m + 2],
        [m + 2, h - m - 2], [w - m - 2, h - m - 2]
      ];
      ctx.fillStyle = UI_COLORS.ACCENT;
      corners.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // 四角云纹（简化为波浪线装饰）
      ctx.strokeStyle = UI_COLORS.ACCENT;
      ctx.lineWidth = 1.2;
      // 左上
      this.drawCloud(ctx, m + 6, m + 6, c);
      // 右上
      this.drawCloud(ctx, w - m - 6 - c, m + 6, c);
      // 左下
      this.drawCloud(ctx, m + 6, h - m - 6 - c, c);
      // 右下
      this.drawCloud(ctx, w - m - 6 - c, h - m - 6 - c, c);
    },

    drawCloud(ctx, x, y, size) {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = '#d4b885';
      ctx.lineWidth = 1;
      const s = size;
      ctx.moveTo(x, y + s * 0.6);
      ctx.bezierCurveTo(x + s * 0.1, y + s * 0.2, x + s * 0.4, y, x + s * 0.6, y + s * 0.15);
      ctx.bezierCurveTo(x + s * 0.65, y + s * 0.45, x + s * 0.5, y + s * 0.75, x + s * 0.35, y + s * 0.85);
      ctx.bezierCurveTo(x + s * 0.2, y + s * 0.95, x + s * 0.05, y + s * 0.8, x, y + s * 0.6);
      ctx.stroke();
      ctx.restore();
    },

    async drawBaziPoster(ctx, width, height) {
      const p = this.data.profileData;
      const left = 36;
      const right = width - 36;
      let y = 108;

      // 姓名行
      ctx.textAlign = 'left';
      ctx.fillStyle = '#5c3d2e';
      ctx.font = 'bold 17px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText(`${p.name || '某人'}`, left, y);

      ctx.textAlign = 'right';
      ctx.font = '13px sans-serif';
      ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
      const genderText = p.gender === 'male' ? '男' : (p.gender === 'female' ? '女' : '');
      ctx.fillText(`${genderText}  ${p.birthDate || ''}  ${p.birthTime || ''}`, right, y);
      y += 32;

      // 装饰分隔线
      y = this.drawDivider(ctx, width, y);
      y += 4;

      // 四柱大标题
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px "Noto Serif SC", "Songti SC", serif';
      ctx.fillStyle = '#5c3d2e';
      ctx.fillText('八字四柱', width / 2, y);
      y += 10;

      // 四柱表格
      if (p.bazi) {
        y = this.drawPillarTable(ctx, width, y, p.bazi);
      }
      y += 18;

      // 日主印章
      if (p.dayMaster) {
        y = this.drawSeal(ctx, width, y, p.dayMaster);
      }
      y += 10;

      // 生肖
      if (p.animal) {
        ctx.textAlign = 'center';
        ctx.font = '14px sans-serif';
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.fillText(`生肖：${p.animal}`, width / 2, y);
        y += 24;
      }

      // 星座三件套
      if (p.constellation) {
        y = this.drawConstellationRow(ctx, width, y, p);
      }
      y += 14;

      // 分隔线
      y = this.drawDivider(ctx, width, y);
      y += 10;

      // 五行分布条
      if (p.wuxing) {
        y = this.drawWuxingBars(ctx, left, right, y, p.wuxing);
      }
      y += 22;

      // 纳音
      if (p.naYin && p.naYin.length) {
        ctx.textAlign = 'center';
        ctx.font = '13px "Noto Serif SC", "Songti SC", serif';
        ctx.fillStyle = '#8b5a2b';
        ctx.fillText(`纳音：${p.naYin.join(' · ')}`, width / 2, y);
        y += 24;
      }

      // 幸运色圆点 + 幸运数字
      if (p.lucky) {
        y = this.drawLuckyDots(ctx, width, y, p.lucky);
      }
      y += 10;

      // 一句话解读（带底纹）
      if (p.interpretation) {
        y = this.drawInterpretation(ctx, width, y, p.interpretation);
      }

      // 底栏
      this.drawFooter(ctx, width, height);
    },

    drawDivider(ctx, width, y) {
      const m = 50;
      ctx.strokeStyle = '#d4c09e';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(m, y);
      ctx.lineTo(width - m, y);
      ctx.stroke();

      // 中间小菱形
      ctx.fillStyle = '#d4c09e';
      ctx.beginPath();
      ctx.moveTo(width / 2, y - 3);
      ctx.lineTo(width / 2 + 4, y);
      ctx.lineTo(width / 2, y + 3);
      ctx.lineTo(width / 2 - 4, y);
      ctx.closePath();
      ctx.fill();
      return y + 8;
    },

    drawPillarTable(ctx, width, y, bazi) {
      const labels = ['年柱', '月柱', '日柱', '时柱'];
      const cols = 4;
      const gap = 10;
      const cellW = (width - 72 - (cols - 1) * gap) / cols;
      const cellH = 72;
      const startX = 36;
      const startY = y + 6;

      const stemColorMap = { '甲': WUXING_HEX['木'], '乙': WUXING_HEX['木'], '丙': WUXING_HEX['火'], '丁': WUXING_HEX['火'], '戊': WUXING_HEX['土'], '己': WUXING_HEX['土'], '庚': WUXING_HEX['金'], '辛': WUXING_HEX['金'], '壬': WUXING_HEX['水'], '癸': WUXING_HEX['水'] };
      const branchColorMap = { '寅': WUXING_HEX['木'], '卯': WUXING_HEX['木'], '巳': WUXING_HEX['火'], '午': WUXING_HEX['火'], '辰': WUXING_HEX['土'], '戌': WUXING_HEX['土'], '丑': WUXING_HEX['土'], '未': WUXING_HEX['土'], '申': WUXING_HEX['金'], '酉': WUXING_HEX['金'], '亥': WUXING_HEX['水'], '子': WUXING_HEX['水'] };

      for (let i = 0; i < cols; i++) {
        const x = startX + i * (cellW + gap);
        // 外框
        ctx.strokeStyle = UI_COLORS.ACCENT;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x, startY, cellW, cellH);

        // 顶部标签背景
        ctx.fillStyle = '#f0e6d0';
        ctx.fillRect(x + 1, startY + 1, cellW - 2, 18);
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(labels[i], x + cellW / 2, startY + 14);

        // 分隔线
        ctx.strokeStyle = '#e0d4c0';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(x + 4, startY + 20);
        ctx.lineTo(x + cellW - 4, startY + 20);
        ctx.stroke();

        // 天干（上）
        const stem = (bazi.stems && bazi.stems[i]) ? bazi.stems[i] : '';
        ctx.fillStyle = stemColorMap[stem] || '#5c3d2e';
        ctx.font = 'bold 18px "Noto Serif SC", "Songti SC", serif';
        ctx.fillText(stem, x + cellW / 2, startY + 44);

        // 地支（下）
        const branch = (bazi.branches && bazi.branches[i]) ? bazi.branches[i] : '';
        ctx.fillStyle = branchColorMap[branch] || UI_COLORS.ACCENT_DEEP;
        ctx.font = 'bold 18px "Noto Serif SC", "Songti SC", serif';
        ctx.fillText(branch, x + cellW / 2, startY + 64);
      }
      return startY + cellH + 4;
    },

    drawSeal(ctx, width, y, text) {
      const r = 22;
      const cx = width / 2;
      const cy = y + r;
      // 外圆
      ctx.strokeStyle = UI_COLORS.RED;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      // 内圆
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
      ctx.stroke();
      // 文字
      ctx.fillStyle = UI_COLORS.RED;
      ctx.font = 'bold 16px "Noto Serif SC", "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, cx, cy + 6);
      return y + r * 2 + 6;
    },

    drawConstellationRow(ctx, width, y, p) {
      const items = [
        { label: '太阳', value: p.constellation }
      ].filter(i => i.value);
      const cols = items.length;
      if (!cols) return y;
      const gap = 12;
      const cellW = (width - 72 - (cols - 1) * gap) / cols;
      const cellH = 48;
      const startX = 36;

      for (let i = 0; i < cols; i++) {
        const x = startX + i * (cellW + gap);
        // 背景块
        ctx.fillStyle = '#f0e6d0';
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = '#d4c09e';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(x, y, cellW, cellH);

        ctx.textAlign = 'center';
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.font = '11px sans-serif';
        ctx.fillText(items[i].label, x + cellW / 2, y + 17);

        ctx.fillStyle = '#5c3d2e';
        ctx.font = 'bold 15px "Noto Serif SC", "Songti SC", serif';
        ctx.fillText(items[i].value, x + cellW / 2, y + 39);
      }
      return y + cellH + 4;
    },

    drawWuxingBars(ctx, left, right, y, wuxingMap) {
      const order = ['金', '木', '水', '火', '土'];
      const colors = { '金': WUXING_HEX['金'], '木': WUXING_HEX['木'], '水': WUXING_HEX['水'], '火': WUXING_HEX['火'], '土': WUXING_HEX['土'] };
      const total = Object.values(wuxingMap).reduce((a, b) => a + b, 0) || 1;
      const barMaxW = right - left - 52;
      const lineH = 24;

      ctx.textAlign = 'left';
      order.forEach((w, i) => {
        const count = wuxingMap[w] || 0;
        const percent = count / total;
        const barW = Math.max(4, Math.round(barMaxW * percent));
        const cy = y + i * lineH;

        // 标签
        ctx.fillStyle = '#5c3d2e';
        ctx.font = 'bold 14px "Noto Serif SC", serif';
        ctx.fillText(w, left, cy + 14);

        // 底槽
        ctx.fillStyle = '#e8e0d0';
        ctx.fillRect(left + 24, cy + 3, barMaxW, 10);

        // 实际条
        ctx.fillStyle = colors[w] || '#999';
        ctx.fillRect(left + 24, cy + 3, barW, 10);

        // 数值
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${count}`, left + 24 + barMaxW + 6, cy + 13);
      });
      return y + order.length * lineH + 4;
    },

    drawLuckyDots(ctx, width, y, lucky) {
      const colors = lucky.colors || [];
      const numbers = lucky.numbers || [];
      if (!colors.length && !numbers.length) return y;

      const left = 36;
      const lineH = 26;
      let cy = y;

      // 幸运色行：标签 + 圆点名字配对
      if (colors.length) {
        ctx.textAlign = 'left';
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.font = '13px sans-serif';
        ctx.fillText('幸运色', left, cy + 14);

        let dx = left + 56;
        colors.forEach((c) => {
          const hex = toHex(c);
          // 圆点
          ctx.fillStyle = hex;
          ctx.beginPath();
          ctx.arc(dx + 6, cy + 9, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = UI_COLORS.ACCENT;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          // 颜色名
          ctx.fillStyle = '#5c3d2e';
          ctx.font = '12px sans-serif';
          ctx.fillText(c, dx + 15, cy + 13);
          dx += 15 + ctx.measureText(c).width + 14;
        });
        cy += lineH;
      }

      // 幸运数字行：标签 + 大号数字
      if (numbers.length) {
        ctx.textAlign = 'left';
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.font = '13px sans-serif';
        ctx.fillText('幸运数', left, cy + 14);

        let dx = left + 56;
        numbers.forEach((n) => {
          ctx.fillStyle = '#5c3d2e';
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText(String(n), dx, cy + 14);
          dx += 22;
        });
        cy += lineH;
      }

      return cy + 4;
    },

    drawInterpretation(ctx, width, y, text) {
      const pad = 28;
      const maxW = width - pad * 2;
      const lineH = 22;
      const lines = this.wrapText(ctx, text, maxW, '13px "Noto Serif SC", serif');
      const boxH = lines.length * lineH + 20;

      // 背景框
      ctx.fillStyle = '#f0e6d0';
      ctx.fillRect(pad - 8, y - 4, width - (pad - 8) * 2, boxH);
      ctx.strokeStyle = '#d4c09e';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(pad - 8, y - 4, width - (pad - 8) * 2, boxH);

      // 顶部小标签
      ctx.fillStyle = '#d4c09e';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('◆ 命理解读 ◆', width / 2, y + 10);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#6b5a4a';
      ctx.font = '13px "Noto Serif SC", "Songti SC", serif';
      lines.forEach((line, i) => {
        ctx.fillText(line, width / 2, y + 26 + i * lineH);
      });
      return y + boxH + 8;
    },

    wrapText(ctx, text, maxWidth, font) {
      ctx.font = font;
      const chars = text.split('');
      const lines = [];
      let line = '';
      for (let i = 0; i < chars.length; i++) {
        const test = line + chars[i];
        const w = ctx.measureText(test).width;
        if (w > maxWidth && line.length > 0) {
          lines.push(line);
          line = chars[i];
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines.length ? lines : [text];
    },

    async drawDailyMatchPoster(ctx, width, height) {
      const d = this.data.profileData;
      const m = 36; // margin
      let y = 100;

      // 标题
      ctx.textAlign = 'center';
      ctx.fillStyle = '#5c3d2e';
      ctx.font = 'bold 28px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText('每日合盘', width / 2, y);
      y += 40;

      // 装饰线
      ctx.strokeStyle = UI_COLORS.ACCENT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(m + 40, y);
      ctx.lineTo(width - m - 40, y);
      ctx.stroke();
      y += 24;

      // 今日干支
      ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
      ctx.font = '15px sans-serif';
      ctx.fillText(`${d.todayStem}${d.todayBranch}日`, width / 2, y);
      y += 36;

      // 两人信息卡片
      const cardW = 110;
      const cardH = 100;
      const gap = 24;
      const startX = (width - (cardW * 2 + gap)) / 2;

      [d.person1, d.person2].forEach((p, idx) => {
        const x = startX + idx * (cardW + gap);
        // 卡片背景
        ctx.fillStyle = '#fdf9f0';
        ctx.fillRect(x, y, cardW, cardH);
        ctx.strokeStyle = '#d4c09e';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(x, y, cardW, cardH);

        // 头像
        const cx = x + cardW / 2;
        const cy = y + 30;
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? '#e74c3c' : '#2980b9';
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((p?.name || '?').charAt(0), cx, cy + 6);

        // 名字
        ctx.fillStyle = '#5c3d2e';
        ctx.font = 'bold 14px "Noto Serif SC", serif';
        ctx.fillText(p?.name || '?', cx, cy + 42);

        // 日主
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.font = '12px sans-serif';
        ctx.fillText(`日主：${p?.dayStem || '?'}`, cx, cy + 60);
      });
      y += cardH + 24;

      // 缘分指数
      ctx.font = 'bold 64px sans-serif';
      ctx.fillStyle = UI_COLORS.RED;
      ctx.textAlign = 'center';
      ctx.fillText(`${d.score}`, width / 2, y + 50);

      ctx.font = '16px "Noto Serif SC", serif';
      ctx.fillStyle = UI_COLORS.ACCENT_DEEP;
      ctx.fillText('缘分指数', width / 2, y + 72);
      y += 90;

      // 关系状态
      const stateInfo = d.stateInfo || {};
      ctx.font = '24px sans-serif';
      ctx.fillText(stateInfo.emoji || '💫', width / 2, y);
      y += 36;

      ctx.fillStyle = stateInfo.color || UI_COLORS.ACCENT_DEEP;
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(stateInfo.desc || '', width / 2, y);
      y += 40;

      // 装饰线
      ctx.strokeStyle = UI_COLORS.ACCENT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(m + 40, y);
      ctx.lineTo(width - m - 40, y);
      ctx.stroke();
      y += 24;

      // 宜忌
      if (d.yi && d.yi.length) {
        ctx.fillStyle = '#27ae60';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('宜', m, y);
        let dx = m + 30;
        d.yi.forEach(item => {
          ctx.fillStyle = '#5c3d2e';
          ctx.font = '13px sans-serif';
          ctx.fillText(item, dx, y);
          dx += ctx.measureText(item).width + 30;
        });
        y += 30;
      }

      if (d.ji && d.ji.length) {
        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('忌', m, y);
        let dx = m + 30;
        d.ji.forEach(item => {
          ctx.fillStyle = '#5c3d2e';
          ctx.font = '13px sans-serif';
          ctx.fillText(item, dx, y);
          dx += ctx.measureText(item).width + 30;
        });
        y += 30;
      }

      y += 20;

      // 今日金句
      if (d.quote) {
        const quoteBoxH = 70;
        ctx.fillStyle = '#f0e6d0';
        ctx.fillRect(m, y, width - m * 2, quoteBoxH);
        ctx.strokeStyle = '#d4c09e';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(m, y, width - m * 2, quoteBoxH);

        ctx.fillStyle = '#d4c09e';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('◆ 今日金句 ◆', width / 2, y + 18);

        ctx.fillStyle = '#6b5a4a';
        ctx.font = '14px "Noto Serif SC", serif';
        const quoteLines = this.wrapText(ctx, d.quote, width - m * 2 - 20, '14px "Noto Serif SC", serif');
        quoteLines.forEach((line, i) => {
          ctx.fillText(line, width / 2, y + 36 + i * 22);
        });
        y += quoteBoxH + 20;
      }

      // 底部建议
      ctx.fillStyle = UI_COLORS.ACCENT_DEEP;
      ctx.font = '12px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('缘分天注定，幸福靠经营。', width / 2, y);
      y += 18;

      this.drawFooter(ctx, width, height);
    },

    async drawMatchPoster(ctx, width, height) {
      const m = this.data.profileData;
      const p1 = m.profile1;
      const p2 = m.profile2;
      let y = 105;

      // ========== 双人信息卡片（并排） ==========
      const cardW = 130;
      const cardH = 120;
      const gap = 20;
      const startX = (width - (cardW * 2 + gap)) / 2;

      [p1, p2].forEach((p, idx) => {
        const x = startX + idx * (cardW + gap);
        // 卡片背景
        ctx.fillStyle = '#fdf9f0';
        ctx.fillRect(x, y, cardW, cardH);
        ctx.strokeStyle = '#d4c09e';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(x, y, cardW, cardH);

        // 姓名首字大圆
        const cx = x + cardW / 2;
        const cy = y + 36;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? UI_COLORS.RED : WUXING_HEX['水'];
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((p?.name || '?').charAt(0), cx, cy + 7);

        // 星座
        const c = idx === 0 ? m.constellation : null; // use m.constellation for both names, will draw separately
        ctx.fillStyle = '#5c3d2e';
        ctx.font = 'bold 14px "Noto Serif SC", serif';
        const cName = idx === 0 ? m.constellation?.name1 : m.constellation?.name2;
        const cSymbol = idx === 0 ? m.constellation?.symbol1 : m.constellation?.symbol2;
        ctx.fillText(`${cSymbol || ''} ${cName || ''}`, cx, cy + 44);

        // 日主
        const dayMaster = p?.bazi?.dayMaster?.stem || '';
        ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
        ctx.font = '12px sans-serif';
        ctx.fillText(`日主：${dayMaster}`, cx, cy + 62);
      });
      y += cardH + 18;

      // ========== 中间大分数 ==========
      // 装饰线
      ctx.strokeStyle = UI_COLORS.ACCENT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(width - 60, y);
      ctx.stroke();
      y += 18;

      ctx.font = 'bold 52px sans-serif';
      ctx.fillStyle = UI_COLORS.RED;
      ctx.textAlign = 'center';
      ctx.fillText(`${m.totalScore}%`, width / 2, y + 42);

      ctx.font = '16px "Noto Serif SC", serif';
      ctx.fillStyle = UI_COLORS.ACCENT_DEEP;
      ctx.fillText(m.level || '', width / 2, y + 68);
      y += 90;

      // 装饰线
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(width - 60, y);
      ctx.stroke();
      y += 20;

      // ========== 星座配对区块 ==========
      if (m.constellation) {
        ctx.fillStyle = '#5c3d2e';
        ctx.font = 'bold 15px "Noto Serif SC", serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌟 星座配对', width / 2, y);
        y += 22;

        ctx.font = '20px sans-serif';
        ctx.fillStyle = UI_COLORS.TEXT;
        ctx.fillText(`${m.constellation.symbol1} ${m.constellation.name1}  ×  ${m.constellation.symbol2} ${m.constellation.name2}`, width / 2, y);
        y += 24;

        ctx.font = '13px sans-serif';
        ctx.fillStyle = UI_COLORS.ACCENT_DEEP;
        ctx.fillText(`配对指数：${m.constellation.starDisplay || ''} ${m.constellation.score || 0}%`, width / 2, y);
        y += 22;

        // 评语带底色框
        const comment = m.constellation.comment || '';
        const lines = this.wrapText(ctx, comment, width - 80, '13px "Noto Serif SC", serif');
        const boxH = lines.length * 20 + 16;
        ctx.fillStyle = '#f0e6d0';
        ctx.fillRect(36, y - 4, width - 72, boxH);
        ctx.strokeStyle = '#d4c09e';
        ctx.lineWidth = 0.6;
        ctx.strokeRect(36, y - 4, width - 72, boxH);

        ctx.fillStyle = '#6b5a4a';
        ctx.font = '13px "Noto Serif SC", serif';
        lines.forEach((line, i) => {
          ctx.fillText(line, width / 2, y + 14 + i * 20);
        });
        y += boxH + 18;
      }

      // ========== 八字关系区块 ==========
      ctx.fillStyle = '#5c3d2e';
      ctx.font = 'bold 15px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('☯️ 八字关系', width / 2, y);
      y += 22;

      // 四柱分析表格
      const pillars = m.bazi?.pillarAnalysis;
      if (pillars && pillars.length) {
        const tableLeft = 40;
        const tableRight = width - 40;
        const colW = [40, 50, 50, 36];
        const gapX = 2;
        const colX = [
          tableLeft,
          tableLeft + colW[0] + gapX,
          tableLeft + colW[0] + colW[1] + gapX * 2,
          tableLeft + colW[0] + colW[1] + colW[2] + gapX * 3
        ];
        const rowH = 20;

        // 表头
        ctx.fillStyle = '#f0e6d0';
        ctx.fillRect(tableLeft, y, tableRight - tableLeft, rowH);
        ['柱', '天干', '地支', '关系'].forEach((h, i) => {
          ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(h, colX[i] + colW[i] / 2, y + 14);
        });
        y += rowH + 2;

        // 数据行
        pillars.forEach((p) => {
          const relColor = p.relationClass === 'good' ? WUXING_HEX['木'] : p.relationClass === 'warn' ? UI_COLORS.RED : p.relationClass === 'mixed' ? WUXING_HEX['土'] : UI_COLORS.TEXT_SECONDARY;
          ctx.fillStyle = '#5c3d2e';
          ctx.font = '12px "Noto Serif SC", serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.name, colX[0] + colW[0] / 2, y + 14);
          ctx.fillText(`${p.stem1}${p.stem2}`, colX[1] + colW[1] / 2, y + 14);
          ctx.fillText(`${p.branch1}${p.branch2}`, colX[2] + colW[2] / 2, y + 14);
          ctx.fillStyle = relColor;
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText(p.relation, colX[3] + colW[3] / 2, y + 14);
          y += rowH + 2;
        });
        y += 10;
      } else {
        // 兼容旧数据
        const relationItems = [
          { label: '天干五合', value: m.bazi?.heavenlyText || '无', good: m.bazi?.heavenlyMerge >= 0 },
          { label: '地支六冲', value: m.bazi?.earthlyText || '无', warn: m.bazi?.earthlyConflict },
          { label: '三合局', value: m.bazi?.tripleText || '无', good: (m.bazi?.tripleText || '').includes('✅') }
        ];

        relationItems.forEach(item => {
          ctx.fillStyle = UI_COLORS.TEXT_SECONDARY;
          ctx.font = '13px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(item.label, 50, y);

          if (item.warn) {
            ctx.fillStyle = UI_COLORS.RED;
          } else if (item.good) {
            ctx.fillStyle = WUXING_HEX['木'];
          } else {
            ctx.fillStyle = UI_COLORS.TEXT_MUTED;
          }
          ctx.font = '13px sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(item.value, width - 50, y);
          y += 22;
        });
        y += 10;
      }

      // ========== 缘分解读 ==========
      if (m.baziAdvice) {
        ctx.fillStyle = '#5c3d2e';
        ctx.font = 'bold 15px "Noto Serif SC", serif';
        ctx.textAlign = 'center';
        ctx.fillText('💌 缘分解读', width / 2, y);
        y += 22;

        const adviceLines = this.wrapText(ctx, m.baziAdvice, width - 80, '13px "Noto Serif SC", serif');
        const adviceBoxH = adviceLines.length * 20 + 16;
        ctx.fillStyle = '#fdf9f0';
        ctx.fillRect(36, y - 4, width - 72, adviceBoxH);
        ctx.strokeStyle = '#d4c09e';
        ctx.lineWidth = 0.6;
        ctx.strokeRect(36, y - 4, width - 72, adviceBoxH);

        ctx.fillStyle = '#6b5a4a';
        ctx.font = '13px "Noto Serif SC", serif';
        adviceLines.forEach((line, i) => {
          ctx.fillText(line, width / 2, y + 14 + i * 20);
        });
        y += adviceBoxH + 14;
      }

      // ========== 底部建议 ==========
      ctx.fillStyle = UI_COLORS.ACCENT_DEEP;
      ctx.font = '12px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('缘分天注定，幸福靠经营。', width / 2, y);
      y += 18;

      this.drawFooter(ctx, width, height);
    },

    drawFooter(ctx, width, height) {
      const now = new Date();
      ctx.font = '12px sans-serif';
      ctx.fillStyle = UI_COLORS.TEXT_MUTED;
      ctx.textAlign = 'center';
      ctx.fillText(`生成于 ${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`, width / 2, height - 44);

      ctx.font = '11px sans-serif';
      ctx.fillStyle = UI_COLORS.TEXT_MUTED;
      ctx.textAlign = 'center';
      ctx.fillText('仅供娱乐参考，切勿轻信，珍视现实生活', width / 2, height - 22);
    },

    exportCanvas(canvas, ctx, width, height, dpr) {
      return new Promise((resolve) => {
        wx.canvasToTempFilePath({
          canvas,
          x: 0, y: 0,
          width: width * dpr,
          height: height * dpr,
          destWidth: width * dpr,
          destHeight: height * dpr,
          fileType: 'png',
          quality: 1,
          success: (res) => resolve(res.tempFilePath),
          fail: () => {
            wx.showToast({ title: '生成失败', icon: 'none' });
            resolve(null);
          }
        }, this);
      });
    },

    async savePoster() {
      const path = await this.generatePoster();
      if (!path) return;
      wx.saveImageToPhotosAlbum({
        filePath: path,
        success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
        fail: () => wx.showToast({ title: '保存失败，请授权相册权限', icon: 'none' })
      });
    },

    async sharePoster() {
      const path = await this.generatePoster();
      if (!path) return;
      wx.shareImageMenu({ path });
    }
  }
});
