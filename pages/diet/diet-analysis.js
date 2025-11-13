// pages/diet/diet-analysis.js
const app = getApp()

Page({
  data: {
    timeRange: 'week', // week, month
    nutritionData: {
      calories: [],
      protein: [],
      carbs: [],
      fat: []
    },
    analysisResult: {
      avgCalories: 0,
      avgProtein: 0,
      avgCarbs: 0,
      avgFat: 0,
      healthScore: 0,
      suggestions: []
    },
    trendData: [],
    loading: false
  },

  onLoad(options) {
    this.loadAnalysisData()
  },

  // 加载分析数据
  loadAnalysisData() {
    this.setData({ loading: true })
    
    // 模拟数据
    setTimeout(() => {
      const mockData = this.generateMockData()
      const analysis = this.analyzeData(mockData)
      
      this.setData({
        nutritionData: mockData,
        analysisResult: analysis,
        trendData: this.generateTrendData(),
        loading: false
      })
    }, 1000)
  },

  // 生成模拟数据
  generateMockData() {
    const days = this.data.timeRange === 'week' ? 7 : 30
    const data = {
      calories: [],
      protein: [],
      carbs: [],
      fat: []
    }
    
    for (let i = 0; i < days; i++) {
      data.calories.push({
        date: this.getDateString(i),
        value: Math.floor(Math.random() * 500) + 1500
      })
      data.protein.push({
        date: this.getDateString(i),
        value: Math.floor(Math.random() * 30) + 40
      })
      data.carbs.push({
        date: this.getDateString(i),
        value: Math.floor(Math.random() * 100) + 150
      })
      data.fat.push({
        date: this.getDateString(i),
        value: Math.floor(Math.random() * 20) + 30
      })
    }
    
    return data
  },

  // 获取日期字符串
  getDateString(daysAgo) {
    const date = new Date()
    date.setDate(date.getDate() - daysAgo)
    return date.toISOString().split('T')[0]
  },

  // 分析数据
  analyzeData(data) {
    const calories = data.calories.map(item => item.value)
    const protein = data.protein.map(item => item.value)
    const carbs = data.carbs.map(item => item.value)
    const fat = data.fat.map(item => item.value)
    
    const avgCalories = Math.round(calories.reduce((a, b) => a + b, 0) / calories.length)
    const avgProtein = Math.round(protein.reduce((a, b) => a + b, 0) / protein.length)
    const avgCarbs = Math.round(carbs.reduce((a, b) => a + b, 0) / carbs.length)
    const avgFat = Math.round(fat.reduce((a, b) => a + b, 0) / fat.length)
    
    // 计算健康分数
    const calorieScore = Math.max(0, 100 - Math.abs(avgCalories - 2000) / 20)
    const proteinScore = Math.max(0, 100 - Math.abs(avgProtein - 60) / 3)
    const carbsScore = Math.max(0, 100 - Math.abs(avgCarbs - 250) / 10)
    const fatScore = Math.max(0, 100 - Math.abs(avgFat - 60) / 3)
    
    const healthScore = Math.round((calorieScore + proteinScore + carbsScore + fatScore) / 4)
    
    // 生成建议
    const suggestions = this.generateSuggestions(avgCalories, avgProtein, avgCarbs, avgFat)
    
    return {
      avgCalories,
      avgProtein,
      avgCarbs,
      avgFat,
      healthScore,
      suggestions
    }
  },

  // 生成趋势数据
  generateTrendData() {
    const trends = []
    const types = ['calories', 'protein', 'carbs', 'fat']
    const names = ['热量', '蛋白质', '碳水化合物', '脂肪']
    
    types.forEach((type, index) => {
      const data = this.data.nutritionData[type]
      if (data && data.length > 1) {
        const first = data[0].value
        const last = data[data.length - 1].value
        const trend = last > first ? '上升' : last < first ? '下降' : '平稳'
        const percent = Math.abs((last - first) / first * 100).toFixed(1)
        
        trends.push({
          type: names[index],
          trend: trend,
          percent: percent,
          current: last,
          target: type === 'calories' ? 2000 : type === 'protein' ? 60 : type === 'carbs' ? 250 : 60
        })
      }
    })
    
    return trends
  },

  // 生成建议
  generateSuggestions(calories, protein, carbs, fat) {
    const suggestions = []
    
    if (calories > 2200) {
      suggestions.push('热量摄入偏高，建议适当控制饮食量')
    } else if (calories < 1800) {
      suggestions.push('热量摄入不足，建议增加营养摄入')
    }
    
    if (protein < 50) {
      suggestions.push('蛋白质摄入不足，建议增加优质蛋白食物')
    }
    
    if (carbs > 300) {
      suggestions.push('碳水化合物摄入偏高，建议减少精制碳水')
    }
    
    if (fat > 70) {
      suggestions.push('脂肪摄入偏高，建议减少油炸食品')
    }
    
    if (suggestions.length === 0) {
      suggestions.push('饮食结构良好，继续保持！')
    }
    
    return suggestions
  },

  // 切换时间范围
  switchTimeRange(e) {
    const range = e.currentTarget.dataset.range
    this.setData({
      timeRange: range
    })
    this.loadAnalysisData()
  },

  // 导出数据
  exportData() {
    wx.showModal({
      title: '导出数据',
      content: '是否导出饮食分析数据？',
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
      title: '我的饮食分析报告 - 智能菜谱推荐',
      path: '/pages/diet/diet-analysis',
      imageUrl: '/images/share-cover.jpg'
    }
  },

  onShareTimeline() {
    return {
      title: '我的饮食分析报告 - 智能菜谱推荐',
      imageUrl: '/images/share-cover.jpg'
    }
  }
})