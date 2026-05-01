"""
小朋友数学乐园 - 数学逻辑模块
实现30以内加减法的各种儿童友好计算方法，包括：
- 加法：直接计数法、凑十法
- 减法：倒数法、破十法
"""

import re


def parse_problem(problem_text):
    """
    解析用户输入的数学问题
    返回一个字典，包含：
    - valid: 是否有效
    - num1: 第一个数
    - num2: 第二个数
    - operator: 运算符 (+ 或 -)
    - answer: 答案
    """
    result = {
        'valid': False,
        'num1': 0,
        'num2': 0,
        'operator': '+',
        'answer': 0
    }
    
    # 移除空格和可能的等号及问号
    problem_text = problem_text.strip().replace(' ', '')
    problem_text = re.sub(r'=.*$', '', problem_text)
    
    # 尝试解析加法
    if '+' in problem_text:
        parts = problem_text.split('+')
        if len(parts) == 2:
            try:
                num1 = int(parts[0])
                num2 = int(parts[1])
                
                # 验证是否在30以内
                if num1 > 0 and num2 > 0 and num1 + num2 <= 30:
                    result['valid'] = True
                    result['num1'] = num1
                    result['num2'] = num2
                    result['operator'] = '+'
                    result['answer'] = num1 + num2
            except ValueError:
                pass
    
    # 尝试解析减法
    elif '-' in problem_text:
        parts = problem_text.split('-')
        if len(parts) == 2:
            try:
                num1 = int(parts[0])
                num2 = int(parts[1])
                
                # 验证是否合法（被减数大于减数，且在30以内）
                if num1 > num2 and num1 <= 30:
                    result['valid'] = True
                    result['num1'] = num1
                    result['num2'] = num2
                    result['operator'] = '-'
                    result['answer'] = num1 - num2
            except ValueError:
                pass
    
    return result


def generate_addition_steps(num1, num2):
    """
    生成加法的计算步骤和说明
    根据数字大小选择合适的方法：
    - 直接计数法（当两个数都较小时）
    - 凑十法（当数字较大时）
    """
    result = {
        'method': '',
        'steps': [],
        'explanation': ''
    }
    
    # 决定使用哪种方法
    # 直接计数法：当两个数都比较小时使用（都 <= 10 且总和 <= 15）
    # 凑十法：其他情况都使用凑十法，特别是当其中一个数 > 10 时
    if num1 <= 10 and num2 <= 10 and (num1 + num2) <= 15:
        # 直接计数法
        result['method'] = '直接计数法'
        result['steps'] = [
            {
                'type': 'show_numbers',
                'num1': num1,
                'num2': num2,
                'description': f'我们有 {num1} 个和 {num2} 个物品'
            },
            {
                'type': 'count_together',
                'total': num1 + num2,
                'description': f'把它们放在一起数，一共有 {num1 + num2} 个'
            },
            {
                'type': 'show_result',
                'answer': num1 + num2,
                'description': f'所以 {num1} + {num2} = {num1 + num2}'
            }
        ]
        result['explanation'] = f'''
            <h3>直接计数法</h3>
            <p>当两个数都比较小的时候，我们可以使用直接计数法。</p>
            <p>步骤：</p>
            <ol>
                <li>先数出第一个数 {num1} 个物品</li>
                <li>再数出第二个数 {num2} 个物品</li>
                <li>把它们放在一起，从1开始数</li>
                <li>数到最后一个物品，就是答案了！</li>
            </ol>
            <p>答案：{num1} + {num2} = {num1 + num2}</p>
        '''
    else:
        # 凑十法
        result['method'] = '凑十法'
        
        # 找出哪个数更接近10
        # 选择个位数较大的那个来凑十
        if num1 % 10 != 0 and num2 % 10 != 0:
            # 都不是整十数
            if num1 % 10 > num2 % 10:
                make10_num = num1
                add_num = num2
            else:
                make10_num = num2
                add_num = num1
        elif num1 % 10 == 0:
            # num1是整十数，用num2来凑十
            make10_num = num2
            add_num = num1
        else:
            # num2是整十数，用num1来凑十
            make10_num = num1
            add_num = num2
        
        ones_digit = make10_num % 10
        need_to_make10 = 10 - ones_digit
        remaining = add_num - need_to_make10
        made10 = make10_num + need_to_make10
        
        result['steps'] = [
            {
                'type': 'show_numbers',
                'num1': num1,
                'num2': num2,
                'description': f'我们要计算 {num1} + {num2}'
            },
            {
                'type': 'explain_make10',
                'make10Num': make10_num,
                'needToMake10': need_to_make10,
                'description': f'我们可以把 {make10_num} 凑成整十数，需要 {need_to_make10} 个'
            },
            {
                'type': 'show_make10',
                'make10Num': make10_num,
                'needToMake10': need_to_make10,
                'made10': made10,
                'remaining': remaining,
                'description': f'从 {add_num} 中拿出 {need_to_make10} 个给 {make10_num}，变成 {made10}，还剩 {remaining} 个'
            },
            {
                'type': 'show_result',
                'answer': num1 + num2,
                'description': f'现在 {made10} + {remaining} = {num1 + num2}，所以 {num1} + {num2} = {num1 + num2}'
            }
        ]
        
        result['explanation'] = f'''
            <h3>凑十法</h3>
            <p>当两个数相加时，我们可以把其中一个数凑成整十数，这样计算起来更简单。</p>
            <p>步骤：</p>
            <ol>
                <li>观察两个数：{num1} 和 {num2}</li>
                <li>选择 {make10_num} 来凑成整十数</li>
                <li>{make10_num} 需要 {need_to_make10} 才能变成 {made10}</li>
                <li>从 {add_num} 中拿出 {need_to_make10} 给 {make10_num}</li>
                <li>现在变成了 {made10} + {remaining}</li>
                <li>{made10} + {remaining} = {num1 + num2}</li>
            </ol>
            <p>答案：{num1} + {num2} = {num1 + num2}</p>
        '''
    
    return result


