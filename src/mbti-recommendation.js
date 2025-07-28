// MBTI测试问题
const mbtiQuestions = [
    {
        question: "在社交聚会中，你更倾向于：",
        options: [
            { text: "主动与很多人交谈，成为焦点", type: "E" },
            { text: "与少数几个人深入交流", type: "I" }
        ]
    },
    {
        question: "当面对新信息时，你更关注：",
        options: [
            { text: "具体的事实和细节", type: "S" },
            { text: "整体的模式和可能性", type: "N" }
        ]
    },
    {
        question: "做决定时，你更依赖：",
        options: [
            { text: "逻辑分析和客观标准", type: "T" },
            { text: "个人价值观和他人感受", type: "F" }
        ]
    },
    {
        question: "你更喜欢：",
        options: [
            { text: "制定详细计划并按计划执行", type: "J" },
            { text: "保持灵活性，随机应变", type: "P" }
        ]
    },
    {
        question: "休息时间，你更愿意：",
        options: [
            { text: "参加聚会或团体活动", type: "E" },
            { text: "独自阅读或思考", type: "I" }
        ]
    },
    {
        question: "学习新技能时，你更喜欢：",
        options: [
            { text: "通过实践和具体例子", type: "S" },
            { text: "理解理论和概念框架", type: "N" }
        ]
    },
    {
        question: "评价一个想法时，你首先考虑：",
        options: [
            { text: "它是否合理和有效", type: "T" },
            { text: "它对人们的影响", type: "F" }
        ]
    },
    {
        question: "对于截止日期，你通常：",
        options: [
            { text: "提前完成，避免最后时刻的压力", type: "J" },
            { text: "在截止日期前完成，享受时间压力", type: "P" }
        ]
    },
    {
        question: "在团队中，你更倾向于：",
        options: [
            { text: "积极发言，推动讨论", type: "E" },
            { text: "仔细倾听，深思熟虑后发言", type: "I" }
        ]
    },
    {
        question: "解决问题时，你更依赖：",
        options: [
            { text: "已有的经验和方法", type: "S" },
            { text: "创新的想法和直觉", type: "N" }
        ]
    },
    {
        question: "面对冲突时，你更倾向于：",
        options: [
            { text: "直接指出问题，寻求解决方案", type: "T" },
            { text: "考虑各方感受，寻求和谐", type: "F" }
        ]
    },
    {
        question: "对于变化，你的态度是：",
        options: [
            { text: "喜欢稳定，谨慎对待变化", type: "J" },
            { text: "拥抱变化，享受新的可能性", type: "P" }
        ]
    }
];

