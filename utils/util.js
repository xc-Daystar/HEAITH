// utils/util.js

/**
 * 格式化日期
 * @param {Date} date 日期对象
 * @param {string} format 格式字符串
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date, format = 'YYYY-MM-DD') => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  const second = String(date.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

/**
 * 防抖函数
 * @param {Function} func 要防抖的函数
 * @param {number} wait 等待时间
 * @returns {Function} 防抖后的函数
 */
const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * 节流函数
 * @param {Function} func 要节流的函数
 * @param {number} limit 限制时间
 * @returns {Function} 节流后的函数
 */
const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

/**
 * 深拷贝对象
 * @param {any} obj 要拷贝的对象
 * @returns {any} 拷贝后的对象
 */
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj.getTime())
  if (obj instanceof Array) return obj.map(item => deepClone(item))
  
  const cloned = {}
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key])
    }
  }
  return cloned
}

/**
 * 生成随机ID
 * @param {number} length ID长度
 * @returns {string} 随机ID
 */
const generateId = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * 计算BMI
 * @param {number} height 身高(cm)
 * @param {number} weight 体重(kg)
 * @returns {number} BMI值
 */
const calculateBMI = (height, weight) => {
  if (!height || !weight) return null
  const heightInMeters = height / 100
  return (weight / (heightInMeters * heightInMeters)).toFixed(1)
}

/**
 * 计算基础代谢率
 * @param {number} weight 体重(kg)
 * @param {number} height 身高(cm)
 * @param {number} age 年龄
 * @param {string} gender 性别 ('male' 或 'female')
 * @returns {number} 基础代谢率
 */
const calculateBMR = (weight, height, age, gender) => {
  if (!weight || !height || !age || !gender) return null
  
  if (gender === 'male') {
    return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
  } else {
    return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age)
  }
}

/**
 * 计算每日热量需求
 * @param {number} bmr 基础代谢率
 * @param {number} activityLevel 活动水平 (0-4)
 * @returns {number} 每日热量需求
 */
const calculateTDEE = (bmr, activityLevel) => {
  if (!bmr || activityLevel === undefined) return null
  
  const multipliers = [1.2, 1.375, 1.55, 1.725, 1.9]
  const multiplier = multipliers[activityLevel] || 1.2
  
  return Math.round(bmr * multiplier)
}

/**
 * 格式化热量值
 * @param {number} calories 热量值
 * @returns {string} 格式化后的热量字符串
 */
const formatCalories = (calories) => {
  if (!calories) return '0'
  return calories.toLocaleString()
}

/**
 * 验证邮箱格式
 * @param {string} email 邮箱地址
 * @returns {boolean} 是否有效
 */
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

/**
 * 验证手机号格式
 * @param {string} phone 手机号
 * @returns {boolean} 是否有效
 */
const validatePhone = (phone) => {
  const re = /^1[3-9]\d{9}$/
  return re.test(phone)
}

/**
 * 获取食材分类
 * @param {string} ingredient 食材名称
 * @returns {string} 分类名称
 */
const getIngredientCategory = (ingredient) => {
  const categories = {
    '蔬菜': ['番茄', '黄瓜', '胡萝卜', '西兰花', '青菜', '白菜', '菠菜', '芹菜', '土豆', '洋葱'],
    '水果': ['苹果', '香蕉', '橙子', '梨', '葡萄', '草莓', '西瓜', '桃子', '芒果'],
    '肉类': ['猪肉', '牛肉', '鸡肉', '羊肉', '鱼肉', '虾', '蟹', '贝类'],
    '主食': ['米饭', '面条', '面包', '馒头', '饺子', '包子', '饼'],
    '调料': ['盐', '糖', '酱油', '醋', '油', '料酒', '姜', '蒜', '葱', '辣椒']
  }
  
  for (let category in categories) {
    if (categories[category].includes(ingredient)) {
      return category
    }
  }
  
  return '其他'
}

/**
 * 估算食物热量
 * @param {string} foodName 食物名称
 * @param {number} weight 重量(g)
 * @returns {number} 估算热量
 */
const estimateFoodCalories = (foodName, weight) => {
  const calorieDatabase = {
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
    '水果': 50,
    '豆腐': 80,
    '土豆': 80,
    '番茄': 20,
    '黄瓜': 15,
    '胡萝卜': 40
  }
  
  const baseCalorie = calorieDatabase[foodName] || 100
  return Math.round((baseCalorie * weight) / 100)
}

/**
 * 生成分享图片
 * @param {Object} recipe 菜谱信息
 * @returns {Promise} 图片路径
 */
const generateShareImage = (recipe) => {
  return new Promise((resolve, reject) => {
    // 这里应该调用canvas API生成分享图片
    // 暂时返回一个占位符
    resolve('/images/share-template.jpg')
  })
}

/**
 * 检查网络状态
 * @returns {Promise} 网络状态
 */
const checkNetworkStatus = () => {
  return new Promise((resolve, reject) => {
    wx.getNetworkType({
      success: (res) => {
        resolve(res.networkType !== 'none')
      },
      fail: reject
    })
  })
}

/**
 * 显示加载提示
 * @param {string} title 提示文字
 */
const showLoading = (title = '加载中...') => {
  wx.showLoading({
    title: title,
    mask: true
  })
}

/**
 * 隐藏加载提示
 */
const hideLoading = () => {
  wx.hideLoading()
}

/**
 * 显示成功提示
 * @param {string} title 提示文字
 */
const showSuccess = (title) => {
  wx.showToast({
    title: title,
    icon: 'success',
    duration: 2000
  })
}

/**
 * 显示错误提示
 * @param {string} title 提示文字
 */
const showError = (title) => {
  wx.showToast({
    title: title,
    icon: 'error',
    duration: 2000
  })
}

module.exports = {
  formatDate,
  debounce,
  throttle,
  deepClone,
  generateId,
  calculateBMI,
  calculateBMR,
  calculateTDEE,
  formatCalories,
  validateEmail,
  validatePhone,
  getIngredientCategory,
  estimateFoodCalories,
  generateShareImage,
  checkNetworkStatus,
  showLoading,
  hideLoading,
  showSuccess,
  showError
}