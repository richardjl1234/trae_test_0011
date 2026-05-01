// 全局变量
let currentProblem = null;
let animationSpeed = 2000; // 毫秒 - 增加基础速度，让孩子有更多时间理解
let isAnimationPlaying = false;
let animationTimeoutIds = [];

// Emoji列表，用于表示数量
const emojiList = [
    '🍎', '🍊', '🍋', '🍇', '🍓', '🍑', '🍒', '🍉',
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
    '🌙', '⭐', '🌟', '✨', '🌺', '🌸', '🌼', '🌻'
];

// 获取随机emoji
function getRandomEmoji() {
    return emojiList[Math.floor(Math.random() * emojiList.length)];
}

// 初始化页面
document.addEventListener('DOMContentLoaded', function() {
    const problemInput = document.getElementById('problem-input');
    const solveBtn = document.getElementById('solve-btn');
    const replayBtn = document.getElementById('replay-btn');
    const speedUpBtn = document.getElementById('speed-up-btn');
    const slowDownBtn = document.getElementById('slow-down-btn');
    const exampleBtns = document.querySelectorAll('.example-btn');

    // 示例按钮点击事件
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const problem = this.getAttribute('data-problem');
            problemInput.value = problem;
        });
    });

    // 开始演示按钮点击事件
    solveBtn.addEventListener('click', function() {
        const problem = problemInput.value.trim();
        if (problem) {
            solveProblem(problem);
        }
    });

    // 回车也可以触发
    problemInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const problem = problemInput.value.trim();
            if (problem) {
                solveProblem(problem);
            }
        }
    });

    // 重播按钮
    replayBtn.addEventListener('click', function() {
        if (currentProblem) {
            solveProblem(currentProblem);
        }
    });

    // 加速按钮
    speedUpBtn.addEventListener('click', function() {
        if (animationSpeed > 500) {
            animationSpeed -= 300;
        }
    });

    // 减速按钮
    slowDownBtn.addEventListener('click', function() {
        if (animationSpeed < 5000) {
            animationSpeed += 300;
        }
    });
});

// 解析问题并准备演示
function solveProblem(problem) {
    // 停止当前动画
    stopAllAnimations();
    
    // 保存当前问题
    currentProblem = problem;
    
    // 启用重播按钮
    document.getElementById('replay-btn').disabled = false;
    
    // 显示加载状态
    const animationArea = document.getElementById('animation-area');
    animationArea.innerHTML = '<div class="loading"><p>🔄 准备中...</p></div>';
    
    // 调用Python解析问题
    try {
        // 检查Python是否已加载
        if (typeof pyodide !== 'undefined' && pyodide.globals.has('parse_and_analyze_problem')) {
            // 使用Pyscript的Python函数
            const result = pyodide.globals.get('parse_and_analyze_problem')(problem);
            handleAnalysisResult(result);
        } else {
            // 如果Python函数不可用，使用JavaScript解析作为备用
            console.log('Python函数不可用，使用JavaScript解析');
            handleAnalysisResult(parseProblemJS(problem));
        }
    } catch (error) {
        console.error('调用Python函数出错:', error);
        // 备用方案：使用JavaScript解析
        handleAnalysisResult(parseProblemJS(problem));
    }
}

// JavaScript备用解析函数
function parseProblemJS(problem) {
    const result = {
        valid: false,
        num1: 0,
        num2: 0,
        operator: '+',
        answer: 0,
        method: '',
        steps: [],
        explanation: ''
    };

    // 尝试解析加法
    if (problem.includes('+')) {
        const parts = problem.split('+');
        if (parts.length === 2) {
            const num1Part = parts[0].trim();
            const num2Part = parts[1].trim().replace(/=.*$/, '').trim();
            
            const num1 = parseInt(num1Part);
            const num2 = parseInt(num2Part);
            
            if (!isNaN(num1) && !isNaN(num2) && num1 > 0 && num2 > 0 && num1 + num2 <= 30) {
                result.valid = true;
                result.num1 = num1;
                result.num2 = num2;
                result.operator = '+';
                result.answer = num1 + num2;
                
                // 生成加法步骤和说明
                const addResult = generateAdditionStepsJS(num1, num2);
                result.method = addResult.method;
                result.steps = addResult.steps;
                result.explanation = addResult.explanation;
            }
        }
    }
    
    // 尝试解析减法
    if (problem.includes('-')) {
        const parts = problem.split('-');
        if (parts.length === 2) {
            const num1Part = parts[0].trim();
            const num2Part = parts[1].trim().replace(/=.*$/, '').trim();
            
            const num1 = parseInt(num1Part);
            const num2 = parseInt(num2Part);
            
            if (!isNaN(num1) && !isNaN(num2) && num1 > num2 && num1 <= 30) {
                result.valid = true;
                result.num1 = num1;
                result.num2 = num2;
                result.operator = '-';
                result.answer = num1 - num2;
                
                // 生成减法步骤和说明
                const subResult = generateSubtractionStepsJS(num1, num2);
                result.method = subResult.method;
                result.steps = subResult.steps;
                result.explanation = subResult.explanation;
            }
        }
    }

    return result;
}

