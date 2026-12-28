// Interface texts in English, 中文, Русский and Қазақша.
export const LANGS = [
  ['en', 'English'],
  ['zh', '中文'],
  ['ru', 'Русский'],
  ['kk', 'Қазақша'],
];

const STRINGS = {
  en: {
    appName: 'Family Daily Use',
    bills: 'Bills', stats: 'Stats', budget: 'Budget', me: 'Me', together: 'Together',
    expense: 'Expense', income: 'Income', balance: 'Balance', avgPerDay: 'Avg. per day', total: 'Total',
    addAnother: 'Add another', done: 'Done', delete: 'Delete', cancel: 'Cancel', save: 'Save', edit: 'Edit', add: 'Add',
    note: 'Note', today: 'Today', yesterday: 'Yesterday', image: 'Photo', time: 'Time', date: 'Date',
    allTime: 'All time', thisMonth: 'This month', lastMonth: 'Last month', thisYear: 'This year', lastYear: 'Last year',
    month: 'Month', year: 'Year', custom: 'Custom', from: 'From', to: 'To', range: 'Period',
    search: 'Search', searchHint: 'Date, category, note, tag, amount…', noBills: 'No bills yet', noResults: 'Nothing found',
    found: 'found', showMore: 'Show more', filters: 'Filters', clear: 'Clear', minAmount: 'Min US$', maxAmount: 'Max US$',
    anyCategory: 'Any category', allTypes: 'Income & expense', searchTips: 'Tip: “2026-11”, “Dec 5”, “coffee”, “>100”',
    expenseTrend: 'Expense trend', incomeTrend: 'Income trend', balanceTrend: 'Balance trend',
    distribution: 'Distribution', other: 'Other', exp: 'Exp', inc: 'Inc', bal: 'Bal', vsPrev: 'vs previous',
    whoPaid: 'Who paid', share: 'share', settle: '50/50 split', even: 'Even — nobody owes',
    min: 'Smallest', max: 'Largest', bills_count: 'bills', records: 'records',
    login: 'Login', password: 'Password', confirmPassword: 'Repeat password', signIn: 'Sign in',
    createPassword: 'Create password', firstTime: 'First time here? Create your password',
    haveAccount: 'Already have a password? Sign in', choose: 'Who are you?',
    pwShort: 'Password must be at least 6 characters', pwMismatch: 'Passwords do not match',
    wrongPw: 'Wrong login or password', welcome: 'Welcome',
    signOut: 'Sign out', language: 'Language', changePassword: 'Change password', newPassword: 'New password', passwordChanged: 'Password changed',
    sync: 'Sync', synced: 'Synced', syncNow: 'Sync now', pending: 'waiting to upload',
    offline: 'Offline — saved on this phone, will upload later', localMode: 'Test mode: data stays in this browser', cloudMode: 'Cloud sync is on',
    exportJson: 'Download full backup (JSON)', importData: 'Restore from backup (JSON)',
    importHint: 'Choose seed.json (or a backup), then optionally the receipt photos.',
    chooseJson: 'Choose JSON file', chooseImages: 'Choose receipt photos', importing: 'Importing…', imported: 'Imported',
    excelIO: 'Excel import & export', importExcel: 'Import from Excel', chooseExcel: 'Choose Excel file',
    importExcelHint: 'Use a file exported from this app, edited or not. Rows with an ID update the same bill, rows without an ID are added, and bills that are already there are not added twice. Nothing is ever deleted.',
    xlNew: 'New', xlUpdated: 'Changed', xlSame: 'Already there', xlBad: 'Skipped (unreadable)',
    xlApply: 'Apply', xlDone: 'Done: {a} added, {u} updated', xlNothing: 'Nothing to change — everything is already there.',
    tagName: 'Tag name', deleteConfirm: 'Delete this bill? You can restore it from “Recently deleted”.',
    refreshed: 'Up to date', dupsTitle: 'Similar bills', dupsHint: 'The same money may be recorded twice. Check each pair: keep both, don’t count one, or delete one.', dupsKindSpouse: 'Money for the other one and what it was spent on', dupsKindBoth: 'Both of you recorded the same amount', dupsKindSame: 'Same amount twice on one day', dupsDifferent: 'These are different', dupsExclude: 'Don’t count', dupsNone: 'No similar bills', dupsDeleted: 'Deleted — you can restore it in Recently deleted', recEnd: 'Last date (optional)', recAmounts: 'Amounts by month', recAmountsHint: 'Empty = the usual amount. 0 = skip that time.', recEnded: 'ended', recUntil: 'until {date}', recSkip: 'skip', recNew: 'New', recChange: 'Change', recSaved: 'Recurring bills saved', recCreated: 'Repeats every month. Next time: {date}. Change it in Me → Recurring bills.', freqW: 'Weekly', freqM: 'Monthly', freqY: 'Yearly', recEvery: 'Every month on day {d}. You can change it in Me → Recurring bills.', aiImgBlank: 'This picture came out empty on this phone, so it was not sent. Please take a screenshot of it and add that instead', saved: 'Saved', loginNet: 'No connection or the internet is too slow. Check it and try again.', syncOffline: 'No internet — all saved on this phone', syncWaiting: '{n} to upload', syncSending: 'Uploading {n}…', syncFailed: 'Not uploaded: {n}', syncSlow: 'Weak internet', syncTrying: 'Trying to upload…', retry: 'Try again', savedOffline: 'Saved on this phone — will upload when the internet is back', aiOffline: '📴 No internet. Your message is kept — tap Try again when you are online.', aiTimeout: '🐢 The internet is too slow, the AI did not answer in time. Your message is kept — tap Try again.', aiCancelled: 'Cancelled.', sec: 's', deleted: 'Deleted', enterAmount: 'Enter an amount', pickCategory: 'Pick a category',
    exclude: 'Don’t count in stats', excluded: 'Not counted',
    installHint: 'On iPhone: Safari → Share → Add to Home Screen',
    spent: 'Spent', left: 'Left', of: 'of', setBudget: 'Set budget', editBudget: 'Edit budget', monthlyBudget: 'Monthly budget',
    overBudget: 'Over budget by', canSpendDay: 'You can spend {x} a day', daysLeft: '{n} days left',
    categoryBudgets: 'Category budgets', noBudget: 'No budget yet',
    noBudgetHint: 'Set a monthly limit for the two of you, for each person, or for single categories.',
    budgetFor: 'Budget for', budgetTotal: 'Monthly limit, US$', budgetCatsHint: 'Limits for categories (optional), US$', noLimit: 'No limit',
    settings: 'Settings', recurring: 'Recurring bills', categories: 'Categories', exportTitle: 'Export: Excel, PDF',
    appearance: 'Appearance', security: 'Passcode lock', features: 'Features', syncBackup: 'Sync & backup',
    currency: 'Currency', ratesTitle: 'Exchange rates', ratesUpdated: 'Updated', update: 'Update',
    ratesNote: 'Charts and totals are always in US dollars. Rates update automatically.',
    theme: 'Theme', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark', defaultCurrency: 'Currency for new bills',
    pinOn: 'Passcode is on', pinOff: 'Passcode is off', setPin: 'Set passcode', removePin: 'Turn off passcode',
    enterPin: 'Enter passcode', newPin: 'New 4-digit passcode', repeatPin: 'Repeat passcode', wrongPin: 'Wrong passcode',
    forgotPin: 'Forgot? Sign in with password', pinSet: 'Passcode is set',
    pinHint: 'Asked on this phone when the app opens and after 1 minute in the background.',
    featAI: 'AI assistant ✨', featCalendar: 'Calendar in Bills', featSplit: '“Who paid” and 50/50 in Stats',
    featuresHint: 'Hide what you don’t use. Nothing is deleted.',
    addRecurring: 'New recurring bill', editRecurring: 'Recurring bill', frequency: 'Repeats',
    monthly: 'Every month', weekly: 'Every week', yearly: 'Every year', startDate: 'First date',
    paused: 'Paused', pause: 'Pause', resume: 'Resume', nextOn: 'Next',
    noRecurring: 'Rent, subscriptions, salary… Add them once and they will be added automatically on the date.',
    recurringAdded: 'Recurring bills added', deleteRule: 'Delete this rule? Bills already added stay.',
    addCategory: 'New category', editCategory: 'Edit category', catNameLabel: 'Name', nameEn: 'English', nameZh: '中文',
    nameRu: 'Русский', nameKk: 'Қазақша', icon: 'Icon', color: 'Color', removed: 'Removed', removeCat: 'Remove category',
    removeCatConfirm: 'Remove this category from the list? Old bills keep it, and you can bring it back.',
    resetCats: 'Reset to original list', resetConfirm: 'Restore the original categories? Your own categories will be hidden.',
    catHint: 'Tap a category to rename it or change its icon. Arrows change the order.', restoreCat: 'Bring back',
    editCats: 'Edit', frequent: 'Frequent', budgetAlert: "Budget is running low", monthSummary: "Summary: {m}", moreThanUsual: "More than usual", lessThanUsual: "Less than usual", askAISummary: "Details from AI", aiSummaryPrompt: "Sum up our spending for {m}: totals, the biggest categories, what changed compared with the previous months, and one or two tips.", goals: "Savings goals", goalsHint: "Saving for a trip or something big? Add a goal and put money aside with ＋.", newGoal: "New goal", goalName: "Name", goalNameHint: "e.g. Vacation", goalTarget: "Target amount", goalAdd: "Add to goal", goalAddPrompt: "How much to add to “{name}”, {c}? (use minus to take out)", goalDone: "Goal reached! 🎉", goalLeft: "{x} left", goalNeedName: "Enter a name and the amount", deleteGoal: "Delete this goal?", trips: "Trips & events", tripsHint: "Add a trip with its dates: bills on those days are marked with it, and you see what the whole trip cost.", newTrip: "New trip", tripName: "Name", tripNameHint: "e.g. Japan 2026", tripAutoHint: "New bills on these dates are marked with this trip. You can switch it off in a bill.", tripAddAll: "Add all {n} expenses from these dates", tripAddAllConfirm: "Mark {n} expenses from these dates as “{name}”?", tripEmpty: "No bills yet", tripNeedName: "Enter a name and dates", deleteTrip: "Delete this trip? The bills stay, only the mark is removed.", yoy: "A year ago: {p}", yoySameDays: "The same days: {d}", biggestChanges: "Biggest changes",
    excel: 'Excel', pdf: 'PDF', csv: 'CSV', report: 'Report', byCategory: 'By category', byMember: 'By person',
    transactions: 'Bills', preparing: 'Preparing…', category: 'Category', amount: 'Amount', member: 'Person',
    tagCol: 'Tag', type: 'Type', original: 'Original',
    duplicate: 'Copy', calendar: 'Calendar', list: 'List', trash: 'Recently deleted', restore: 'Restore', trashEmpty: 'Empty',
    on: 'On', off: 'Off',
    data: 'Data', account: 'Account', paidBy: 'Who',
    ai: 'AI', aiTitle: 'AI assistant',
    aiPlaceholder: 'e.g. “coffee $5 and taxi $20 yesterday”, or attach screenshots (10+ at once) or a PDF / Excel / Word statement',
    aiAddShot: 'Screenshot', aiAddPdf: 'PDF, Excel or Word file', aiPreparing: 'Preparing the pictures…', aiPrepPhoto: 'Preparing photo…', aiFileUnreadable: 'Could not read the file', aiLong: '⏳ That took the AI too long. Tap “Try again”, or send fewer screenshots at once.', aiBusy: 'AI is busy right now. Tap “Try again” in a minute.', aiFailed: 'AI could not answer this. Tap “Try again” — it will start clean from your last message.', aiPdfTooBig: 'The file is too big (PDF up to 8 MB, Excel/Word up to 15 MB)', aiTooMany: 'That is a lot of screenshots: send the rest in the next message', aiAsk: 'Ask AI', aiThinking: 'AI is reading…',
    aiSafe: 'AI asks before every change. Nothing is saved, changed or deleted until you tick it and confirm. Deleted bills go to “Recently deleted”, and every AI action can be undone.',
    planHint: 'Plan the month: enter the income you expect, put some aside, and share the rest between categories.', planIncome: 'Expected income', planSavings: 'Put aside (savings)', planAllocated: 'Planned for categories', planFree: 'Not planned yet', planOverBy: 'Planned {x} more than the income', planApply: 'Use this plan', everyMonth: 'Every month', onlyMonth: 'Only {m}', fromLastMonth: 'Last month: {x}', plan: 'Plan', planVsActual: 'Plan vs actual', incomeGot: 'Income received', savedAmt: 'Saved', useCatSum: '= sum of categories', planned: 'planned',
    aiHistory: 'AI history', undo: 'Undo', undone: 'Undone', aiApply: 'Apply selected', aiApplied: 'Applied', aiNoHistory: 'No AI actions yet', aiBigBatch: 'This changes {n} bills. Continue?',
    aiAdd: 'Add selected', aiDup: 'Possible duplicate — already in the ledger?', famTwin: 'Similar amount around then: {what}. If it is the same money, don\'t count it twice.', aiDupWeak: 'Same amount that day: {what}. Untick it if it is the same purchase.', aiDupOf: 'Looks already recorded: {what}. Tick it if this is a different purchase.', aiNotTicked: 'not ticked: {n}', aiNone: 'Nothing to add',
    aiLocal: 'AI works when cloud sync is on.', aiAdded: 'Added',
  },
  zh: {
    appName: '家庭日常账本',
    bills: '账单', stats: '统计', budget: '预算', me: '我的', together: '一起',
    expense: '支出', income: '收入', balance: '结余', avgPerDay: '日均', total: '合计',
    addAnother: '再记一笔', done: '完成', delete: '删除', cancel: '取消', save: '保存', edit: '编辑', add: '添加',
    note: '备注', today: '今天', yesterday: '昨天', image: '图片', time: '时间', date: '日期',
    allTime: '全部', thisMonth: '本月', lastMonth: '上月', thisYear: '今年', lastYear: '去年',
    month: '月', year: '年', custom: '自定义', from: '从', to: '到', range: '时间范围',
    search: '搜索', searchHint: '日期、类别、备注、标签、金额…', noBills: '暂无账单', noResults: '没有找到',
    found: '条结果', showMore: '显示更多', filters: '筛选', clear: '清除', minAmount: '最低 US$', maxAmount: '最高 US$',
    anyCategory: '全部类别', allTypes: '收入和支出', searchTips: '例如：“2026-11”、“12月5日”、“咖啡”、“>100”',
    expenseTrend: '支出趋势', incomeTrend: '收入趋势', balanceTrend: '结余趋势',
    distribution: '分布', other: '其他', exp: '支出', inc: '收入', bal: '结余', vsPrev: '较上期',
    whoPaid: '谁付的钱', share: '占比', settle: 'AA 结算', even: '持平，无需转账',
    min: '最小', max: '最大', bills_count: '笔', records: '条记录',
    login: '账号', password: '密码', confirmPassword: '再次输入密码', signIn: '登录',
    createPassword: '创建密码', firstTime: '第一次使用？创建密码', haveAccount: '已有密码？登录', choose: '你是谁？',
    pwShort: '密码至少 6 位', pwMismatch: '两次密码不一致', wrongPw: '账号或密码错误', welcome: '欢迎',
    signOut: '退出登录', language: '语言', changePassword: '修改密码', newPassword: '新密码', passwordChanged: '密码已修改',
    sync: '同步', synced: '已同步', syncNow: '立即同步', pending: '等待上传',
    offline: '离线 — 已保存在手机上，稍后上传', localMode: '测试模式：数据只保存在此浏览器', cloudMode: '云同步已开启',
    exportJson: '下载完整备份 (JSON)', importData: '从备份恢复 (JSON)', importHint: '选择 seed.json（或备份），然后可选择票据照片。',
    chooseJson: '选择 JSON 文件', chooseImages: '选择票据照片', importing: '正在导入…', imported: '已导入',
    excelIO: 'Excel 导入和导出', importExcel: '从 Excel 导入', chooseExcel: '选择 Excel 文件',
    importExcelHint: '使用从本应用导出的文件（可以修改）。有 ID 的行会更新同一笔账单，没有 ID 的行会新增，已有的账单不会重复添加。不会删除任何数据。',
    xlNew: '新增', xlUpdated: '有修改', xlSame: '已存在', xlBad: '跳过（无法读取）',
    xlApply: '应用', xlDone: '完成：新增 {a}，更新 {u}', xlNothing: '没有需要修改的内容 — 都已存在。',
    tagName: '标签名称', deleteConfirm: '删除这笔账单？可以在“最近删除”中恢复。',
    refreshed: '已更新', dupsTitle: '相似记录', dupsHint: '同一笔钱可能被记了两次。请逐对检查：都保留、其中一条不计入，或删除一条。', dupsKindSpouse: '给对方的钱和用这笔钱买的东西', dupsKindBoth: '你们俩都记了相同金额', dupsKindSame: '同一天记了两次相同金额', dupsDifferent: '这是两笔不同的', dupsExclude: '不计入', dupsNone: '没有相似记录', dupsDeleted: '已删除，可在「最近删除」中恢复', recEnd: '结束日期（可选）', recAmounts: '每月金额', recAmountsHint: '留空 = 平常金额。0 = 跳过这一次。', recEnded: '已结束', recUntil: '到 {date}', recSkip: '跳过', recNew: '新建', recChange: '修改', recSaved: '周期账单已保存', recCreated: '每月重复。下一次：{date}。可在「我 → 周期账单」修改。', freqW: '每周', freqM: '每月', freqY: '每年', recEvery: '每月{d}日重复，可在「我 → 周期账单」修改。', aiImgBlank: '这张图片在手机上读出来是空白的，没有发送。请对它截个屏，再添加截图', saved: '已保存', loginNet: '没有网络或网络太慢，请检查后重试。', syncOffline: '无网络 — 全部已保存在手机上', syncWaiting: '{n} 条待上传', syncSending: '正在上传 {n}…', syncFailed: '未上传：{n}', syncSlow: '网络较弱', syncTrying: '正在尝试上传…', retry: '重试', savedOffline: '已保存在手机上 — 有网络时自动上传', aiOffline: '📴 没有网络。消息已保留，联网后点「重试」。', aiTimeout: '🐢 网络太慢，AI 没能及时回答。消息已保留，点「重试」。', aiCancelled: '已取消。', sec: '秒', deleted: '已删除', enterAmount: '请输入金额', pickCategory: '请选择类别',
    exclude: '不计入统计', excluded: '不计入',
    installHint: 'iPhone：Safari → 分享 → 添加到主屏幕',
    spent: '已花', left: '剩余', of: '/', setBudget: '设置预算', editBudget: '编辑预算', monthlyBudget: '每月预算',
    overBudget: '超出预算', canSpendDay: '每天还可以花 {x}', daysLeft: '还剩 {n} 天',
    categoryBudgets: '分类预算', noBudget: '还没有预算', noBudgetHint: '可以为两个人一起、每个人或单个类别设置每月上限。',
    budgetFor: '预算对象', budgetTotal: '每月上限 US$', budgetCatsHint: '类别上限（可选）US$', noLimit: '不限',
    settings: '设置', recurring: '周期账单', categories: '类别', exportTitle: '导出：Excel、PDF',
    appearance: '外观', security: '密码锁', features: '功能', syncBackup: '同步与备份',
    currency: '货币', ratesTitle: '汇率', ratesUpdated: '更新于', update: '更新', ratesNote: '图表和合计始终以美元计算，汇率自动更新。',
    theme: '主题', themeAuto: '自动', themeLight: '浅色', themeDark: '深色', defaultCurrency: '新账单默认货币',
    pinOn: '密码锁已开启', pinOff: '密码锁已关闭', setPin: '设置密码锁', removePin: '关闭密码锁',
    enterPin: '输入密码', newPin: '新的 4 位密码', repeatPin: '再次输入', wrongPin: '密码错误',
    forgotPin: '忘记了？用账号密码登录', pinSet: '密码锁已设置', pinHint: '在这部手机上打开应用时以及后台超过 1 分钟后需要输入。',
    featAI: 'AI 助手 ✨', featCalendar: '账单日历', featSplit: '统计中的“谁付的钱”和 AA',
    featuresHint: '隐藏不用的功能，不会删除任何数据。',
    addRecurring: '新周期账单', editRecurring: '周期账单', frequency: '重复', monthly: '每月', weekly: '每周', yearly: '每年',
    startDate: '首次日期', paused: '已暂停', pause: '暂停', resume: '继续', nextOn: '下次',
    noRecurring: '房租、订阅、工资… 添加一次，到日期会自动记账。', recurringAdded: '已自动添加周期账单',
    deleteRule: '删除这个规则？已记的账单会保留。',
    addCategory: '新类别', editCategory: '编辑类别', catNameLabel: '名称', nameEn: 'English', nameZh: '中文', nameRu: 'Русский', nameKk: 'Қазақша',
    icon: '图标', color: '颜色', removed: '已删除', removeCat: '删除类别',
    removeCatConfirm: '从列表中删除这个类别？旧账单会保留它，之后也可以恢复。',
    resetCats: '恢复默认类别', resetConfirm: '恢复原来的类别？你添加的类别会被隐藏。',
    catHint: '点击类别可以重命名或更换图标，箭头可以调整顺序。', restoreCat: '恢复', editCats: '编辑', frequent: '常用', budgetAlert: "预算快用完了", monthSummary: "{m}总结", moreThanUsual: "比平时多", lessThanUsual: "比平时少", askAISummary: "让 AI 详细分析", aiSummaryPrompt: "总结一下我们{m}的开支：总额、最大的类别、和前几个月相比的变化，再给一两个建议。", goals: "储蓄目标", goalsHint: "为旅行或大件存钱？添加目标，用 ＋ 存入。", newGoal: "新目标", goalName: "名称", goalNameHint: "例如：度假", goalTarget: "目标金额", goalAdd: "存入", goalAddPrompt: "给“{name}”存入多少（{c}）？（负数表示取出）", goalDone: "目标达成！🎉", goalLeft: "还差 {x}", goalNeedName: "请输入名称和金额", deleteGoal: "删除这个目标？", trips: "旅行和活动", tripsHint: "添加旅行和日期：这些日子的账单会被标记，可以看到整趟旅行花了多少。", newTrip: "新旅行", tripName: "名称", tripNameHint: "例如：日本 2026", tripAutoHint: "这些日期的新账单会自动标记为这次旅行，也可以在账单里关掉。", tripAddAll: "加入这些日期的 {n} 笔支出", tripAddAllConfirm: "把这些日期的 {n} 笔支出标记为“{name}”？", tripEmpty: "还没有账单", tripNeedName: "请输入名称和日期", deleteTrip: "删除这次旅行？账单会保留，只去掉标记。", yoy: "去年同期：{p}", yoySameDays: "相同日期：{d}", biggestChanges: "变化最大",
    excel: 'Excel', pdf: 'PDF', csv: 'CSV', report: '报表', byCategory: '按类别', byMember: '按成员',
    transactions: '账单', preparing: '正在生成…', category: '类别', amount: '金额', member: '成员', tagCol: '标签', type: '类型', original: '原币种',
    duplicate: '复制', calendar: '日历', list: '列表', trash: '最近删除', restore: '恢复', trashEmpty: '空',
    on: '开', off: '关',
    data: '数据', account: '账户', paidBy: '谁',
    ai: 'AI', aiTitle: 'AI 助手',
    aiPlaceholder: '例如“昨天咖啡 $5、打车 $20”，或添加截图（一次可多张），或 PDF / Excel / Word 账单',
    aiAddShot: '截图', aiAddPdf: 'PDF、Excel 或 Word 文件', aiPreparing: '正在准备图片…', aiPrepPhoto: '正在准备图片…', aiFileUnreadable: '无法读取文件', aiLong: '⏳ AI 处理太久了。点“重试”，或一次少发几张截图。', aiBusy: 'AI 正忙，请稍后点“重试”。', aiFailed: 'AI 这次没能回答。点“重试”，会从你的最后一条消息重新开始。', aiPdfTooBig: '文件太大（PDF 最多 8 MB，Excel/Word 最多 15 MB）', aiTooMany: '一次截图太多，请分两次发送', aiAsk: '问 AI', aiThinking: 'AI 正在识别…',
    aiSafe: 'AI 每次修改前都会询问。只有勾选并确认后才会保存、修改或删除。删除的账单会进入“最近删除”，AI 的每个操作都可以撤销。',
    planHint: '规划本月：填写预计收入，留出存款，再把剩下的分配到各个类别。', planIncome: '预计收入', planSavings: '存起来（储蓄）', planAllocated: '已分配到类别', planFree: '尚未分配', planOverBy: '分配超出收入 {x}', planApply: '适用于', everyMonth: '每个月', onlyMonth: '仅 {m}', fromLastMonth: '上个月：{x}', plan: '计划', planVsActual: '计划与实际', incomeGot: '已收到收入', savedAmt: '已存下', useCatSum: '= 类别合计', planned: '计划',
    aiHistory: 'AI 操作记录', undo: '撤销', undone: '已撤销', aiApply: '应用所选', aiApplied: '已应用', aiNoHistory: '还没有 AI 操作', aiBigBatch: '这会修改 {n} 笔账单。继续吗？',
    aiAdd: '添加所选', aiDup: '可能重复 — 账本里已有？', famTwin: '相近日期有相似金额：{what}。如果是同一笔钱，请不要重复记录。', aiDupWeak: '当天有相同金额：{what}。如果是同一笔，请取消勾选。', aiDupOf: '似乎已记录：{what}。如果是另一笔，请勾选。', aiNotTicked: '未勾选：{n}', aiNone: '没有可添加的', aiLocal: '开启云同步后可使用 AI。', aiAdded: '已添加',
  },
  ru: {
    appName: 'Семейный бюджет',
    bills: 'Записи', stats: 'Статистика', budget: 'Бюджет', me: 'Я', together: 'Вместе',
    expense: 'Расход', income: 'Доход', balance: 'Баланс', avgPerDay: 'В среднем в день', total: 'Итого',
    addAnother: 'Ещё одну', done: 'Готово', delete: 'Удалить', cancel: 'Отмена', save: 'Сохранить', edit: 'Изменить', add: 'Добавить',
    note: 'Заметка', today: 'Сегодня', yesterday: 'Вчера', image: 'Фото', time: 'Время', date: 'Дата',
    allTime: 'Всё время', thisMonth: 'Этот месяц', lastMonth: 'Прошлый месяц', thisYear: 'Этот год', lastYear: 'Прошлый год',
    month: 'Месяц', year: 'Год', custom: 'Период', from: 'С', to: 'По', range: 'Период',
    search: 'Поиск', searchHint: 'Дата, категория, заметка, тег, сумма…', noBills: 'Записей пока нет', noResults: 'Ничего не найдено',
    found: 'найдено', showMore: 'Показать ещё', filters: 'Фильтры', clear: 'Сбросить', minAmount: 'От US$', maxAmount: 'До US$',
    anyCategory: 'Все категории', allTypes: 'Доходы и расходы', searchTips: 'Например: «2026-11», «5 декабря», «кофе», «>100»',
    expenseTrend: 'Расходы', incomeTrend: 'Доходы', balanceTrend: 'Баланс',
    distribution: 'по категориям', other: 'Другое', exp: 'Расх.', inc: 'Дох.', bal: 'Бал.', vsPrev: 'к прошлому периоду',
    whoPaid: 'Кто платил', share: 'доля', settle: 'Поровну 50/50', even: 'Поровну — никто не должен',
    min: 'Самая маленькая', max: 'Самая большая', bills_count: 'зап.', records: 'записей',
    login: 'Логин', password: 'Пароль', confirmPassword: 'Повторите пароль', signIn: 'Войти',
    createPassword: 'Создать пароль', firstTime: 'Впервые? Создайте пароль', haveAccount: 'Уже есть пароль? Войти', choose: 'Кто вы?',
    pwShort: 'Пароль — минимум 6 символов', pwMismatch: 'Пароли не совпадают', wrongPw: 'Неверный логин или пароль', welcome: 'Привет',
    signOut: 'Выйти', language: 'Язык', changePassword: 'Сменить пароль', newPassword: 'Новый пароль', passwordChanged: 'Пароль изменён',
    sync: 'Синхронизация', synced: 'Синхронизировано', syncNow: 'Синхронизировать', pending: 'ждут отправки',
    offline: 'Нет сети — сохранено на телефоне, отправится позже', localMode: 'Тестовый режим: данные только в этом браузере', cloudMode: 'Облачная синхронизация включена',
    exportJson: 'Скачать полную копию (JSON)', importData: 'Восстановить из копии (JSON)',
    importHint: 'Выберите seed.json (или копию), затем при желании фото чеков.',
    chooseJson: 'Выбрать JSON', chooseImages: 'Выбрать фото чеков', importing: 'Импорт…', imported: 'Импортировано',
    excelIO: 'Импорт и экспорт Excel', importExcel: 'Импорт из Excel', chooseExcel: 'Выбрать файл Excel',
    importExcelHint: 'Используйте файл, выгруженный из приложения (можно с правками). Строки с ID обновляют ту же запись, строки без ID добавляются, а то, что уже есть, не дублируется. Ничего не удаляется.',
    xlNew: 'Новые', xlUpdated: 'Изменённые', xlSame: 'Уже есть', xlBad: 'Пропущены (не читаются)',
    xlApply: 'Применить', xlDone: 'Готово: добавлено {a}, обновлено {u}', xlNothing: 'Нечего менять — всё уже есть.',
    tagName: 'Название тега', deleteConfirm: 'Удалить запись? Её можно вернуть из «Недавно удалённых».',
    refreshed: 'Обновлено', dupsTitle: 'Похожие записи', dupsHint: 'Одни и те же деньги могли записать дважды. Проверьте каждую пару: оставить обе, одну не учитывать или удалить.', dupsKindSpouse: 'Деньги для супруга и то, на что их потратили', dupsKindBoth: 'Вы оба записали одну сумму', dupsKindSame: 'Одна сумма дважды за день', dupsDifferent: 'Это разные записи', dupsExclude: 'Не учитывать', dupsNone: 'Похожих записей нет', dupsDeleted: 'Удалено — можно вернуть в «Недавно удалённых»', recEnd: 'До (необязательно)', recAmounts: 'Суммы по месяцам', recAmountsHint: 'Пусто — обычная сумма. 0 — пропустить этот раз.', recEnded: 'завершён', recUntil: 'до {date}', recSkip: 'пропуск', recNew: 'Новый', recChange: 'Изменить', recSaved: 'Регулярные платежи сохранены', recCreated: 'Повторяется каждый месяц. Следующий раз: {date}. Изменить можно в Я → Регулярные платежи.', freqW: 'Еженедельно', freqM: 'Ежемесячно', freqY: 'Ежегодно', recEvery: 'Каждый месяц, {d}-го числа. Изменить: Я → Регулярные платежи.', aiImgBlank: 'Картинка на этом телефоне прочиталась пустой и не отправлена. Сделайте её скриншот и добавьте его', saved: 'Сохранено', loginNet: 'Нет связи или интернет слишком медленный. Проверьте и попробуйте ещё раз.', syncOffline: 'Нет интернета — всё сохранено на телефоне', syncWaiting: 'ждут отправки: {n}', syncSending: 'Отправка {n}…', syncFailed: 'Не отправлено: {n}', syncSlow: 'Слабый интернет', syncTrying: 'Пробую отправить…', retry: 'Повторить', savedOffline: 'Сохранено на телефоне — отправится, когда появится интернет', aiOffline: '📴 Нет интернета. Сообщение сохранено — нажмите «Повторить», когда появится сеть.', aiTimeout: '🐢 Интернет слишком медленный, ИИ не успел ответить. Сообщение сохранено — нажмите «Повторить».', aiCancelled: 'Отменено.', sec: 'с', deleted: 'Удалено', enterAmount: 'Введите сумму', pickCategory: 'Выберите категорию',
    exclude: 'Не учитывать в статистике', excluded: 'Не учитывается',
    installHint: 'На iPhone: Safari → Поделиться → На экран «Домой»',
    spent: 'Потрачено', left: 'Осталось', of: 'из', setBudget: 'Задать бюджет', editBudget: 'Изменить бюджет', monthlyBudget: 'Бюджет на месяц',
    overBudget: 'Перерасход', canSpendDay: 'Можно тратить {x} в день', daysLeft: 'осталось дней: {n}',
    categoryBudgets: 'Бюджет по категориям', noBudget: 'Бюджет не задан',
    noBudgetHint: 'Задайте лимит на месяц для вас двоих, для каждого или для отдельных категорий.',
    budgetFor: 'Бюджет для', budgetTotal: 'Лимит на месяц, US$', budgetCatsHint: 'Лимиты по категориям (необязательно), US$', noLimit: 'Без лимита',
    settings: 'Настройки', recurring: 'Регулярные платежи', categories: 'Категории', exportTitle: 'Экспорт: Excel, PDF',
    appearance: 'Оформление', security: 'Код-пароль', features: 'Функции', syncBackup: 'Синхронизация и копии',
    currency: 'Валюта', ratesTitle: 'Курсы валют', ratesUpdated: 'Обновлено', update: 'Обновить',
    ratesNote: 'Графики и итоги всегда в долларах США. Курсы обновляются сами.',
    theme: 'Тема', themeAuto: 'Авто', themeLight: 'Светлая', themeDark: 'Тёмная', defaultCurrency: 'Валюта новых записей',
    pinOn: 'Код-пароль включён', pinOff: 'Код-пароль выключен', setPin: 'Задать код-пароль', removePin: 'Выключить код-пароль',
    enterPin: 'Введите код', newPin: 'Новый код из 4 цифр', repeatPin: 'Повторите код', wrongPin: 'Неверный код',
    forgotPin: 'Забыли? Войти по паролю', pinSet: 'Код-пароль задан',
    pinHint: 'Спрашивается на этом телефоне при открытии и после минуты в фоне.',
    featAI: 'ИИ-помощник ✨', featCalendar: 'Календарь в записях', featSplit: '«Кто платил» и 50/50 в статистике',
    featuresHint: 'Скройте то, чем не пользуетесь. Данные не удаляются.',
    addRecurring: 'Новый регулярный платёж', editRecurring: 'Регулярный платёж', frequency: 'Повтор',
    monthly: 'Каждый месяц', weekly: 'Каждую неделю', yearly: 'Каждый год', startDate: 'Первая дата',
    paused: 'На паузе', pause: 'Пауза', resume: 'Продолжить', nextOn: 'Следующий',
    noRecurring: 'Аренда, подписки, зарплата… Добавьте один раз — в нужный день запись появится сама.',
    recurringAdded: 'Добавлены регулярные платежи', deleteRule: 'Удалить это правило? Уже добавленные записи останутся.',
    addCategory: 'Новая категория', editCategory: 'Категория', catNameLabel: 'Название', nameEn: 'English', nameZh: '中文',
    nameRu: 'Русский', nameKk: 'Қазақша', icon: 'Иконка', color: 'Цвет', removed: 'Удалённые', removeCat: 'Удалить категорию',
    removeCatConfirm: 'Убрать категорию из списка? Старые записи сохранят её, и её можно вернуть.',
    resetCats: 'Вернуть исходный список', resetConfirm: 'Вернуть исходные категории? Ваши новые категории будут скрыты.',
    catHint: 'Нажмите на категорию, чтобы переименовать или сменить иконку. Стрелки меняют порядок.', restoreCat: 'Вернуть',
    editCats: 'Изменить', frequent: 'Частые', budgetAlert: "Бюджет на исходе", monthSummary: "Итоги: {m}", moreThanUsual: "Больше обычного", lessThanUsual: "Меньше обычного", askAISummary: "Подробнее с AI", aiSummaryPrompt: "Подведи итоги наших трат за {m}: суммы, самые большие категории, что изменилось по сравнению с прошлыми месяцами, и один-два совета.", goals: "Цели накоплений", goalsHint: "Копите на отпуск или крупную покупку? Добавьте цель и откладывайте кнопкой ＋.", newGoal: "Новая цель", goalName: "Название", goalNameHint: "например, Отпуск", goalTarget: "Сколько нужно", goalAdd: "Отложить", goalAddPrompt: "Сколько отложить на «{name}», {c}? (с минусом — забрать)", goalDone: "Цель достигнута! 🎉", goalLeft: "Осталось {x}", goalNeedName: "Введите название и сумму", deleteGoal: "Удалить эту цель?", trips: "Поездки и события", tripsHint: "Добавьте поездку с датами: траты в эти дни отмечаются ею, и видно, во сколько обошлась вся поездка.", newTrip: "Новая поездка", tripName: "Название", tripNameHint: "например, Япония 2026", tripAutoHint: "Новые траты в эти даты отмечаются этой поездкой. В трате это можно выключить.", tripAddAll: "Добавить все {n} трат за эти даты", tripAddAllConfirm: "Отметить {n} трат за эти даты как «{name}»?", tripEmpty: "Пока нет трат", tripNeedName: "Введите название и даты", deleteTrip: "Удалить поездку? Траты останутся, уберётся только отметка.", yoy: "Год назад: {p}", yoySameDays: "Те же дни: {d}", biggestChanges: "Самые большие изменения",
    excel: 'Excel', pdf: 'PDF', csv: 'CSV', report: 'Отчёт', byCategory: 'По категориям', byMember: 'По людям',
    transactions: 'Записи', preparing: 'Готовлю…', category: 'Категория', amount: 'Сумма', member: 'Кто',
    tagCol: 'Тег', type: 'Тип', original: 'В валюте',
    duplicate: 'Копия', calendar: 'Календарь', list: 'Список', trash: 'Недавно удалённые', restore: 'Вернуть', trashEmpty: 'Пусто',
    on: 'Вкл.', off: 'Выкл.',
    data: 'Данные', account: 'Аккаунт', paidBy: 'Кто',
    ai: 'ИИ', aiTitle: 'ИИ-помощник',
    aiPlaceholder: 'Например: «вчера кофе $5 и такси $20» или добавьте скриншоты (можно 10+ сразу) или выписку PDF / Excel / Word',
    aiAddShot: 'Скриншот', aiAsk: 'Спросить ИИ', aiAddPdf: 'Файл PDF, Excel или Word', aiPreparing: 'Готовлю картинки…', aiPrepPhoto: 'Готовлю фото…', aiFileUnreadable: 'Не удалось прочитать файл', aiLong: '⏳ ИИ слишком долго читал. Нажмите «Повторить» или отправьте меньше скриншотов за раз.', aiBusy: 'ИИ сейчас занят. Нажмите «Повторить» через минуту.', aiFailed: 'ИИ не смог ответить. Нажмите «Повторить» — он начнёт заново с вашего последнего сообщения.', aiPdfTooBig: 'Файл слишком большой (PDF до 8 МБ, Excel/Word до 15 МБ)', aiTooMany: 'Слишком много скриншотов сразу — отправьте в двух сообщениях', aiThinking: 'ИИ читает…',
    aiSafe: 'ИИ спрашивает перед каждым изменением. Ничего не сохраняется, не меняется и не удаляется, пока вы не отметите и не подтвердите. Удалённое попадает в «Недавно удалённые», а любое действие ИИ можно отменить.',
    planHint: 'Спланируйте месяц: укажите ожидаемый доход, сколько отложить, и распределите остальное по категориям.', planIncome: 'Ожидаемый доход', planSavings: 'Отложить (накопления)', planAllocated: 'Распределено по категориям', planFree: 'Ещё не распределено', planOverBy: 'Распределено на {x} больше дохода', planApply: 'План действует', everyMonth: 'Каждый месяц', onlyMonth: 'Только {m}', fromLastMonth: 'В прошлом месяце: {x}', plan: 'План', planVsActual: 'План и факт', incomeGot: 'Получено дохода', savedAmt: 'Отложено', useCatSum: '= сумма категорий', planned: 'план',
    aiHistory: 'История ИИ', undo: 'Отменить', undone: 'Отменено', aiApply: 'Применить выбранное', aiApplied: 'Применено', aiNoHistory: 'ИИ ещё ничего не делал', aiBigBatch: 'Будет изменено записей: {n}. Продолжить?',
    aiAdd: 'Добавить выбранные', aiDup: 'Возможно, дубликат — уже есть в записях?', famTwin: 'Похожая сумма рядом по дате: {what}. Если это те же деньги, не записывайте их дважды.', aiDupWeak: 'В этот день уже есть та же сумма: {what}. Снимите отметку, если это та же покупка.', aiDupOf: 'Похоже, уже записано: {what}. Отметьте, если это другая покупка.', aiNotTicked: 'не отмечено: {n}', aiNone: 'Нечего добавить',
    aiLocal: 'ИИ работает при включённой облачной синхронизации.', aiAdded: 'Добавлено',
  },
  kk: {
    appName: 'Отбасы бюджеті',
    bills: 'Жазбалар', stats: 'Статистика', budget: 'Бюджет', me: 'Мен', together: 'Бірге',
    expense: 'Шығыс', income: 'Кіріс', balance: 'Қалдық', avgPerDay: 'Күніне орташа', total: 'Барлығы',
    addAnother: 'Тағы біреу', done: 'Дайын', delete: 'Жою', cancel: 'Болдырмау', save: 'Сақтау', edit: 'Өзгерту', add: 'Қосу',
    note: 'Ескертпе', today: 'Бүгін', yesterday: 'Кеше', image: 'Фото', time: 'Уақыт', date: 'Күні',
    allTime: 'Барлық уақыт', thisMonth: 'Осы ай', lastMonth: 'Өткен ай', thisYear: 'Осы жыл', lastYear: 'Өткен жыл',
    month: 'Ай', year: 'Жыл', custom: 'Кезең', from: 'Бастап', to: 'Дейін', range: 'Кезең',
    search: 'Іздеу', searchHint: 'Күні, санат, ескертпе, тег, сома…', noBills: 'Әзірге жазба жоқ', noResults: 'Ештеңе табылмады',
    found: 'табылды', showMore: 'Тағы көрсету', filters: 'Сүзгілер', clear: 'Тазарту', minAmount: 'Ең аз US$', maxAmount: 'Ең көп US$',
    anyCategory: 'Барлық санат', allTypes: 'Кіріс пен шығыс', searchTips: 'Мысалы: «2026-11», «5 желтоқсан», «кофе», «>100»',
    expenseTrend: 'Шығыстар', incomeTrend: 'Кірістер', balanceTrend: 'Қалдық',
    distribution: 'санаттар бойынша', other: 'Басқа', exp: 'Шығ.', inc: 'Кір.', bal: 'Қалд.', vsPrev: 'өткен кезеңмен',
    whoPaid: 'Кім төледі', share: 'үлесі', settle: 'Тең бөлу 50/50', even: 'Тең — ешкім қарыз емес',
    min: 'Ең кіші', max: 'Ең үлкен', bills_count: 'жазба', records: 'жазба',
    login: 'Логин', password: 'Құпиясөз', confirmPassword: 'Құпиясөзді қайталаңыз', signIn: 'Кіру',
    createPassword: 'Құпиясөз жасау', firstTime: 'Алғаш рет пе? Құпиясөз жасаңыз', haveAccount: 'Құпиясөз бар ма? Кіру', choose: 'Сіз кімсіз?',
    pwShort: 'Құпиясөз кемінде 6 таңба', pwMismatch: 'Құпиясөздер сәйкес емес', wrongPw: 'Логин не құпиясөз қате', welcome: 'Сәлем',
    signOut: 'Шығу', language: 'Тіл', changePassword: 'Құпиясөзді өзгерту', newPassword: 'Жаңа құпиясөз', passwordChanged: 'Құпиясөз өзгертілді',
    sync: 'Синхрондау', synced: 'Синхрондалды', syncNow: 'Қазір синхрондау', pending: 'жіберуді күтуде',
    offline: 'Желі жоқ — телефонда сақталды, кейін жіберіледі', localMode: 'Сынақ режимі: деректер тек осы браузерде', cloudMode: 'Бұлтпен синхрондау қосулы',
    exportJson: 'Толық көшірмені жүктеу (JSON)', importData: 'Көшірмеден қалпына келтіру (JSON)',
    importHint: 'seed.json (немесе көшірме) таңдаңыз, қаласаңыз чек фотоларын да.',
    chooseJson: 'JSON таңдау', chooseImages: 'Чек фотоларын таңдау', importing: 'Импорт…', imported: 'Импортталды',
    excelIO: 'Excel импорт және экспорт', importExcel: 'Excel-ден импорт', chooseExcel: 'Excel файлын таңдау',
    importExcelHint: 'Қолданбадан жүктелген файлды пайдаланыңыз (өзгертуге болады). ID бар жолдар сол жазбаны жаңартады, ID жоқ жолдар қосылады, бар жазбалар қайталанбайды. Ештеңе жойылмайды.',
    xlNew: 'Жаңа', xlUpdated: 'Өзгерген', xlSame: 'Бұрыннан бар', xlBad: 'Өткізілді (оқылмайды)',
    xlApply: 'Қолдану', xlDone: 'Дайын: {a} қосылды, {u} жаңартылды', xlNothing: 'Өзгертетін ештеңе жоқ — бәрі бар.',
    tagName: 'Тег атауы', deleteConfirm: 'Жазбаны жою керек пе? Оны «Жақында жойылғандардан» қайтаруға болады.',
    refreshed: 'Жаңартылды', dupsTitle: 'Ұқсас жазбалар', dupsHint: 'Бір ақша екі рет жазылуы мүмкін. Әр жұпты тексеріңіз: екеуін де қалдыру, біреуін есептемеу немесе жою.', dupsKindSpouse: 'Жұбайға берілген ақша және оған не алынғаны', dupsKindBoth: 'Екеуіңіз бір соманы жаздыңыз', dupsKindSame: 'Бір күнде бір сома екі рет', dupsDifferent: 'Бұлар әртүрлі', dupsExclude: 'Есептемеу', dupsNone: 'Ұқсас жазбалар жоқ', dupsDeleted: 'Жойылды — «Жуырда жойылғандардан» қайтаруға болады', recEnd: 'Дейін (міндетті емес)', recAmounts: 'Айлар бойынша сома', recAmountsHint: 'Бос — әдеттегі сома. 0 — бұл жолы өткізу.', recEnded: 'аяқталды', recUntil: '{date} дейін', recSkip: 'өткізу', recNew: 'Жаңа', recChange: 'Өзгерту', recSaved: 'Тұрақты төлемдер сақталды', recCreated: 'Ай сайын қайталанады. Келесі жолы: {date}. Мен → Тұрақты төлемдер бөлімінде өзгертуге болады.', freqW: 'Апта сайын', freqM: 'Ай сайын', freqY: 'Жыл сайын', recEvery: 'Ай сайын, {d}-күні. Өзгерту: Мен → Тұрақты төлемдер.', aiImgBlank: 'Сурет бұл телефонда бос болып оқылды, жіберілмеді. Оның скриншотын жасап, соны қосыңыз', saved: 'Сақталды', loginNet: 'Байланыс жоқ немесе интернет тым баяу. Тексеріп, қайталап көріңіз.', syncOffline: 'Интернет жоқ — бәрі телефонда сақталды', syncWaiting: 'жіберуді күтуде: {n}', syncSending: '{n} жіберілуде…', syncFailed: 'Жіберілмеді: {n}', syncSlow: 'Интернет әлсіз', syncTrying: 'Жіберіп көрудемін…', retry: 'Қайталау', savedOffline: 'Телефонда сақталды — интернет болғанда жіберіледі', aiOffline: '📴 Интернет жоқ. Хабарлама сақталды — желі болғанда «Қайталау» басыңыз.', aiTimeout: '🐢 Интернет тым баяу, ЖИ уақытында жауап бермеді. Хабарлама сақталды — «Қайталау» басыңыз.', aiCancelled: 'Тоқтатылды.', sec: 'с', deleted: 'Жойылды', enterAmount: 'Соманы енгізіңіз', pickCategory: 'Санатты таңдаңыз',
    exclude: 'Статистикаға қоспау', excluded: 'Есептелмейді',
    installHint: 'iPhone: Safari → Бөлісу → «Үй» экранына',
    spent: 'Жұмсалды', left: 'Қалды', of: '/', setBudget: 'Бюджет орнату', editBudget: 'Бюджетті өзгерту', monthlyBudget: 'Айлық бюджет',
    overBudget: 'Бюджеттен асты', canSpendDay: 'Күніне {x} жұмсауға болады', daysLeft: '{n} күн қалды',
    categoryBudgets: 'Санаттар бюджеті', noBudget: 'Бюджет орнатылмаған',
    noBudgetHint: 'Екеуіңізге, әрқайсыңызға немесе жеке санаттарға айлық шек қойыңыз.',
    budgetFor: 'Бюджет кімге', budgetTotal: 'Айлық шек, US$', budgetCatsHint: 'Санаттар шегі (міндетті емес), US$', noLimit: 'Шексіз',
    settings: 'Баптаулар', recurring: 'Тұрақты төлемдер', categories: 'Санаттар', exportTitle: 'Экспорт: Excel, PDF',
    appearance: 'Безендіру', security: 'Кіру коды', features: 'Мүмкіндіктер', syncBackup: 'Синхрондау және көшірме',
    currency: 'Валюта', ratesTitle: 'Валюта бағамы', ratesUpdated: 'Жаңартылды', update: 'Жаңарту',
    ratesNote: 'Графиктер мен қорытындылар әрқашан АҚШ долларымен. Бағам өзі жаңарады.',
    theme: 'Тақырып', themeAuto: 'Авто', themeLight: 'Ашық', themeDark: 'Қараңғы', defaultCurrency: 'Жаңа жазбалар валютасы',
    pinOn: 'Кіру коды қосулы', pinOff: 'Кіру коды өшірулі', setPin: 'Кіру кодын орнату', removePin: 'Кіру кодын өшіру',
    enterPin: 'Кодты енгізіңіз', newPin: 'Жаңа 4 таңбалы код', repeatPin: 'Кодты қайталаңыз', wrongPin: 'Код қате',
    forgotPin: 'Ұмыттыңыз ба? Құпиясөзбен кіру', pinSet: 'Кіру коды орнатылды',
    pinHint: 'Осы телефонда қолданба ашылғанда және фонда 1 минуттан кейін сұралады.',
    featAI: 'ЖИ көмекші ✨', featCalendar: 'Жазбалардағы күнтізбе', featSplit: 'Статистикада «Кім төледі» және 50/50',
    featuresHint: 'Пайдаланбайтындарын жасырыңыз. Деректер жойылмайды.',
    addRecurring: 'Жаңа тұрақты төлем', editRecurring: 'Тұрақты төлем', frequency: 'Қайталау',
    monthly: 'Ай сайын', weekly: 'Апта сайын', yearly: 'Жыл сайын', startDate: 'Бірінші күні',
    paused: 'Тоқтатылған', pause: 'Тоқтату', resume: 'Жалғастыру', nextOn: 'Келесі',
    noRecurring: 'Жалдау, жазылымдар, жалақы… Бір рет қосыңыз — күні келгенде жазба өзі қосылады.',
    recurringAdded: 'Тұрақты төлемдер қосылды', deleteRule: 'Бұл ережені жою керек пе? Қосылған жазбалар қалады.',
    addCategory: 'Жаңа санат', editCategory: 'Санат', catNameLabel: 'Атауы', nameEn: 'English', nameZh: '中文',
    nameRu: 'Русский', nameKk: 'Қазақша', icon: 'Белгіше', color: 'Түсі', removed: 'Жойылғандар', removeCat: 'Санатты жою',
    removeCatConfirm: 'Санатты тізімнен алып тастау керек пе? Ескі жазбаларда ол сақталады, кейін қайтаруға болады.',
    resetCats: 'Бастапқы тізімді қайтару', resetConfirm: 'Бастапқы санаттарды қайтару керек пе? Сіз қосқандары жасырылады.',
    catHint: 'Атауын не белгішесін өзгерту үшін санатты басыңыз. Бағыттауыштар ретін өзгертеді.', restoreCat: 'Қайтару',
    editCats: 'Өзгерту', frequent: 'Жиі', budgetAlert: "Бюджет таусылып барады", monthSummary: "Қорытынды: {m}", moreThanUsual: "Әдеттегіден көп", lessThanUsual: "Әдеттегіден аз", askAISummary: "AI-мен толығырақ", aiSummaryPrompt: "{m} айындағы шығындарымызды қорытындыла: сомалар, ең үлкен санаттар, алдыңғы айлармен салыстырғанда не өзгерді және бір-екі кеңес.", goals: "Жинақ мақсаттары", goalsHint: "Демалысқа не үлкен затқа жинап жүрсіз бе? Мақсат қосып, ＋ арқылы салыңыз.", newGoal: "Жаңа мақсат", goalName: "Атауы", goalNameHint: "мысалы, Демалыс", goalTarget: "Қажет сома", goalAdd: "Салу", goalAddPrompt: "«{name}» үшін қанша саласыз, {c}? (минуспен — алу)", goalDone: "Мақсат орындалды! 🎉", goalLeft: "{x} қалды", goalNeedName: "Атауы мен соманы енгізіңіз", deleteGoal: "Бұл мақсатты өшіру керек пе?", trips: "Сапарлар мен оқиғалар", tripsHint: "Сапарды күндерімен қосыңыз: сол күндердегі шығындар белгіленеді, бүкіл сапардың құны көрінеді.", newTrip: "Жаңа сапар", tripName: "Атауы", tripNameHint: "мысалы, Жапония 2026", tripAutoHint: "Осы күндердегі жаңа шығындар осы сапармен белгіленеді. Шығында өшіруге болады.", tripAddAll: "Осы күндердегі {n} шығынды қосу", tripAddAllConfirm: "Осы күндердегі {n} шығынды «{name}» деп белгілеу керек пе?", tripEmpty: "Әзірге шығын жоқ", tripNeedName: "Атауы мен күндерін енгізіңіз", deleteTrip: "Сапарды өшіру керек пе? Шығындар қалады, тек белгі алынады.", yoy: "Бір жыл бұрын: {p}", yoySameDays: "Сол күндер: {d}", biggestChanges: "Ең үлкен өзгерістер",
    excel: 'Excel', pdf: 'PDF', csv: 'CSV', report: 'Есеп', byCategory: 'Санаттар бойынша', byMember: 'Адамдар бойынша',
    transactions: 'Жазбалар', preparing: 'Дайындалуда…', category: 'Санат', amount: 'Сома', member: 'Кім',
    tagCol: 'Тег', type: 'Түрі', original: 'Валютада',
    duplicate: 'Көшірме', calendar: 'Күнтізбе', list: 'Тізім', trash: 'Жақында жойылғандар', restore: 'Қайтару', trashEmpty: 'Бос',
    on: 'Қосулы', off: 'Өшірулі',
    data: 'Деректер', account: 'Аккаунт', paidBy: 'Кім',
    ai: 'ЖИ', aiTitle: 'ЖИ көмекші',
    aiPlaceholder: 'Мысалы: «кеше кофе $5 және такси $20» немесе скриншоттар (бірден 10+) не PDF / Excel / Word үзіндісін қосыңыз',
    aiAddShot: 'Скриншот', aiAsk: 'ЖИ-ден сұрау', aiAddPdf: 'PDF, Excel немесе Word файлы', aiPreparing: 'Суреттерді дайындап жатырмын…', aiPrepPhoto: 'Фото дайындалуда…', aiFileUnreadable: 'Файлды оқу мүмкін болмады', aiLong: '⏳ ЖИ тым ұзақ оқыды. «Қайталау» басыңыз немесе скриншотты азырақ жіберіңіз.', aiBusy: 'ЖИ қазір бос емес. Бір минуттан кейін «Қайталау» басыңыз.', aiFailed: 'ЖИ жауап бере алмады. «Қайталау» басыңыз — соңғы хабарламаңыздан қайта бастайды.', aiPdfTooBig: 'Файл тым үлкен (PDF 8 МБ, Excel/Word 15 МБ дейін)', aiTooMany: 'Скриншот тым көп — екі хабарламамен жіберіңіз', aiThinking: 'ЖИ оқып жатыр…',
    aiSafe: 'ЖИ әр өзгеріс алдында сұрайды. Белгілеп, растамайынша ештеңе сақталмайды, өзгермейді, жойылмайды. Жойылғандар «Жақында жойылғандарға» түседі, ЖИ-дің кез келген әрекетін болдырмауға болады.',
    planHint: 'Айды жоспарлаңыз: күтілетін табысты жазып, жинақты бөліп, қалғанын санаттарға таратыңыз.', planIncome: 'Күтілетін табыс', planSavings: 'Жинаққа салу', planAllocated: 'Санаттарға бөлінді', planFree: 'Әлі бөлінбеген', planOverBy: 'Табыстан {x} артық бөлінді', planApply: 'Жоспар қолданылады', everyMonth: 'Әр ай', onlyMonth: 'Тек {m}', fromLastMonth: 'Өткен айда: {x}', plan: 'Жоспар', planVsActual: 'Жоспар мен нақты', incomeGot: 'Түскен табыс', savedAmt: 'Жиналды', useCatSum: '= санаттар сомасы', planned: 'жоспар',
    aiHistory: 'ЖИ тарихы', undo: 'Болдырмау', undone: 'Болдырылмады', aiApply: 'Таңдалғанды қолдану', aiApplied: 'Қолданылды', aiNoHistory: 'ЖИ әлі ештеңе істемеді', aiBigBatch: '{n} жазба өзгереді. Жалғастыру керек пе?',
    aiAdd: 'Таңдалғандарды қосу', aiDup: 'Қайталануы мүмкін — бұрын жазылған ба?', famTwin: 'Жақын күні ұқсас сома: {what}. Бұл сол ақша болса, екі рет жазбаңыз.', aiDupWeak: 'Сол күні дәл осы сома бар: {what}. Сол сатып алу болса, белгіні алыңыз.', aiDupOf: 'Бұрын жазылған сияқты: {what}. Басқа сатып алу болса, белгілеңіз.', aiNotTicked: 'белгіленбеген: {n}', aiNone: 'Қосатын ештеңе жоқ',
    aiLocal: 'ЖИ бұлтпен синхрондау қосулы кезде жұмыс істейді.', aiAdded: 'Қосылды',
  },
};