// MBTI类型描述
const mbtiDescriptions = {
    "INTJ": {
        name: "建筑师",
        description: "富有想象力和战略性的思想家，一切皆在计划之中。",
        traits: ["独立思考", "长远规划", "追求完美", "理性分析"]
    },
    "INTP": {
        name: "逻辑学家", 
        description: "具有创造性的思想家，对知识有着不可抑制的渴望。",
        traits: ["理论思维", "好奇心强", "独立自主", "逻辑严密"]
    },
    "ENTJ": {
        name: "指挥官",
        description: "大胆、富有想象力、意志强烈的领导者。",
        traits: ["天生领导", "目标导向", "决策果断", "战略思维"]
    },
    "ENTP": {
        name: "辩论家",
        description: "聪明好奇的思想家，不会拒绝任何智力挑战。",
        traits: ["创新思维", "善于辩论", "适应性强", "充满活力"]
    },
    "INFJ": {
        name: "提倡者",
        description: "安静而神秘，同时鼓舞人心且不知疲倦的理想主义者。",
        traits: ["富有洞察", "理想主义", "深度思考", "关怀他人"]
    },
    "INFP": {
        name: "调停者",
        description: "诗意、善良、利他主义，总是热切地为正义事业而努力。",
        traits: ["价值驱动", "创造性强", "同理心强", "追求和谐"]
    },
    "ENFJ": {
        name: "主人公",
        description: "富有魅力、鼓舞人心的领导者，有能力让听众着迷。",
        traits: ["善于激励", "富有同情心", "组织能力强", "关注他人成长"]
    },
    "ENFP": {
        name: "竞选者",
        description: "热情、有创造力、社交能力强，总能找到微笑的理由。",
        traits: ["热情洋溢", "创意无限", "社交达人", "乐观向上"]
    },
    "ISTJ": {
        name: "物流师",
        description: "实用主义的逻辑学家，可靠性无人能及。",
        traits: ["责任心强", "注重细节", "传统务实", "组织有序"]
    },
    "ISFJ": {
        name: "守护者",
        description: "非常专注、温暖的守护者，时刻准备着保护爱着的人们。",
        traits: ["乐于助人", "细心体贴", "忠诚可靠", "默默奉献"]
    },
    "ESTJ": {
        name: "总经理",
        description: "出色的管理者，在管理事物或人员方面无与伦比。",
        traits: ["组织能力强", "执行力强", "重视传统", "目标明确"]
    },
    "ESFJ": {
        name: "执政官",
        description: "极有同情心、受欢迎、总是热心帮助他人。",
        traits: ["善于合作", "关心他人", "社交能力强", "重视和谐"]
    },
    "ISTP": {
        name: "鉴赏家",
        description: "大胆而实际的实验家，擅长使用各种工具。",
        traits: ["动手能力强", "冷静理性", "适应性强", "独立自主"]
    },
    "ISFP": {
        name: "探险家",
        description: "灵活、有魅力的艺术家，时刻准备着探索新的可能性。",
        traits: ["艺术气质", "温和友善", "价值观强", "追求自由"]
    },
    "ESTP": {
        name: "企业家",
        description: "聪明、精力充沛、善于感知的人们，真正享受生活在边缘的感觉。",
        traits: ["行动派", "适应性强", "善于交际", "现实主义"]
    },
    "ESFP": {
        name: "娱乐家",
        description: "自发的、精力充沛、热情的人们——生活在他们周围从不无聊。",
        traits: ["热情开朗", "善于表演", "关注当下", "乐于助人"]
    }
};

// 基于MBTI类型的播客推荐映射
const mbtiRecommendations = {
    "INTJ": {
        categories: ["科技前沿", "商业财经", "历史人文"],
        keywords: ["战略", "分析", "未来", "系统", "效率", "创新"],
        description: "推荐深度分析类、战略思维类和前沿科技类播客"
    },
    "INTP": {
        categories: ["科技前沿", "历史人文", "教育学习"],
        keywords: ["理论", "逻辑", "哲学", "科学", "研究", "思辨"],
        description: "推荐理论探讨类、科学研究类和哲学思辨类播客"
    },
    "ENTJ": {
        categories: ["商业财经", "个人成长", "效率提升"],
        keywords: ["领导", "管理", "成功", "目标", "战略", "企业"],
        description: "推荐领导力发展、商业策略和成功学类播客"
    },
    "ENTP": {
        categories: ["科技前沿", "文化艺术", "商业财经"],
        keywords: ["创新", "辩论", "创意", "变化", "可能性", "挑战"],
        description: "推荐创新思维、辩论讨论和创意启发类播客"
    },
    "INFJ": {
        categories: ["心理健康", "个人成长", "文化艺术"],
        keywords: ["内省", "成长", "意义", "理想", "洞察", "精神"],
        description: "推荐心理成长、人生哲理和精神探索类播客"
    },
    "INFP": {
        categories: ["文化艺术", "心理健康", "个人成长"],
        keywords: ["价值", "创作", "情感", "艺术", "理想", "和谐"],
        description: "推荐艺术创作、情感表达和价值探索类播客"
    },
    "ENFJ": {
        categories: ["个人成长", "心理健康", "教育学习"],
        keywords: ["成长", "激励", "帮助", "教育", "关系", "发展"],
        description: "推荐个人发展、人际关系和教育启发类播客"
    },
    "ENFP": {
        categories: ["个人成长", "文化艺术", "健康生活"],
        keywords: ["热情", "创意", "可能性", "人际", "乐观", "探索"],
        description: "推荐生活方式、创意灵感和人际交往类播客"
    },
    "ISTJ": {
        categories: ["商业财经", "历史人文", "教育学习"],
        keywords: ["传统", "稳定", "实用", "历史", "经验", "方法"],
        description: "推荐实用技能、历史文化和传统智慧类播客"
    },
    "ISFJ": {
        categories: ["健康生活", "心理健康", "教育学习"],
        keywords: ["关怀", "服务", "家庭", "健康", "传统", "帮助"],
        description: "推荐生活健康、家庭关系和服务他人类播客"
    },
    "ESTJ": {
        categories: ["商业财经", "效率提升", "个人成长"],
        keywords: ["管理", "效率", "组织", "目标", "实用", "成果"],
        description: "推荐管理技能、效率提升和目标达成类播客"
    },
    "ESFJ": {
        categories: ["健康生活", "个人成长", "心理健康"],
        keywords: ["人际", "和谐", "服务", "社区", "关系", "支持"],
        description: "推荐人际关系、社区服务和情感支持类播客"
    },
    "ISTP": {
        categories: ["科技前沿", "效率提升", "健康生活"],
        keywords: ["工具", "技能", "实践", "独立", "解决", "技术"],
        description: "推荐技能学习、工具使用和实践操作类播客"
    },
    "ISFP": {
        categories: ["文化艺术", "健康生活", "心理健康"],
        keywords: ["艺术", "美学", "自然", "情感", "创作", "自由"],
        description: "推荐艺术欣赏、自然生活和情感表达类播客"
    },
    "ESTP": {
        categories: ["健康生活", "商业财经", "效率提升"],
        keywords: ["行动", "实践", "现实", "适应", "体验", "机会"],
        description: "推荐实践行动、商业机会和生活体验类播客"
    },
    "ESFP": {
        categories: ["文化艺术", "健康生活", "个人成长"],
        keywords: ["娱乐", "表演", "人际", "当下", "快乐", "分享"],
        description: "推荐娱乐文化、生活分享和快乐成长类播客"
    }
};