// JavaScript备用加法步骤生成
function generateAdditionStepsJS(num1, num2) {
    const result = {
        method: '',
        steps: [],
        explanation: ''
    };

    // 决定使用哪种方法
    // 直接计数法：当两个数都比较小时使用（都 <= 10 且总和 <= 15）
    // 凑十法：其他情况都使用凑十法，特别是当其中一个数 > 10 时
    if (num1 <= 10 && num2 <= 10 && (num1 + num2) <= 15) {
        // 直接计数法
        result.method = '直接计数法';
        result.steps = [
            {
                type: 'show_numbers',
                num1: num1,
                num2: num2,
                description: `我们有 ${num1} 个和 ${num2} 个物品`
            },
            {
                type: 'count_together',
                total: num1 + num2,
                description: `把它们放在一起数，一共有 ${num1 + num2} 个`
            },
            {
                type: 'show_result',
                answer: num1 + num2,
                description: `所以 ${num1} + ${num2} = ${num1 + num2}`
            }
        ];
        result.explanation = `
            <h3>直接计数法</h3>
            <p>当两个数都比较小的时候，我们可以使用直接计数法。</p>
            <p>步骤：</p>
            <ol>
                <li>先数出第一个数 ${num1} 个物品</li>
                <li>再数出第二个数 ${num2} 个物品</li>
                <li>把它们放在一起，从1开始数</li>
                <li>数到最后一个物品，就是答案了！</li>
            </ol>
            <p>答案：${num1} + ${num2} = ${num1 + num2}</p>
        `;
    } else {
        // 凑十法
        result.method = '凑十法';
        
        // 找出哪个数更接近10
        let make10Num, addNum;
        if (num1 % 10 !== 0 && num2 % 10 !== 0) {
            // 都不是整十数，选择个位数较大的那个来凑十
            if (num1 % 10 > num2 % 10) {
                make10Num = num1;
                addNum = num2;
            } else {
                make10Num = num2;
                addNum = num1;
            }
        } else if (num1 % 10 === 0) {
            make10Num = num2;
            addNum = num1;
        } else {
            make10Num = num1;
            addNum = num2;
        }
        
        const onesDigit = make10Num % 10;
        const needToMake10 = 10 - onesDigit;
        const remaining = addNum - needToMake10;
        const made10 = make10Num + needToMake10;
        
        result.steps = [
            {
                type: 'show_numbers',
                num1: num1,
                num2: num2,
                description: `我们要计算 ${num1} + ${num2}`
            },
            {
                type: 'explain_make10',
                make10Num: make10Num,
                needToMake10: needToMake10,
                description: `我们可以把 ${make10Num} 凑成整十数，需要 ${needToMake10} 个`
            },
            {
                type: 'show_make10',
                make10Num: make10Num,
                needToMake10: needToMake10,
                made10: made10,
                remaining: remaining,
                description: `从 ${addNum} 中拿出 ${needToMake10} 个给 ${make10Num}，变成 ${made10}，还剩 ${remaining} 个`
            },
            {
                type: 'show_result',
                answer: num1 + num2,
                description: `现在 ${made10} + ${remaining} = ${num1 + num2}，所以 ${num1} + ${num2} = ${num1 + num2}`
            }
        ];
        
        result.explanation = `
            <h3>凑十法</h3>
            <p>当两个数相加时，我们可以把其中一个数凑成整十数，这样计算起来更简单。</p>
            <p>步骤：</p>
            <ol>
                <li>观察两个数：${num1} 和 ${num2}</li>
                <li>选择 ${make10Num} 来凑成整十数</li>
                <li>${make10Num} 需要 ${needToMake10} 才能变成 ${made10}</li>
                <li>从 ${addNum} 中拿出 ${needToMake10} 给 ${make10Num}</li>
                <li>现在变成了 ${made10} + ${remaining}</li>
                <li>${made10} + ${remaining} = ${num1 + num2}</li>
            </ol>
            <p>答案：${num1} + ${num2} = ${num1 + num2}</p>
        `;
    }

    return result;
}

