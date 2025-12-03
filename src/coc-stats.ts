// ==UserScript==
// @name         COC骰点成功率统计
// @author       Your Name
// @version      1.0.0
// @description  统计COC骰点成功率,支持按log统计
// @timestamp    1733227200
// @license      Apache-2
// @homepageURL  https://github.com/sealdice/javascript
// ==/UserScript==

interface CocRollStats {
  total: number;
  criticalSuccess: number; // 大成功
  extremeSuccess: number;   // 极难成功
  hardSuccess: number;      // 困难成功
  success: number;          // 成功
  failure: number;          // 失败
  fumble: number;           // 大失败
}

interface LogStats {
  [logName: string]: CocRollStats;
}

interface GroupStats {
  [groupId: string]: LogStats;
}

// 创建或获取扩展
let ext = seal.ext.find('coc-stats');
if (!ext) {
  ext = seal.ext.new('coc-stats', 'Your Name', '1.0.0');
  seal.ext.register(ext);
}

// 初始化统计数据
function getStats(): GroupStats {
  const data = ext.storageGet('cocStats');
  if (!data) {
    return {};
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return {};
  }
}

// 保存统计数据
function saveStats(stats: GroupStats) {
  ext.storageSet('cocStats', JSON.stringify(stats));
}

// 获取或创建特定log的统计
function getLogStats(groupId: string, logName: string): CocRollStats {
  const allStats = getStats();
  if (!allStats[groupId]) {
    allStats[groupId] = {};
  }
  if (!allStats[groupId][logName]) {
    allStats[groupId][logName] = {
      total: 0,
      criticalSuccess: 0,
      extremeSuccess: 0,
      hardSuccess: 0,
      success: 0,
      failure: 0,
      fumble: 0
    };
  }
  return allStats[groupId][logName];
}

// 更新统计
function updateStats(groupId: string, logName: string, successRank: number) {
  const allStats = getStats();
  const logStats = getLogStats(groupId, logName);

  logStats.total++;

  switch (successRank) {
    case 4:  // 大成功
      logStats.criticalSuccess++;
      break;
    case 3:  // 极难成功
      logStats.extremeSuccess++;
      break;
    case 2:  // 困难成功
      logStats.hardSuccess++;
      break;
    case 1:  // 成功
      logStats.success++;
      break;
    case -1: // 失败
      logStats.failure++;
      break;
    case -2: // 大失败
      logStats.fumble++;
      break;
  }

  if (!allStats[groupId]) {
    allStats[groupId] = {};
  }
  allStats[groupId][logName] = logStats;
  saveStats(allStats);
}

// 格式化统计输出
function formatStats(stats: CocRollStats): string {
  if (stats.total === 0) {
    return '=== 骰点成功率统计 ===\n总骰点次数: 0\n\n暂无数据';
  }

  const successCount = stats.criticalSuccess + stats.extremeSuccess + stats.hardSuccess + stats.success;
  const failureCount = stats.failure + stats.fumble;
  const successRate = ((successCount / stats.total) * 100).toFixed(2);
  const failureRate = ((failureCount / stats.total) * 100).toFixed(2);

  let result = '=== 骰点成功率统计 ===\n';
  result += `总骰点次数: ${stats.total}\n\n`;
  result += '各结果统计:\n';
  result += '========================\n';
  result += `大成功: ${stats.criticalSuccess}次 (${((stats.criticalSuccess / stats.total) * 100).toFixed(2)}%)\n`;
  result += `成功: ${stats.success}次 (${((stats.success / stats.total) * 100).toFixed(2)}%)\n`;
  result += `困难成功: ${stats.hardSuccess}次 (${((stats.hardSuccess / stats.total) * 100).toFixed(2)}%)\n`;
  result += `极难成功: ${stats.extremeSuccess}次 (${((stats.extremeSuccess / stats.total) * 100).toFixed(2)}%)\n`;
  result += `失败: ${stats.failure}次 (${((stats.failure / stats.total) * 100).toFixed(2)}%)\n`;
  result += `大失败: ${stats.fumble}次 (${((stats.fumble / stats.total) * 100).toFixed(2)}%)\n\n`;
  result += `总体成功率: ${successRate}% (${successCount}/${stats.total})\n`;
  result += `总体失败率: ${failureRate}% (${failureCount}/${stats.total})`;

  return result;
}

// 监听指令,拦截COC检定指令
ext.onCommandReceived = (ctx: seal.MsgContext, _msg: seal.Message, cmdArgs: seal.CmdArgs) => {
  // 只在log开启时记录
  if (!ctx.group.logOn || !ctx.group.logCurName) {
    return;
  }

  const command = cmdArgs.command.toLowerCase();

  // 拦截 ra/rc 等 COC 检定指令
  // ra: 常规检定, rc: 检定（带成功等级）
  if (command === 'ra' || command === 'rc') {
    // 不做任何处理，让原指令正常执行
    // 我们在 onMessageSend 中捕获结果
    return;
  }
};

