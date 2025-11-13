// pages/recipe/recipe-list.js
const app = getApp()

Page({
  data: {
    searchKeyword: '',
    showFilter: false,
    recipeList: [],
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    
    // 筛选条件
    cuisineTypes: [
      { id: 'all', name: '全部', selected: true },
      { id: 'chinese', name: '中餐', selected: false },
      { id: 'western', name: '西餐', selected: false },
      { id: 'japanese', name: '日料', selected: false },
      { id: 'korean', name: '韩餐', selected: false }
    ],
    timeRange: [5, 60],
    difficultyLevels: [
      { id: 'all', name: '全部', selected: true },
      { id: 'easy', name: '简单', selected: false },
      { id: 'medium', name: '中等', selected: false },
      { id: 'hard', name: '困难', selected: false }
    ],
    
    // 分类标签
    categories: [
      { id: 'all', name: '全部', active: true },
      { id: 'recommend', name: '推荐', active: false },
      { id: 'popular', name: '热门', active: false },
      { id: 'healthy', name: '健康', active: false },
      { id: 'quick', name: '快手', active: false },
      { id: 'low-calorie', name: '低卡', active: false }
    ],
    
    activeCategory: 'all'
  },

  onLoad(options) {
    this.loadRecipes()
  },

  // 加载菜谱列表
  loadRecipes() {
    if (this.data.loading) return

    this.setData({ loading: true })

    // 模拟菜谱数据
    const mockRecipes = this.generateMockRecipes()

    setTimeout(() => {
      if (this.data.page === 1) {
        this.setData({
          recipeList: mockRecipes,
          loading: false,
          hasMore: mockRecipes.length === this.data.pageSize
        })
      } else {
        this.setData({
          recipeList: [...this.data.recipeList, ...mockRecipes],
          loading: false,
          hasMore: mockRecipes.length === this.data.pageSize
        })
      }
    }, 500)
  },

  // 生成模拟菜谱数据
  generateMockRecipes() {
    const recipes = []
    const startIndex = (this.data.page - 1) * this.data.pageSize
    
    for (let i = 0; i < this.data.pageSize; i++) {
      const id = startIndex + i + 1
      recipes.push({
        id: id,
        name: `美味菜谱 ${id}`,
        image: `/images/recipes/recipe-${(id % 5) + 1}.jpg`,
        cookingTime: Math.floor(Math.random() * 60) + 10,
        calories: Math.floor(Math.random() * 500) + 100,
        difficulty: ['简单', '中等', '困难'][Math.floor(Math.random() * 3)],
        tags: ['家常', '营养', '快手'].slice(0, Math.floor(Math.random() * 3) + 1),
        ingredients: ['鸡肉', '蔬菜', '调料'].slice(0, Math.floor(Math.random() * 3) + 1),
        likes: Math.floor(Math.random() * 1000),
        views: Math.floor(Math.random() * 5000),
        comments: Math.floor(Math.random() * 200),
        collected: Math.random() > 0.5
      })
    }
    
    return recipes
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
  },

  // 显示筛选面板
  showFilterPanel() {
    this.setData({
      showFilter: !this.data.showFilter
    })
  },

  // 切换菜系筛选
  toggleCuisine(e) {
    const cuisineId = e.currentTarget.dataset.id
    const cuisineTypes = this.data.cuisineTypes.map(item => ({
      ...item,
      selected: item.id === cuisineId
    }))
    
    this.setData({ cuisineTypes })
  },

  // 切换难度筛选
  toggleDifficulty(e) {
    const difficultyId = e.currentTarget.dataset.id
    const difficultyLevels = this.data.difficultyLevels.map(item => ({
      ...item,
      selected: item.id === difficultyId
    }))
    
    this.setData({ difficultyLevels })
  },

  // 时间范围改变
  onTimeChange(e) {
    this.setData({
      timeRange: [this.data.timeRange[0], e.detail.value]
    })
  },

  // 重置筛选
  resetFilters() {
    this.setData({
      cuisineTypes: this.data.cuisineTypes.map(item => ({
        ...item,
        selected: item.id === 'all'
      })),
      timeRange: [5, 60],
      difficultyLevels: this.data.difficultyLevels.map(item => ({
        ...item,
        selected: item.id === 'all'
      }))
    })
  },

  // 应用筛选
  applyFilters() {
    this.setData({
      showFilter: false,
      page: 1
    })
    this.loadRecipes()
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
      activeCategory: categoryId,
      page: 1
    })
    
    this.loadRecipes()
  },

  // 跳转到菜谱详情
  goToRecipeDetail(e) {
    const recipeId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/recipe/recipe-detail?id=${recipeId}`
    })
  },

  // 收藏/取消收藏
  toggleCollect(e) {
    const recipeId = e.currentTarget.dataset.id
    const recipeList = this.data.recipeList.map(item => {
      if (item.id === recipeId) {
        return {
          ...item,
          collected: !item.collected,
          likes: item.collected ? item.likes - 1 : item.likes + 1
        }
      }
      return item
    })
    
    this.setData({ recipeList })
    
    // 显示提示
    const recipe = recipeList.find(item => item.id === recipeId)
    wx.showToast({
      title: recipe.collected ? '收藏成功' : '取消收藏',
      icon: 'success'
    })
  },

  // 加载更多
  loadMore() {
    if (this.data.loading || !this.data.hasMore) return
    
    this.setData({
      page: this.data.page + 1
    })
    this.loadRecipes()
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      page: 1
    })
    this.loadRecipes()
    wx.stopPullDownRefresh()
  }
})