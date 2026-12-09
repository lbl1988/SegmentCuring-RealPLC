// 调整 SimCuring 轨迹参数，使仿真值落在报警规则阈值以内：
//   恒温目标 55°C（OverTemp 限 = 55+5 = 60），升/降温速率低于 15/10 °C/h，
//   并在每窑周期末尾插入 10 分钟"完成"阶段，让 KPI 产量能累计。
// 写入时保持 UTF-8 BOM + CRLF，供 TIA S7DCL 导入使用。
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src', 'SimCuring.s7dcl');
let text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const crlf = '\r\n';
const apply = (from, to, label) => {
  const f = from.replace(/\n/g, crlf);
  const t = to.replace(/\n/g, crlf);
  if (!text.includes(f)) throw new Error('pattern not found: ' + label);
  text = text.replace(f, t);
};

apply(
  `        // 模拟传感器: 12 窑错峰 3600 s, 周期 12 h (静停120 升温180 恒温240 降温180 min)`,
  `        // 模拟传感器: 12 窑错峰 3600 s, 周期 12 h (静停120 升温180 恒温240 降温170 完成10 min)`,
  'header comment');

apply(
  `                #temp := 25.0 + 35.0 * #seg;
                #hum := 60.0 + 30.0 * #seg;`,
  `                #temp := 25.0 + 30.0 * #seg;
                #hum := 60.0 + 35.0 * #seg;`,
  'heating trajectory');

apply(
  `                #temp := 60.0 + 1.5 * SIN(#secReal / 300.0);`,
  `                #temp := 55.0 + 0.8 * SIN(#secReal / 300.0);`,
  'holding temperature');

apply(
  `            ELSE
                #st := 3;
                #elapsedSec := #pos - 32400;
                #seg := DINT_TO_REAL(#elapsedSec) / 7200.0;
                #temp := 60.0 - 30.0 * #seg;
                #hum := 90.0 - 20.0 * #seg;
                #press := 0.05 * (1.0 - #seg);
                #valvePct := 0;
                #doorClosed := (#seg < 0.95);
                #fanRun := (#seg < 0.5);
                #valveOpen := FALSE;
            END_IF;`,
  `            ELSIF #pos < 42600 THEN
                #st := 3;
                #elapsedSec := #pos - 32400;
                #seg := DINT_TO_REAL(#elapsedSec) / 10800.0;
                #temp := 55.0 - 20.0 * #seg;
                #hum := 90.0 - 20.0 * #seg;
                #press := 0.05 * (1.0 - #seg);
                #valvePct := 0;
                #doorClosed := (#seg < 0.95);
                #fanRun := (#seg < 0.5);
                #valveOpen := FALSE;
            ELSE
                #st := 4;
                #elapsedSec := #pos - 42600;
                #temp := 35.0;
                #hum := 70.0;
                #press := 0.0;
                #valvePct := 0;
                #doorClosed := FALSE;
                #fanRun := FALSE;
                #valveOpen := FALSE;
            END_IF;`,
  'cooling branch + completed stage');

fs.writeFileSync(file, '\uFEFF' + text, 'utf8');
console.log('patched:', file);
