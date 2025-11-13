// pages/recipe/recipe-detail.js
const app = getApp()

Page({
  data: {
    recipeId: null,
    recipe: null,
    isCollected: false,
    showSteps: false,
    currentStep: 0,
    showShareModal: false,
    
    // 模拟菜谱数据
    mockRecipe: {
      id: 1,
      name: '番茄炒蛋',
      image: '/images/recipes/tomato-egg.jpg',
      cookingTime: 15,
      calories: 180,
      difficulty: '简单',
      cuisine: '家常菜',
      tags: ['家常', '快手', '健康'],
      ingredients: [
        { name: '番茄', amount: '2个' },
        { name: '鸡蛋', amount: '3个' },
        { name: '葱', amount: '1根' },
        { name: '盐', amount: '适量' },
        { name: '油', amount: '适量' }
      ],
      steps: [
        {
          step: 1,
          description: '番茄洗净切块，鸡蛋打散备用',
          time: '3分钟',
          tip: '番茄可以先用开水烫一下，更容易去皮'
        },
        {
          step: 2,
          description: '热锅凉油，倒入蛋液炒熟盛出',
          time: '2分钟',
          tip: '鸡蛋不要炒得太老，保持嫩滑'
        },
        {
          step: 3,
          description: '锅中留底油，放入番茄块翻炒',
          time: '3分钟',
          tip: '炒至番茄出汁，口感更好'
        },
        {
          step: 4,
          description: '加入炒好的鸡蛋，加盐调味',
          time: '2分钟',
          tip: '最后撒上葱花增加香气'
        }
      ],
      nutrition: {
        protein: 12,
        carbs: 8,
        fat: 10,
        fiber: 2
      },
      tips: [
        '番茄选择熟透的，味道更甜',
        '可以加入少量糖平衡酸味',
        '喜欢汤汁多的可以加少量水'
      ],
      likes: 1234,
      views: 5678,
      comments: 89
    }
  },

  onLoad(options) {
    const recipeId = options.id || 1
    this.setData({
      recipeId: recipeId
    })
    this.loadRecipeDetail(recipeId)
  },

  onShow() {
    // 检查收藏状态
    this.checkCollectStatus()
  },

  // 加载菜谱详情
  loadRecipeDetail(recipeId) {
    app.showLoading('加载中...')
    
    // 模拟API调用
    setTimeout(() => {
      const recipe = this.data.mockRecipe
      recipe.id = parseInt(recipeId)
      
      this.setData({
        recipe: recipe
      })
      
      app.hideLoading()
      
      // 更新浏览记录
      this.updateViewCount()
    }, 1000)
  },

  // 检查收藏状态
  checkCollectStatus() {
    if (!app.globalData.isLogin) return
    
    const collectedRecipes = wx.getStorageSync('collectedRecipes') || []
    const isCollected = collectedRecipes.includes(this.data.recipeId)
    
    this.setData({
      isCollected: isCollected
    })
  },

  // 切换收藏状态
  toggleCollect() {
    if (!app.globalData.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    const collectedRecipes = wx.getStorageSync('collectedRecipes') || []
    const isCollected = this.data.isCollected
    
    if (isCollected) {
      // 取消收藏
      const index = collectedRecipes.indexOf(this.data.recipeId)
      if (index > -1) {
        collectedRecipes.splice(index, 1)
      }
    } else {
      // 添加收藏
      collectedRecipes.push(this.data.recipeId)
    }
    
    wx.setStorageSync('collectedRecipes', collectedRecipes)
    
    this.setData({
      isCollected: !isCollected
    })
    
    app.showToast(isCollected ? '取消收藏' : '收藏成功', 'success')
  },

  // 显示/隐藏步骤
  toggleSteps() {
    this.setData({
      showSteps: !this.data.showSteps
    })
  },

  // 切换步骤
  switchStep(e) {
    const step = e.currentTarget.dataset.step
    this.setData({
      currentStep: step
    })
  },

  // 下一步
  nextStep() {
    if (this.data.currentStep < this.data.recipe.steps.length - 1) {
      this.setData({
        currentStep: this.data.currentStep + 1
      })
    }
  },

  // 上一步
  prevStep() {
    if (this.data.currentStep > 0) {
      this.setData({
        currentStep: this.data.currentStep - 1
      })
    }
  },

  // 显示分享模态框
  showShareModal() {
    this.setData({
      showShareModal: true
    })
  },

  // 隐藏分享模态框
  hideShareModal() {
    this.setData({
      showShareModal: false
    })
  },

  // 分享给好友
  shareToFriend() {
    this.hideShareModal()
    app.showToast('分享成功', 'success')
  },

  // 生成分享图片
  generateShareImage() {
    app.showLoading('生成中...')
    
    // 模拟生成分享图片
    setTimeout(() => {
      app.hideLoading()
      this.hideShareModal()
      app.showToast('图片已保存到相册', 'success')
    }, 2000)
  },

  // 更新浏览记录
  updateViewCount() {
    // 这里应该调用API更新浏览数
    console.log('更新浏览记录:', this.data.recipeId)
  },

  // 点赞
  likeRecipe() {
    if (!app.globalData.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    // 模拟点赞操作
    const recipe = { ...this.data.recipe }
    recipe.likes += 1
    
    this.setData({
      recipe: recipe
    })
    
    app.showToast('点赞成功', 'success')
  },

  // 查看评论
  viewComments() {
    wx.navigateTo({
      url: `/pages/recipe/recipe-comments?id=${this.data.recipeId}`
    })
  },

  // 开始烹饪
  startCooking() {
    this.setData({
      showSteps: true,
      currentStep: 0
    })
  },

  // 添加到采购清单
  addToShoppingList() {
    if (!app.globalData.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    const shoppingList = wx.getStorageSync('shoppingList') || []
    const recipe = this.data.recipe
    
    recipe.ingredients.forEach(ingredient => {
      const existingItem = shoppingList.find(item => item.name === ingredient.name)
      if (existingItem) {
        existingItem.amount = ingredient.amount
      } else {
        shoppingList.push({
          name: ingredient.name,
          amount: ingredient.amount,
          checked: false
        })
      }
    })
    
    wx.setStorageSync('shoppingList', shoppingList)
    
    app.showToast('已添加到采购清单', 'success')
  },

  // 分享功能
  onShareAppMessage() {
    const recipe = this.data.recipe
    return {
      title: recipe.name + ' - 智能菜谱推荐',
      path: `/pages/recipe/recipe-detail?id=${recipe.id}`,
      imageUrl: recipe.image
    }
  },

  onShareTimeline() {
    const recipe = this.data.recipe
    return {
      title: recipe.name + ' - 智能菜谱推荐',
      imageUrl: recipe.image
    }
  }
})