// JavaScript备用减法步骤生成
function generateSubtractionStepsJS(num1, num2) {
    const result = {
        method: '',
        steps: [],
        explanation: ''
    };

    // 决定使用哪种方法
    if (num2 <= 10) {
        // 倒数法
        result.method = '倒数法';
        result.steps = [
            {
                type: 'show_numbers',
                num1: num1,
                num2: num2,
                description: `我们要计算 ${num1} - ${num2}`
            },
            {
                type: 'count_back',
                start: num1,
                count: num2,
                description: `从 ${num1} 开始往后数 ${num2} 个数`
            },
            {
                type: 'show_result',
                answer: num1 - num2,
                description: `所以 ${num1} - ${num2} = ${num1 - num2}`
            }
        ];
        result.explanation = `
            <h3>倒数法</h3>
            <p>当减去的数比较小的时候，我们可以使用倒数法。</p>
            <p>步骤：</p>
            <ol>
                <li>记住被减数 ${num1}</li>
                <li>从 ${num1} 开始往后数 ${num2} 个数</li>
                <li>数到的最后一个数就是答案了！</li>
            </ol>
            <p>答案：${num1} - ${num2} = ${num1 - num2}</p>
        `;
    } else {
        // 破十法
        result.method = '破十法';
        
        const tensPart = Math.floor(num1 / 10) * 10;
        const onesPart = num1 % 10;
        
        result.steps = [
            {
                type: 'show_numbers',
                num1: num1,
                num2: num2,
                description: `我们要计算 ${num1} - ${num2}`
            },
            {
                type: 'break_10',
                num1: num1,
                tensPart: tensPart,
                onesPart: onesPart,
                description: `把 ${num1} 分成 ${tensPart} 和 ${onesPart}`
            },
            {
                type: 'subtract_from_10',
                tensPart: tensPart,
                num2: num2,
                tensResult: tensPart - num2,
                description: `先用 ${tensPart} 减去 ${num2}，得到 ${tensPart - num2}`
            },
            {
                type: 'add_back',
                tensResult: tensPart - num2,
                onesPart: onesPart,
                total: num1 - num2,
                description: `再把 ${onesPart} 加回来，${tensPart - num2} + ${onesPart} = ${num1 - num2}`
            },
            {
                type: 'show_result',
                answer: num1 - num2,
                description: `所以 ${num1} - ${num2} = ${num1 - num2}`
            }
        ];
        
        result.explanation = `
            <h3>破十法</h3>
            <p>当被减数的个位不够减的时候，我们可以使用破十法。</p>
            <p>步骤：</p>
            <ol>
                <li>观察被减数 ${num1}，它由 ${tensPart} 和 ${onesPart} 组成</li>
                <li>因为个位 ${onesPart} 不够减 ${num2}，我们先用 ${tensPart} 来减</li>
                <li>${tensPart} - ${num2} = ${tensPart - num2}</li>
                <li>再把个位的 ${onesPart} 加回来</li>
                <li>${tensPart - num2} + ${onesPart} = ${num1 - num2}</li>
            </ol>
            <p>答案：${num1} - ${num2} = ${num1 - num2}</p>
        `;
    }

    return result;
}

// 处理分析结果
function handleAnalysisResult(result) {
    const animationArea = document.getElementById('animation-area');
    const explanationArea = document.getElementById('explanation-area');
    
    if (!result.valid) {
        animationArea.innerHTML = `
            <div class="error-message">
                <p>❌ 抱歉，我无法理解这个题目。</p>
                <p>请输入一个30以内的加减法题目，例如：5 + 3 = ? 或 12 - 5 = ?</p>
            </div>
        `;
        explanationArea.innerHTML = `
            <p>请输入一个有效的30以内的加减法题目。</p>
            <p>格式示例：</p>
            <ul>
                <li>5 + 3 = ?</li>
                <li>12 - 5 = ?</li>
                <li>7 + 6</li>
                <li>15 - 7</li>
            </ul>
        `;
        return;
    }

    // 显示说明
    explanationArea.innerHTML = result.explanation;

    // 开始动画
    startAnimation(result);
}

// 开始动画
function startAnimation(result) {
    const animationArea = document.getElementById('animation-area');
    const emoji = getRandomEmoji();
    
    // 清空动画区域
    animationArea.innerHTML = '<div class="calculation-display"></div>';
    const display = animationArea.querySelector('.calculation-display');
    
    isAnimationPlaying = true;
    animationTimeoutIds = [];
    
    // 按顺序执行步骤
    let stepIndex = 0;
    
    function executeNextStep() {
        if (stepIndex >= result.steps.length || !isAnimationPlaying) {
            isAnimationPlaying = false;
            return;
        }
        
        const step = result.steps[stepIndex];
        let delay = 0;
        
        switch (step.type) {
            case 'show_numbers':
                delay = animateShowNumbers(display, step, emoji, result);
                break;
            case 'count_together':
                delay = animateCountTogether(display, step, emoji, result);
                break;
            case 'explain_make10':
                delay = animateExplainMake10(display, step, result);
                break;
            case 'show_make10':
                delay = animateShowMake10(display, step, emoji, result);
                break;
            case 'count_back':
                delay = animateCountBack(display, step, emoji, result);
                break;
            case 'break_10':
                delay = animateBreak10(display, step, emoji, result);
                break;
            case 'subtract_from_10':
                delay = animateSubtractFrom10(display, step, result);
                break;
            case 'add_back':
                delay = animateAddBack(display, step, result);
                break;
            case 'show_result':
                delay = animateShowResult(display, step, result);
                break;
        }
        
        stepIndex++;
        
        // 设置下一个步骤的延迟
        const timeoutId = setTimeout(executeNextStep, delay + animationSpeed);
        animationTimeoutIds.push(timeoutId);
    }
    
    // 开始执行第一个步骤
    executeNextStep();
}

