// pages/index/index.js
const app = getApp()

Page({
  data: {
    isLogin: false,
    userInfo: {},
    healthData: {
      calorieGoal: 2000,
      proteinGoal: 60,
      carbsGoal: 250,
      fatGoal: 60
    },
    todayDiet: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0
    },
    calorieProgress: 0,
    recommendRecipes: [],
    reminders: []
  },

  onLoad() {
    this.checkLoginStatus()
    this.loadRecommendRecipes()
    this.loadTodayDiet()
  },

  onShow() {
    this.checkLoginStatus()
    this.loadTodayDiet()
  },

  // 检查登录状态
  checkLoginStatus() {
    const userInfo = app.globalData.userInfo
    if (userInfo) {
      this.setData({
        isLogin: true,
        userInfo: userInfo
      })
    }
  },

  // 处理微信登录
  handleLogin() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo
        app.globalData.userInfo = userInfo
        this.setData({
          isLogin: true,
          userInfo: userInfo
        })
        
        // 保存用户信息到本地
        wx.setStorageSync('userInfo', userInfo)
        
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        })
      },
      fail: (err) => {
        console.error('登录失败:', err)
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        })
      }
    })
  },

  // 加载推荐菜谱
  loadRecommendRecipes() {
    // 模拟推荐菜谱数据
    const recommendRecipes = [
      {
        id: 1,
        name: '番茄炒蛋',
        image: '/images/recipes/tomato-egg.jpg',
        cookingTime: 15,
        calories: 180,
        tags: ['家常', '快手', '营养'],
        difficulty: '简单'
      },
      {
        id: 2,
        name: '清蒸鲈鱼',
        image: '/images/recipes/steamed-fish.jpg',
        cookingTime: 25,
        calories: 220,
        tags: ['健康', '低脂', '高蛋白'],
        difficulty: '中等'
      },
      {
        id: 3,
        name: '麻婆豆腐',
        image: '/images/recipes/mapo-tofu.jpg',
        cookingTime: 20,
        calories: 280,
        tags: ['川菜', '下饭', '辣'],
        difficulty: '中等'
      }
    ]

    this.setData({
      recommendRecipes: recommendRecipes
    })
  },

  // 加载今日饮食数据
  loadTodayDiet() {
    if (!this.data.isLogin) return

    // 模拟今日饮食数据
    const todayDiet = {
      calories: 1200,
      protein: 45,
      carbs: 180,
      fat: 35
    }

    const calorieProgress = Math.min((todayDiet.calories / this.data.healthData.calorieGoal) * 100, 100)

    this.setData({
      todayDiet: todayDiet,
      calorieProgress: calorieProgress.toFixed(1)
    })
  },

  // 跳转到菜谱详情
  goToRecipeDetail(e) {
    const recipeId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/recipe/recipe-detail?id=${recipeId}`
    })
  },

  // 跳转到菜谱列表
  goToRecipeList() {
    wx.navigateTo({
      url: '/pages/recipe/recipe-list'
    })
  },

  // 跳转到饮食记录
  goToDietRecord() {
    if (!this.data.isLogin) {
      this.handleLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/diet/diet-record'
    })
  },

  // 跳转到采购清单
  goToShoppingList() {
    if (!this.data.isLogin) {
      this.handleLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/shopping/shopping-list'
    })
  },

  // 根据食材搜索菜谱
  goToRecipeByIngredients() {
    if (!this.data.isLogin) {
      this.handleLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/recipe/recipe-by-ingredients'
    })
  },

  // 跳转到饮食分析
  goToDietAnalysis() {
    if (!this.data.isLogin) {
      this.handleLogin()
      return
    }
    wx.navigateTo({
      url: '/pages/diet/diet-analysis'
    })
  },

  // 处理提醒操作
  handleReminderAction(e) {
    const reminderId = e.currentTarget.dataset.id
    // 处理提醒操作逻辑
    console.log('处理提醒:', reminderId)
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadRecommendRecipes()
    this.loadTodayDiet()
    wx.stopPullDownRefresh()
  }
})