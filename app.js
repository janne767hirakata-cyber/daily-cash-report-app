document.addEventListener('DOMContentLoaded', () => {
    // --- 要素の取得 ---
    const dateSelect = document.getElementById('date-select');
    const printDateDisplay = document.getElementById('print-date-display');
    const btnPrevDay = document.getElementById('btn-prev-day');
    const btnNextDay = document.getElementById('btn-next-day');
    const officeName = document.getElementById('office-name');
    
    const prevBalanceInput = document.getElementById('prev-balance');
    const todayBalanceEl = document.getElementById('today-balance');
    const totalIncomeEl = document.getElementById('total-income');
    const totalExpenseEl = document.getElementById('total-expense');
    
    const incomeTbody = document.getElementById('income-tbody');
    const expenseTbody = document.getElementById('expense-tbody');
    const incomeFooterTotal = document.getElementById('income-footer-total');
    const expenseFooterTotal = document.getElementById('expense-footer-total');
    const todayFooterBalance = document.getElementById('today-footer-balance');
    
    const btnAddIncome = document.getElementById('btn-add-income');
    const btnAddExpense = document.getElementById('btn-add-expense');
    const remarksInput = document.getElementById('remarks');
    
    const btnShowGuide = document.getElementById('btn-show-guide');
    const btnSave = document.getElementById('btn-save');
    const btnExportJson = document.getElementById('btn-export-json');
    const btnImportJson = document.getElementById('btn-import-json');
    const importJsonFile = document.getElementById('import-json-file');

    const btnExportExcelDay = document.getElementById('btn-export-excel-day');
    const btnExportExcelMonth = document.getElementById('btn-export-excel-month');
    const toastMessage = document.getElementById('toast-message');

    const STORAGE_KEY = 'nikkei_app_data';

    // --- データリストの初期化 ---
    function initDataLists() {
        const incomeList = document.getElementById('income-categories-list');
        CONSTANTS.INCOME_CATEGORIES.forEach(cat => {
            if (cat) {
                const opt = document.createElement('option');
                opt.value = cat;
                incomeList.appendChild(opt);
            }
        });
        const expenseList = document.getElementById('expense-categories-list');
        CONSTANTS.EXPENSE_CATEGORIES.forEach(cat => {
            if (cat) {
                const opt = document.createElement('option');
                opt.value = cat;
                expenseList.appendChild(opt);
            }
        });
    }

    // --- アプリの初期化 ---
    function init() {
        initDataLists();
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        dateSelect.value = `${year}-${month}-${day}`;
        
        loadData(dateSelect.value);
        setupEventListeners();
    }

    // --- イベントリスナーの登録 ---
    function setupEventListeners() {
        dateSelect.addEventListener('change', () => {
            loadData(dateSelect.value);
        });

        btnPrevDay.addEventListener('click', () => {
            changeDate(-1);
        });

        btnNextDay.addEventListener('click', () => {
            changeDate(1);
        });

        btnAddIncome.addEventListener('click', () => {
            addRow(incomeTbody, CONSTANTS.INCOME_CATEGORIES, 'income');
            saveData(false);
        });

        btnAddExpense.addEventListener('click', () => {
            addRow(expenseTbody, CONSTANTS.EXPENSE_CATEGORIES, 'expense');
            saveData(false);
        });

        // 入力値変更時のイベント委譲
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('input-amount') || e.target.id === 'prev-balance') {
                formatCurrencyInput(e.target);
                calculateTotals();
                saveData(false);
            } else if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
                saveData(false);
            }
        });

        btnSave.addEventListener('click', () => {
            saveData(true);
        });

        // 使い方ガイド機能
        btnShowGuide.addEventListener('click', startGuide);

        // データ引継ぎ機能
        btnExportJson.addEventListener('click', exportDataJson);
        btnImportJson.addEventListener('click', () => {
            importJsonFile.click();
        });
        importJsonFile.addEventListener('change', importDataJson);

        btnExportExcelDay.addEventListener('click', exportToExcel);
        btnExportExcelMonth.addEventListener('click', exportMonthToExcel);
    }

    // --- 日付の変更 ---
    function changeDate(offsetDays) {
        if (!dateSelect.value) return;
        const currentDate = new Date(dateSelect.value);
        currentDate.setDate(currentDate.getDate() + offsetDays);
        
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDate.getDate()).padStart(2, '0');
        
        dateSelect.value = `${year}-${month}-${day}`;
        loadData(dateSelect.value);
    }

    // --- 和暦表示への変換（表示用） ---
    function getWarekiString(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat('ja-JP-u-ca-japanese', { era: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date);
    }

    // --- データの読み込み ---
    function loadData(dateStr) {
        printDateDisplay.textContent = getWarekiString(dateStr);
        
        const allData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        const dayData = allData[dateStr];

        incomeTbody.innerHTML = '';
        expenseTbody.innerHTML = '';

        if (dayData) {
            let loadedOfficeName = dayData.officeName || '（株）田口自動車整備工場';
            if (loadedOfficeName.includes('株式会社') || loadedOfficeName === '田口自動車整備工場') {
                loadedOfficeName = '（株）田口自動車整備工場';
            }
            officeName.value = loadedOfficeName;
            prevBalanceInput.value = (dayData.prevBalance || 0).toLocaleString();
            remarksInput.value = dayData.remarks || '';

            // キャッシュされているデータが本当に意味のあるデータか厳密にチェック（金額や意味のある文字が入っているか）
            const hasTrueDataIncomes = dayData.incomes && dayData.incomes.some(inc => inc.amount > 0 || (inc.summary && inc.summary.trim() !== ''));
            if (hasTrueDataIncomes) {
                dayData.incomes.forEach(inc => addRow(incomeTbody, CONSTANTS.INCOME_CATEGORIES, 'income', inc));
            } else {
                CONSTANTS.PRESET_INCOMES.forEach(data => addRow(incomeTbody, CONSTANTS.INCOME_CATEGORIES, 'income', data));
            }

            const hasTrueDataExpenses = dayData.expenses && dayData.expenses.some(exp => exp.amount > 0 || (exp.summary && exp.summary.trim() !== ''));
            if (hasTrueDataExpenses) {
                dayData.expenses.forEach(exp => addRow(expenseTbody, CONSTANTS.EXPENSE_CATEGORIES, 'expense', exp));
            } else {
                CONSTANTS.PRESET_EXPENSES.forEach(data => addRow(expenseTbody, CONSTANTS.EXPENSE_CATEGORIES, 'expense', data));
            }
        } else {
            // 新規データの場合
            officeName.value = '（株）田口自動車整備工場';
            remarksInput.value = '';
            
            // 前日残高を自動計算して取得
            prevBalanceInput.value = calculatePrevDayBalance(allData, dateStr).toLocaleString();

            CONSTANTS.PRESET_INCOMES.forEach(data => addRow(incomeTbody, CONSTANTS.INCOME_CATEGORIES, 'income', data));
            CONSTANTS.PRESET_EXPENSES.forEach(data => addRow(expenseTbody, CONSTANTS.EXPENSE_CATEGORIES, 'expense', data));
        }

        calculateTotals();
    }

    // --- 前日の残高を計算 ---
    function calculatePrevDayBalance(allData, targetDateStr) {
        const targetDate = new Date(targetDateStr);
        targetDate.setDate(targetDate.getDate() - 1);
        
        const prevYear = targetDate.getFullYear();
        const prevMonth = String(targetDate.getMonth() + 1).padStart(2, '0');
        const prevDay = String(targetDate.getDate()).padStart(2, '0');
        const prevDateStr = `${prevYear}-${prevMonth}-${prevDay}`;

        const prevData = allData[prevDateStr];
        if (prevData) {
            let inTotal = 0;
            let outTotal = 0;
            if (prevData.incomes) {
                inTotal = prevData.incomes.reduce((sum, item) => sum + (item.amount || 0), 0);
            }
            if (prevData.expenses) {
                outTotal = prevData.expenses.reduce((sum, item) => sum + (item.amount || 0), 0);
            }
            return (prevData.prevBalance || 0) + inTotal - outTotal;
        }

        // 過去データを遡る処理も可能だが、直近前日のみ確認
        return 0;
    }

    // --- 行の追加 ---
    function addRow(tbody, categories, type, data = null) {
        const tr = document.createElement('tr');
        
        // アクション列（削除ボタン）
        const tdAction = document.createElement('td');
        tdAction.className = 'col-action no-print';
        const btnDelete = document.createElement('button');
        btnDelete.className = 'btn-icon btn-remove';
        btnDelete.innerHTML = '<i class="fas fa-trash"></i>';
        btnDelete.title = '削除';
        btnDelete.onclick = () => {
            tr.remove();
            calculateTotals();
            saveData(false);
        };
        tdAction.appendChild(btnDelete);

        // 科目列（自由入力可能なデータリスト式に変更）
        const tdCategory = document.createElement('td');
        const inputCategory = document.createElement('input');
        inputCategory.type = 'text';
        inputCategory.className = 'input-category';
        // HTMLのidに合わせたリストを指定
        if (type === 'income') {
            inputCategory.setAttribute('list', 'income-categories-list');
        } else {
            inputCategory.setAttribute('list', 'expense-categories-list');
        }
        inputCategory.placeholder = '選択or入力';
        if (data && data.category) {
            inputCategory.value = data.category;
        }
        tdCategory.appendChild(inputCategory);

        // 摘要列
        const tdSummary = document.createElement('td');
        const inputSummary = document.createElement('input');
        inputSummary.type = 'text';
        inputSummary.className = 'input-summary';
        if (data && data.summary) {
            inputSummary.value = data.summary;
        }
        tdSummary.appendChild(inputSummary);

        // 金額列
        const tdAmount = document.createElement('td');
        const inputAmount = document.createElement('input');
        inputAmount.type = 'text';
        inputAmount.className = 'input-amount currency-input';
        inputAmount.placeholder = '0';
        if (data && data.amount) {
            inputAmount.value = data.amount.toLocaleString();
        }
        tdAmount.appendChild(inputAmount);

        tr.appendChild(tdAction);
        tr.appendChild(tdCategory);
        tr.appendChild(tdSummary);
        tr.appendChild(tdAmount);

        tbody.appendChild(tr);
    }

    // --- 数値フォーマット ---
    function formatCurrencyInput(input) {
        let val = input.value.replace(/[^\d]/g, '');
        if (val === '') val = '';
        else val = parseInt(val, 10).toLocaleString();
        input.value = val;
    }

    function getNumberFromFormatted(str) {
        if (!str) return 0;
        const num = parseInt(str.toString().replace(/[^\d-]/g, ''), 10);
        return isNaN(num) ? 0 : num;
    }

    // --- 合計計算 ---
    function calculateTotals() {
        const prevBalance = getNumberFromFormatted(prevBalanceInput.value);
        
        let incomeTotal = 0;
        const incomeAmounts = incomeTbody.querySelectorAll('.input-amount');
        incomeAmounts.forEach(input => {
            incomeTotal += getNumberFromFormatted(input.value);
        });

        let expenseTotal = 0;
        const expenseAmounts = expenseTbody.querySelectorAll('.input-amount');
        expenseAmounts.forEach(input => {
            expenseTotal += getNumberFromFormatted(input.value);
        });

        const todayBalance = prevBalance + incomeTotal - expenseTotal;

        // UI更新
        totalIncomeEl.textContent = incomeTotal.toLocaleString();
        totalExpenseEl.textContent = expenseTotal.toLocaleString();
        todayBalanceEl.textContent = todayBalance.toLocaleString();
        
        incomeFooterTotal.textContent = incomeTotal.toLocaleString();
        expenseFooterTotal.textContent = expenseTotal.toLocaleString();
        todayFooterBalance.textContent = todayBalance.toLocaleString();
    }

    // --- データの保存 ---
    function saveData(showToast = false) {
        const dateStr = dateSelect.value;
        if (!dateStr) return;

        const allData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        
        const incomes = [];
        incomeTbody.querySelectorAll('tr').forEach(tr => {
            const category = tr.querySelector('.input-category').value;
            const summary = tr.querySelector('.input-summary').value;
            const amount = getNumberFromFormatted(tr.querySelector('.input-amount').value);
            if (category || summary || amount > 0) {
                incomes.push({ category, summary, amount });
            }
        });

        const expenses = [];
        expenseTbody.querySelectorAll('tr').forEach(tr => {
            const category = tr.querySelector('.input-category').value;
            const summary = tr.querySelector('.input-summary').value;
            const amount = getNumberFromFormatted(tr.querySelector('.input-amount').value);
            if (category || summary || amount > 0) {
                expenses.push({ category, summary, amount });
            }
        });

        allData[dateStr] = {
            officeName: officeName.value,
            prevBalance: getNumberFromFormatted(prevBalanceInput.value),
            incomes: incomes,
            expenses: expenses,
            remarks: remarksInput.value
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));

        if (showToast) {
            showToastMessage('データを保存しました');
        }
    }

    function showToastMessage(msg) {
        toastMessage.textContent = msg;
        toastMessage.classList.add('show');
        setTimeout(() => {
            toastMessage.classList.remove('show');
        }, 3000);
    }

    // --- エクセル出力 ---
    function exportToExcel() {
        const wb = XLSX.utils.book_new();
        
        // ヘッダー部
        const aoa = [];
        aoa.push(["", "", "日　計　表", "", ""]);
        aoa.push([]);
        aoa.push([getWarekiString(dateSelect.value), "", "", "", "事業所名: " + officeName.value]);
        aoa.push([]);

        // テーブルタイトル部
        aoa.push(["【 入　金 】", "", "", "【 出　金 】", "", ""]);
        aoa.push(["科　目", "摘　要", "金　額", "科　目", "摘　要", "金　額"]);
        
        // 前日現金残高をエクセル上の最初の行に挿入
        aoa.push(["前日現金残高", "", getNumberFromFormatted(prevBalanceInput.value), "", "", ""]);

        // 入出金データ取得
        const incomes = [];
        incomeTbody.querySelectorAll('tr').forEach(tr => {
            const c = tr.querySelector('.input-category').value;
            const s = tr.querySelector('.input-summary').value;
            const a = getNumberFromFormatted(tr.querySelector('.input-amount').value);
            if (c || s || a > 0) incomes.push([c, s, a || ""]);
        });
        
        const expenses = [];
        expenseTbody.querySelectorAll('tr').forEach(tr => {
            const c = tr.querySelector('.input-category').value;
            const s = tr.querySelector('.input-summary').value;
            const a = getNumberFromFormatted(tr.querySelector('.input-amount').value);
            if (c || s || a > 0) expenses.push([c, s, a || ""]);
        });

        const maxRows = Math.max(incomes.length, expenses.length);
        
        for (let i = 0; i < maxRows; i++) {
            const inRow = incomes[i] || ["", "", ""];
            const outRow = expenses[i] || ["", "", ""];
            aoa.push([...inRow, ...outRow]);
        }

        aoa.push(["入金合計", "", getNumberFromFormatted(totalIncomeEl.textContent), "出金合計", "", getNumberFromFormatted(totalExpenseEl.textContent)]);
        aoa.push(["備　考", remarksInput.value, "", "本日現金残高", "", getNumberFromFormatted(todayBalanceEl.textContent)]);

        const ws = XLSX.utils.aoa_to_sheet(aoa);

        // 列幅設定
        ws['!cols'] = [
            { wch: 15 }, // 入金科目
            { wch: 20 }, // 入金摘要
            { wch: 12 }, // 入金金額
            { wch: 15 }, // 出金科目
            { wch: 20 }, // 出金摘要
            { wch: 12 }  // 出金金額
        ];

        XLSX.utils.book_append_sheet(wb, ws, "日計表");
        
        const filename = `日計表_${dateSelect.value}.xlsx`;
        XLSX.writeFile(wb, filename);
    }

    // --- 月間集計エクセル出力 ---
    function exportMonthToExcel() {
        const dateStr = dateSelect.value;
        if (!dateStr) return;
        
        // yyyy-mm を取得
        const yearMonth = dateStr.substring(0, 7);
        const allData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        
        let monthIncomes = {};
        let monthExpenses = {};
        let totalIncomeMonth = 0;
        let totalExpenseMonth = 0;
        
        // 当月のデータをすべて取得
        const daysInMonth = Array.from({length: 31}, (_, i) => String(i + 1).padStart(2, '0'));
        
        daysInMonth.forEach(day => {
            const dateKey = `${yearMonth}-${day}`;
            const dayData = allData[dateKey];
            if (dayData) {
                if (dayData.incomes) {
                    dayData.incomes.forEach(inc => {
                        const amount = inc.amount || 0;
                        const cat = inc.category || '未分類';
                        if (!monthIncomes[cat]) monthIncomes[cat] = 0;
                        monthIncomes[cat] += amount;
                        totalIncomeMonth += amount;
                    });
                }
                if (dayData.expenses) {
                    dayData.expenses.forEach(exp => {
                        const amount = exp.amount || 0;
                        const cat = exp.category || '未分類';
                        if (!monthExpenses[cat]) monthExpenses[cat] = 0;
                        monthExpenses[cat] += amount;
                        totalExpenseMonth += amount;
                    });
                }
            }
        });

        // SheetJS用のAOA構築
        const wb = XLSX.utils.book_new();
        const aoa = [];
        
        const displayMonth = yearMonth.replace('-', '年') + '月';
        aoa.push(["", "", `${displayMonth} 科目別集計表`, "", ""]);
        aoa.push([]);
        aoa.push(["事業所名: ", officeName.value, "", "", ""]);
        aoa.push([]);
        
        aoa.push(["【 入　金 】", "", "", "【 出　金 】", "", ""]);
        aoa.push(["科　目", "集計金額", "", "科　目", "集計金額"]);
        
        const inCats = Object.keys(monthIncomes);
        const outCats = Object.keys(monthExpenses);
        const maxRows = Math.max(inCats.length, outCats.length);
        
        for (let i = 0; i < maxRows; i++) {
            const inCat = inCats[i] || "";
            const inAmt = inCat ? monthIncomes[inCat] : "";
            
            const outCat = outCats[i] || "";
            const outAmt = outCat ? monthExpenses[outCat] : "";
            
            aoa.push([inCat, inAmt, "", outCat, outAmt]);
        }
        
        aoa.push([]);
        aoa.push(["月間入金合計", totalIncomeMonth, "", "月間出金合計", totalExpenseMonth]);

        const ws = XLSX.utils.aoa_to_sheet(aoa);

        // 列幅設定
        ws['!cols'] = [
            { wch: 20 }, // 入金科目
            { wch: 15 }, // 入金集計
            { wch: 5 },  // スペーサー
            { wch: 20 }, // 出金科目
            { wch: 15 }, // 出金集計
        ];

        XLSX.utils.book_append_sheet(wb, ws, "月間集計");
        
        const filename = `月間集計表_${displayMonth}.xlsx`;
        XLSX.writeFile(wb, filename);
    }

    // --- 引継ぎ用データ（JSON）出力 ---
    function exportDataJson() {
        const allDataString = localStorage.getItem(STORAGE_KEY) || '{}';
        const blob = new Blob([allDataString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `日計表引継ぎデータ_${dateSelect.value}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // --- 引継ぎ用データ（JSON）読込 ---
    function importDataJson(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const parsed = JSON.parse(evt.target.result);
                if (parsed && typeof parsed === 'object') {
                    // 読み込んだデータをLocalStorageにセット
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
                    showToastMessage('データの引継ぎ（復元）が完了しました！');
                    // 現在の画面を更新
                    loadData(dateSelect.value);
                } else {
                    alert('無効なデータファイルです。');
                }
            } catch (err) {
                alert('ファイルの読み込みに失敗しました。正しいJSONファイルか確認してください。');
                console.error(err);
            }
            // 選択状態をリセット
            importJsonFile.value = '';
        };
        reader.readAsText(file);
    }

    // --- チュートリアルガイド（使い方案内） ---
    function startGuide() {
        if (!window.driver || !window.driver.js) {
            console.warn("ガイドライブラリが読み込まれていませんでした。ネットワークを確認してください。");
            return;
        }
        const driver = window.driver.js.driver;
        const driverObj = driver({
            showProgress: true,
            animate: true,
            nextBtnText: '次へ →',
            prevBtnText: '← 戻る',
            doneBtnText: '完了',
            opacity: 0.5,
            steps: [
                { 
                    element: '.header-inputs', 
                    popover: { title: '1. 日付を選びます', description: 'まずはここに入力したい日付を設定します。「前日」「翌日」ボタンで簡単に日を切り替えることもできます。', side: "bottom", align: 'start' }
                },
                { 
                    element: '.tables-container', 
                    popover: { title: '2. 入出金を入力します', description: '左側には入金を、右側には出金を入力します。「科目」を選んで「金額」を打ち込んでください。', side: "top", align: 'start' }
                },
                { 
                    element: '.summary-cards', 
                    popover: { title: '3. 残高の自動計算', description: '入力した金額は自動的に計算され、こちらに「本日の現金残高」として表示されます。1日ごとの残高が一目でわかります。', side: "bottom", align: 'start' }
                },
                { 
                    element: '#btn-save', 
                    popover: { title: '4. データを保存します', description: '入力が終わったら、必ずこの「データを保存」ボタンを押してください。（※金額を打ち込むだけでも自動保存されますが、念のため押すと安心です。）', side: "bottom", align: 'start' }
                },
                { 
                    element: '#btn-export-excel-month', 
                    popover: { title: '5. エクセル出力', description: '月ごとに集計表を出したい時や、日ごとのエクセルを出したい時はここを押すだけでファイルになります。', side: "left", align: 'start' }
                },
                { 
                    element: '.backup-controls', 
                    popover: { title: '6. データの引継ぎ・バックアップ', description: 'パソコンを替えたり、万が一に備えて手元にデータを残しておきたい場合は、この機能をお使いください。', side: "bottom", align: 'start' }
                }
            ]
        });
        driverObj.drive();
    }

    // --- 初期表示時のガイド案内（初回のみ） ---
    function checkFirstTimeUser() {
        if (!localStorage.getItem('nikkei_guide_shown')) {
            setTimeout(() => {
                startGuide();
                localStorage.setItem('nikkei_guide_shown', 'true');
            }, 1000);
        }
    }

    // 初期化実行
    init();
    checkFirstTimeUser();
});
