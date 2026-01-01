// ==================== 创新文字游戏引擎 ====================

class InnovativeTextGame {
    constructor() {
        this.scenes = {};
        this.currentScene = null;
        this.state = {
            trust: 0,        // 信任值（影响结局）
            crisis: 0,       // 危机值（影响生死）
            truthPieces: 0,  // 真相碎片（解锁隐藏剧情）
            inventory: [],   // 物品栏
            flags: {},       // 事件标记
            relationship: {} // 关系值（每个角色）
        };
        this.isTyping = false;
    }

    // ========== 场景管理 ==========

    addScene(sceneId, scene) {
        if (!scene.id) scene.id = sceneId;
        this.scenes[sceneId] = scene;
        return this;
    }

    removeScene(sceneId) {
        delete this.scenes[sceneId];
        return this;
    }

    getScene(sceneId) {
        return this.scenes[sceneId];
    }

    // ========== 对话管理 ==========

    addDialogue(sceneId, dialogue) {
        if (this.scenes[sceneId]) {
            if (!this.scenes[sceneId].dialogues) {
                this.scenes[sceneId].dialogues = [];
            }
            this.scenes[sceneId].dialogues.push(dialogue);
        }
        return this;
    }

    removeDialogue(sceneId, index) {
        if (this.scenes[sceneId] && this.scenes[sceneId].dialogues) {
            this.scenes[sceneId].dialogues.splice(index, 1);
        }
        return this;
    }

    // ========== 选项管理 ==========

    addOption(sceneId, option) {
        if (this.scenes[sceneId]) {
            if (!this.scenes[sceneId].options) {
                this.scenes[sceneId].options = [];
            }
            this.scenes[sceneId].options.push(option);
        }
        return this;
    }

    removeOption(sceneId, index) {
        if (this.scenes[sceneId] && this.scenes[sceneId].options) {
            this.scenes[sceneId].options.splice(index, 1);
        }
        return this;
    }

    // ========== 物品管理 ==========

    addItem(itemId, item) {
        this.state.inventory.push({ ...item, id: itemId });
        this.renderInventory();
        return this;
    }

    removeItem(itemId) {
        const index = this.state.inventory.findIndex(i => i.id === itemId);
        if (index > -1) {
            this.state.inventory.splice(index, 1);
            this.renderInventory();
        }
        return this;
    }

    hasItem(itemId) {
        return this.state.inventory.some(i => i.id === itemId);
    }

    renderInventory() {
        const container = document.getElementById('inventory-items');
        container.innerHTML = '';
        
        const icons = {
            'usb': '💾',
            'phone': '📱',
            'chip': '💿',
            'letter': '📜',
            'gun': '🔫',
            'note': '📝'
        };

        this.state.inventory.forEach(item => {
            const div = document.createElement('div');
            div.className = 'inventory-item';
            div.innerHTML = icons[item.id] || '❓';
            div.title = item.name;
            div.onclick = () => this.showItemDetail(item);
            container.appendChild(div);
        });
    }

    showItemDetail(item) {
        alert(`物品: ${item.name}\n描述: ${item.description}`);
    }

    // ========== 创新功能：关键时刻特效 ==========

    showMomentEffect(text, duration = 2000) {
        const effect = document.getElementById('moment-effect');
        const momentText = document.getElementById('moment-text');
        
        momentText.textContent = text;
        effect.style.display = 'flex';
        
        setTimeout(() => {
            effect.style.display = 'none';
        }, duration);
    }

    // ========== 游戏控制 ==========

    init(startSceneId) {
        this.currentScene = startSceneId;
        this.renderScene();
        return this;
    }

    async renderScene() {
        if (this.isTyping) return;
        
        const scene = this.scenes[this.currentScene];
        if (!scene) return;

        // 更新状态栏
        this.updateStatusBar();

        // 设置章节标题
        document.getElementById('chapter-title').textContent = scene.title || '';

        // 设置场景描述
        document.getElementById('scene-description').innerHTML = scene.description || '';

        // 清空对话容器
        const dialogueContainer = document.getElementById('dialogue-container');
        dialogueContainer.innerHTML = '';

        // 渲染对话
        if (scene.dialogues && scene.dialogues.length > 0) {
            await this.renderDialogues(scene.dialogues);
        }

        // 渲染选项
        this.renderChoices(scene.options);

        // 执行场景进入回调
        if (scene.onEnter) {
            scene.onEnter(this.state);
        }

        // 显示关键时刻特效
        if (scene.momentEffect) {
            this.showMomentEffect(scene.momentEffect);
        }
    }

