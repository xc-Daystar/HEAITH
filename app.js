// app.js
App({
  onLaunch(options) {
    console.log('小程序启动', options);
    
    // 检查登录状态
    this.checkLoginStatus();
    
    // 获取系统信息
    this.getSystemInfo();
    
    // 初始化云开发
    this.initCloud();
  },
  
  onShow(options) {
    console.log('小程序显示', options);
  },
  
  onHide() {
    console.log('小程序隐藏');
  },
  
  onError(msg) {
    console.error('小程序错误:', msg);
  },
  
  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (token && userInfo) {
      this.globalData.isLogin = true;
      this.globalData.userInfo = userInfo;
    } else {
      this.globalData.isLogin = false;
      this.globalData.userInfo = null;
    }
  },
  
  // 获取系统信息
  getSystemInfo() {
    try {
      const systemInfo = wx.getSystemInfoSync();
      this.globalData.systemInfo = systemInfo;
      console.log('系统信息:', systemInfo);
    } catch (error) {
      console.error('获取系统信息失败:', error);
    }
  },
  
  // 初始化云开发
  initCloud() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      return;
    }
    
    wx.cloud.init({
      env: 'smart-recipe-env', // 云环境ID
      traceUser: true,
    });
    
    this.globalData.cloud = wx.cloud;
  },
  
  // 微信登录
  wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            resolve(res.code);
          } else {
            reject(new Error('登录失败'));
          }
        },
        fail: reject
      });
    });
  },
  
  // 获取用户信息
  getUserInfo() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: (res) => {
          resolve(res.userInfo);
        },
        fail: reject
      });
    });
  },
  
  // 显示提示信息
  showToast(title, icon = 'none') {
    wx.showToast({
      title,
      icon,
      duration: 2000
    });
  },
  
  // 显示加载中
  showLoading(title = '加载中...') {
    wx.showLoading({
      title,
      mask: true
    });
  },
  
  // 隐藏加载中
  hideLoading() {
    wx.hideLoading();
  },
  
  // 全局数据
  globalData: {
    isLogin: false,
    userInfo: null,
    systemInfo: null,
    cloud: null,
    // 用户健康数据
    healthData: {
      height: 0,
      weight: 0,
      age: 0,
      gender: '',
      activityLevel: '',
      healthGoals: []
    },
    // 今日饮食数据
    todayDiet: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      meals: []
    }
  }
});