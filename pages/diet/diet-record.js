// pages/diet/diet-record.js
const app = getApp()

Page({
  data: {
    currentDate: '',
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    calorieGoal: 2000,
    calorieProgress: 0,
    
    activeMeal: 'breakfast',
    showAddFoodModal: false,
    showCameraModal: false,
    
    // 食物数据
    currentMealFoods: [],
    newFood: {
      name: '',
      weight: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: ''
    },
    
    // 模拟数据
    dietRecords: {
      '2024-01-01': {
        breakfast: [
          { id: 1, name: '牛奶', weight: 250, calories: 150, protein: 8, carbs: 12, fat: 8 },
          { id: 2, name: '鸡蛋', weight: 50, calories: 70, protein: 6, carbs: 1, fat: 5 }
        ],
        lunch: [
          { id: 3, name: '米饭', weight: 200, calories: 260, protein: 6, carbs: 58, fat: 1 },
          { id: 4, name: '红烧肉', weight: 150, calories: 450, protein: 25, carbs: 10, fat: 35 }
        ],
        dinner: [
          { id: 5, name: '清蒸鱼', weight: 200, calories: 180, protein: 30, carbs: 2, fat: 6 }
        ],
        snack: []
      }
    }
  },

  onLoad(options) {
    this.initDate()
    this.loadDietData()
    
    // 如果有类型参数，设置当前餐次
    if (options.type) {
      this.setData({
        activeMeal: options.type === 'water' ? 'snack' : options.type
      })
    }
  },

  onShow() {
    this.loadDietData()
  },

  // 初始化日期
  initDate() {
    const today = new Date()
    const dateStr = today.toISOString().split('T')[0]
    this.setData({
      currentDate: this.formatDate(today)
    })
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  // 加载饮食数据
  loadDietData() {
    const dateKey = this.data.currentDate
    const records = this.data.dietRecords[dateKey] || {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: []
    }
    
    // 计算总营养
    let totalCalories = 0
    let totalProtein = 0
    let totalCarbs = 0
    let totalFat = 0
    
    Object.values(records).forEach(meal => {
      meal.forEach(food => {
        totalCalories += food.calories
        totalProtein += food.protein
        totalCarbs += food.carbs
        totalFat += food.fat
      })
    })
    
    const calorieProgress = Math.min((totalCalories / this.data.calorieGoal) * 100, 100)
    
    this.setData({
      totalCalories,
      totalProtein: totalProtein.toFixed(1),
      totalCarbs: totalCarbs.toFixed(1),
      totalFat: totalFat.toFixed(1),
      calorieProgress: calorieProgress.toFixed(1),
      currentMealFoods: records[this.data.activeMeal]
    })
  },

  // 前一天
  prevDay() {
    const current = new Date(this.data.currentDate)
    current.setDate(current.getDate() - 1)
    this.setData({
      currentDate: this.formatDate(current)
    })
    this.loadDietData()
  },

  // 后一天
  nextDay() {
    const current = new Date(this.data.currentDate)
    current.setDate(current.getDate() + 1)
    this.setData({
      currentDate: this.formatDate(current)
    })
    this.loadDietData()
  },

  // 回到今天
  goToToday() {
    const today = new Date()
    this.setData({
      currentDate: this.formatDate(today)
    })
    this.loadDietData()
  },

  // 切换餐次
  switchMeal(e) {
    const meal = e.currentTarget.dataset.meal
    const dateKey = this.data.currentDate
    const records = this.data.dietRecords[dateKey] || {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: []
    }
    
    this.setData({
      activeMeal: meal,
      currentMealFoods: records[meal] || []
    })
  },

  // 显示添加食物模态框
  showAddFoodModal() {
    this.setData({
      showAddFoodModal: true,
      newFood: {
        name: '',
        weight: '',
        calories: '',
        protein: '',
        carbs: '',
        fat: ''
      }
    })
  },

  // 隐藏添加食物模态框
  hideAddFoodModal() {
    this.setData({
      showAddFoodModal: false
    })
  },

  // 食物名称输入
  onFoodNameInput(e) {
    this.setData({
      'newFood.name': e.detail.value
    })
  },

  // 食物重量输入
  onFoodWeightInput(e) {
    const weight = e.detail.value
    this.setData({
      'newFood.weight': weight
    })
    
    // 根据重量自动计算热量（简单估算）
    if (weight && this.data.newFood.name) {
      const estimatedCalories = this.estimateCalories(this.data.newFood.name, weight)
      this.setData({
        'newFood.calories': estimatedCalories
      })
    }
  },

  // 食物热量输入
  onFoodCaloriesInput(e) {
    this.setData({
      'newFood.calories': e.detail.value
    })
  },

  // 估算食物热量
  estimateCalories(foodName, weight) {
    const foodDatabase = {
      '米饭': 130,
      '面条': 140,
      '面包': 265,
      '鸡蛋': 140,
      '牛奶': 54,
      '鸡肉': 165,
      '猪肉': 242,
      '牛肉': 250,
      '鱼肉': 120,
      '蔬菜': 25,
      '水果': 50
    }
    
    const baseCalorie = foodDatabase[foodName] || 100
    return Math.round((baseCalorie * weight) / 100)
  },

  // 添加食物
  addFood() {
    const { name, weight, calories } = this.data.newFood
    
    if (!name || !weight || !calories) {
      app.showToast('请填写完整信息')
      return
    }
    
    const newFood = {
      id: Date.now(),
      name: name,
      weight: parseInt(weight),
      calories: parseInt(calories),
      protein: Math.round(calories * 0.15 / 4), // 简单估算
      carbs: Math.round(calories * 0.55 / 4),
      fat: Math.round(calories * 0.3 / 9)
    }
    
    // 更新数据
    const dateKey = this.data.currentDate
    const meal = this.data.activeMeal
    
    if (!this.data.dietRecords[dateKey]) {
      this.data.dietRecords[dateKey] = {
        breakfast: [],
        lunch: [],
        dinner: [],
        snack: []
      }
    }
    
    this.data.dietRecords[dateKey][meal].push(newFood)
    
    this.setData({
      showAddFoodModal: false
    })
    
    this.loadDietData()
    app.showToast('添加成功', 'success')
  },

  // 编辑食物
  editFood(e) {
    const foodId = e.currentTarget.dataset.id
    const food = this.data.currentMealFoods.find(item => item.id === foodId)
    
    if (food) {
      this.setData({
        showAddFoodModal: true,
        newFood: { ...food }
      })
    }
  },

  // 删除食物
  deleteFood(e) {
    const foodId = e.currentTarget.dataset.id
    const dateKey = this.data.currentDate
    const meal = this.data.activeMeal
    
    if (this.data.dietRecords[dateKey] && this.data.dietRecords[dateKey][meal]) {
      this.data.dietRecords[dateKey][meal] = this.data.dietRecords[dateKey][meal].filter(
        item => item.id !== foodId
      )
      
      this.loadDietData()
      app.showToast('删除成功', 'success')
    }
  },

  // 拍照识别
  takePhoto() {
    if (!app.globalData.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    this.setData({
      showCameraModal: true
    })
  },

  // 隐藏拍照模态框
  hideCameraModal() {
    this.setData({
      showCameraModal: false
    })
  },

  // 相机错误处理
  onCameraError(e) {
    console.error('相机错误:', e.detail)
    app.showToast('相机启动失败')
  },

  // 拍照
  takePicture() {
    const ctx = wx.createCameraContext()
    ctx.takePhoto({
      quality: 'high',
      success: (res) => {
        // 模拟图像识别
        this.recognizeFoodFromImage(res.tempImagePath)
      },
      fail: (err) => {
        console.error('拍照失败:', err)
        app.showToast('拍照失败')
      }
    })
  },

  // 图像识别食物
  recognizeFoodFromImage(imagePath) {
    app.showLoading('识别中...')
    
    // 模拟API调用
    setTimeout(() => {
      const recognizedFoods = [
        { name: '苹果', confidence: 0.95 },
        { name: '香蕉', confidence: 0.87 },
        { name: '橙子', confidence: 0.76 }
      ]
      
      app.hideLoading()
      
      if (recognizedFoods.length > 0) {
        const bestMatch = recognizedFoods[0]
        this.setData({
          showCameraModal: false,
          'newFood.name': bestMatch.name
        })
        this.showAddFoodModal()
        app.showToast(`识别到: ${bestMatch.name}`)
      } else {
        app.showToast('未识别到食物')
      }
    }, 2000)
  },

  // 扫码识别
  scanBarcode() {
    if (!app.globalData.isLogin) {
      app.showToast('请先登录')
      return
    }
    
    wx.scanCode({
      success: (res) => {
        this.recognizeFoodFromBarcode(res.result)
      },
      fail: (err) => {
        console.error('扫码失败:', err)
        app.showToast('扫码失败')
      }
    })
  },

  // 根据条形码识别食物
  recognizeFoodFromBarcode(barcode) {
    app.showLoading('识别中...')
    
    // 模拟API调用
    setTimeout(() => {
      const foodInfo = {
        name: '蒙牛纯牛奶',
        brand: '蒙牛',
        weight: 250,
        calories: 150,
        protein: 8,
        carbs: 12,
        fat: 8
      }
      
      app.hideLoading()
      
      this.setData({
        'newFood.name': foodInfo.name,
        'newFood.weight': foodInfo.weight,
        'newFood.calories': foodInfo.calories,
        'newFood.protein': foodInfo.protein,
        'newFood.carbs': foodInfo.carbs,
        'newFood.fat': foodInfo.fat
      })
      
      this.showAddFoodModal()
      app.showToast(`识别到: ${foodInfo.name}`)
    }, 1500)
  },

  // 显示常用食物
  showCommonFoods() {
    const commonFoods = [
      { name: '米饭', weight: 200, calories: 260 },
      { name: '鸡蛋', weight: 50, calories: 70 },
      { name: '牛奶', weight: 250, calories: 150 },
      { name: '苹果', weight: 150, calories: 80 }
    ]
    
    wx.showActionSheet({
      itemList: commonFoods.map(food => `${food.name} (${food.calories}kcal)`),
      success: (res) => {
        const selectedFood = commonFoods[res.tapIndex]
        this.setData({
          'newFood.name': selectedFood.name,
          'newFood.weight': selectedFood.weight,
          'newFood.calories': selectedFood.calories
        })
        this.showAddFoodModal()
      }
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '我的饮食记录 - 智能菜谱推荐',
      path: '/pages/diet/diet-record',
      imageUrl: '/images/share-cover.jpg'
    }
  }
})