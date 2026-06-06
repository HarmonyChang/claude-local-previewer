    let globalConversations = []; 

    const md = window.markdownit({
        html: true, linkify: true, typographer: true,
        highlight: function (str, lang) {
            if (lang && hljs.getLanguage(lang)) {
                try {
                    return '<pre class="hljs"><code>' + hljs.highlight(str, { language: lang, ignoreIllegals: true }).value + '</code></pre>';
                } catch (__) {}
            }
            return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>';
        }
    });

    // 【工具函数】格式化 ISO 时间字符串到秒
    function formatDateTime(isoString) {
        if (!isoString) return '未知时间';
        const date = new Date(isoString);
        if (isNaN(date)) return '未知时间';
        
        const pad = (num) => String(num).padStart(2, '0');
        const year = date.getFullYear();
        const month = pad(date.getMonth() + 1);
        const day = pad(date.getDate());
        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());
        
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    // 【事件监听】宽度切换事件
    document.getElementById('layoutSelect').addEventListener('change', function(e) {
        const outputContainer = document.getElementById('output');
        // 移除所有可能的宽度类
        outputContainer.classList.remove('width-standard', 'width-relaxed', 'width-full');
        // 添加选中的类
        outputContainer.classList.add(e.target.value);
    });

    document.getElementById('fileInput').addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const rawData = JSON.parse(e.target.result);
                if (!Array.isArray(rawData)) {
                    throw new Error("JSON 格式错误，顶层不是数组");
                }

                globalConversations = rawData.filter(conv => {
                    if (!conv.chat_messages || conv.chat_messages.length === 0) return false;
                    const hasValidText = conv.chat_messages.some(msg => msg.text && msg.text.trim().length > 0);
                    const hasValidName = conv.name && conv.name.trim() !== "";
                    return hasValidText && hasValidName;
                });

                if (globalConversations.length === 0) {
                    alert("文件中没有找到有效的对话记录！");
                    return;
                }

                renderSidebar();
                renderConversation(0);
                
            } catch (err) {
                alert('解析失败：' + err.message);
            }
        };
        reader.readAsText(file);
    });

    function renderSidebar() {
        const sidebar = document.getElementById('sidebar');
        sidebar.innerHTML = ''; 

        globalConversations.forEach((conv, index) => {
            const item = document.createElement('div');
            item.className = 'sidebar-item';
            item.id = `nav-item-${index}`;
            
            const displayName = conv.name || '未命名对话';
            // 【优化项1】使用 created_at 替代 ID
            const displayTime = formatDateTime(conv.created_at);

            item.innerHTML = `
                <div class="conv-name">${displayName}</div>
                <div class="conv-time">🕒 ${displayTime}</div>
            `;
            
            item.onclick = () => renderConversation(index);
            sidebar.appendChild(item);
        });
    }

    function renderConversation(index) {
        const outputDiv = document.getElementById('output');
        const conversation = globalConversations[index];

        document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
        const activeItem = document.getElementById(`nav-item-${index}`);
        if(activeItem) activeItem.classList.add('active');

        outputDiv.innerHTML = ''; 

        const titleHtml = `
            <h2 style="border-bottom: 2px solid #eee; padding-bottom: 15px; margin-top: 0;">
                ${conversation.name || '未命名对话'}
            </h2>`;
        outputDiv.insertAdjacentHTML('beforeend', titleHtml);

        conversation.chat_messages.forEach(msg => {
            const role = msg.sender; 
            const roleName = role === 'human' ? '🧑 我' : '🤖 Claude';
            const text = msg.text || '';
            
            // 【优化项1】格式化消息级别的时间
            const msgTime = formatDateTime(msg.created_at);

            if (!text.trim()) return; 

            const blockDiv = document.createElement('div');
            blockDiv.className = `chat-block role-${role} markdown-body`; 
            
            // 将名字和时间包裹在一个弹性容器里
            const headerHtml = `
                <div class="role-header">
                    <span class="role-name">${roleName}</span>
                    <span class="msg-time">${msgTime}</span>
                </div>`;
            const contentHtml = `<div>${md.render(text)}</div>`;
            
            blockDiv.innerHTML = headerHtml + contentHtml;
            outputDiv.appendChild(blockDiv);
        });

        document.querySelector('.main-content').scrollTop = 0;
    }