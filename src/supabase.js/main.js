// 1. 初始化（记得把 .com 改成 .co，并避免变量名冲突）
const SUPABASE_URL = 'https://hyvucrvuvppmqwmbllhx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_yr8WcSaae5gr11C_H-AJVg_bKczDwFt';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 3. 点击 Start Ordering 按钮事件
startBtn.addEventListener('click', async () => {
    const tableNum = sessionStorage.getItem('currentTable');
    
    if (!tableNum) {
        alert("请使用微信/相机扫描桌上的专属二维码以获取桌号！");
        return;
    }

    startBtn.innerText = "连接中...";
    startBtn.disabled = true;

    try {
        // 第一步：去 tables 表根据 table_number 查出对应的 UUID (id)
        const { data: tableData, error: tableError } = await supabaseClient
            .from('tables')
            .select('id')
            .eq('table_number', tableNum) // 注意：如果表里存的是 "T1" 就传 "T1"，存的是 "1" 就传 "1"
            .single();

        if (tableError || !tableData) {
            throw new Error(`找不到桌号 ${tableNum}，请检查 tables 表中是否已添加该桌号`);
        }

        // 第二步：用查到的 table_id 创建订单
        const { data: orderData, error: orderError } = await supabaseClient
            .from('orders')
            .insert([
                { 
                    table_id: tableData.id,
                    order_type: 'dine_in',
                    status: 'pending' // 匹配数据库 CHECK 约束中的合法状态
                }
            ])
            .select()
            .single();

        if (orderError) throw orderError;

        // 把新建的订单 ID 存起来，方便跳到 menu.html 后加菜使用
        sessionStorage.setItem('currentOrderId', orderData.id);

        alert("桌号 " + tableNum + " 已成功开台！订单已创建。");
        // window.location.href = "menu.html";
        
    } catch (error) {
        alert("连接数据库失败：" + error.message);
        console.error(error);
    } finally {
        startBtn.innerText = "Start Ordering";
        startBtn.disabled = false;
    }
});