// 动画：显示数字
function animateShowNumbers(display, step, emoji, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">${result.operator}</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第一步</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 添加emoji显示
    const emojiContainer = document.createElement('div');
    emojiContainer.style.display = 'flex';
    emojiContainer.style.justifyContent = 'center';
    emojiContainer.style.alignItems = 'center';
    emojiContainer.style.marginTop = '20px';
    emojiContainer.style.gap = '30px';
    
    // 第一组emoji
    const group1 = document.createElement('div');
    group1.className = 'emoji-group';
    const row1 = document.createElement('div');
    row1.className = 'emoji-row';
    
    for (let i = 0; i < step.num1; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${i * 0.1}s`;
        row1.appendChild(emojiSpan);
    }
    
    group1.appendChild(row1);
    
    const label1 = document.createElement('div');
    label1.className = 'group-label';
    label1.textContent = `${step.num1} 个`;
    group1.appendChild(label1);
    
    emojiContainer.appendChild(group1);
    
    // 运算符
    const operator = document.createElement('div');
    operator.style.fontSize = '2rem';
    operator.style.fontWeight = 'bold';
    operator.textContent = result.operator;
    emojiContainer.appendChild(operator);
    
    // 第二组emoji
    const group2 = document.createElement('div');
    group2.className = 'emoji-group';
    const row2 = document.createElement('div');
    row2.className = 'emoji-row';
    
    for (let i = 0; i < step.num2; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${(step.num1 + i) * 0.1}s`;
        row2.appendChild(emojiSpan);
    }
    
    group2.appendChild(row2);
    
    const label2 = document.createElement('div');
    label2.className = 'group-label';
    label2.textContent = `${step.num2} 个`;
    group2.appendChild(label2);
    
    emojiContainer.appendChild(group2);
    
    display.appendChild(emojiContainer);
    
    return Math.max(step.num1, step.num2) * 200 + 1000; // 增加显示时间
}