def generate_subtraction_steps(num1, num2):
    """
    生成减法的计算步骤和说明
    根据数字大小选择合适的方法：
    - 倒数法（当减数较小时）
    - 破十法（当被减数个位不够减时）
    """
    result = {
        'method': '',
        'steps': [],
        'explanation': ''
    }
    
    # 决定使用哪种方法
    if num2 <= 10:
        # 倒数法
        result['method'] = '倒数法'
        result['steps'] = [
            {
                'type': 'show_numbers',
                'num1': num1,
                'num2': num2,
                'description': f'我们要计算 {num1} - {num2}'
            },
            {
                'type': 'count_back',
                'start': num1,
                'count': num2,
                'description': f'从 {num1} 开始往后数 {num2} 个数'
            },
            {
                'type': 'show_result',
                'answer': num1 - num2,
                'description': f'所以 {num1} - {num2} = {num1 - num2}'
            }
        ]
        result['explanation'] = f'''
            <h3>倒数法</h3>
            <p>当减去的数比较小的时候，我们可以使用倒数法。</p>
            <p>步骤：</p>
            <ol>
                <li>记住被减数 {num1}</li>
                <li>从 {num1} 开始往后数 {num2} 个数</li>
                <li>数到的最后一个数就是答案了！</li>
            </ol>
            <p>答案：{num1} - {num2} = {num1 - num2}</p>
        '''
    else:
        # 破十法
        result['method'] = '破十法'
        
        tens_part = (num1 // 10) * 10
        ones_part = num1 % 10
        
        result['steps'] = [
            {
                'type': 'show_numbers',
                'num1': num1,
                'num2': num2,
                'description': f'我们要计算 {num1} - {num2}'
            },
            {
                'type': 'break_10',
                'num1': num1,
                'tensPart': tens_part,
                'onesPart': ones_part,
                'description': f'把 {num1} 分成 {tens_part} 和 {ones_part}'
            },
            {
                'type': 'subtract_from_10',
                'tensPart': tens_part,
                'num2': num2,
                'tensResult': tens_part - num2,
                'description': f'先用 {tens_part} 减去 {num2}，得到 {tens_part - num2}'
            },
            {
                'type': 'add_back',
                'tensResult': tens_part - num2,
                'onesPart': ones_part,
                'total': num1 - num2,
                'description': f'再把 {ones_part} 加回来，{tens_part - num2} + {ones_part} = {num1 - num2}'
            },
            {
                'type': 'show_result',
                'answer': num1 - num2,
                'description': f'所以 {num1} - {num2} = {num1 - num2}'
            }
        ]
        
        result['explanation'] = f'''
            <h3>破十法</h3>
            <p>当被减数的个位不够减的时候，我们可以使用破十法。</p>
            <p>步骤：</p>
            <ol>
                <li>观察被减数 {num1}，它由 {tens_part} 和 {ones_part} 组成</li>
                <li>因为个位 {ones_part} 不够减 {num2}，我们先用 {tens_part} 来减</li>
                <li>{tens_part} - {num2} = {tens_part - num2}</li>
                <li>再把个位的 {ones_part} 加回来</li>
                <li>{tens_part - num2} + {ones_part} = {num1 - num2}</li>
            </ol>
            <p>答案：{num1} - {num2} = {num1 - num2}</p>
        '''
    
    return result


def parse_and_analyze_problem(problem_text):
    """
    主函数：解析问题并生成完整的分析结果
    返回一个字典，包含：
    - valid: 是否有效
    - num1: 第一个数
    - num2: 第二个数
    - operator: 运算符
    - answer: 答案
    - method: 使用的计算方法
    - steps: 计算步骤列表
    - explanation: 详细说明
    """
    # 解析问题
    parsed = parse_problem(problem_text)
    
    if not parsed['valid']:
        return {
            'valid': False,
            'num1': 0,
            'num2': 0,
            'operator': '+',
            'answer': 0,
            'method': '',
            'steps': [],
            'explanation': ''
        }
    
    # 根据运算符生成步骤
    if parsed['operator'] == '+':
        addition_result = generate_addition_steps(parsed['num1'], parsed['num2'])
        return {
            'valid': True,
            'num1': parsed['num1'],
            'num2': parsed['num2'],
            'operator': '+',
            'answer': parsed['answer'],
            'method': addition_result['method'],
            'steps': addition_result['steps'],
            'explanation': addition_result['explanation']
        }
    else:
        subtraction_result = generate_subtraction_steps(parsed['num1'], parsed['num2'])
        return {
            'valid': True,
            'num1': parsed['num1'],
            'num2': parsed['num2'],
            'operator': '-',
            'answer': parsed['answer'],
            'method': subtraction_result['method'],
            'steps': subtraction_result['steps'],
            'explanation': subtraction_result['explanation']
        }