// 监听消息发送,捕获COC骰点结果
ext.onMessageSend = (ctx: seal.MsgContext, msg: seal.Message) => {
  // 只在log开启时记录
  if (!ctx.group.logOn || !ctx.group.logCurName) {
    return;
  }

  const message = msg.message;
  const groupId = ctx.group.groupId;
  const logName = ctx.group.logCurName;

  // 匹配多种可能的COC骰点结果格式
  // 格式1: "XXX 进行检定: 1d100=50/60 成功"
  // 格式2: "XXX D100=50/60 成功"
  // 格式3: "检定 1d100=50/60 成功"
  const patterns = [
    /检定.*?1[dD]100=(\d+)\/(\d+)\s*(大成功|极难成功|困难成功|成功|失败|大失败)/,
    /[dD]100=(\d+)\/(\d+)\s*(大成功|极难成功|困难成功|成功|失败|大失败)/,
    /1[dD]100=(\d+)\/(\d+)\s*(大成功|极难成功|困难成功|成功|失败|大失败)/
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) {
      const result = match[3];
      let successRank = 0;

      switch (result) {
        case '大成功':
          successRank = 4;
          break;
        case '极难成功':
          successRank = 3;
          break;
        case '困难成功':
          successRank = 2;
          break;
        case '成功':
          successRank = 1;
          break;
        case '失败':
          successRank = -1;
          break;
        case '大失败':
          successRank = -2;
          break;
      }

      updateStats(groupId, logName, successRank);
      break; // 找到一个匹配就停止
    }
  }
};

// 创建查询统计指令
const cmdStats = seal.ext.newCmdItemInfo();
cmdStats.name = 'cocstats';
cmdStats.help = `COC骰点成功率统计
用法:
.cocstats - 查看当前log的统计
.cocstats <log名称> - 查看指定log的统计
.cocstats list - 列出本群所有log的统计
.cocstats clear - 清空当前log的统计
.cocstats clear <log名称> - 清空指定log的统计`;

cmdStats.solve = (ctx: seal.MsgContext, msg: seal.Message, cmdArgs: seal.CmdArgs) => {
  const val = cmdArgs.getArgN(1);
  const groupId = ctx.group.groupId;
  const currentLog = ctx.group.logCurName;
  const allStats = getStats();

  switch (val) {
    case 'help':
    case '': {
      // 显示当前log的统计
      if (!currentLog) {
        seal.replyToSender(ctx, msg, '当前未开启log,无法查看统计。\n使用 .cocstats <log名称> 查看指定log的统计');
        return seal.ext.newCmdExecuteResult(true);
      }

      const stats = getLogStats(groupId, currentLog);
      seal.replyToSender(ctx, msg, `Log: ${currentLog}\n\n${formatStats(stats)}`);
      return seal.ext.newCmdExecuteResult(true);
    }

    case 'list': {
      // 列出所有log
      if (!allStats[groupId] || Object.keys(allStats[groupId]).length === 0) {
        seal.replyToSender(ctx, msg, '本群暂无统计数据');
        return seal.ext.newCmdExecuteResult(true);
      }

      let result = '=== 本群Log统计列表 ===\n';
      for (const logName in allStats[groupId]) {
        const stats = allStats[groupId][logName];
        result += `\n${logName}: 总计${stats.total}次骰点\n`;
      }
      seal.replyToSender(ctx, msg, result);
      return seal.ext.newCmdExecuteResult(true);
    }

    case 'clear': {
      // 清空统计
      const logToClear = cmdArgs.getArgN(2) || currentLog;
      if (!logToClear) {
        seal.replyToSender(ctx, msg, '请指定要清空的log名称');
        return seal.ext.newCmdExecuteResult(true);
      }

      if (allStats[groupId] && allStats[groupId][logToClear]) {
        delete allStats[groupId][logToClear];
        saveStats(allStats);
        seal.replyToSender(ctx, msg, `已清空log "${logToClear}" 的统计数据`);
      } else {
        seal.replyToSender(ctx, msg, `未找到log "${logToClear}" 的统计数据`);
      }
      return seal.ext.newCmdExecuteResult(true);
    }

    default: {
      // 查看指定log的统计
      const logName = val;
      if (!allStats[groupId] || !allStats[groupId][logName]) {
        seal.replyToSender(ctx, msg, `未找到log "${logName}" 的统计数据`);
        return seal.ext.newCmdExecuteResult(true);
      }

      const stats = allStats[groupId][logName];
      seal.replyToSender(ctx, msg, `Log: ${logName}\n\n${formatStats(stats)}`);
      return seal.ext.newCmdExecuteResult(true);
    }
  }
};

// 注册指令
ext.cmdMap['cocstats'] = cmdStats;
ext.cmdMap['骰点统计'] = cmdStats;

export { };
