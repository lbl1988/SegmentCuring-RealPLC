// 快进批次轮次：每窑每 30 分钟切换一轮，各窑错峰 150 s 交替，
// 让看板"当日产量 / 管片追溯 / 平均峰值"在演示期间持续增长。
// 工艺曲线（温度/湿度/阶段）保持原样，仅 DBW24"批次轮次"加速。
// 保持 UTF-8 BOM + CRLF。
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src', 'SimCuring.s7dcl');
let text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const crlf = '\r\n';
const from = '            #roundNo := DINT_TO_INT(#sec / 43200 + 1);'.replace(/\n/g, crlf);
const to = '            #roundNo := DINT_TO_INT((#sec + INT_TO_DINT(#i) * 150) / 1800 + 1);'.replace(/\n/g, crlf);
if (!text.includes(from)) throw new Error('round pattern not found');
text = text.replace(from, to);
fs.writeFileSync(file, '\uFEFF' + text, 'utf8');
console.log('patched round speedup');
