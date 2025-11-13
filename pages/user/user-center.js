// pages/user/user-center.js
const app = getApp()

Page({
  data: {
    isLogin: false,
    userInfo: null,
    userDesc: '健康饮食，从今天开始',
    stats: {
      recipeCount: 0,
      continuousDays: 0,
      healthScore: 85
    },
    healthData: {
      height: null,
      weight: null,
      bmi: null,
      calorieGoal: 2000,
      age: null,
      gender: null,
      activityLevel: null,
      goals: []
    },
    showHealthModal: false,
    editHealthData: {},
    activityLevels: ['久坐', '轻度活动', '中度活动', '重度活动'],
    activityIndex: 0,
    healthGoals: ['减脂', '增肌', '维持体重', '改善健康']
  },

  onLoad() {
    this.checkLoginStatus()
    this.loadUserData()
  },

  onShow() {
    this.checkLoginStatus()
    this.loadUserData()
  },

  // 检查登录状态
  checkLoginStatus() {
    const isLogin = app.globalData.isLogin
    const userInfo = app.globalData.userInfo
    
    this.setData({
      isLogin,
      userInfo
    })
  },

  // 加载用户数据
  loadUserData() {
    if (!this.data.isLogin) return
    
    // 从本地存储加载数据
    const stats = wx.getStorageSync('userStats') || {
      recipeCount: 12,
      continuousDays: 7,
      healthScore: 85
    }
    
    const healthData = wx.getStorageSync('healthData') || {
      height: null,
      weight: null,
      bmi: null,
      calorieGoal: 2000,
      age: null,
      gender: null,
      activityLevel: null,
      goals: []
    }
    
    this.setData({
      stats,
      healthData
    })
  },

  // 微信登录
  login() {
    if (this.data.isLogin) return

    app.showLoading('登录中...')
    
    Promise.all([app.wxLogin(), app.getUserInfo()])
      .then(([code, userInfo]) => {
        // 模拟登录成功
        app.globalData.isLogin = true
        app.globalData.userInfo = userInfo
        
        // 保存到本地存储
        wx.setStorageSync('token', 'mock_token_' + Date.now())
        wx.setStorageSync('userInfo', userInfo)
        
        this.setData({
          isLogin: true,
          userInfo
        })
        
        app.showToast('登录成功', 'success')
        
        // 加载用户数据
        this.loadUserData()
      })
      .catch(error => {
        console.error('登录失败:', error)
        app.showToast('登录失败，请重试')
      })
      .finally(() => {
        app.hideLoading()
      })
  },

  // 退出登录
  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除登录状态
          app.globalData.isLogin = false
          app.globalData.userInfo = null
          
          // 清除本地存储
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          
          this.setData({
            isLogin: false,
            userInfo: null
          })
          
          app.showToast('退出成功', 'success')
        }
      }
    })
  },

  // 编辑健康数据
  editHealthData() {
    if (!this.data.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    this.setData({
      showHealthModal: true,
      editHealthData: { ...this.data.healthData },
      activityIndex: this.data.healthData.activityLevel || 0
    })
  },

  // 隐藏健康数据模态框
  hideHealthModal() {
    this.setData({
      showHealthModal: false
    })
  },

  // 身高输入
  onHeightInput(e) {
    this.setData({
      'editHealthData.height': e.detail.value
    })
    this.calculateBMI()
  },

  // 体重输入
  onWeightInput(e) {
    this.setData({
      'editHealthData.weight': e.detail.value
    })
    this.calculateBMI()
  },

  // 年龄输入
  onAgeInput(e) {
    this.setData({
      'editHealthData.age': e.detail.value
    })
  },

  // 计算BMI
  calculateBMI() {
    const { height, weight } = this.data.editHealthData
    
    if (height && weight) {
      const heightInMeters = height / 100
      const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1)
      
      this.setData({
        'editHealthData.bmi': bmi
      })
      
      // 根据BMI计算推荐热量目标
      this.calculateCalorieGoal()
    }
  },

  // 计算热量目标
  calculateCalorieGoal() {
    const { weight, height, age, gender, activityLevel } = this.data.editHealthData
    
    if (weight && height && age && gender) {
      // 基础代谢率计算（简化版）
      let bmr = 0
      if (gender === 'male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
      } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age)
      }
      
      // 活动系数
      const activityFactors = [1.2, 1.375, 1.55, 1.725]
      const activityFactor = activityFactors[activityLevel] || 1.2
      
      const calorieGoal = Math.round(bmr * activityFactor)
      
      this.setData({
        'editHealthData.calorieGoal': calorieGoal
      })
    }
  },

  // 选择性别
  selectGender(e) {
    const gender = e.currentTarget.dataset.gender
    this.setData({
      'editHealthData.gender': gender
    })
    this.calculateCalorieGoal()
  },

  // 活动水平改变
  onActivityChange(e) {
    const index = e.detail.value
    this.setData({
      activityIndex: index,
      'editHealthData.activityLevel': parseInt(index)
    })
    this.calculateCalorieGoal()
  },

  // 切换健康目标
  toggleGoal(e) {
    const goal = e.currentTarget.dataset.goal
    const goals = [...this.data.editHealthData.goals]
    
    if (goals.includes(goal)) {
      const index = goals.indexOf(goal)
      goals.splice(index, 1)
    } else {
      goals.push(goal)
    }
    
    this.setData({
      'editHealthData.goals': goals
    })
  },

  // 保存健康数据
  saveHealthData() {
    const healthData = this.data.editHealthData
    
    // 验证数据
    if (!healthData.height || !healthData.weight || !healthData.age || !healthData.gender) {
      app.showToast('请填写完整信息')
      return
    }
    
    // 保存到本地存储
    wx.setStorageSync('healthData', healthData)
    
    this.setData({
      healthData,
      showHealthModal: false
    })
    
    app.showToast('保存成功', 'success')
  },

  // 跳转到家庭组
  goToFamilyGroup() {
    if (!this.data.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    wx.navigateTo({
      url: '/pages/user/family-group'
    })
  },

  // 跳转到健康数据
  goToHealthData() {
    if (!this.data.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    wx.navigateTo({
      url: '/pages/diet/diet-analysis'
    })
  },

  // 跳转到我的收藏
  goToCollection() {
    if (!this.data.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    wx.navigateTo({
      url: '/pages/user/my-collection'
    })
  },

  // 跳转到采购清单
  goToShoppingList() {
    if (!this.data.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    wx.navigateTo({
      url: '/pages/ingredients/shopping-list'
    })
  },

  // 跳转到食材管理
  goToIngredients() {
    if (!this.data.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    wx.navigateTo({
      url: '/pages/ingredients/ingredients-manage'
    })
  },

  // 跳转到历史记录
  goToHistory() {
    if (!this.data.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    wx.navigateTo({
      url: '/pages/diet/history'
    })
  },

  // 跳转到设置
  goToSettings() {
    wx.navigateTo({
      url: '/pages/user/settings'
    })
  },

  // 跳转到意见反馈
  goToFeedback() {
    wx.navigateTo({
      url: '/pages/user/feedback'
    })
  },

  // 跳转到关于我们
  goToAbout() {
    wx.navigateTo({
      url: '/pages/user/about'
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '智能菜谱推荐 - 让健康饮食更简单',
      path: '/pages/user/user-center',
      imageUrl: '/images/share-cover.jpg'
    }
  },

  onShareTimeline() {
    return {
      title: '智能菜谱推荐 - 让健康饮食更简单',
      imageUrl: '/images/share-cover.jpg'
    }
  }
})