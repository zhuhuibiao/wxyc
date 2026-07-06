const storage = require('../../utils/storage');
const lunar = require('../../utils/lunar');

Page({
  data: {
    name: '',
    gender: 'male',
    birthType: 'solar',
    birthDate: '',
    birthTime: '',
    yearDisplay: '选择',
    monthDisplay: '选择',
    dayDisplay: '选择',
    shichen: '--',
    location: { province: '', city: '', district: '' },
    timeSkipped: false,
    lunarRef: '',
    solarRef: ''
  },

  onLoad() {},

  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onGenderSelect(e) {
    this.setData({ gender: e.currentTarget.dataset.gender });
  },

  onCalendarToggle(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ birthType: type });
    this.updateCalendarRef();
  },

  onDateChange(e) {
    const val = e.detail.value;
    this.setData({ birthDate: val });
    if (val) {
      const parts = val.split('-');
      this.setData({
        yearDisplay: parts[0] + '年',
        monthDisplay: parts[1] + '月',
        dayDisplay: parts[2] + '日'
      });
    }
    this.updateCalendarRef();
  },

  onTimeChange(e) {
    this.setData({ birthTime: e.detail.value, timeSkipped: false });
    this.updateShichen();
  },

  onSkipTime() {
    this.setData({ birthTime: '23:00', timeSkipped: true, shichen: '子时' });
    wx.showToast({ title: '已默认子时 (23:00)', icon: 'none' });
  },

  onLocationChange(e) {
    this.setData({
      location: {
        province: e.detail.value[0],
        city: e.detail.value[1],
        district: e.detail.value[2]
      }
    });
  },

  updateCalendarRef() {
    const { birthDate, birthType } = this.data;
    if (!birthDate) {
      this.setData({ lunarRef: '', solarRef: '' });
      return;
    }
    const parts = birthDate.split('-');
    const year = parseInt(parts[0]), month = parseInt(parts[1]), day = parseInt(parts[2]);

    if (birthType === 'solar') {
      const lunarDate = lunar.solarToLunar(year, month, day);
      if (lunarDate) {
        const ref = lunarDate.year + '年' + lunarDate.month + '月' + lunarDate.day + '日';
        this.setData({ lunarRef: ref, solarRef: '' });
      }
    } else {
      const solarDate = lunar.lunarToSolar(year, month, day, false);
      if (solarDate) {
        const ref = solarDate.year + '年' + solarDate.month + '月' + solarDate.day + '日';
        this.setData({ solarRef: ref, lunarRef: '' });
      }
    }
  },

  updateShichen() {
    if (!this.data.birthTime) return;
    const [h, m] = this.data.birthTime.split(':').map(Number);
    const name = lunar.getShichen(h, m);
    this.setData({ shichen: name });
  },

  onSubmit() {
    if (!this.data.birthDate) {
      wx.showToast({ title: '请选择出生日期', icon: 'none' });
      return;
    }

    const dateParts = this.data.birthDate.split('-');
    const year = parseInt(dateParts[0]);
    const month = parseInt(dateParts[1]);
    const day = parseInt(dateParts[2]);

    if (year < 1950 || year > 2050) {
      wx.showToast({ title: '仅支持 1950-2050 年', icon: 'none' });
      return;
    }

    if (this.data.birthType === 'lunar') {
      const solar = lunar.lunarToSolar(year, month, day, false);
      if (!solar || solar.year < 1950 || solar.year > 2050) {
        wx.showToast({ title: '农历日期无效，请检查', icon: 'none' });
        return;
      }
    } else {
      const testDate = new Date(year, month - 1, day);
      if (testDate.getDate() !== day || testDate.getMonth() + 1 !== month) {
        wx.showToast({ title: '日期无效', icon: 'none' });
        return;
      }
    }

    let hour = 23, minute = 0;
    if (this.data.birthTime && !this.data.timeSkipped) {
      const t = this.data.birthTime.split(':');
      hour = parseInt(t[0]);
      minute = parseInt(t[1]);
    }

    const profile = storage.addProfile({
      name: this.data.name || '未命名',
      gender: this.data.gender,
      birthType: this.data.birthType,
      birthYear: year,
      birthMonth: month,
      birthDay: day,
      birthHour: hour,
      birthMinute: minute,
      location: this.data.location.province ? this.data.location : { province: '北京', city: '北京', district: '东城区' }
    });

    if (profile.error) {
      wx.showToast({ title: profile.message, icon: 'none' });
      return;
    }

    storage.setCurrentProfileId(profile.id);

    wx.showToast({ title: '排盘成功', icon: 'success' });
    setTimeout(() => {
      wx.navigateBack();
    }, 500);
  }
});
