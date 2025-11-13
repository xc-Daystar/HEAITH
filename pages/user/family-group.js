// pages/user/family-group.js
const app = getApp()

Page({
  data: {
    familyMembers: [],
    showInviteModal: false,
    inviteCode: '',
    newMember: {
      nickname: '',
      relation: '',
      avatar: '/images/default-avatar.png'
    },
    relations: ['配偶', '子女', '父母', '兄弟姐妹', '其他亲属'],
    groupStats: {
      totalMembers: 0,
      activeMembers: 0,
      sharedRecipes: 0,
      groupHealthScore: 0
    },
    sharedRecipes: [],
    showCreateGroupModal: false,
    newGroup: {
      name: '',
      description: ''
    }
  },

  onLoad(options) {
    this.loadFamilyData()
  },

  onShow() {
    this.loadFamilyData()
  },

  // 加载家庭数据
  loadFamilyData() {
    const familyMembers = wx.getStorageSync('familyMembers') || this.getDefaultMembers()
    const sharedRecipes = wx.getStorageSync('sharedRecipes') || []
    
    this.setData({
      familyMembers,
      sharedRecipes,
      groupStats: this.calculateGroupStats(familyMembers, sharedRecipes)
    })
  },

  // 获取默认成员数据
  getDefaultMembers() {
    return [
      {
        id: 1,
        nickname: '小明',
        relation: '子女',
        avatar: '/images/avatar-child.png',
        healthScore: 88,
        lastActive: '2024-01-05',
        isActive: true
      },
      {
        id: 2,
        nickname: '爸爸',
        relation: '父母',
        avatar: '/images/avatar-father.png',
        healthScore: 75,
        lastActive: '2024-01-04',
        isActive: true
      }
    ]
  },

  // 计算群组统计
  calculateGroupStats(members, recipes) {
    const activeMembers = members.filter(member => member.isActive).length
    const totalHealthScore = members.reduce((sum, member) => sum + member.healthScore, 0)
    
    return {
      totalMembers: members.length,
      activeMembers: activeMembers,
      sharedRecipes: recipes.length,
      groupHealthScore: members.length > 0 ? Math.round(totalHealthScore / members.length) : 0
    }
  },

  // 显示邀请模态框
  showInviteModal() {
    // 生成邀请码
    const inviteCode = this.generateInviteCode()
    
    this.setData({
      showInviteModal: true,
      inviteCode: inviteCode
    })
  },

  // 隐藏邀请模态框
  hideInviteModal() {
    this.setData({
      showInviteModal: false
    })
  },

  // 生成邀请码
  generateInviteCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  },

  // 复制邀请码
  copyInviteCode() {
    wx.setClipboardData({
      data: this.data.inviteCode,
      success: () => {
        app.showToast('邀请码已复制', 'success')
      }
    })
  },

  // 分享邀请
  shareInvite() {
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  // 显示添加成员模态框
  showAddMemberModal() {
    this.setData({
      showCreateGroupModal: true,
      newMember: {
        nickname: '',
        relation: '',
        avatar: '/images/default-avatar.png'
      }
    })
  },

  // 隐藏添加成员模态框
  hideAddMemberModal() {
    this.setData({
      showCreateGroupModal: false
    })
  },

  // 成员昵称输入
  onNicknameInput(e) {
    this.setData({
      'newMember.nickname': e.detail.value
    })
  },

  // 关系选择
  onRelationChange(e) {
    const index = e.detail.value
    this.setData({
      'newMember.relation': this.data.relations[index]
    })
  },

  // 选择头像
  chooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'newMember.avatar': res.tempFilePaths[0]
        })
      }
    })
  },

  // 添加成员
  addMember() {
    const { nickname, relation, avatar } = this.data.newMember
    
    if (!nickname || !relation) {
      app.showToast('请填写完整信息')
      return
    }
    
    const newMember = {
      id: Date.now(),
      nickname: nickname.trim(),
      relation: relation,
      avatar: avatar,
      healthScore: 80,
      lastActive: new Date().toISOString().split('T')[0],
      isActive: true
    }
    
    // 保存到本地存储
    const familyMembers = wx.getStorageSync('familyMembers') || []
    familyMembers.push(newMember)
    wx.setStorageSync('familyMembers', familyMembers)
    
    this.setData({
      showCreateGroupModal: false
    })
    
    this.loadFamilyData()
    app.showToast('添加成功', 'success')
  },

  // 编辑成员
  editMember(e) {
    const id = e.currentTarget.dataset.id
    const member = this.data.familyMembers.find(item => item.id === id)
    
    if (member) {
      this.setData({
        showCreateGroupModal: true,
        newMember: { ...member }
      })
    }
  },

  // 删除成员
  deleteMember(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个家庭成员吗？',
      success: (res) => {
        if (res.confirm) {
          const familyMembers = wx.getStorageSync('familyMembers') || []
          const filtered = familyMembers.filter(item => item.id !== id)
          wx.setStorageSync('familyMembers', filtered)
          
          this.loadFamilyData()
          app.showToast('删除成功', 'success')
        }
      }
    })
  },

  // 查看成员详情
  viewMemberDetail(e) {
    const id = e.currentTarget.dataset.id
    const member = this.data.familyMembers.find(item => item.id === id)
    
    if (member) {
      wx.navigateTo({
        url: `/pages/user/member-detail?id=${id}`
      })
    }
  },

  // 分享菜谱到家庭组
  shareRecipeToFamily(recipeId) {
    const recipe = {
      id: Date.now(),
      recipeId: recipeId,
      sharedBy: app.globalData.userInfo?.nickName || '我',
      sharedTime: new Date().toISOString(),
      likes: 0,
      comments: []
    }
    
    const sharedRecipes = wx.getStorageSync('sharedRecipes') || []
    sharedRecipes.unshift(recipe)
    wx.setStorageSync('sharedRecipes', sharedRecipes)
    
    this.loadFamilyData()
    app.showToast('分享成功', 'success')
  },

  // 查看共享菜谱
  viewSharedRecipe(e) {
    const recipeId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/recipe/recipe-detail?id=${recipeId}`
    })
  },

  // 点赞共享菜谱
  likeSharedRecipe(e) {
    const id = e.currentTarget.dataset.id
    const sharedRecipes = wx.getStorageSync('sharedRecipes') || []
    const recipe = sharedRecipes.find(item => item.id === id)
    
    if (recipe) {
      recipe.likes += 1
      wx.setStorageSync('sharedRecipes', sharedRecipes)
      this.loadFamilyData()
    }
  },

  // 家庭饮食分析
  analyzeFamilyDiet() {
    wx.navigateTo({
      url: '/pages/diet/family-analysis'
    })
  },

  // 家庭采购清单
  viewFamilyShoppingList() {
    wx.navigateTo({
      url: '/pages/ingredients/family-shopping-list'
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '我的家庭组 - 智能菜谱推荐',
      path: '/pages/user/family-group',
      imageUrl: '/images/share-cover.jpg'
    }
  },

  onShareTimeline() {
    return {
      title: '我的家庭组 - 智能菜谱推荐',
      imageUrl: '/images/share-cover.jpg'
    }
  }
})