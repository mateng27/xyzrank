<template>
  <div class="min-h-screen bg-[#f8f8f8]">
    <!-- 顶部导航 -->
    <div class="w-full bg-[#f6bf37] py-4 px-4 shadow">
      <div class="flex items-center justify-between">
        <button @click="goBack" class="flex items-center text-gray-900 hover:text-gray-700 transition-colors">
          <span class="mr-2">←</span>
          <span class="text-sm md:text-base">返回首页</span>
        </button>
        <div class="text-lg md:text-xl font-bold text-gray-900">MBTI个性化推荐</div>
        <div class="w-16 md:w-20"></div>
      </div>
    </div>

    <!-- 响应式选择区域 - 未选择时显示 -->
    <div v-if="!selectedType" class="px-4 py-6 bg-white">
      <div class="text-center mb-6">
        <h2 class="text-xl md:text-2xl font-bold text-gray-900 mb-2">选择你的MBTI类型</h2>
        <p class="text-sm md:text-base text-gray-600">点击下方类型，获取个性化播客推荐</p>
      </div>
      
      <!-- 响应式4x4网格 -->
      <div class="grid grid-cols-4 gap-2 md:gap-4 lg:gap-6 max-w-sm md:max-w-2xl lg:max-w-4xl mx-auto">
        <button 
          v-for="type in mbtiTypes" 
          :key="type.code"
          @click="selectMBTI(type.code)"
          class="aspect-square bg-white border-2 rounded-lg flex flex-col items-center justify-center text-center transition-all duration-200 hover:shadow-md border-gray-200 hover:border-[#f6bf37]/50"
        >
          <div class="text-sm md:text-lg lg:text-xl font-bold text-[#f6bf37]">{{ type.code }}</div>
          <div class="text-xs md:text-sm lg:text-base text-gray-600 mt-1 leading-tight">{{ type.name }}</div>
        </button>
      </div>
    </div>

    <!-- 选中类型的详细信息 -->
    <div v-if="selectedType" class="px-4 md:px-6 lg:px-8 py-6 bg-white border-t border-gray-200 max-w-7xl mx-auto">
      <div class="text-center mb-6">
        <h3 class="text-2xl md:text-3xl font-bold text-[#f6bf37] mb-2">{{ selectedType }} - {{ getTypeInfo(selectedType).name }}</h3>
        <p class="text-base md:text-lg text-gray-700 mb-4">{{ getTypeInfo(selectedType).description }}</p>
        
        <!-- 重新选择按钮 -->
        <button @click="resetSelection" class="mb-6 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors duration-200 text-sm">
          🔄 重新选择类型
        </button>
        
        <!-- 人格特征 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div class="bg-[#fef9e7] rounded-lg p-4">
            <div class="text-sm font-bold text-[#d97706] mb-2">核心特征</div>
            <div class="text-sm text-gray-700">{{ getTypeInfo(selectedType).traits }}</div>
          </div>
          <div class="bg-blue-50 rounded-lg p-4">
            <div class="text-sm font-bold text-blue-700 mb-2">优势领域</div>
            <div class="text-sm text-gray-700">{{ getTypeInfo(selectedType).strengths }}</div>
          </div>
          <div class="bg-green-50 rounded-lg p-4">
            <div class="text-sm font-bold text-green-700 mb-2">兴趣偏好</div>
            <div class="text-sm text-gray-700">{{ getTypeInfo(selectedType).interests }}</div>
          </div>
          <div class="bg-purple-50 rounded-lg p-4">
            <div class="text-sm font-bold text-purple-700 mb-2">推荐关键词</div>
            <div class="flex flex-wrap gap-1">
              <span v-for="keyword in recommendations[selectedType].keywords" :key="keyword" 
                    class="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                {{ keyword }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 响应式推荐结果 -->
    <div v-if="selectedType" class="px-4 md:px-6 lg:px-8 pb-8 max-w-7xl mx-auto">
      <!-- 加载状态 -->
      <div v-if="loading" class="text-center py-8">
        <div class="inline-block animate-spin rounded-full h-6 w-6 md:h-8 md:w-8 border-b-2 border-[#f6bf37]"></div>
        <div class="mt-2 text-sm md:text-base text-gray-500">正在为您推荐...</div>
      </div>

      <!-- 推荐列表 -->
      <div v-else-if="recommendedPodcasts.length > 0">
        <div class="flex items-center justify-between mb-4 md:mb-6">
          <h3 class="text-lg md:text-xl lg:text-2xl font-bold text-gray-900">为{{ selectedType }}推荐的播客</h3>
          <span class="text-sm md:text-base text-gray-500">{{ recommendedPodcasts.length }}个推荐</span>
        </div>
        
        <!-- 推荐说明 -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div class="text-sm md:text-base text-blue-800">
            <strong>推荐依据：</strong>基于{{ selectedType }}类型的特征，我们为您推荐了
            <span class="font-semibold">{{ recommendations[selectedType].categories.join('、') }}</span>
            等分类的播客，以及包含
            <span class="font-semibold">{{ recommendations[selectedType].keywords.slice(0, 3).join('、') }}</span>
            等关键词的内容。
          </div>
        </div>
        
        <!-- 响应式网格布局 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <div 
            v-for="podcast in recommendedPodcasts" 
            :key="podcast.id"
            class="bg-white rounded-lg shadow p-4 md:p-6 border-l-4 border-[#f6bf37] hover:shadow-lg transition-shadow duration-200"
          >
            <div class="flex flex-col h-full">
              <div class="flex-1">
                <h4 class="font-bold text-gray-900 mb-2 text-sm md:text-base lg:text-lg leading-tight">
                  <router-link :to="`/podcast/${podcast.id}`" class="hover:text-[#f6bf37] transition-colors">
                    {{ podcast.title }}
                  </router-link>
                </h4>
                <div class="text-xs md:text-sm text-gray-600 mb-3">
                  by {{ podcast.host }}
                  <span v-if="podcast.category" class="ml-2 px-2 py-0.5 bg-[#fef9e7] text-[#d97706] rounded text-xs">
                    {{ podcast.category }}
                  </span>
                </div>
                <p class="text-xs md:text-sm text-gray-700 mb-3 line-clamp-3">{{ podcast.description || '暂无描述' }}</p>
                
                <!-- 匹配关键词显示 -->
                <div v-if="podcast.matchedKeywords && podcast.matchedKeywords.length > 0" class="mb-3">
                  <div class="text-xs text-gray-500 mb-1">匹配关键词：</div>
                  <div class="flex flex-wrap gap-1">
                    <span v-for="keyword in podcast.matchedKeywords" :key="keyword" 
                          class="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                      {{ keyword }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="flex items-center justify-between pt-2 border-t border-gray-100">
                <div class="flex items-center gap-3 text-xs md:text-sm text-gray-500">
                  <span>📈 {{ formatSubscribeCount(podcast.subscribeCount) }}</span>
                  <span>📚 {{ podcast.episodeCount || '—' }}期</span>
                </div>
                <a :href="podcast.link || '#'" target="_blank" class="bg-[#f6bf37] hover:bg-[#e6b02e] text-gray-900 px-3 py-1 rounded transition font-bold text-xs">收听</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 无推荐结果 -->
      <div v-else class="text-center py-8">
        <div class="text-gray-500 text-sm md:text-base">暂无推荐内容</div>
      </div>
    </div>

    <!-- 未选择类型的提示 -->
    <div v-else class="px-4 py-8 text-center">
      <div class="text-gray-500 text-sm md:text-base">请选择您的MBTI类型以获取个性化推荐</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MBTIRecommendation',
  data() {
    return {
      selectedType: '',
      loading: false,
      recommendedPodcasts: [],
      mbtiTypes: [
        { code: 'INTJ', name: '建筑师' },
        { code: 'INTP', name: '逻辑学家' },
        { code: 'ENTJ', name: '指挥官' },
        { code: 'ENTP', name: '辩论家' },
        { code: 'INFJ', name: '提倡者' },
        { code: 'INFP', name: '调停者' },
        { code: 'ENFJ', name: '主人公' },
        { code: 'ENFP', name: '竞选者' },
        { code: 'ISTJ', name: '物流师' },
        { code: 'ISFJ', name: '守卫者' },
        { code: 'ESTJ', name: '总经理' },
        { code: 'ESFJ', name: '执政官' },
        { code: 'ISTP', name: '鉴赏家' },
        { code: 'ISFP', name: '探险家' },
        { code: 'ESTP', name: '企业家' },
        { code: 'ESFP', name: '娱乐家' }
      ],
      // 详细的人格类型信息
      typeDetails: {
        'INTJ': {
          name: '建筑师',
          description: '富有想象力和战略性的思想家，一切皆在计划之中。',
          traits: '独立、果断、有远见',
          strengths: '战略规划、系统思维',
          interests: '科技创新、未来趋势'
        },
        'INTP': {
          name: '逻辑学家',
          description: '具有创造性的思想家，对知识有着不可抑制的渴望。',
          traits: '理性、好奇、创新',
          strengths: '逻辑分析、理论构建',
          interests: '哲学思辨、科学探索'
        },
        'ENTJ': {
          name: '指挥官',
          description: '大胆、富有想象力、意志强烈的领导者，总能找到或创造解决方法。',
          traits: '领导力强、目标导向',
          strengths: '战略管理、团队领导',
          interests: '商业管理、成功策略'
        },
        'ENTP': {
          name: '辩论家',
          description: '聪明好奇的思想家，不会放过任何智力挑战的机会。',
          traits: '创新、灵活、善辩',
          strengths: '创意思维、问题解决',
          interests: '创新创业、思维挑战'
        },
        'INFJ': {
          name: '提倡者',
          description: '安静而神秘，同时鼓舞他人且不知疲倦的理想主义者。',
          traits: '理想主义、有洞察力',
          strengths: '深度思考、人际理解',
          interests: '心理成长、人文关怀'
        },
        'INFP': {
          name: '调停者',
          description: '诗意而善良的利他主义者，总是热切地想要帮助正义事业。',
          traits: '价值驱动、富有创意',
          strengths: '创意表达、价值坚持',
          interests: '艺术创作、个人成长'
        },
        'ENFJ': {
          name: '主人公',
          description: '富有魅力、鼓舞人心的领导者，有着感化他人的能力。',
          traits: '富有同情心、善于激励',
          strengths: '人际沟通、团队激励',
          interests: '教育培养、社会影响'
        },
        'ENFP': {
          name: '竞选者',
          description: '热情、有创造力、社交能力强的自由精神，总能找到理由微笑。',
          traits: '热情、创意、社交',
          strengths: '创意激发、人际连接',
          interests: '文化艺术、人际交往'
        },
        'ISTJ': {
          name: '物流师',
          description: '实用主义的现实主义者，喜欢事实胜过想象。',
          traits: '可靠、务实、有条理',
          strengths: '细节管理、责任执行',
          interests: '传统文化、稳定规划'
        },
        'ISFJ': {
          name: '守卫者',
          description: '非常专注、温暖的守护者，时刻准备着保护爱着的人们。',
          traits: '关怀他人、忠诚可靠',
          strengths: '服务他人、和谐维护',
          interests: '生活健康、家庭关怀'
        },
        'ESTJ': {
          name: '总经理',
          description: '出色的管理者，在管理事情或人的时候无与伦比。',
          traits: '组织能力强、效率导向',
          strengths: '目标管理、团队组织',
          interests: '商业运营、效率提升'
        },
        'ESFJ': {
          name: '执政官',
          description: '极有同情心、受欢迎、总是热心帮助他人的人。',
          traits: '和谐、服务、传统',
          strengths: '人际和谐、服务精神',
          interests: '社会服务、人际关系'
        },
        'ISTP': {
          name: '鉴赏家',
          description: '大胆而实际的实验家，擅长使用各种工具。',
          traits: '实用、独立、适应性强',
          strengths: '实践操作、问题解决',
          interests: '技术工具、实用技能'
        },
        'ISFP': {
          name: '探险家',
          description: '灵活、迷人的艺术家，时刻准备着探索新的可能性。',
          traits: '艺术气质、温和、灵活',
          strengths: '美感体验、个性表达',
          interests: '艺术创作、自然体验'
        },
        'ESTP': {
          name: '企业家',
          description: '聪明、精力充沛、善于感知的人，真正享受生活在边缘的感觉。',
          traits: '行动导向、适应性强',
          strengths: '实际行动、现实适应',
          interests: '商业实践、生活体验'
        },
        'ESFP': {
          name: '娱乐家',
          description: '自发的、精力充沛、热情的人，生活对他们来说从不无聊。',
          traits: '热情、社交、表现力强',
          strengths: '娱乐表演、社交互动',
          interests: '娱乐艺术、社交生活'
        }
      },
      // MBTI类型推荐映射
      recommendations: {
        'INTJ': {
          categories: ['科技', '商业', '历史'],
          keywords: ['战略', '分析', '系统', '未来', '创新', '规划', '效率']
        },
        'INTP': {
          categories: ['科技', '哲学', '科学'],
          keywords: ['逻辑', '理论', '分析', '创新', '思考', '探索', '研究']
        },
        'ENTJ': {
          categories: ['商业', '管理', '经济'],
          keywords: ['领导', '战略', '管理', '成功', '效率', '目标', '决策']
        },
        'ENTP': {
          categories: ['创业', '科技', '文化'],
          keywords: ['创新', '辩论', '创意', '可能性', '挑战', '变化', '灵感']
        },
        'INFJ': {
          categories: ['心理', '文化', '艺术'],
          keywords: ['洞察', '理想', '成长', '意义', '人性', '深度', '启发']
        },
        'INFP': {
          categories: ['艺术', '文学', '心理'],
          keywords: ['价值', '创意', '个性', '情感', '理想', '表达', '真实']
        },
        'ENFJ': {
          categories: ['教育', '心理', '社会'],
          keywords: ['教育', '成长', '帮助', '领导', '人际', '激励', '影响']
        },
        'ENFP': {
          categories: ['文化', '艺术', '生活'],
          keywords: ['热情', '创意', '可能性', '人际', '灵感', '自由', '表达']
        },
        'ISTJ': {
          categories: ['历史', '传统', '管理'],
          keywords: ['传统', '稳定', '责任', '细节', '规划', '可靠', '秩序']
        },
        'ISFJ': {
          categories: ['生活', '健康', '家庭'],
          keywords: ['关怀', '服务', '传统', '和谐', '支持', '保护', '温暖']
        },
        'ESTJ': {
          categories: ['商业', '管理', '经济'],
          keywords: ['管理', '效率', '组织', '目标', '实用', '结果', '执行']
        },
        'ESFJ': {
          categories: ['生活', '社会', '健康'],
          keywords: ['和谐', '服务', '传统', '关怀', '社交', '合作', '支持']
        },
        'ISTP': {
          categories: ['科技', '工具', '实用'],
          keywords: ['实用', '工具', '技能', '独立', '解决', '操作', '实践']
        },
        'ISFP': {
          categories: ['艺术', '自然', '生活'],
          keywords: ['艺术', '美感', '个性', '自然', '体验', '温和', '创作']
        },
        'ESTP': {
          categories: ['商业', '运动', '生活'],
          keywords: ['行动', '实用', '现实', '适应', '体验', '灵活', '机会']
        },
        'ESFP': {
          categories: ['娱乐', '生活', '艺术'],
          keywords: ['娱乐', '社交', '体验', '乐趣', '表演', '热情', '活力']
        }
      }
    }
  },
  methods: {
    goBack() {
      this.$router.push('/');
    },
    
    getTypeInfo(type) {
      return this.typeDetails[type] || {};
    },
    
    resetSelection() {
      this.selectedType = '';
      this.recommendedPodcasts = [];
      this.loading = false;
    },
    
    async selectMBTI(type) {
      this.selectedType = type;
      await this.loadRecommendations(type);
    },
    
    // 计算播客与MBTI类型的匹配关键词
    calculateMatchedKeywords(podcast, mbtiKeywords) {
      const matchedKeywords = [];
      const podcastText = `${podcast.title} ${podcast.description || ''} ${podcast.category || ''}`.toLowerCase();
      
      mbtiKeywords.forEach(keyword => {
        if (podcastText.includes(keyword.toLowerCase())) {
          matchedKeywords.push(keyword);
        }
      });
      
      return matchedKeywords;
    },
    
    async loadRecommendations(mbtiType) {
      this.loading = true;
      this.recommendedPodcasts = [];
      
      try {
        const recommendation = this.recommendations[mbtiType];
        const realPodcasts = await this.fetchRealPodcastsByMBTI(mbtiType, recommendation);
        this.recommendedPodcasts = realPodcasts;
        
      } catch (error) {
        console.error('加载推荐失败:', error);
        const recommendation = this.recommendations[mbtiType];
        this.recommendedPodcasts = this.generateMockRecommendations(recommendation);
      } finally {
        this.loading = false;
      }
    },
    
    async fetchRealPodcastsByMBTI(mbtiType, recommendation) {
      const { fetchPodcasts } = await import('../utils/api-manager');
      const allPodcasts = [];
      const seenIds = new Set();
      
      try {
        console.log(`为${mbtiType}搜索播客...`);
        
        // 1. 基于分类搜索
        for (const category of recommendation.categories.slice(0, 2)) {
          try {
            const result = await fetchPodcasts({
              category: category,
              sort: 'subscribeCount',
              order: 'desc',
              page: 1,
              pageSize: 3
            });
            
            if (result.data) {
              result.data.forEach(podcast => {
                if (!seenIds.has(podcast.id) && allPodcasts.length < 9) {
                  seenIds.add(podcast.id);
                  const matchedKeywords = this.calculateMatchedKeywords(podcast, recommendation.keywords);
                  allPodcasts.push({
                    ...podcast,
                    matchReason: `分类匹配: ${category}`,
                    matchedKeywords: matchedKeywords
                  });
                }
              });
            }
          } catch (error) {
            console.warn(`分类搜索失败: ${category}`, error);
          }
        }
        
        // 2. 基于关键词搜索
        for (const keyword of recommendation.keywords.slice(0, 3)) {
          try {
            const result = await fetchPodcasts({
              search: keyword,
              sort: 'subscribeCount',
              order: 'desc',
              page: 1,
              pageSize: 2
            });
            
            if (result.data) {
              result.data.forEach(podcast => {
                if (!seenIds.has(podcast.id) && allPodcasts.length < 9) {
                  seenIds.add(podcast.id);
                  const matchedKeywords = this.calculateMatchedKeywords(podcast, recommendation.keywords);
                  allPodcasts.push({
                    ...podcast,
                    matchReason: `关键词匹配: ${keyword}`,
                    matchedKeywords: matchedKeywords
                  });
                }
              });
            }
          } catch (error) {
            console.warn(`关键词搜索失败: ${keyword}`, error);
          }
        }
        
        // 3. 如果结果不够，补充热门播客
        if (allPodcasts.length < 6) {
          try {
            const result = await fetchPodcasts({
              sort: 'subscribeCount',
              order: 'desc',
              page: 1,
              pageSize: 9
            });
            
            if (result.data) {
              result.data.forEach(podcast => {
                if (!seenIds.has(podcast.id) && allPodcasts.length < 9) {
                  seenIds.add(podcast.id);
                  const matchedKeywords = this.calculateMatchedKeywords(podcast, recommendation.keywords);
                  allPodcasts.push({
                    ...podcast,
                    matchReason: '热门推荐',
                    matchedKeywords: matchedKeywords
                  });
                }
              });
            }
          } catch (error) {
            console.warn('热门播客获取失败', error);
          }
        }
        
        console.log(`为${mbtiType}找到${allPodcasts.length}个推荐`);
        return allPodcasts.slice(0, 9);
        
      } catch (error) {
        console.error('获取真实播客数据失败:', error);
        throw error;
      }
    },
    
    generateMockRecommendations(recommendation) {
      return [
        {
          id: 'mock1',
          title: '适合您的播客推荐',
          host: '推荐系统',
          category: recommendation.categories[0],
          description: `基于${recommendation.keywords.join('、')}等关键词为您推荐`,
          subscribeCount: 10000,
          episodeCount: 100,
          matchReason: '智能推荐',
          matchedKeywords: recommendation.keywords.slice(0, 3)
        }
      ];
    },
    
    formatSubscribeCount(count) {
      if (!count || count === 0) return '0';
      if (count < 10000) return count.toString();
      return (count / 10000).toFixed(1) + '万';
    }
  }
}
</script>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.aspect-square {
  aspect-ratio: 1 / 1;
}
</style>