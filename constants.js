const CONSTANTS = {
    // 入金科目のプリセット
    INCOME_CATEGORIES: [
        '',
        '売上（修理）',
        '売上（車両）',
        '雑収入',
        '預り金',
        '立替金の戻り',
        '普通預金（引出）',
        '貸付金の戻り',
        '借入金',
        'その他'
    ],
    
    // 出金科目のプリセット
    EXPENSE_CATEGORIES: [
        '',
        '仕入',
        '普通預金',
        '立替金の払い',
        '租税公課',
        '水道光熱費',
        '旅費交通費',
        '通信費',
        '接待交際費',
        '修繕費',
        '消耗品費',
        '福利厚生費',
        '給料賃金',
        '役員報酬',
        '法定福利費',
        '車両関係費',
        '燃料費',
        '支払手数料',
        '荷造運賃',
        '地代家賃',
        '外注費',
        '雑費',
        'その他'
    ],

    // 初期表示の入金規定値（エクセル様式合わせ）
    PRESET_INCOMES: [
        { category: '売上（修理）', summary: '' },
        { category: '売上（車両）', summary: '' },
        { category: '雑収入', summary: '自賠責' },
        { category: '雑収入', summary: '代行料' },
        { category: '雑収入', summary: '白賠責' },
        { category: '雑収入', summary: '' },
        { category: '預り金', summary: '' },
        { category: '預り金', summary: '' },
        { category: '立替金の戻り', summary: '諸経費分' },
        { category: '立替金の戻り', summary: '諸経費分' },
        { category: '立替金の戻り', summary: 'その他' },
        { category: '立替金の戻り', summary: 'その他' },
        { category: '普通預金', summary: '銀行より引出' },
        { category: '普通預金', summary: '銀行より引出' },
        { category: '普通預金', summary: '銀行より引出' },
        { category: '貸付金の戻り', summary: '' },
        { category: '借入金', summary: '' }
    ],

    // 初期表示の出金規定値（エクセル様式合わせ）
    PRESET_EXPENSES: [
        { category: '仕入', summary: '部品' },
        { category: '仕入', summary: '車両' },
        { category: '普通預金', summary: '日掛 銀行へ預入' },
        { category: '普通預金', summary: '十八 銀行へ預入' },
        { category: '普通預金', summary: '銀行へ預入' },
        { category: '立替金の払い', summary: '諸経費分' },
        { category: '立替金の払い', summary: '諸経費分' },
        { category: '立替金の払い', summary: 'その他' },
        { category: '立替金の払い', summary: 'その他' },
        { category: '租税公課', summary: '' },
        { category: '水道光熱費', summary: '' },
        { category: '旅費交通費', summary: '' },
        { category: '通信費', summary: '' },
        { category: '接待交際費', summary: '御仏前' },
        { category: '修繕費', summary: '' },
        { category: '消耗品費', summary: '' },
        { category: '福利厚生費', summary: 'ジュース代' },
        { category: '給料賃金', summary: '' },
        { category: '役員報酬', summary: '' },
        { category: '法定福利費', summary: '' },
        { category: '車両関係費', summary: '' },
        { category: '燃料費', summary: '' },
        { category: '支払手数料', summary: '' },
        { category: '荷造運賃', summary: '' },
        { category: '地代家賃', summary: '' },
        { category: '外注費', summary: '小川自動車' },
        { category: '雑費', summary: '' }
    ],

    // 予備用
    DEFAULT_ROWS: 5
};
