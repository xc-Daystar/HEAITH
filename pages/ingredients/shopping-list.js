// pages/ingredients/shopping-list.js
const app = getApp()

Page({
  data: {
    shoppingList: [],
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
    newItem: {
      name: '',
      category: '',
      quantity: '',
      unit: '个',
      priority: 'normal',
      note: ''
    },
    units: ['个', '克', '千克', '毫升', '升', '包', '盒'],
    priorities: [
      { value: 'high', name: '高优先级', color: '#ff4d4f' },
      { value: 'normal', name: '普通', color: '#1890ff' },
      { value: 'low', name: '低优先级', color: '#52c41a' }
    ],
    categoryOptions: ['蔬菜', '水果', '肉类', '谷物', '乳制品', '调味品', '其他'],
    showCompleted: false
  },

  onLoad(options) {
    this.loadShoppingList()
  },

  onShow() {
    this.loadShoppingList()
  },

  // 加载采购清单
  loadShoppingList() {
    const shoppingList = wx.getStorageSync('shoppingList') || this.getDefaultShoppingList()
    
    this.setData({
      shoppingList: this.filterItems(shoppingList)
    })
  },

  // 获取默认采购清单
  getDefaultShoppingList() {
    return [
      {
        id: 1,
        name: '西红柿',
        category: '蔬菜',
        quantity: 5,
        unit: '个',
        priority: 'normal',
        note: '做番茄炒蛋用',
        completed: false,
        addedDate: '2024-01-05'
      },
      {
        id: 2,
        name: '鸡蛋',
        category: '其他',
        quantity: 12,
        unit: '个',
        priority: 'high',
        note: '',
        completed: false,
        addedDate: '2024-01-05'
      },
      {
        id: 3,
        name: '牛肉',
        category: '肉类',
        quantity: 500,
        unit: '克',
        priority: 'normal',
        note: '做红烧牛肉',
        completed: true,
        addedDate: '2024-01-04'
      }
    ]
  },

  // 筛选项目
  filterItems(items) {
    let filtered = [...items]
    
    // 按分类筛选
    if (this.data.activeCategory !== 'all') {
      filtered = filtered.filter(item => item.category === this.data.activeCategory)
    }
    
    // 按搜索关键词筛选
    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase()
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(keyword) || 
        (item.note && item.note.toLowerCase().includes(keyword))
      )
    }
    
    // 按完成状态筛选
    if (!this.data.showCompleted) {
      filtered = filtered.filter(item => !item.completed)
    }
    
    return filtered
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
    this.loadShoppingList()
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
    
    this.loadShoppingList()
  },

  // 切换显示已完成
  toggleShowCompleted() {
    this.setData({
      showCompleted: !this.data.showCompleted
    })
    this.loadShoppingList()
  },

  // 显示添加模态框
  showAddModal() {
    this.setData({
      showAddModal: true,
      newItem: {
        name: '',
        category: '',
        quantity: '',
        unit: '个',
        priority: 'normal',
        note: ''
      }
    })
  },

  // 隐藏添加模态框
  hideAddModal() {
    this.setData({
      showAddModal: false
    })
  },

  // 项目名称输入
  onNameInput(e) {
    this.setData({
      'newItem.name': e.detail.value
    })
  },

  // 分类选择
  onCategoryChange(e) {
    const index = e.detail.value
    this.setData({
      'newItem.category': this.data.categoryOptions[index]
    })
  },

  // 数量输入
  onQuantityInput(e) {
    this.setData({
      'newItem.quantity': e.detail.value
    })
  },

  // 单位选择
  onUnitChange(e) {
    const index = e.detail.value
    this.setData({
      'newItem.unit': this.data.units[index]
    })
  },

  // 优先级选择
  onPriorityChange(e) {
    const index = e.detail.value
    this.setData({
      'newItem.priority': this.data.priorities[index].value
    })
  },

  // 备注输入
  onNoteInput(e) {
    this.setData({
      'newItem.note': e.detail.value
    })
  },

  // 添加项目
  addItem() {
    const { name, category, quantity, unit, priority, note } = this.data.newItem
    
    if (!name || !category || !quantity) {
      app.showToast('请填写完整信息')
      return
    }
    
    const newItem = {
      id: Date.now(),
      name: name.trim(),
      category: category,
      quantity: parseInt(quantity),
      unit: unit,
      priority: priority,
      note: note.trim(),
      completed: false,
      addedDate: new Date().toISOString().split('T')[0]
    }
    
    // 保存到本地存储
    const shoppingList = wx.getStorageSync('shoppingList') || []
    shoppingList.push(newItem)
    wx.setStorageSync('shoppingList', shoppingList)
    
    this.setData({
      showAddModal: false
    })
    
    this.loadShoppingList()
    app.showToast('添加成功', 'success')
  },

  // 切换完成状态
  toggleComplete(e) {
    const id = e.currentTarget.dataset.id
    const shoppingList = wx.getStorageSync('shoppingList') || []
    const item = shoppingList.find(item => item.id === id)
    
    if (item) {
      item.completed = !item.completed
      wx.setStorageSync('shoppingList', shoppingList)
      this.loadShoppingList()
      
      const action = item.completed ? '完成' : '取消完成'
      app.showToast(`${action}成功`, 'success')
    }
  },

  // 编辑项目
  editItem(e) {
    const id = e.currentTarget.dataset.id
    const item = this.data.shoppingList.find(item => item.id === id)
    
    if (item) {
      this.setData({
        showAddModal: true,
        newItem: { ...item }
      })
    }
  },

  // 删除项目
  deleteItem(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个项目吗？',
      success: (res) => {
        if (res.confirm) {
          const shoppingList = wx.getStorageSync('shoppingList') || []
          const filtered = shoppingList.filter(item => item.id !== id)
          wx.setStorageSync('shoppingList', filtered)
          
          this.loadShoppingList()
          app.showToast('删除成功', 'success')
        }
      }
    })
  },

  // 清空已完成
  clearCompleted() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有已完成的项目吗？',
      success: (res) => {
        if (res.confirm) {
          const shoppingList = wx.getStorageSync('shoppingList') || []
          const filtered = shoppingList.filter(item => !item.completed)
          wx.setStorageSync('shoppingList', filtered)
          
          this.loadShoppingList()
          app.showToast('清空成功', 'success')
        }
      }
    })
  },

  // 智能推荐
  smartRecommend() {
    // 基于用户习惯和食材消耗推荐
    const recommendations = [
      { name: '牛奶', category: '乳制品', quantity: 1, unit: '升', reason: '每周定期采购' },
      { name: '鸡蛋', category: '其他', quantity: 10, unit: '个', reason: '常用食材' },
      { name: '大米', category: '谷物', quantity: 2, unit: '千克', reason: '库存不足' }
    ]
    
    wx.showActionSheet({
      itemList: recommendations.map(item => `${item.name} - ${item.reason}`),
      success: (res) => {
        const selected = recommendations[res.tapIndex]
        this.setData({
          'newItem.name': selected.name,
          'newItem.category': selected.category,
          'newItem.quantity': selected.quantity,
          'newItem.unit': selected.unit,
          'newItem.note': selected.reason
        })
        this.showAddModal()
      }
    })
  },

  // 分享清单
  shareList() {
    const completedCount = this.data.shoppingList.filter(item => item.completed).length
    const totalCount = this.data.shoppingList.length
    
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  // 分享功能
  onShareAppMessage() {
    const completedCount = this.data.shoppingList.filter(item => item.completed).length
    const totalCount = this.data.shoppingList.length
    
    return {
      title: `我的采购清单 - 已完成 ${completedCount}/${totalCount}`,
      path: '/pages/ingredients/shopping-list',
      imageUrl: '/images/share-cover.jpg'
    }
  },

  onShareTimeline() {
    const completedCount = this.data.shoppingList.filter(item => item.completed).length
    const totalCount = this.data.shoppingList.length
    
    return {
      title: `我的采购清单 - 已完成 ${completedCount}/${totalCount}`,
      imageUrl: '/images/share-cover.jpg'
    }
  }
})