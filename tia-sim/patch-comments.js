// 给 SimCuring.s7dcl 接口变量(Temp)添加中文注释(经 .s7res MLC 引用),
// 并在程序段 FOR 循环前保留算法说明注释块
const fs = require('fs');
const path = require('path');

const dclFile = path.join(__dirname, 'src', 'SimCuring.s7dcl');
const resFile = path.join(__dirname, 'src', 'SimCuring.s7res');

let text = fs.readFileSync(dclFile, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

// 1) 接口变量注释: { S7_MLC } 属性 + .s7res 多语言文本
// MLC id 必须符合 TIA 约定: MLC_ + 3 位字母数字; 文本内禁用 ": "(会破坏 .s7res YAML)
const vars = [
  ['tick', 'Time', 'MLC_s01', '系统运行毫秒计时(TIME_TCK)'],
  ['sec', 'DInt', 'MLC_s02', '系统运行总秒数(CPU 启动起算)'],
  ['i', 'Int', 'MLC_s03', '循环变量——窑号 0~11, 对应 DB100~DB111'],
  ['pos', 'DInt', 'MLC_s04', '本窑在 12 h 周期内的进度秒数(0~43199)'],
  ['seg', 'Real', 'MLC_s05', '当前阶段进度(0.0~1.0)'],
  ['secReal', 'Real', 'MLC_s06', 'sec 的浮点值, 供 SIN 运算'],
  ['st', 'Int', 'MLC_s07', '当前阶段(0静停 1升温 2恒温 3降温 4完成)'],
  ['elapsedSec', 'DInt', 'MLC_s08', '当前阶段已运行秒数'],
  ['elapsedMin', 'Int', 'MLC_s09', '当前阶段已运行分钟数'],
  ['temp', 'Real', 'MLC_s10', '模拟室内温度 °C'],
  ['hum', 'Real', 'MLC_s11', '模拟室内湿度 %'],
  ['press', 'Real', 'MLC_s12', '模拟蒸汽压力 MPa'],
  ['valvePct', 'Int', 'MLC_s13', '模拟蒸汽阀开度 %'],
  ['heartbeat', 'Int', 'MLC_s14', '模拟心跳计数(0~29999 循环)'],
  ['roundNo', 'Int', 'MLC_s15', '模拟批次轮次(用于结批演示)'],
  ['doorClosed', 'Bool', 'MLC_s16', '模拟窑门关闭信号'],
  ['fanRun', 'Bool', 'MLC_s17', '模拟循环风机运行信号'],
  ['valveOpen', 'Bool', 'MLC_s18', '模拟蒸汽阀开启信号'],
];

const varLines = vars
  .map(([name, type, mlc]) => `        { S7_MLC := "${mlc}" }\n        ${name} : ${type};`)
  .join('\n');
const newVarBlock = `VAR_TEMP\n${varLines}\n    END_VAR`;

// 替换现有 VAR_TEMP ... END_VAR 整段(幂等: 兼容首版纯 // 注释或无注释状态)
const varRegex = /VAR_TEMP[\s\S]*?\n    END_VAR/;
if (!varRegex.test(text)) {
  console.error('VAR_TEMP section not found, abort.');
  process.exit(1);
}
text = text.replace(varRegex, newVarBlock);

fs.writeFileSync(dclFile, '\uFEFF' + text.replace(/\n/g, '\r\n'), 'utf8');

// 2) .s7res: 块标题 + 各接口变量注释文本
const resLines = [
  'MultiLingualTexts:',
  '  - id: MLC_sim',
  '    zh-CN: 养护窑传感器模拟',
  ...vars.flatMap(([, , mlc, txt]) => [`  - id: ${mlc}`, `    zh-CN: ${txt}`]),
].join('\n') + '\n';
fs.writeFileSync(resFile, '\uFEFF' + resLines.replace(/\n/g, '\r\n'), 'utf8');

console.log('patched OK:', dclFile, '+', resFile);
