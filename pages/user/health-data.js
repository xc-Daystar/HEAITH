// pages/user/health-data.js
const app = getApp()

Page({
  data: {
    healthData: {
      height: null,
      weight: null,
      bmi: null,
      calorieGoal: 2000,
      age: null,
      gender: null,
      activityLevel: null,
      goals: [],
      medicalConditions: [],
      allergies: [],
      dietaryRestrictions: []
    },
    weightHistory: [],
    showEditModal: false,
    editHealthData: {},
    activityLevels: ['久坐', '轻度活动', '中度活动', '重度活动'],
    activityIndex: 0,
    healthGoals: ['减脂', '增肌', '维持体重', '改善健康', '控制血糖', '降低血压'],
    medicalConditions: ['高血压', '糖尿病', '心脏病', '高血脂', '其他'],
    allergies: ['海鲜', '花生', '牛奶', '鸡蛋', '坚果', '其他'],
    dietaryRestrictions: ['素食', '无麸质', '低盐', '低脂', '无糖', '其他']
  },

  onLoad(options) {
    this.loadHealthData()
  },

  onShow() {
    this.loadHealthData()
  },

  // 加载健康数据
  loadHealthData() {
    const healthData = wx.getStorageSync('healthData') || {
      height: null,
      weight: null,
      bmi: null,
      calorieGoal: 2000,
      age: null,
      gender: null,
      activityLevel: null,
      goals: [],
      medicalConditions: [],
      allergies: [],
      dietaryRestrictions: []
    }
    
    const weightHistory = wx.getStorageSync('weightHistory') || []
    
    this.setData({
      healthData,
      weightHistory
    })
  },

  // 显示编辑模态框
  showEditModal() {
    this.setData({
      showEditModal: true,
      editHealthData: { ...this.data.healthData },
      activityIndex: this.data.healthData.activityLevel || 0
    })
  },

  // 隐藏编辑模态框
  hideEditModal() {
    this.setData({
      showEditModal: false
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

  // 切换医疗状况
  toggleMedicalCondition(e) {
    const condition = e.currentTarget.dataset.condition
    const medicalConditions = [...this.data.editHealthData.medicalConditions]
    
    if (medicalConditions.includes(condition)) {
      const index = medicalConditions.indexOf(condition)
      medicalConditions.splice(index, 1)
    } else {
      medicalConditions.push(condition)
    }
    
    this.setData({
      'editHealthData.medicalConditions': medicalConditions
    })
  },

  // 切换过敏源
  toggleAllergy(e) {
    const allergy = e.currentTarget.dataset.allergy
    const allergies = [...this.data.editHealthData.allergies]
    
    if (allergies.includes(allergy)) {
      const index = allergies.indexOf(allergy)
      allergies.splice(index, 1)
    } else {
      allergies.push(allergy)
    }
    
    this.setData({
      'editHealthData.allergies': allergies
    })
  },

  // 切换饮食限制
  toggleDietaryRestriction(e) {
    const restriction = e.currentTarget.dataset.restriction
    const dietaryRestrictions = [...this.data.editHealthData.dietaryRestrictions]
    
    if (dietaryRestrictions.includes(restriction)) {
      const index = dietaryRestrictions.indexOf(restriction)
      dietaryRestrictions.splice(index, 1)
    } else {
      dietaryRestrictions.push(restriction)
    }
    
    this.setData({
      'editHealthData.dietaryRestrictions': dietaryRestrictions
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
    
    // 记录体重历史
    this.recordWeightHistory(healthData.weight)
    
    this.setData({
      healthData,
      showEditModal: false
    })
    
    app.showToast('保存成功', 'success')
  },

  // 记录体重历史
  recordWeightHistory(weight) {
    const today = new Date().toISOString().split('T')[0]
    const weightHistory = wx.getStorageSync('weightHistory') || []
    
    // 检查今天是否已有记录
    const todayRecord = weightHistory.find(record => record.date === today)
    
    if (todayRecord) {
      todayRecord.weight = weight
    } else {
      weightHistory.push({
        date: today,
        weight: weight
      })
    }
    
    // 只保留最近30天的记录
    const recentHistory = weightHistory.slice(-30)
    wx.setStorageSync('weightHistory', recentHistory)
    
    this.setData({
      weightHistory: recentHistory
    })
  },

  // 获取BMI评级
  getBMIRating(bmi) {
    if (bmi < 18.5) return { text: '偏瘦', color: '#ffa940' }
    if (bmi < 24) return { text: '正常', color: '#52c41a' }
    if (bmi < 28) return { text: '超重', color: '#faad14' }
    return { text: '肥胖', color: '#ff4d4f' }
  },

  // 获取健康建议
  getHealthSuggestions() {
    const { bmi, goals, medicalConditions, allergies, dietaryRestrictions } = this.data.healthData
    const suggestions = []
    
    if (bmi) {
      const bmiRating = this.getBMIRating(bmi)
      if (bmiRating.text === '偏瘦') {
        suggestions.push('建议增加营养摄入，适当增加蛋白质和健康脂肪')
      } else if (bmiRating.text === '超重' || bmiRating.text === '肥胖') {
        suggestions.push('建议控制热量摄入，增加运动量')
      }
    }
    
    if (goals.includes('减脂')) {
      suggestions.push('减脂期间建议控制总热量，增加有氧运动')
    }
    
    if (goals.includes('增肌')) {
      suggestions.push('增肌期间建议增加蛋白质摄入，配合力量训练')
    }
    
    if (medicalConditions.includes('高血压')) {
      suggestions.push('高血压患者建议低盐饮食，控制钠摄入')
    }
    
    if (medicalConditions.includes('糖尿病')) {
      suggestions.push('糖尿病患者建议控制碳水化合物摄入，选择低GI食物')
    }
    
    if (allergies.length > 0) {
      suggestions.push(`注意避免过敏源：${allergies.join('、')}`)
    }
    
    if (suggestions.length === 0) {
      suggestions.push('保持均衡饮食，定期运动，健康生活')
    }
    
    return suggestions
  },

  // 导出健康数据
  exportHealthData() {
    wx.showModal({
      title: '导出数据',
      content: '是否导出健康数据？',
      success: (res) => {
        if (res.confirm) {
          // 模拟导出
          wx.showToast({
            title: '数据导出成功',
            icon: 'success'
          })
        }
      }
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '我的健康数据 - 智能菜谱推荐',
      path: '/pages/user/health-data',
      imageUrl: '/images/share-cover.jpg'
    }
  },

  onShareTimeline() {
    return {
      title: '我的健康数据 - 智能菜谱推荐',
      imageUrl: '/images/share-cover.jpg'
    }
  }
})