const guess = () => {
  const n = (navigator.language || '').toLowerCase();
  return n.startsWith('zh') ? 'zh' : n.startsWith('ru') ? 'ru' : n.startsWith('kk') ? 'kk' : 'en';
};
let lang = STRINGS[localStorage.getItem('fl_lang')] ? localStorage.getItem('fl_lang') : guess();

const HTML_LANG = { en: 'en', zh: 'zh-Hans', ru: 'ru', kk: 'kk' };
export const getLang = () => lang;
export function setLang(l) {
  lang = STRINGS[l] ? l : 'en';
  localStorage.setItem('fl_lang', lang);
  document.documentElement.lang = HTML_LANG[lang];
}
export const t = (k, vars) => {
  let s = STRINGS[lang][k] ?? STRINGS.en[k] ?? k;
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
  return s;
};
export const hasKey = (k) => k in STRINGS.en;
export const missingKeys = () => Object.fromEntries(['zh', 'ru', 'kk'].map((l) => [l, Object.keys(STRINGS.en).filter((k) => !(k in STRINGS[l]))]));
export const catName = (c, l = lang) => c[l] || c.en || c.key;
export const allCatNames = (c) => [c.key, c.en, c.zh, c.ru, c.kk].filter(Boolean).join(' ');

const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  kk: ['Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'],
};
const MONTHS_GEN_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const SHORT = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  kk: ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'],
};
const WD = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  zh: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  kk: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'],
};
// Weekday names for the calendar header, starting on Monday.
export const weekHead = () => [1, 2, 3, 4, 5, 6, 0].map((i) => WD[lang][i].replace('周', ''));