// 测试状态
let currentQuestion = 0;
let answers = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

// 初始化测试
function initTest() {
    currentQuestion = 0;
    answers = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    document.getElementById('result-section').classList.add('hidden');
    document.getElementById('mbti-test').classList.remove('hidden');
    showQuestion();
}

// 显示当前问题
function showQuestion() {
    const question = mbtiQuestions[currentQuestion];
    const container = document.getElementById('question-container');
    
    container.innerHTML = `
        <div class="mb-6">
            <h4 class="text-lg font-semibold text-gray-900 mb-4">
                ${currentQuestion + 1}. ${question.question}
            </h4>
            <div class="space-y-3">
                ${question.options.map((option, index) => `
                    <label class="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <input type="radio" name="question-${currentQuestion}" value="${option.type}" class="mr-3">
                        <span class="text-gray-700">${option.text}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `;
    
    updateProgress();
    updateButtons();
}

// 更新进度条
function updateProgress() {
    const progress = ((currentQuestion + 1) / mbtiQuestions.length) * 100;
    document.getElementById('progress-bar').style.width = `${progress}%`;
    document.getElementById('progress-text').textContent = `${currentQuestion + 1}/${mbtiQuestions.length}`;
}

// 更新按钮状态
function updateButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    prevBtn.disabled = currentQuestion === 0;
    
    if (currentQuestion === mbtiQuestions.length - 1) {
        nextBtn.textContent = '查看结果';
    } else {
        nextBtn.textContent = '下一题';
    }
}

// 下一题
function nextQuestion() {
    const selectedOption = document.querySelector(`input[name="question-${currentQuestion}"]:checked`);
    
    if (!selectedOption) {
        alert('请选择一个答案');
        return;
    }
    
    // 记录答案
    answers[selectedOption.value]++;
    
    if (currentQuestion < mbtiQuestions.length - 1) {
        currentQuestion++;
        showQuestion();
    } else {
        showResult();
    }
}

// 上一题
function prevQuestion() {
    if (currentQuestion > 0) {
        // 撤销上一题的答案
        const prevSelectedOption = document.querySelector(`input[name="question-${currentQuestion - 1}"]:checked`);
        if (prevSelectedOption) {
            answers[prevSelectedOption.value]--;
        }
        
        currentQuestion--;
        showQuestion();
    }
}

// 计算MBTI类型
function calculateMBTI() {
    let type = '';
    type += answers.E > answers.I ? 'E' : 'I';
    type += answers.S > answers.N ? 'S' : 'N';
    type += answers.T > answers.F ? 'T' : 'F';
    type += answers.J > answers.P ? 'J' : 'P';
    return type;
}

// 显示结果
function showResult() {
    const mbtiType = calculateMBTI();
    const description = mbtiDescriptions[mbtiType];
    
    document.getElementById('mbti-test').classList.add('hidden');
    document.getElementById('result-section').classList.remove('hidden');
    
    document.getElementById('mbti-type').textContent = mbtiType;
    document.getElementById('mbti-description').innerHTML = `
        <h4 class="text-xl font-semibold text-gray-900 mb-2">${description.name}</h4>
        <p class="text-gray-600 mb-4">${description.description}</p>
        <div class="flex flex-wrap gap-2">
            ${description.traits.map(trait => `
                <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">${trait}</span>
            `).join('')}
        </div>
    `;
    
    loadRecommendations(mbtiType);
}

// 加载推荐播客
async function loadRecommendations(mbtiType) {
    const recommendation = mbtiRecommendations[mbtiType];
    const container = document.getElementById('recommendations');
    
    try {
        // 生成推荐播客
        const mockPodcasts = generateMockRecommendations(recommendation);
        
        container.innerHTML = mockPodcasts.map(podcast => `
            <div class="card-hover bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div class="flex items-start space-x-4">
                    <div class="w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-500 rounded-lg flex items-center justify-center">
                        <i class="fas fa-podcast text-white text-xl"></i>
                    </div>
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-900 mb-2">${podcast.title}</h4>
                        <p class="text-sm text-gray-600 mb-2">${podcast.podcast_name}</p>
                        <p class="text-xs text-gray-500 mb-3 line-clamp-2">${podcast.description}</p>
                        <div class="flex items-center justify-between">
                            <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">${podcast.category}</span>
                            <span class="text-xs text-gray-500">${podcast.duration}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('加载推荐失败:', error);
        container.innerHTML = `
            <div class="col-span-full text-center py-8">
                <p class="text-gray-500">暂时无法加载推荐内容，请稍后再试</p>
            </div>
        `;
    }
}

