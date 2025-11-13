// pages/ingredients/ingredients-manage.js
const app = getApp()

Page({
  data: {
    ingredients: [],
    categories: [
      { id: 'all', name: '全部', active: true },
      { id: 'vegetable', name: '蔬菜', active: false },
      { id: 'fruit', name: '水果', active: false },
      { id: 'meat', name: '肉类', active: false },
      { id: 'grain', name: '谷物', active: false },
      { id: 'dairy', name: '乳制品', active: false }
    ],
    activeCategory: 'all',
    searchKeyword: '',
    showAddModal: false,
    newIngredient: {
      name: '',
      category: '',
      quantity: '',
      unit: '个',
      expiryDate: '',
      storage: '冷藏'
    },
    units: ['个', '克', '千克', '毫升', '升', '包', '盒'],
    storages: ['冷藏', '冷冻', '常温'],
    categoryOptions: ['蔬菜', '水果', '肉类', '谷物', '乳制品', '调味品', '其他']
  },

  onLoad(options) {
    this.loadIngredients()
  },

  onShow() {
    this.loadIngredients()
  },

  // 加载食材数据
  loadIngredients() {
    // 从本地存储加载数据
    const ingredients = wx.getStorageSync('ingredients') || this.getDefaultIngredients()
    
    this.setData({
      ingredients: this.filterIngredients(ingredients)
    })
  },

  // 获取默认食材数据
  getDefaultIngredients() {
    return [
      {
        id: 1,
        name: '西红柿',
        category: '蔬菜',
        quantity: 3,
        unit: '个',
        expiryDate: '2024-01-10',
        storage: '冷藏',
        addedDate: '2024-01-05'
      },
      {
        id: 2,
        name: '鸡蛋',
        category: '其他',
        quantity: 10,
        unit: '个',
        expiryDate: '2024-01-20',
        storage: '冷藏',
        addedDate: '2024-01-03'
      },
      {
        id: 3,
        name: '大米',
        category: '谷物',
        quantity: 2,
        unit: '千克',
        expiryDate: '2024-06-01',
        storage: '常温',
        addedDate: '2024-01-01'
      },
      {
        id: 4,
        name: '牛奶',
        category: '乳制品',
        quantity: 1,
        unit: '升',
        expiryDate: '2024-01-08',
        storage: '冷藏',
        addedDate: '2024-01-06'
      }
    ]
  },

  // 筛选食材
  filterIngredients(ingredients) {
    let filtered = [...ingredients]
    
    // 按分类筛选
    if (this.data.activeCategory !== 'all') {
      filtered = filtered.filter(item => item.category === this.data.activeCategory)
    }
    
    // 按搜索关键词筛选
    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase()
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(keyword)
      )
    }
    
    return filtered
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
    this.loadIngredients()
  },

  // 切换分类
  switchCategory(e) {
    const categoryId = e.currentTarget.dataset.id
    const categories = this.data.categories.map(item => ({
      ...item,
      active: item.id === categoryId
    }))
    
    this.setData({
      categories,
      activeCategory: categoryId
    })
    
    this.loadIngredients()
  },

  // 显示添加模态框
  showAddModal() {
    this.setData({
      showAddModal: true,
      newIngredient: {
        name: '',
        category: '',
        quantity: '',
        unit: '个',
        expiryDate: '',
        storage: '冷藏'
      }
    })
  },

  // 隐藏添加模态框
  hideAddModal() {
    this.setData({
      showAddModal: false
    })
  },

  // 食材名称输入
  onNameInput(e) {
    this.setData({
      'newIngredient.name': e.detail.value
    })
  },

  // 分类选择
  onCategoryChange(e) {
    const index = e.detail.value
    this.setData({
      'newIngredient.category': this.data.categoryOptions[index]
    })
  },

  // 数量输入
  onQuantityInput(e) {
    this.setData({
      'newIngredient.quantity': e.detail.value
    })
  },

  // 单位选择
  onUnitChange(e) {
    const index = e.detail.value
    this.setData({
      'newIngredient.unit': this.data.units[index]
    })
  },

  // 保质期选择
  onExpiryDateChange(e) {
    this.setData({
      'newIngredient.expiryDate': e.detail.value
    })
  },

  // 存储方式选择
  onStorageChange(e) {
    const index = e.detail.value
    this.setData({
      'newIngredient.storage': this.data.storages[index]
    })
  },

  // 添加食材
  addIngredient() {
    const { name, category, quantity, unit, expiryDate, storage } = this.data.newIngredient
    
    if (!name || !category || !quantity || !expiryDate) {
      app.showToast('请填写完整信息')
      return
    }
    
    const newIngredient = {
      id: Date.now(),
      name: name.trim(),
      category: category,
      quantity: parseInt(quantity),
      unit: unit,
      expiryDate: expiryDate,
      storage: storage,
      addedDate: new Date().toISOString().split('T')[0]
    }
    
    // 保存到本地存储
    const ingredients = wx.getStorageSync('ingredients') || []
    ingredients.push(newIngredient)
    wx.setStorageSync('ingredients', ingredients)
    
    this.setData({
      showAddModal: false
    })
    
    this.loadIngredients()
    app.showToast('添加成功', 'success')
  },

  // 编辑食材
  editIngredient(e) {
    const id = e.currentTarget.dataset.id
    const ingredient = this.data.ingredients.find(item => item.id === id)
    
    if (ingredient) {
      this.setData({
        showAddModal: true,
        newIngredient: { ...ingredient }
      })
    }
  },

  // 删除食材
  deleteIngredient(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个食材吗？',
      success: (res) => {
        if (res.confirm) {
          const ingredients = wx.getStorageSync('ingredients') || []
          const filtered = ingredients.filter(item => item.id !== id)
          wx.setStorageSync('ingredients', filtered)
          
          this.loadIngredients()
          app.showToast('删除成功', 'success')
        }
      }
    })
  },

  // 使用食材
  useIngredient(e) {
    const id = e.currentTarget.dataset.id
    const ingredients = wx.getStorageSync('ingredients') || []
    const ingredient = ingredients.find(item => item.id === id)
    
    if (ingredient && ingredient.quantity > 1) {
      ingredient.quantity -= 1
      wx.setStorageSync('ingredients', ingredients)
      this.loadIngredients()
      app.showToast('使用成功', 'success')
    } else if (ingredient && ingredient.quantity === 1) {
      this.deleteIngredient(e)
    }
  },

  // 跳转到采购清单
  goToShoppingList() {
    wx.navigateTo({
      url: '/pages/ingredients/shopping-list'
    })
  },

  // 根据食材推荐菜谱
  recommendRecipes() {
    const availableIngredients = this.data.ingredients.map(item => item.name)
    
    if (availableIngredients.length === 0) {
      app.showToast('请先添加食材')
      return
    }
    
    wx.navigateTo({
      url: `/pages/recipe/recipe-by-ingredients?ingredients=${encodeURIComponent(availableIngredients.join(','))}`
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '我的食材清单 - 智能菜谱推荐',
      path: '/pages/ingredients/ingredients-manage',
      imageUrl: '/images/share-cover.jpg'
    }
  }
})