export function monthLabel(ym, l = lang) {
  const [y, m] = ym.split('-').map(Number);
  if (l === 'zh') return `${y}年${m}月`;
  return `${MONTHS[l][m - 1]} ${y}`;
}
export function dayLabel(ymd, l = lang) {
  const [y, m, d] = ymd.split('-').map(Number);
  const wd = WD[l][new Date(y, m - 1, d).getDay()];
  if (l === 'zh') return `${m}月${d}日 ${wd}`;
  if (l === 'ru') return `${d} ${MONTHS_GEN_RU[m - 1]} · ${wd}`;
  if (l === 'kk') return `${d} ${MONTHS.kk[m - 1].toLowerCase()} · ${wd}`;
  return `${SHORT.en[m - 1]} ${d} · ${wd}`;
}
export function shortDate(ymd, l = lang) {
  const [, m, d] = ymd.split('-').map(Number);
  if (l === 'zh') return `${m}月${d}日`;
  if (l === 'en') return `${SHORT.en[m - 1]} ${d}`;
  return `${d} ${SHORT[l][m - 1]}`;
}
export function shortMonth(ym, l = lang) {
  const m = Number(ym.split('-')[1]);
  return l === 'zh' ? `${m}月` : SHORT[l][m - 1];
}
// Every way a date can be written, so search finds it in any language.
export function dateWords(ymd) {
  const m = Number(ymd.slice(5, 7));
  const d = Number(ymd.slice(8, 10));
  return [
    ...['en', 'zh', 'ru', 'kk'].map((l) => `${dayLabel(ymd, l)} ${monthLabel(ymd.slice(0, 7), l)} ${shortDate(ymd, l)}`),
    `${MONTHS.en[m - 1]} ${d}`, `${d} ${MONTHS_GEN_RU[m - 1]}`, `${d}.${String(m).padStart(2, '0')}`, `${m}/${d}`,
  ].join(' ');
}