// 生成模拟推荐数据
function generateMockRecommendations(recommendation) {
    const mockTitles = {
        "科技前沿": ["AI时代的思考", "科技改变世界", "未来已来", "数字化转型", "创新思维"],
        "商业财经": ["商业洞察", "财富密码", "投资思维", "创业故事", "商业智慧"],
        "个人成长": ["成长之路", "自我提升", "人生感悟", "目标达成", "习惯养成"],
        "心理健康": ["心理调适", "情绪管理", "内心平静", "心理成长", "自我关怀"],
        "文化艺术": ["艺术人生", "文化探索", "创意灵感", "美学思考", "艺术欣赏"],
        "历史人文": ["历史故事", "人文思考", "文明探索", "传统智慧", "哲学思辨"],
        "效率提升": ["效率工具", "时间管理", "生产力提升", "工作方法", "技能提升"],
        "健康生活": ["健康生活", "生活方式", "养生之道", "运动健身", "生活智慧"],
        "教育学习": ["学习方法", "知识分享", "教育思考", "终身学习", "技能培养"]
    };
    
    const podcasts = [];
    
    recommendation.categories.forEach(category => {
        const titles = mockTitles[category] || ["推荐播客"];
        titles.slice(0, 2).forEach(title => {
            podcasts.push({
                title: title,
                podcast_name: `${category}播客`,
                description: `${recommendation.description}，适合${category}爱好者收听`,
                category: category,
                duration: `${Math.floor(Math.random() * 60) + 20}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`
            });
        });
    });
    
    return podcasts.slice(0, 6);
}

// 事件监听器
document.addEventListener('DOMContentLoaded', function() {
    // 初始化测试
    initTest();
    
    // 绑定按钮事件
    document.getElementById('next-btn').addEventListener('click', nextQuestion);
    document.getElementById('prev-btn').addEventListener('click', prevQuestion);
    document.getElementById('restart-btn').addEventListener('click', initTest);
});