    async renderDialogues(dialogues) {
        this.isTyping = true;
        const container = document.getElementById('dialogue-container');

        for (let i = 0; i < dialogues.length; i++) {
            const dialogue = dialogues[i];
            const item = this.createDialogueItem(dialogue, i);
            container.appendChild(item);

            // 延迟显示
            await this.delay(200);
            item.classList.add('show');

            // 打字机效果
            const textElement = item.querySelector('.dialogue-text');
            await this.typeText(textElement, dialogue.text);

            // 对话间隔
            await this.delay(600);
        }

        this.isTyping = false;
    }

    createDialogueItem(dialogue, index) {
        const item = document.createElement('div');
        const isRight = dialogue.position === 'right';
        item.className = `dialogue-item ${isRight ? 'right' : ''}`;

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = dialogue.avatar || '👤';

        const content = document.createElement('div');
        content.className = 'dialogue-content';

        const speaker = document.createElement('div');
        speaker.className = 'dialogue-speaker';
        speaker.textContent = dialogue.speaker;

        const text = document.createElement('div');
        text.className = 'dialogue-text';
        text.innerHTML = '<span class="typing-cursor"></span>';

        content.appendChild(speaker);
        content.appendChild(text);
        item.appendChild(avatar);
        item.appendChild(content);

        return item;
    }

    async typeText(element, text) {
        element.innerHTML = '<span class="typing-cursor"></span>';
        const cursor = element.querySelector('.typing-cursor');

        for (let char of text) {
            element.insertBefore(document.createTextNode(char), cursor);
            await this.delay(25);
        }

        cursor.remove();
    }

    renderChoices(options) {
        const container = document.getElementById('choices-container');
        container.innerHTML = '';

        if (!options || options.length === 0) return;

        const header = document.createElement('div');
        header.className = 'choice-header';
        header.textContent = '━━━━━━ 你的选择 ━━━━━━';
        container.appendChild(header);

        options.forEach((option, index) => {
            const item = this.createChoiceItem(option, index);
            container.appendChild(item);
        });
    }

    createChoiceItem(option, index) {
        const item = document.createElement('div');
        item.className = 'choice-item';

        // 检查选项条件
        if (option.condition && !option.condition(this.state)) {
            item.style.opacity = '0.5';
            item.style.cursor = 'not-allowed';
            return item;
        }

        const number = document.createElement('div');
        number.className = 'choice-number';
        number.textContent = (index + 1).toString().padStart(2, '0');

        const text = document.createElement('div');
        text.className = 'choice-text';
        
        if (option.tag) {
            const tag = document.createElement('span');
            tag.className = 'choice-tag';
            tag.textContent = option.tag;
            text.appendChild(tag);
        }
        
        text.appendChild(document.createTextNode(option.text));

        item.appendChild(number);
        item.appendChild(text);

        item.onclick = () => this.selectOption(index);

        return item;
    }

    selectOption(index) {
        const scene = this.scenes[this.currentScene];
        const option = scene.options[index];

        if (!option || (option.condition && !option.condition(this.state))) return;

        // 执行选项效果
        if (option.effect) {
            option.effect(this.state);
        }

        // 获取关键事件标记
        if (option.setFlag) {
            this.state.flags[option.setFlag] = true;
        }

        // 转到下一个场景
        if (option.nextScene) {
            this.currentScene = option.nextScene;
            this.renderScene();
        }

        // 显示选择反馈
        if (option.feedback) {
            this.showMomentEffect(option.feedback, 1000);
        }
    }

