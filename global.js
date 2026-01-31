// 荔枝智慧农业平台 - 全局公共JS
// 包含：权限校验、登录登出、本地存储、工具函数（弹窗/加载/日志）、数据初始化
(function(window) {
    // 全局配置
    const STORAGE_KEY = 'lizhi_agri_platform'; // 主数据存储键
    const ADMIN_USER_KEY = 'lizhi_admin_user_list'; // 管理员用户列表键

    // 1. 权限校验：检查是否登录，未登录跳回登录页
    function checkAuth() {
        const platformData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (!platformData || !platformData.user) {
            toast('请先登录平台', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
            return null;
        }
        return platformData.user;
    }

    // 2. 登录方法：验证账号密码，保存用户信息到本地存储
    function login(role, account, password) {
        // 测试账号密码配置（和登录页一致）
        const testAccounts = {
            grower: { account: '13800138000', pwd: '123456', user: { id: 'U20260130001', name: '张三', phone: '13800138000', role: 'grower', creditLevel: '优质' } },
            merchant: { account: '13900139000', pwd: '123456', user: { id: 'U20260130002', name: '李四', phone: '13900139000', role: 'merchant', creditLevel: '良好' } },
            admin: { account: 'admin', pwd: 'admin888', user: { id: 'U20260101001', name: '系统管理员', phone: '13600136000', role: 'admin', creditLevel: '优质' } }
        };

        // 验证角色
        if (!testAccounts[role]) {
            toast('请选择正确的用户角色', 'error');
            return false;
        }
        // 验证账号密码
        const target = testAccounts[role];
        if (account !== target.account || password !== target.pwd) {
            toast('账号或密码错误，请重新输入', 'error');
            return false;
        }

        // 初始化平台基础数据（首次登录自动创建，避免数据为空）
        initPlatformData(target.user);
        // 记录登录日志
        recordLog(target.user, 'login', `用户${target.user.name}成功登录平台`);
        toast(`欢迎回来，${target.user.name}！`, 'success');
        // 跳转到首页
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
        return true;
    }

    // 3. 登出方法：清除登录状态（保留基础数据）
    function logout() {
        const platformData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (platformData) {
            delete platformData.user; // 只删除用户信息，不删基础数据
            localStorage.setItem(STORAGE_KEY, JSON.stringify(platformData));
        }
        window.location.href = 'login.html';
    }

    // 4. 初始化平台基础数据：首次登录/无数据时自动创建，保证页面能加载出内容
    function initPlatformData(user) {
        let platformData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        // 初始化用户信息
        platformData.user = user;
        // 初始化果园数据（种植户专属）
        if (!platformData.orchard) {
            platformData.orchard = [
                { id: 'LZ-A20260130001', name: '茂名荔枝精品种植基地一号园', ownerId: 'U20260130001', ownerName: '张三', area: 20, yield: 80000, grade: 'A级', status: '已认证', product: '妃子笑' },
                { id: 'LZ-B20260130002', name: '湛江荔枝普通种植基地二号园', ownerId: 'U20260130001', ownerName: '张三', area: 15, yield: 45000, grade: 'B级', status: '已认证', product: '桂味' },
                { id: 'LZ-C20260130003', name: '漳州荔枝散户种植园三号园', ownerId: 'U20260130002', ownerName: '李四', area: 8, yield: 16000, grade: 'C级', status: '待认证', product: '糯米糍' }
            ];
        }
        // 初始化货源供应数据
        if (!platformData.supply) {
            platformData.supply = [
                { id: 'SUP20260130001', orchardId: 'LZ-A20260130001', orchardName: '茂名荔枝精品种植基地一号园', ownerId: 'U20260130001', ownerName: '张三', product: '妃子笑', quantity: 80000, price: 12.8, harvestTime: '2026-06-05', status: '在售' },
                { id: 'SUP20260130002', orchardId: 'LZ-B20260130002', orchardName: '湛江荔枝普通种植基地二号园', ownerId: 'U20260130001', ownerName: '张三', product: '桂味', quantity: 45000, price: 15.6, harvestTime: '2026-06-10', status: '在售' },
                { id: 'SUP20260130003', orchardId: 'LZ-C20260130003', orchardName: '漳州荔枝散户种植园三号园', ownerId: 'U20260130002', ownerName: '李四', product: '糯米糍', quantity: 16000, price: 18.5, harvestTime: '2026-06-15', status: '待审核' }
            ];
        }
        // 初始化采购需求数据
        if (!platformData.demand) {
            platformData.demand = [
                { id: 'DEM20260130001', buyerId: 'U20260130002', buyerCompany: '华南水果采购商行', product: '妃子笑', quantity: 50000, priceRange: '12-13', address: '广东广州', demandTime: '2026-06-05', status: '紧急' },
                { id: 'DEM20260130002', buyerId: 'U20260130002', buyerCompany: '华南水果采购商行', product: '桂味', quantity: 30000, priceRange: '15-16', address: '广东深圳', demandTime: '2026-06-10', status: '正常' },
                { id: 'DEM20260130003', buyerId: 'U20260130001', buyerCompany: '张三水果合作社', product: '糯米糍', quantity: 10000, priceRange: '18-19', address: '福建厦门', demandTime: '2026-06-15', status: '正常' }
            ];
        }
        // 初始化保障方案数据
        if (!platformData.insurance) {
            platformData.insurance = [
                { id: 'INS20260130001', orchardId: 'LZ-A20260130001', orchardName: '茂名荔枝精品种植基地一号园', ownerId: 'U20260130001', ownerName: '张三', type: 'high', typeName: '优质优价保障', amount: 1000000, premium: 50000, startDate: '2026-05-01', endDate: '2026-07-01', status: '保障中' },
                { id: 'INS20260130002', orchardId: 'LZ-B20260130002', orchardName: '湛江荔枝普通种植基地二号园', ownerId: 'U20260130001', ownerName: '张三', type: 'mid', typeName: '稳健收益保障', amount: 500000, premium: 15000, startDate: '2026-05-01', endDate: '2026-07-01', status: '保障中' },
                { id: 'INS20260130003', orchardId: 'LZ-C20260130003', orchardName: '漳州荔枝散户种植园三号园', ownerId: 'U20260130002', ownerName: '李四', type: 'low', typeName: '成本兜底保障', amount: 300000, premium: 4500, startDate: '2026-05-01', endDate: '2026-07-01', status: '待审核' }
            ];
        }
        // 初始化评估报告数据
        if (!platformData.report) {
            platformData.report = [
                { id: 'AR20260130001', orchardId: 'LZ-A20260130001', orchardName: '茂名荔枝精品种植基地一号园', ownerId: 'U20260130001', ownerName: '张三', type: 'comprehensive', typeName: '综合物候评估', time: '2026-01-28 15:30', grade: 'A', yield: 12500, qualityRate: 89.2, diseaseRisk: '低' },
                { id: 'AR20260130002', orchardId: 'LZ-B20260130002', orchardName: '湛江荔枝普通种植基地二号园', ownerId: 'U20260130001', ownerName: '张三', type: 'yield', typeName: '产量预测评估', time: '2026-01-25 10:15', grade: 'B', yield: 4500, qualityRate: 78.5, diseaseRisk: '中' },
                { id: 'AR20260130003', orchardId: 'LZ-A20260130001', orchardName: '茂名荔枝精品种植基地一号园', ownerId: 'U20260130001', ownerName: '张三', type: 'disease', typeName: '病虫害风险评估', time: '2026-01-20 09:40', grade: 'A', yield: 12500, qualityRate: 89.2, diseaseRisk: '低' }
            ];
        }
        // 初始化交易数据
        if (!platformData.trade) {
            platformData.trade = [
                { id: 'TRA20260130001', product: '妃子笑', sellerId: 'U20260130001', sellerName: '张三', buyerId: 'U20260130002', buyerName: '李四', quantity: 10000, amount: 128000, time: '2026-01-29 14:30', status: '已完成' },
                { id: 'TRA20260130002', product: '桂味', sellerId: 'U20260130001', sellerName: '张三', buyerId: 'U20260130002', buyerName: '李四', quantity: 5000, amount: 78000, time: '2026-01-30 10:00', status: '待发货' },
                { id: 'TRA20260130003', product: '糯米糍', sellerId: 'U20260130002', sellerName: '李四', buyerId: 'U20260130001', buyerName: '张三', quantity: 2000, amount: 37000, time: '2026-01-30 15:00', status: '待付款' }
            ];
        }
        // 保存到本地存储
        localStorage.setItem(STORAGE_KEY, JSON.stringify(platformData));

        // 初始化管理员用户列表（后台用）
        if (!localStorage.getItem(ADMIN_USER_KEY)) {
            const adminUserList = [
                { id: 'U20260130001', name: '张三', phone: '13800138000', role: 'grower', creditLevel: '优质', status: 'normal' },
                { id: 'U20260130002', name: '李四', phone: '13900139000', role: 'merchant', creditLevel: '良好', status: 'normal' },
                { id: 'U20260130003', name: '王五', phone: '13700137000', role: 'grower', creditLevel: '一般', status: 'normal' },
                { id: 'U20260130004', name: '赵六', phone: '13600136000', role: 'merchant', creditLevel: '优质', status: 'forbid' },
                { id: 'U20260101001', name: '系统管理员', phone: '13600136000', role: 'admin', creditLevel: '优质', status: 'normal' }
            ];
            localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(adminUserList));
        }
    }

    // 5. 获取平台所有数据：供各页面调用加载数据
    function getPlatformData() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    }

    // 6. 工具函数：全局提示弹窗（toast）- 替代alert，更友好
    function toast(text, type = 'success') {
        // 先移除已存在的toast，避免重复
        const oldToast = document.querySelector('.global-toast');
        if (oldToast) oldToast.remove();

        // 创建新toast
        const toast = document.createElement('div');
        toast.className = 'global-toast';
        toast.style.cssText = `
            position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
            padding: 12px 24px; border-radius: 8px; color: #fff; z-index: 99999;
            font-size: 14px; box-shadow: 0 4px 16px rgba(0,0,0,0.15);
            background: ${type === 'success' ? '#52c41a' : type === 'error' ? '#ff4d4f' : '#faad14'};
            transition: all 0.3s ease; opacity: 0;
        `;
        toast.innerText = text;
        document.body.appendChild(toast);

        // 显示动画
        setTimeout(() => { toast.style.opacity = 1; }, 50);
        // 自动消失
        setTimeout(() => {
            toast.style.opacity = 0;
            setTimeout(() => { toast.remove(); }, 300);
        }, 2500);
    }

    // 7. 工具函数：全局加载遮罩
    function loading(isShow = true) {
        // 先移除已存在的加载遮罩
        const oldLoading = document.querySelector('.global-loading');
        if (oldLoading) oldLoading.remove();

        if (!isShow) return;

        // 创建加载遮罩
        const loading = document.createElement('div');
        loading.className = 'global-loading';
        loading.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(255,255,255,0.8); z-index: 99998;
            display: flex; align-items: center; justify-content: center;
            flex-direction: column; gap: 16px;
        `;
        // 加载动画（转圈）
        const loadingIcon = document.createElement('div');
        loadingIcon.style.cssText = `
            width: 40px; height: 40px; border: 4px solid #e5e6eb;
            border-top: 4px solid #165DFF; border-radius: 50%;
            animation: global-loading-rotate 1s linear infinite;
        `;
        // 加载文字
        const loadingText = document.createElement('div');
        loadingText.style.cssText = 'font-size: 14px; color: #666;';
        loadingText.innerText = '加载中...';

        // 添加入DOM
        loading.appendChild(loadingIcon);
        loading.appendChild(loadingText);
        document.body.appendChild(loading);

        // 添加旋转动画样式
        const style = document.createElement('style');
        style.innerHTML = `@keyframes global-loading-rotate { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
        document.head.appendChild(style);
    }

    // 8. 工具函数：确认弹窗（替代confirm）- 支持异步
    async function confirm(title = '提示', content = '您确定要执行此操作吗？') {
        return new Promise((resolve) => {
            // 先移除已存在的确认弹窗
            const oldConfirm = document.querySelector('.global-confirm');
            if (oldConfirm) oldConfirm.remove();

            // 创建弹窗容器
            const confirm = document.createElement('div');
            confirm.className = 'global-confirm';
            confirm.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.5); z-index: 99999;
                display: flex; align-items: center; justify-content: center;
            `;
            // 弹窗内容
            const confirmContent = document.createElement('div');
            confirmContent.style.cssText = `
                width: 400px; background: #fff; border-radius: 8px;
                padding: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            `;
            // 标题
            const confirmTitle = document.createElement('h3');
            confirmTitle.style.cssText = 'font-size: 16px; color: #333; margin-bottom: 16px; font-weight: bold;';
            confirmTitle.innerText = title;
            // 内容
            const confirmDesc = document.createElement('p');
            confirmDesc.style.cssText = 'font-size: 14px; color: #666; margin-bottom: 24px; line-height: 1.6;';
            confirmDesc.innerText = content;
            // 按钮组
            const confirmBtnGroup = document.createElement('div');
            confirmBtnGroup.style.cssText = 'display: flex; justify-content: flex-end; gap: 12px;';
            // 取消按钮
            const cancelBtn = document.createElement('button');
            cancelBtn.style.cssText = `
                padding: 8px 16px; border: 1px solid #e5e6eb; border-radius: 6px;
                background: #f5f7fa; color: #333; font-size: 14px; cursor: pointer;
                transition: all 0.3s;
            `;
            cancelBtn.innerText = '取消';
            cancelBtn.onmouseover = () => { cancelBtn.style.borderColor = '#165DFF'; };
            cancelBtn.onclick = () => { confirm.remove(); resolve(false); };
            // 确认按钮
            const okBtn = document.createElement('button');
            okBtn.style.cssText = `
                padding: 8px 16px; border: none; border-radius: 6px;
                background: #165DFF; color: #fff; font-size: 14px; cursor: pointer;
                transition: all 0.3s;
            `;
            okBtn.innerText = '确认';
            okBtn.onmouseover = () => { okBtn.style.background = '#0E42C1'; };
            okBtn.onclick = () => { confirm.remove(); resolve(true); };

            // 组装弹窗
            confirmBtnGroup.appendChild(cancelBtn);
            confirmBtnGroup.appendChild(okBtn);
            confirmContent.appendChild(confirmTitle);
            confirmContent.appendChild(confirmDesc);
            confirmContent.appendChild(confirmBtnGroup);
            confirm.appendChild(confirmContent);
            document.body.appendChild(confirm);

            // 点击遮罩关闭
            confirm.onclick = (e) => {
                if (e.target === confirm) {
                    confirm.remove();
                    resolve(false);
                }
            };
        });
    }

    // 9. 工具函数：记录操作日志（本地存储）
    function recordLog(user, type, content) {
        if (!user) return;
        const logKey = 'lizhi_agri_platform_logs';
        const logs = JSON.parse(localStorage.getItem(logKey) || '[]');
        logs.push({
            userId: user.id,
            userName: user.name,
            userRole: user.role,
            type: type,
            content: content,
            time: new Date().toLocaleString()
        });
        localStorage.setItem(logKey, JSON.stringify(logs));
    }

    // 把所有方法挂载到window全局，供各html页面调用
    window.lizhi = {
        checkAuth,
        login,
        logout,
        getPlatformData,
        toast,
        loading,
        confirm,
        recordLog
    };

    // 兼容旧页面直接调用（避免页面报错）
    window.checkAuth = checkAuth;
    window.login = login;
    window.logout = logout;
    window.getPlatformData = getPlatformData;
    window.toast = toast;
    window.loading = loading;
    window.confirm = confirm;
    window.recordLog = recordLog;

})(window);