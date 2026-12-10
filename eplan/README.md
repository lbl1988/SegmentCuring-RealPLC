# 管片养护监控系统 电控柜电气原理图

盾构管片养护车间 12 座养护窑的电控柜电气原理图，按 IEC 61082-1 绘制，共 **9 张 A3**，EPLAN Electric P8 2.9 工程。

- **版本**：v1.2（2026-12-10）— 12 窑全部实接（每窑 4AI + 4DI + 3DQ，含阀门开度反馈）
- **PDF 预览**：[`_exports/管片养护监控系统电气原理图_V1.2.pdf`](_exports/管片养护监控系统电气原理图_V1.2.pdf)

## 图纸目录

| 页 | 内容 | 页类型 |
|----|------|--------|
| 01 | 封面（设计依据 / 项目信息） | Graphics |
| 02 | 图纸目录与系统概述 | Graphics |
| 03 | 系统框图与网络拓扑（含 PLC 硬件组态与 I/O 地址表） | Graphics |
| 04 | 柜内配电系统单线图（AC 380/220V 进线） | Single line |
| 05 | 12 窑控制原理图（1# 窑典型回路 + 12 窑通道分配总表 + 模块清单） | Circuit |
| 06 | 循环风机动力回路（2.2 kW × 12） | Circuit |
| 07 | 接地、屏蔽与防雷（EMC） | Circuit |
| 08 | 电控柜 2D 布置图（前视 + 元件表） | Panel layout |
| 09 | 电控柜 3D 轴测布置示意 | Panel layout |

## 关键设计参数

- **养护窑**：12 座，每窑 4AI（温/湿度、压力、阀位反馈）+ 4DI（门开/门关、KM 反馈、热过载）+ 3DQ（循环风机、加湿阀、蒸汽阀）
- **信号制式**：统一 4–20 mA（PT100 均经一体化温度变送器转为两线制 4–20 mA）
- **PLC**：S7-1200 G2（CPU 1214C）+ SB 1231 AI4×2 + SM 1231 AI8×5 + SM 1223 DI16/DQ16×2 + SM 1221 DI8（8 槽全满）
- **I/O 合计**：DI 54 / DQ 42 / AI 48 / **AQ 0**（执行器全为开关量，无调节阀；AQ 为软件预留）
- **阀门**：蒸汽/加湿均为开关型电磁阀，DQ → KA 中间继电器（24 只）→ AC220V 阀线圈
- **风机**：2.2 kW × 12，QF + KM + FR + M 标准动力回路
- **柜体**：800×2000×600，IP54，RAL7035，SITOP 24V/10A + SCALANCE XB008
- **监控**：工控机（IPC），无 HMI 面板

## 打开工程

1. 安装 Git LFS 后克隆：`git lfs install && git clone https://github.com/lbl1988/SegmentCuring-RealPLC`
2. 图纸工程位于仓库的 `eplan/` 子目录，用 **EPLAN Electric P8 2.9 或更高版本** 打开 `管片养护监控系统电气原理图.elk`
3. 注意：`*.elk` 只是指针文件，**必须与 `*.edb` 文件夹同名同目录**（实际数据在 .edb 数据库内），缺一不可
4. 只看图纸不需要 EPLAN，直接打开 `_exports/` 下的 PDF 即可（带书签/链接）

## 提交修改的流程

```bash
git lfs install          # 每台机器只需一次
git add eplan/           # LFS 规则见仓库根目录 .gitattributes，已对 eplan/ 生效
git commit -m "docs(eplan): 更新电气原理图"
git push
```

在 EPLAN 中修改后请先保存在 EPLAN 中（Ctrl+S），确认图纸无误后再提交。

## 说明

- 仓库只跟踪 `eplan/` 下的工程文件（`.elk` + `.edb`，LFS）和 `_exports/` 下的 PDF
- `*.lck` 锁文件已在 `eplan/.gitignore` 中排除
- 暖通/大屏供电回路不在本套图纸范围内