// 动画：一起计数（加法）
function animateCountTogether(display, step, emoji, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">+</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第二步</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 添加所有emoji
    const emojiContainer = document.createElement('div');
    emojiContainer.className = 'emoji-row';
    emojiContainer.style.marginTop = '20px';
    emojiContainer.style.flexWrap = 'wrap';
    emojiContainer.style.justifyContent = 'center';
    
    for (let i = 0; i < step.total; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${i * 0.1}s`;
        emojiContainer.appendChild(emojiSpan);
    }
    
    display.appendChild(emojiContainer);
    
    // 添加计数动画
    const countDisplay = document.createElement('div');
    countDisplay.style.fontSize = '2rem';
    countDisplay.style.marginTop = '20px';
    countDisplay.style.textAlign = 'center';
    countDisplay.id = 'count-display';
    countDisplay.textContent = '1';
    display.appendChild(countDisplay);
    
    // 执行计数动画 - 减慢速度
    let count = 1;
    const countInterval = setInterval(() => {
        count++;
        countDisplay.textContent = count;
        
        if (count >= step.total) {
            clearInterval(countInterval);
            countDisplay.innerHTML = `<span class="highlight">${count}</span> 个！`;
        }
    }, 800); // 从300ms增加到800ms，让孩子有更多时间
    
    return step.total * 800 + 1000; // 增加显示时间
}

// 动画：解释凑十法
function animateExplainMake10(display, step, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">+</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第二步：使用凑十法</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 可视化凑十法 - 更详细的解释
    const make10Container = document.createElement('div');
    make10Container.style.display = 'flex';
    make10Container.style.flexDirection = 'column';
    make10Container.style.alignItems = 'center';
    make10Container.style.marginTop = '20px';
    make10Container.style.gap = '30px';
    
    // 第一行：显示两个数
    const numbersRow = document.createElement('div');
    numbersRow.style.display = 'flex';
    numbersRow.style.alignItems = 'center';
    numbersRow.style.gap = '40px';
    
    // 显示要凑十的数
    const make10NumDiv = document.createElement('div');
    make10NumDiv.style.textAlign = 'center';
    make10NumDiv.style.padding = '20px';
    make10NumDiv.style.backgroundColor = 'var(--macaron-pink)';
    make10NumDiv.style.borderRadius = '20px';
    make10NumDiv.style.boxShadow = 'var(--shadow)';
    make10NumDiv.innerHTML = `
        <div style="font-size: 3rem; color: var(--text-color);">${step.make10Num}</div>
        <div style="font-size: 1.1rem; margin-top: 10px;">我们要凑成整十</div>
    `;
    numbersRow.appendChild(make10NumDiv);
    
    // 加号
    const plus = document.createElement('div');
    plus.style.fontSize = '2.5rem';
    plus.style.fontWeight = 'bold';
    plus.textContent = '+';
    numbersRow.appendChild(plus);
    
    // 显示另一个数
    const otherNum = (result.num1 === step.make10Num) ? result.num2 : result.num1;
    const otherNumDiv = document.createElement('div');
    otherNumDiv.style.textAlign = 'center';
    otherNumDiv.style.padding = '20px';
    otherNumDiv.style.backgroundColor = 'var(--macaron-blue)';
    otherNumDiv.style.borderRadius = '20px';
    otherNumDiv.style.boxShadow = 'var(--shadow)';
    otherNumDiv.innerHTML = `
        <div style="font-size: 3rem; color: var(--text-color);">${otherNum}</div>
        <div style="font-size: 1.1rem; margin-top: 10px;">另一个数</div>
    `;
    numbersRow.appendChild(otherNumDiv);
    
    make10Container.appendChild(numbersRow);
    
    // 第二行：解释凑十过程
    const explanationRow = document.createElement('div');
    explanationRow.style.display = 'flex';
    explanationRow.style.flexDirection = 'column';
    explanationRow.style.alignItems = 'center';
    explanationRow.style.gap = '15px';
    explanationRow.style.marginTop = '10px';
    
    // 计算需要多少来凑十
    const onesDigit = step.make10Num % 10;
    const needToMake10 = step.needToMake10;
    const target10 = step.make10Num + needToMake10;
    
    const explanationText = document.createElement('div');
    explanationText.style.fontSize = '1.2rem';
    explanationText.style.textAlign = 'center';
    explanationText.style.lineHeight = '1.8';
    explanationText.innerHTML = `
        <p><span class="highlight">${step.make10Num}</span> 的个位是 <span class="highlight">${onesDigit}</span></p>
        <p>要凑成整十，需要 <span class="highlight">${needToMake10}</span> 个</p>
        <p>这样 <span class="highlight">${step.make10Num}</span> + <span class="highlight">${needToMake10}</span> = <span class="highlight">${target10}</span>（整十数）</p>
    `;
    explanationRow.appendChild(explanationText);
    
    make10Container.appendChild(explanationRow);
    display.appendChild(make10Container);
    
    return 2000; // 增加显示时间
}

// 动画：显示凑十过程
function animateShowMake10(display, step, emoji, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">+</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第三步：凑十过程</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 可视化凑十过程 - 更详细的展示
    const processContainer = document.createElement('div');
    processContainer.style.display = 'flex';
    processContainer.style.flexDirection = 'column';
    processContainer.style.alignItems = 'center';
    processContainer.style.marginTop = '20px';
    processContainer.style.gap = '30px';
    
    // 第一部分：显示原始的两个数和转移过程
    const transferSection = document.createElement('div');
    transferSection.style.display = 'flex';
    transferSection.style.flexDirection = 'column';
    transferSection.style.alignItems = 'center';
    transferSection.style.gap = '20px';
    transferSection.style.width = '100%';
    
    // 显示转移说明
    const transferExplanation = document.createElement('div');
    transferExplanation.style.fontSize = '1.2rem';
    transferExplanation.style.textAlign = 'center';
    transferExplanation.style.lineHeight = '1.8';
    transferExplanation.style.marginBottom = '10px';
    
    // 确定哪个数是被拿取的
    const make10Num = step.make10Num;
    const needToMake10 = step.needToMake10;
    const made10 = step.made10;
    const remaining = step.remaining;
    
    // 确定原始的两个数
    let takeFromNum, originalOtherNum;
    if (result.num1 === make10Num) {
        takeFromNum = result.num2;
        originalOtherNum = result.num1;
    } else {
        takeFromNum = result.num1;
        originalOtherNum = result.num2;
    }
    
    transferExplanation.innerHTML = `
        <p>从 <span class="highlight">${takeFromNum}</span> 中拿出 <span class="highlight">${needToMake10}</span> 个</p>
        <p>给 <span class="highlight">${make10Num}</span>，让它变成 <span class="highlight">${made10}</span>（整十数）</p>
        <p>这样 <span class="highlight">${takeFromNum}</span> 还剩下 <span class="highlight">${remaining}</span> 个</p>
    `;
    transferSection.appendChild(transferExplanation);
    
    // 可视化转移过程
    const visualTransfer = document.createElement('div');
    visualTransfer.style.display = 'flex';
    visualTransfer.style.justifyContent = 'center';
    visualTransfer.style.alignItems = 'center';
    visualTransfer.style.gap = '20px';
    visualTransfer.style.flexWrap = 'wrap';
    visualTransfer.style.marginTop = '10px';
    
    // 第一个数（要凑十的数）
    const groupMake10 = document.createElement('div');
    groupMake10.className = 'emoji-group';
    groupMake10.style.textAlign = 'center';
    
    const labelMake10 = document.createElement('div');
    labelMake10.className = 'group-label';
    labelMake10.style.marginBottom = '10px';
    labelMake10.innerHTML = `<span class="highlight">${make10Num}</span> 个（要凑十）`;
    groupMake10.appendChild(labelMake10);
    
    const rowMake10 = document.createElement('div');
    rowMake10.className = 'emoji-row';
    rowMake10.style.justifyContent = 'center';
    rowMake10.style.flexWrap = 'wrap';
    
    // 显示原始的make10Num个emoji
    for (let i = 0; i < make10Num; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${i * 0.1}s`;
        rowMake10.appendChild(emojiSpan);
    }
    
    groupMake10.appendChild(rowMake10);
    visualTransfer.appendChild(groupMake10);
    
    // 箭头和转移说明
    const arrowContainer = document.createElement('div');
    arrowContainer.style.display = 'flex';
    arrowContainer.style.flexDirection = 'column';
    arrowContainer.style.alignItems = 'center';
    arrowContainer.style.gap = '10px';
    
    const arrow1 = document.createElement('div');
    arrow1.style.fontSize = '2rem';
    arrow1.textContent = `← +${needToMake10} ←`;
    
    const transferLabel = document.createElement('div');
    transferLabel.style.fontSize = '1rem';
    transferLabel.style.color = 'var(--macaron-pink)';
    transferLabel.style.fontWeight = 'bold';
    transferLabel.textContent = `转移 ${needToMake10} 个`;
    
    arrowContainer.appendChild(arrow1);
    arrowContainer.appendChild(transferLabel);
    visualTransfer.appendChild(arrowContainer);
    
    // 第二个数（被拿取的数）
    const groupTakeFrom = document.createElement('div');
    groupTakeFrom.className = 'emoji-group';
    groupTakeFrom.style.textAlign = 'center';
    
    const labelTakeFrom = document.createElement('div');
    labelTakeFrom.className = 'group-label';
    labelTakeFrom.style.marginBottom = '10px';
    labelTakeFrom.innerHTML = `<span class="highlight">${takeFromNum}</span> 个（被拿取）`;
    groupTakeFrom.appendChild(labelTakeFrom);
    
    const rowTakeFrom = document.createElement('div');
    rowTakeFrom.className = 'emoji-row';
    rowTakeFrom.style.justifyContent = 'center';
    rowTakeFrom.style.flexWrap = 'wrap';
    
    // 显示原始的takeFromNum个emoji
    for (let i = 0; i < takeFromNum; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${(make10Num + i) * 0.1}s`;
        
        // 标记将要被拿走的emoji
        if (i >= remaining) {
            emojiSpan.style.color = 'var(--macaron-pink)';
            emojiSpan.style.fontWeight = 'bold';
            emojiSpan.style.border = '2px dashed var(--macaron-pink)';
            emojiSpan.style.borderRadius = '50%';
            emojiSpan.style.padding = '5px';
        }
        
        rowTakeFrom.appendChild(emojiSpan);
    }
    
    groupTakeFrom.appendChild(rowTakeFrom);
    visualTransfer.appendChild(groupTakeFrom);
    
    transferSection.appendChild(visualTransfer);
    processContainer.appendChild(transferSection);
    
    // 第二部分：显示新的计算式
    const newEquationSection = document.createElement('div');
    newEquationSection.style.display = 'flex';
    newEquationSection.style.flexDirection = 'column';
    newEquationSection.style.alignItems = 'center';
    newEquationSection.style.gap = '15px';
    newEquationSection.style.marginTop = '20px';
    
    const newEquationLabel = document.createElement('div');
    newEquationLabel.style.fontSize = '1.2rem';
    newEquationLabel.style.fontWeight = 'bold';
    newEquationLabel.textContent = '现在变成了：';
    newEquationSection.appendChild(newEquationLabel);
    
    const newEquation = document.createElement('div');
    newEquation.style.fontSize = '2.5rem';
    newEquation.style.textAlign = 'center';
    newEquation.innerHTML = `
        <span style="color: var(--macaron-green); background-color: var(--macaron-light-green); padding: 10px 20px; border-radius: 15px;">${made10}</span>
        <span style="margin: 0 15px;">+</span>
        <span style="color: var(--macaron-purple); background-color: var(--macaron-light-pink); padding: 10px 20px; border-radius: 15px;">${remaining}</span>
        <span style="margin: 0 15px;">=</span>
        <span style="color: var(--macaron-pink);">?</span>
    `;
    newEquationSection.appendChild(newEquation);
    
    // 显示emoji分组
    const emojiContainer = document.createElement('div');
    emojiContainer.style.display = 'flex';
    emojiContainer.style.justifyContent = 'center';
    emojiContainer.style.alignItems = 'center';
    emojiContainer.style.gap = '20px';
    emojiContainer.style.marginTop = '15px';
    emojiContainer.style.flexWrap = 'wrap';
    
    // 整十组
    const group10 = document.createElement('div');
    group10.className = 'emoji-group';
    group10.style.textAlign = 'center';
    
    const label10 = document.createElement('div');
    label10.className = 'group-label';
    label10.style.marginBottom = '10px';
    label10.innerHTML = `<span class="highlight">${made10}</span> 个（整十数）`;
    group10.appendChild(label10);
    
    const row10 = document.createElement('div');
    row10.className = 'emoji-row';
    row10.style.justifyContent = 'center';
    row10.style.flexWrap = 'wrap';
    
    for (let i = 0; i < made10; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${(make10Num + takeFromNum + i) * 0.05}s`;
        row10.appendChild(emojiSpan);
    }
    
    group10.appendChild(row10);
    emojiContainer.appendChild(group10);
    
    // 加号
    const plus = document.createElement('div');
    plus.style.fontSize = '2rem';
    plus.style.fontWeight = 'bold';
    plus.textContent = '+';
    emojiContainer.appendChild(plus);
    
    // 剩余组
    const groupRem = document.createElement('div');
    groupRem.className = 'emoji-group';
    groupRem.style.textAlign = 'center';
    
    const labelRem = document.createElement('div');
    labelRem.className = 'group-label';
    labelRem.style.marginBottom = '10px';
    labelRem.innerHTML = `<span class="highlight">${remaining}</span> 个（剩余）`;
    groupRem.appendChild(labelRem);
    
    const rowRem = document.createElement('div');
    rowRem.className = 'emoji-row';
    rowRem.style.justifyContent = 'center';
    rowRem.style.flexWrap = 'wrap';
    
    for (let i = 0; i < remaining; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${(make10Num + takeFromNum + made10 + i) * 0.05}s`;
        rowRem.appendChild(emojiSpan);
    }
    
    groupRem.appendChild(rowRem);
    emojiContainer.appendChild(groupRem);
    
    newEquationSection.appendChild(emojiContainer);
    processContainer.appendChild(newEquationSection);
    
    display.appendChild(processContainer);
    
    return 3000; // 增加显示时间
}

// 动画：倒数（减法）
function animateCountBack(display, step, emoji, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">-</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第二步：使用倒数法</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 显示所有emoji
    const emojiContainer = document.createElement('div');
    emojiContainer.className = 'emoji-row';
    emojiContainer.style.marginTop = '20px';
    emojiContainer.style.flexWrap = 'wrap';
    emojiContainer.style.justifyContent = 'center';
    emojiContainer.id = 'emoji-container-countback';
    
    for (let i = 0; i < step.start; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${i * 0.05}s`;
        emojiSpan.dataset.index = i;
        emojiContainer.appendChild(emojiSpan);
    }
    
    display.appendChild(emojiContainer);
    
    // 添加计数动画
    const countDisplay = document.createElement('div');
    countDisplay.style.fontSize = '2rem';
    countDisplay.style.marginTop = '20px';
    countDisplay.style.textAlign = 'center';
    countDisplay.id = 'count-display';
    countDisplay.textContent = step.start;
    display.appendChild(countDisplay);
    
    // 执行倒数动画 - 减慢速度
    let count = step.start;
    let removed = 0;
    
    const countInterval = setInterval(() => {
        if (removed >= step.count) {
            clearInterval(countInterval);
            countDisplay.innerHTML = `<span class="highlight">${count}</span> 个！`;
            return;
        }
        
        count--;
        removed++;
        countDisplay.textContent = count;
        
        // 隐藏最后一个emoji
        const emojiToHide = document.querySelector(`#emoji-container-countback .emoji-item-anim[data-index="${step.start - removed}"]`);
        if (emojiToHide) {
            emojiToHide.style.opacity = '0.3';
            emojiToHide.style.transform = 'scale(0.5)';
            emojiToHide.style.transition = 'all 0.5s ease'; // 减慢过渡效果
        }
    }, 1000); // 从500ms增加到1000ms，让孩子有更多时间
    
    return step.count * 1000 + 1500; // 增加显示时间
}