// "december", "дек", "желтоқсан", "dec" -> 12 (0 when the word is not a month)
export function monthFromWord(w) {
  w = String(w || '').toLowerCase();
  if (w.length < 3) return 0;
  const lists = [MONTHS.en, MONTHS.ru, MONTHS.kk, MONTHS_GEN_RU];
  for (const list of lists) {
    const i = list.findIndex((m) => m.toLowerCase().startsWith(w) || (w.startsWith(m.toLowerCase().slice(0, 3)) && m.toLowerCase().slice(0, 3) === w.slice(0, 3) && w.length <= m.length + 2));
    if (i >= 0) return i + 1;
  }
  return 0;
}
// Pull a day+month out of a search query: "13 декабря", "Dec 13", "12月13日", "13 желтоқсан".
export function parseDayQuery(q) {
  const p2 = (n) => String(n).padStart(2, '0');
  let m = q.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日?/);
  if (m) return { md: `${p2(m[1])}-${p2(m[2])}`, rest: q.replace(m[0], ' ') };
  m = q.match(/(?:^|\s)(\d{1,2})\s+([^\s\d.,]+)/);
  if (m && Number(m[1]) <= 31 && monthFromWord(m[2])) return { md: `${p2(monthFromWord(m[2]))}-${p2(m[1])}`, rest: q.replace(m[0], ' ') };
  m = q.match(/([^\s\d.,]+)\s+(\d{1,2})(?!\d|\.)/);
  if (m && Number(m[2]) <= 31 && monthFromWord(m[1])) return { md: `${p2(monthFromWord(m[1]))}-${p2(m[2])}`, rest: q.replace(m[0], ' ') };
  return { md: null, rest: q };
}