    updateStatusBar() {
        document.getElementById('trust').textContent = this.state.trust;
        document.getElementById('crisis').textContent = this.state.crisis;
        document.getElementById('truth').textContent = `${this.state.truthPieces}/6`;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    restart() {
        this.state = {
            trust: 0,
            crisis: 0,
            truthPieces: 0,
            inventory: [],
            flags: {},
            relationship: {}
        };
        this.currentScene = Object.keys(this.scenes)[0];
        this.renderScene();
    }

    getState() {
        return this.state;
    }

    setState(newState) {
        this.state = { ...this.state, ...newState };
    }
}

// ==================== 游戏实例 ====================

const game = new InnovativeTextGame();

// ==================== 场景定义 ====================

// 序章：婚礼钟声
game.addScene('prologue', {
    title: '序章：红玫瑰与子弹',
    description: '婚礼钟声敲响的前一刻。林夕月站在镜子前，看着那个穿着天价婚纱的陌生自己。钻石头冠压得她太阳穴发疼，而比这更疼的，是藏在裙摆暗袋里那枚冰冷的U盘。',
    dialogues: [
        {
            speaker: '伴娘',
            text: '新娘该入场了。',
            avatar: '👰',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（深吸一口气）这场戏，我必须演下去。',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '旁白',
            text: '教堂大门开启，满座宾客的抽气声如同潮汐。顾承轩转身看她，眼神有一瞬的恍惚。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '真像她...可惜，赝品永远是赝品。',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '优雅回应，保持镇定',
            tag: '优雅',
            effect: (state) => { state.trust += 5; },
            nextScene: 'wedding_1'
        },
        {
            text: '沉默不语，眼神挑衅',
            tag: '冷酷',
            effect: (state) => { state.crisis += 5; },
            nextScene: 'wedding_2'
        },
        {
            text: '检查U盘是否还在',
            tag: '谨慎',
            effect: (state) => { state.truthPieces += 1; },
            nextScene: 'wedding_3'
        }
    ],
    onEnter: (state) => {
        game.addItem('usb', {
            name: '神秘U盘',
            description: '沈墨给的，说里面装着能摧毁顾家的证据'
        });
        game.addItem('phone', {
            name: '旧手机',
            description: '里面有沈墨发来的逃亡消息'
        });
    }
});

// 分支1：优雅回应
game.addScene('wedding_1', {
    title: '第一章：变故突生',
    description: '仪式进行到一半，彩窗玻璃突然碎裂！一群持枪的蒙面人闯入教堂，子弹呼啸而过...',
    momentEffect: '砰！枪声炸响',
    dialogues: [
        {
            speaker: '旁白',
            text: '混乱中，林夕月被顾承轩猛地拽到身后。他抽出藏在礼服下的手枪。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '（咬牙）躲在我身后！',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '旁白',
            text: '子弹击中顾承轩，鲜血在白色礼服上洇开刺目的红。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '为什么...',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '（咳血而笑）你死了，谁替我背黑锅？',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '呼救，让人叫救护车',
            tag: '善良',
            effect: (state) => { state.trust += 10; },
            nextScene: 'hospital_1'
        },
        {
            text: '趁机拿走他的枪',
            tag: '机警',
            effect: (state) => { state.crisis += 10; },
            nextScene: 'hospital_2'
        },
        {
            text: '质问他背黑锅是什么意思',
            tag: '理智',
            effect: (state) => { state.truthPieces += 1; },
            nextScene: 'hospital_3'
        }
    ]
});

// 分支2：冷酷回应
game.addScene('wedding_2', {
    title: '第一章：血色婚礼',
    description: '枪声撕裂了教堂的宁静。鲜血染红了白色的婚纱，但这只是噩梦的开始。',
    momentEffect: '血色弥漫',
    dialogues: [
        {
            speaker: '旁白',
            text: '顾承轩为她挡下致命一击，鲜血染红了白色礼服。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '（虚弱）记住...你是我的替身...也是我的猎物...',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '冷笑：看来我们扯平了',
            tag: '复仇',
            effect: (state) => { state.crisis += 15; state.trust -= 5; },
            nextScene: 'hospital_1'
        },
        {
            text: '沉默，等待救护车',
            tag: '冷漠',
            nextScene: 'hospital_1'
        }
    ]
});

// 分支3：检查U盘
game.addScene('wedding_3', {
    title: '第一章：暗度陈仓',
    description: '枪声响起时，林夕月首先确认了U盘的安全。她意识到，这个U盘可能比她的命更重要。',
    dialogues: [
        {
            speaker: '旁白',
            text: '顾承轩为她挡下子弹，她的手却紧紧护着U盘。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（内心）沈墨，你到底给我惹了什么麻烦...',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '救顾承轩，他还有用',
            tag: '算计',
            effect: (state) => { state.trust += 5; state.truthPieces += 1; },
            nextScene: 'hospital_1'
        },
        {
            text: '趁机逃跑',
            tag: '逃亡',
            effect: (state) => { state.crisis += 20; },
            nextScene: 'escape_1'
        }
    ]
});

// 医院：深渊
game.addScene('hospital_1', {
    title: '第二章：医院深渊',
    description: '顾承轩的伤势未危及性命，但林夕月的囚笼从豪宅换成了VIP病房。他夜夜拥她入眠，呓语里却永远是"雨柔"。',
    dialogues: [
        {
            speaker: '顾承轩',
            text: '（梦呓）雨柔...别走...',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（看着熟睡的他）又是苏雨柔...她到底是谁？',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '搜索他的平板电脑',
            tag: '冒险',
            effect: (state) => { state.truthPieces += 2; },
            nextScene: 'tablet_1'
        },
        {
            text: '装睡，等他醒来',
            tag: '谨慎',
            nextScene: 'hospital_sleep'
        }
    ]
});

// 医院分支：拿枪
game.addScene('hospital_2', {
    title: '第二章：持枪者',
    description: '林夕月拿到了顾承轩的枪，但这也让她陷入了更大的危险。',
    dialogues: [
        {
            speaker: '旁白',
            text: '她将枪藏在枕头下，等待时机。',
            avatar: '📖',
            position: 'left'
        }
    ],
    options: [
        {
            text: '等待沈墨的信号',
            tag: '信任',
            nextScene: 'hospital_1'
        }
    ],
    onEnter: (state) => {
        game.addItem('gun', {
            name: '手枪',
            description: '从顾承轩手中拿到的'
        });
    }
});

// 医院分支：质问
game.addScene('hospital_3', {
    title: '第二章：质问真相',
    description: '在救护车上，林夕月忍不住质问顾承轩。',
    dialogues: [
        {
            speaker: '林夕月',
            text: '你说背黑锅，到底什么意思？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '（冷笑）以后你会知道的...',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '到达医院，暂时妥协',
            tag: '妥协',
            nextScene: 'hospital_1'
        }
    ]
});

// 逃跑分支
game.addScene('escape_1', {
    title: '第二章：逃亡之路',
    description: '林夕月趁乱逃出教堂，但很快发现自己在全城通缉中。',
    momentEffect: '逃亡开始',
    dialogues: [
        {
            speaker: '旁白',
            text: '手机震动，是沈墨的消息："往城东废墟跑，我接你。"',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（奔跑）逃...必须逃...',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '相信沈墨，前往会合',
            tag: '信任',
            effect: (state) => { state.trust += 15; },
            nextScene: 'meet_shenmo'
        },
        {
            text: '自己找地方躲藏',
            tag: '独行',
            effect: (state) => { state.crisis += 15; },
            nextScene: 'hide_alone'
        }
    ]
});

// 平板电脑：发现真相
game.addScene('tablet_1', {
    title: '第三章：琴谱中的秘密',
    description: '林夕月终于撬开顾承轩加密的平板，里面不是商业文件，而是数百段苏雨柔的监控录像。',
    momentEffect: '真相浮现',
    dialogues: [
        {
            speaker: '旁白',
            text: '最后一段视频里，苏雨柔站在顾氏大厦天台，回头凄然一笑："承轩，你永远别想得到真正的星核。"',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '星核...到底什么是星核？',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '搜索"星核"相关信息',
            tag: '调查',
            effect: (state) => { state.truthPieces += 1; },
            nextScene: 'search_xinghe'
        },
        {
            text: '突然有人推门进来',
            tag: '危险',
            nextScene: 'intruder'
        }
    ]
});

// 医院睡觉
game.addScene('hospital_sleep', {
    title: '第三章：无声的夜',
    description: '林夕月装睡，顾承轩在夜色中凝视她。',
    dialogues: [
        {
            speaker: '顾承轩',
            text: '（轻抚她的脸）你也想背叛我吗，就像雨柔一样...',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（内心）这个男人，比我想象的更危险。',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '继续装睡',
            tag: '伪装',
            nextScene: 'hospital_1'
        },
        {
            text: '醒来，和他谈谈',
            tag: '对峙',
            nextScene: 'confrontation'
        }
    ]
});

// 见沈墨
game.addScene('meet_shenmo', {
    title: '第三章：双重背叛',
    description: '废墟中，沈墨的车接走了林夕月。但等待她的不是安全，而是另一个真相。',
    momentEffect: '双重背叛',
    dialogues: [
        {
            speaker: '沈墨',
            text: '（递给她一张字条）U盘是假的，真东西在雨柔的琴谱里。',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '沈墨',
            text: '顾承轩在利用你钓出"星核"的买家！',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（震惊）那你呢？你又是谁？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '沈墨',
            text: '（沉默）我是...为了你。',
            avatar: '🕵️',
            position: 'left'
        }
    ],
    options: [
        {
            text: '相信他，回顾家找琴谱',
            tag: '信任',
            effect: (state) => { state.trust += 10; },
            nextScene: 'piano_room'
        },
        {
            text: '质疑他，要求真相',
            tag: '怀疑',
            effect: (state) => { state.crisis += 10; },
            nextScene: 'question_shenmo'
        }
    ]
});

// 独自躲藏
game.addScene('hide_alone', {
    title: '第三章：孤军奋战',
    description: '林夕月躲进一处废弃公寓，手机再次响起。',
    dialogues: [
        {
            speaker: '未知来电',
            text: '想要活下去，就去顾家琴房找贝多芬奏鸣曲谱。',
            avatar: '📞',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '你是谁？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '未知来电',
            text: '（挂断）',
            avatar: '📞',
            position: 'left'
        }
    ],
    options: [
        {
            text: '冒险前往顾家琴房',
            tag: '冒险',
            effect: (state) => { state.crisis += 10; state.truthPieces += 1; },
            nextScene: 'piano_room'
        }
    ]
});

// 搜索星核
game.addScene('search_xinghe', {
    title: '第四章：星核之谜',
    description: '平板上搜索"星核"，弹出一行警告："访问此文件需要密码"。',
    momentEffect: '加密文件',
    dialogues: [
        {
            speaker: '林夕月',
            text: '（思考）密码会是...雨柔的生日？',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '输入雨柔的生日',
            tag: '猜测',
            nextScene: 'password_wrong'
        },
        {
            text: '输入自己的生日',
            tag: '猜测',
            effect: (state) => { state.truthPieces += 1; },
            nextScene: 'password_right'
        }
    ]
});

// 闯入者
game.addScene('intruder', {
    title: '第四章：闯入者',
    description: '门被推开，林夕月快速放下平板，假装在睡觉。',
    dialogues: [
        {
            speaker: '沈墨',
            text: '（伪装成医生）该量体温了。',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（小声）你疯了？这里到处是监控！',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '沈墨',
            text: '（塞给她一张字条）U盘是假的，真东西在雨柔的琴谱里。',
            avatar: '🕵️',
            position: 'left'
        }
    ],
    options: [
        {
            text: '相信他，记住琴谱',
            tag: '信任',
            effect: (state) => { state.trust += 10; },
            nextScene: 'piano_room'
        }
    ]
});

// 对峙
game.addScene('confrontation', {
    title: '第四章：深夜对峙',
    description: '林夕月睁开眼睛，与顾承轩在黑暗中对视。',
    dialogues: [
        {
            speaker: '林夕月',
            text: '你为什么不装睡？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '因为我喜欢看猎物在陷阱里挣扎的样子。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '那我就是你的猎物？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '（靠近）或许...你是我最完美的猎物。',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '推开他',
            tag: '拒绝',
            effect: (state) => { state.crisis += 10; },
            nextScene: 'piano_room'
        },
        {
            text: '迎合他，降低警惕',
            tag: '伪装',
            effect: (state) => { state.trust += 10; },
            nextScene: 'piano_room'
        }
    ]
});

// 质疑沈墨
game.addScene('question_shenmo', {
    title: '第四章：真相的面纱',
    description: '林夕月逼问沈墨的真正身份。',
    dialogues: [
        {
            speaker: '林夕月',
            text: '你到底是谁？为什么这么了解顾家？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '沈墨',
            text: '（沉默良久）我是苏雨柔的未婚夫。',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（震惊）那你为什么帮我？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '沈墨',
            text: '因为...你让我想起了她。',
            avatar: '🕵️',
            position: 'left'
        }
    ],
    options: [
        {
            text: '继续追问',
            tag: '执著',
            nextScene: 'piano_room'
        }
    ]
});

// 琴房
game.addScene('piano_room', {
    title: '第五章：琴房血影',
    description: '利用顾承轩复查的间隙，林夕月潜入那间尘封的琴房。',
    momentEffect: '琴房密谈',
    dialogues: [
        {
            speaker: '旁白',
            text: '在破旧的贝多芬奏鸣曲谱夹层里，她找到一枚芯片。',
            avatar: '📖',
            position: 'left'
        }
    ],
    options: [
        {
            text: '正要离开，暗处响起鼓掌声',
            tag: '危机',
            effect: (state) => { state.truthPieces += 1; },
            nextScene: 'gu_confrontation'
        }
    ],
    onEnter: (state) => {
        game.addItem('chip', {
            name: '芯片',
            description: '从琴谱夹层找到的，可能就是"星核"'
        });
    }
});

// 顾承轩对峙
game.addScene('gu_confrontation', {
    title: '第五章：致命真相',
    description: '顾承轩坐在轮椅上，由心腹推着缓缓现身。',
    momentEffect: '真相揭露',
    dialogues: [
        {
            speaker: '顾承轩',
            text: '精彩。我果然没看错，你比雨柔更擅长演戏。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '"星核"是苏雨柔盗取的顾家核心技术，能颠覆全球能源市场。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '苏雨柔的死，并非自杀。她是被灭口的。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（颤抖）为什么告诉我这些？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '因为她是被灭口的，因为她也想用"星核"与你做交易——换你自由。',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '质问：那我的父亲？',
            tag: '亲情',
            effect: (state) => { state.truthPieces += 1; },
            nextScene: 'father_threat'
        },
        {
            text: '沉默，等待他继续说',
            tag: '倾听',
            nextScene: 'father_threat'
        }
    ]
});

// 密码错误
game.addScene('password_wrong', {
    title: '第五章：错误密码',
    description: '密码错误，平板自动锁机十分钟后重启。',
    dialogues: [
        {
            speaker: '林夕月',
            text: '（焦急）再想...再想...',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '等待平板重启',
            tag: '等待',
            nextScene: 'password_right'
        }
    ]
});

// 密码正确
game.addScene('password_right', {
    title: '第五章：正确密码',
    description: '密码正确！文件打开了。',
    momentEffect: '解密成功',
    dialogues: [
        {
            speaker: '旁白',
            text: '文件里只有一行字："真相在琴谱里"。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '琴谱...我必须去琴房！',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '前往琴房',
            tag: '行动',
            nextScene: 'piano_room'
        }
    ]
});

// 父亲威胁
game.addScene('father_threat', {
    title: '第六章：致命威胁',
    description: '顾承轩滑动轮椅靠近，指尖划过林夕月锁骨。',
    momentEffect: '威胁降临',
    dialogues: [
        {
            speaker: '顾承轩',
            text: '别忘了，你父亲的心脏起搏器，我随时可以让它停止工作。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（咬牙）你威胁我？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '明天慈善晚宴，把芯片交给一个代号"夜莺"的人。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '如果我不呢？',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '那沈墨的卧底身份，明天就会出现在警方办公桌上。',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '答应他，从长计议',
            tag: '妥协',
            effect: (state) => { state.trust += 5; state.crisis += 10; },
            nextScene: 'party'
        },
        {
            text: '拒绝，宁愿玉石俱焚',
            tag: '刚烈',
            effect: (state) => { state.crisis += 20; },
            nextScene: 'refuse_gu'
        }
    ]
});

// 拒绝顾承轩
game.addScene('refuse_gu', {
    title: '第六章：玉石俱焚',
    description: '林夕月的拒绝让顾承轩勃然大怒。',
    dialogues: [
        {
            speaker: '顾承轩',
            text: '（抓着她的手腕）你以为你有选择吗？',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（冷笑）至少我可以选择怎么死。',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '顾承轩',
            text: '（松开手，冷笑）好...你想玩，那我就陪你玩到底。',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '被关进囚室',
            tag: '囚禁',
            nextScene: 'party'
        }
    ]
});

// 慈善晚宴
game.addScene('party', {
    title: '第七章：假面舞会',
    description: '慈善晚宴衣香鬓影，林夕月戴着羽毛面具，手心沁湿。',
    momentEffect: '舞会开始',
    dialogues: [
        {
            speaker: '旁白',
            text: '她按指示走到露台，将芯片塞进石缝。',
            avatar: '📖',
            position: 'left'
        }
    ],
    options: [
        {
            text: '转身，撞进一个怀抱',
            tag: '相遇',
            nextScene: 'meet_shenmo_party'
        }
    ]
});

// 晚宴遇见沈墨
game.addScene('meet_shenmo_party', {
    title: '第七章：致命交易',
    description: '转身刹那，林夕月撞进一个怀抱——是沈墨！',
    dialogues: [
        {
            speaker: '沈墨',
            text: '（压低声音）芯片不能交！"夜莺"是国际间谍！',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '沈墨',
            text: '顾承轩想借刀杀人，让你叛国罪！',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '那我们怎么办？',
            avatar: '👩',
            position: 'right'
        }
    ],
    options: [
        {
            text: '还没等说完，枪声炸响',
            tag: '枪响',
            nextScene: 'gunshot'
        }
    ]
});

// 枪响
game.addScene('gunshot', {
    title: '第八章：枪声响起',
    description: '沈墨猛地推开林夕月，自己却踉跄跪地。',
    momentEffect: '砰！',
    dialogues: [
        {
            speaker: '沈墨',
            text: '（捂着伤口）琴谱...莫扎特...',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '旁白',
            text: '露台灯光大亮，顾承轩带着记者涌出，枪口还冒着青烟。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '（悲愤）这个女人，是窃取国家机密的间谍！',
            avatar: '🎩',
            position: 'left'
        }
    ],
    options: [
        {
            text: '被安保拖走，百口莫辩',
            tag: '被捕',
            nextScene: 'prison'
        }
    ]
});

// 囚室
game.addScene('prison', {
    title: '第九章：囚室真相',
    description: '囚室里，林夕月撕开琴谱封皮，里面是苏雨柔的绝笔信。',
    momentEffect: '终极真相',
    dialogues: [
        {
            speaker: '苏雨柔的信',
            text: '夕月，当你看到这封信时，说明顾承轩已经对你下手了。',
            avatar: '📜',
            position: 'left'
        },
        {
            speaker: '苏雨柔的信',
            text: '我是顾父的私生女，顾承轩同父异母的姐姐。',
            avatar: '📜',
            position: 'left'
        },
        {
            speaker: '苏雨柔的信',
            text: '"星核"是我被迫为家族窃取的，而顾承轩对我的痴迷，源于得知真相后的扭曲占有欲。',
            avatar: '📜',
            position: 'left'
        },
        {
            speaker: '苏雨柔的信',
            text: '真正的"星核"——一份能证明顾家罪证的文件，藏在我墓地的项链里。',
            avatar: '📜',
            position: 'left'
        },
        {
            speaker: '苏雨柔的信',
            text: '告诉承轩，他永远是我最爱的弟弟，也是我最恨的敌人。',
            avatar: '📜',
            position: 'left'
        }
    ],
    options: [
        {
            text: '地牢铁门再次开启',
            tag: '终局',
            effect: (state) => { state.truthPieces = 6; },
            nextScene: 'final'
        }
    ],
    onEnter: (state) => {
        game.addItem('letter', {
            name: '苏雨柔的绝笔信',
            description: '揭露了所有真相'
        });
    }
});

// 终局
game.addScene('final', {
    title: '第十章：终极反转',
    description: '逆光中，顾承轩的身影轮廓模糊。',
    momentEffect: '终局开启',
    dialogues: [
        {
            speaker: '顾承轩',
            text: '游戏升级了，妹妹。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '现在，我们去把姐姐接回家吧。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '旁白',
            text: '远处警笛由远及近，而墓园的方向，冲天火光撕裂了夜幕。',
            avatar: '📖',
            position: 'left'
        }
    ],
    options: [
        {
            text: '结局A：相信顾承轩，一起前往墓园',
            tag: '信任',
            nextScene: 'ending_trust',
            condition: (state) => state.trust >= 30
        },
        {
            text: '结局B：逃离顾承轩，独自寻找真相',
            tag: '独立',
            nextScene: 'ending_escape',
            condition: (state) => state.crisis >= 40
        },
        {
            text: '结局C：揭露真相，玉石俱焚',
            tag: '复仇',
            nextScene: 'ending_revenge',
            condition: (state) => state.truthPieces >= 5
        }
    ]
});

// 结局A：信任
game.addScene('ending_trust', {
    title: '结局A：共犯',
    description: '林夕月选择相信顾承轩，两人一同前往墓园。',
    momentEffect: '结局：共犯',
    dialogues: [
        {
            speaker: '旁白',
            text: '在墓园的火光中，他们找到了苏雨柔的项链。但项链里不是证据，而是一张照片——顾承轩和苏雨柔儿时的合影。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '顾承轩',
            text: '（流下眼泪）姐姐...我从来没有恨过你，我只是...太爱你了。',
            avatar: '🎩',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（握住他的手）我们一起，重新开始。',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '旁白',
            text: '警笛声越来越近，但两人紧紧相拥。他们选择成为共犯，一起面对命运的审判。',
            avatar: '📖',
            position: 'left'
        }
    ],
    options: [
        {
            text: '重新开始',
            nextScene: 'prologue'
        }
    ]
});

// 结局B：逃离
game.addScene('ending_escape', {
    title: '结局B：自由',
    description: '林夕月趁乱逃出囚室，消失在夜色中。',
    momentEffect: '结局：自由',
    dialogues: [
        {
            speaker: '旁白',
            text: '她再也没有回头。顾家、顾承轩、沈墨，都成为过去。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（站在火车站前）从今以后，我就是我自己。',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '旁白',
            text: '三年后，她在另一个城市重新开始，成为了一名独立的记者。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '旁白',
            text: '某天，她在报纸上看到顾家覆灭的消息。顾承轩入狱，沈墨销声匿迹。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '旁白',
            text: '她放下报纸，走出咖啡馆，阳光正好。',
            avatar: '📖',
            position: 'left'
        }
    ],
    options: [
        {
            text: '重新开始',
            nextScene: 'prologue'
        }
    ]
});

// 结局C：复仇
game.addScene('ending_revenge', {
    title: '结局C：真相',
    description: '林夕月将所有真相公之于众，顾家轰然倒塌。',
    momentEffect: '结局：真相',
    dialogues: [
        {
            speaker: '旁白',
            text: '新闻发布会现场，林夕月将所有证据摆在媒体面前。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '我是林夕月，我是顾家的替身，也是揭露真相的人。',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '旁白',
            text: '顾氏集团股票暴跌，顾承轩被警方带走。沈墨站在角落，默默为她鼓掌。',
            avatar: '📖',
            position: 'left'
        },
        {
            speaker: '沈墨',
            text: '（走到她身边）你做到了，雨柔没有白死。',
            avatar: '🕵️',
            position: 'left'
        },
        {
            speaker: '林夕月',
            text: '（微笑）不，是为了我自己。',
            avatar: '👩',
            position: 'right'
        },
        {
            speaker: '旁白',
            text: '她终于成为自己的主人，而不是任何人的替身。',
            avatar: '📖',
            position: 'left'
        }
    ],
    options: [
        {
            text: '重新开始',
            nextScene: 'prologue'
        }
    ]
});

// ==================== 启动游戏 ====================

game.init('prologue');