// 动画：破十法 - 拆分
function animateBreak10(display, step, emoji, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">-</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第二步：使用破十法</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 可视化拆分
    const breakContainer = document.createElement('div');
    breakContainer.style.display = 'flex';
    breakContainer.style.flexDirection = 'column';
    breakContainer.style.alignItems = 'center';
    breakContainer.style.marginTop = '20px';
    
    // 显示原始数
    const originalDiv = document.createElement('div');
    originalDiv.style.textAlign = 'center';
    originalDiv.style.marginBottom = '20px';
    originalDiv.innerHTML = `
        <div style="font-size: 3rem; color: var(--macaron-pink);">${step.num1}</div>
    `;
    breakContainer.appendChild(originalDiv);
    
    // 箭头
    const arrow = document.createElement('div');
    arrow.style.fontSize = '2rem';
    arrow.style.marginBottom = '20px';
    arrow.textContent = '↓';
    breakContainer.appendChild(arrow);
    
    // 显示拆分后的数
    const splitRow = document.createElement('div');
    splitRow.style.display = 'flex';
    splitRow.style.alignItems = 'center';
    splitRow.style.gap = '20px';
    
    const tensDiv = document.createElement('div');
    tensDiv.style.textAlign = 'center';
    tensDiv.innerHTML = `
        <div style="font-size: 3rem; color: var(--macaron-green);">${step.tensPart}</div>
        <div style="font-size: 1rem;">整十部分</div>
    `;
    splitRow.appendChild(tensDiv);
    
    const plus2 = document.createElement('div');
    plus2.style.fontSize = '2rem';
    plus2.textContent = '+';
    splitRow.appendChild(plus2);
    
    const onesDiv = document.createElement('div');
    onesDiv.style.textAlign = 'center';
    onesDiv.innerHTML = `
        <div style="font-size: 3rem; color: var(--macaron-purple);">${step.onesPart}</div>
        <div style="font-size: 1rem;">个位部分</div>
    `;
    splitRow.appendChild(onesDiv);
    
    breakContainer.appendChild(splitRow);
    display.appendChild(breakContainer);
    
    // 显示emoji分组
    const emojiContainer = document.createElement('div');
    emojiContainer.style.display = 'flex';
    emojiContainer.style.justifyContent = 'center';
    emojiContainer.style.gap = '30px';
    emojiContainer.style.marginTop = '20px';
    
    // 整十组
    const group10 = document.createElement('div');
    group10.className = 'emoji-group';
    const row10 = document.createElement('div');
    row10.className = 'emoji-row';
    
    for (let i = 0; i < step.tensPart; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${i * 0.05}s`;
        row10.appendChild(emojiSpan);
    }
    
    group10.appendChild(row10);
    
    const label10 = document.createElement('div');
    label10.className = 'group-label';
    label10.innerHTML = `<span class="highlight">${step.tensPart}</span> 个`;
    group10.appendChild(label10);
    
    emojiContainer.appendChild(group10);
    
    // 个位组
    const groupOnes = document.createElement('div');
    groupOnes.className = 'emoji-group';
    const rowOnes = document.createElement('div');
    rowOnes.className = 'emoji-row';
    
    for (let i = 0; i < step.onesPart; i++) {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji-item-anim';
        emojiSpan.textContent = emoji;
        emojiSpan.style.animationDelay = `${(step.tensPart + i) * 0.05}s`;
        rowOnes.appendChild(emojiSpan);
    }
    
    groupOnes.appendChild(rowOnes);
    
    const labelOnes = document.createElement('div');
    labelOnes.className = 'group-label';
    labelOnes.innerHTML = `<span class="highlight">${step.onesPart}</span> 个`;
    groupOnes.appendChild(labelOnes);
    
    emojiContainer.appendChild(groupOnes);
    
    display.appendChild(emojiContainer);
    
    return Math.max(step.tensPart, step.onesPart) * 150 + 1500; // 增加显示时间
}

// 动画：破十法 - 从十中减
function animateSubtractFrom10(display, step, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">-</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第三步</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 显示计算过程
    const calcContainer = document.createElement('div');
    calcContainer.style.display = 'flex';
    calcContainer.style.flexDirection = 'column';
    calcContainer.style.alignItems = 'center';
    calcContainer.style.marginTop = '20px';
    
    const equation = document.createElement('div');
    equation.style.fontSize = '2.5rem';
    equation.style.marginBottom = '20px';
    equation.innerHTML = `
        <span style="color: var(--macaron-green);">${step.tensPart}</span>
        <span>-</span>
        <span style="color: var(--macaron-pink);">${step.num2}</span>
        <span>=</span>
        <span style="color: var(--macaron-purple);">${step.tensResult}</span>
    `;
    calcContainer.appendChild(equation);
    
    // 可视化减法
    const visualContainer = document.createElement('div');
    visualContainer.style.display = 'flex';
    visualContainer.style.flexDirection = 'column';
    visualContainer.style.alignItems = 'center';
    visualContainer.style.marginTop = '20px';
    
    const label = document.createElement('div');
    label.style.fontSize = '1.2rem';
    label.style.marginBottom = '10px';
    label.textContent = `从 ${step.tensPart} 中减去 ${step.num2}：`;
    visualContainer.appendChild(label);
    
    const resultLabel = document.createElement('div');
    resultLabel.style.fontSize = '2rem';
    resultLabel.style.marginTop = '10px';
    resultLabel.innerHTML = `剩下 <span class="highlight">${step.tensResult}</span> 个`;
    visualContainer.appendChild(resultLabel);
    
    calcContainer.appendChild(visualContainer);
    display.appendChild(calcContainer);
    
    return 2000; // 增加显示时间
}

// 动画：破十法 - 加回
function animateAddBack(display, step, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">-</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number">?</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">第四步</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 显示计算过程
    const calcContainer = document.createElement('div');
    calcContainer.style.display = 'flex';
    calcContainer.style.flexDirection = 'column';
    calcContainer.style.alignItems = 'center';
    calcContainer.style.marginTop = '20px';
    
    const equation = document.createElement('div');
    equation.style.fontSize = '2.5rem';
    equation.style.marginBottom = '20px';
    equation.innerHTML = `
        <span style="color: var(--macaron-purple);">${step.tensResult}</span>
        <span>+</span>
        <span style="color: var(--macaron-green);">${step.onesPart}</span>
        <span>=</span>
        <span style="color: var(--macaron-pink);">${step.total}</span>
    `;
    calcContainer.appendChild(equation);
    
    display.appendChild(calcContainer);
    
    return 2000; // 增加显示时间
}

// 动画：显示结果
function animateShowResult(display, step, result) {
    display.innerHTML = '';
    
    // 添加问题显示
    const problemDisplay = document.createElement('div');
    problemDisplay.className = 'problem-display';
    problemDisplay.innerHTML = `
        <span class="problem-number">${result.num1}</span>
        <span class="problem-operator">${result.operator}</span>
        <span class="problem-number">${result.num2}</span>
        <span class="problem-operator">=</span>
        <span class="problem-number" style="background-color: var(--macaron-green);">${step.answer}</span>
    `;
    display.appendChild(problemDisplay);
    
    // 添加说明
    const stepDiv = document.createElement('div');
    stepDiv.className = 'calculation-step';
    stepDiv.innerHTML = `
        <div class="step-title">完成！🎉</div>
        <div class="step-content">${step.description}</div>
    `;
    display.appendChild(stepDiv);
    
    // 显示结果
    const resultDisplay = document.createElement('div');
    resultDisplay.className = 'result-display';
    resultDisplay.textContent = `答案是 ${step.answer}！`;
    resultDisplay.style.animation = 'bounce 1s infinite alternate';
    display.appendChild(resultDisplay);
    
    // 添加庆祝emoji
    const celebration = document.createElement('div');
    celebration.style.marginTop = '20px';
    celebration.style.fontSize = '2rem';
    celebration.textContent = '🎊🎉🎊';
    display.appendChild(celebration);
    
    return 2500; // 增加显示时间，让孩子有足够时间庆祝
}

// 停止所有动画
function stopAllAnimations() {
    isAnimationPlaying = false;
    
    // 清除所有超时
    animationTimeoutIds.forEach(id => {
        clearTimeout(id);
    });
    animationTimeoutIds = [];
}
