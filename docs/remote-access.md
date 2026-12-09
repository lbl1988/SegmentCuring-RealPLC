# 大屏远程访问方案（Tailscale）

> 适用场景：大屏服务运行在**直连 PLC 的现场电脑**上，异地电脑 / 手机需要访问大屏，且不希望把服务端口暴露到公网。

## 1. 方案原理

- 大屏是 Blazor Server 应用，监听 `0.0.0.0:8090`，页面通过 WebSocket 每 2 秒推送实时数据。
- Tailscale 基于 WireGuard 组建私有虚拟局域网（tailnet）：现场电脑与远程设备登录**同一账号**后，设备之间点对点加密通信，无需公网 IP、无需路由器端口映射。
- 远程设备通过现场电脑的 Tailscale IP 访问 8090 端口，效果等同于在同一局域网内。

```
远程设备 (手机/电脑)                现场电脑 (连 PLC)
┌──────────────────┐   WireGuard   ┌──────────────────────┐
│ Tailscale 客户端  │ ────────────► │ Tailscale 客户端      │
│ 访问 http://      │   加密点对点   │  127.0.0.1:8090 大屏  │
│ <大屏机IP>:8090   │               │  192.168.0.2 PLC      │
└──────────────────┘               └──────────────────────┘
```

## 2. 前置条件

| 项 | 要求 |
|---|---|
| 现场电脑 | 大屏服务已正常运行（见 [README](../README.md)），Windows 10/11 |
| Tailscale 账号 | 一个（免费版足够；注册：<https://login.tailscale.com/>） |
| 远程设备 | Windows / macOS / iOS / Android 任一 |

## 3. 部署步骤

### 3.1 现场电脑安装并登录 Tailscale

```powershell
winget install -e --id Tailscale.Tailscale
# 或从官网下载安装包：https://tailscale.com/download
```

安装后在开始菜单打开 Tailscale，按提示在浏览器中完成账号登录授权。

### 3.2 获取现场电脑的 Tailscale IP

```powershell
tailscale ip -4
# 输出形如 100.x.y.z，下文记作 <大屏机IP>
```

该 IP 固定在设备级别，重启不变。

### 3.3 放行防火墙入站 8090（管理员 PowerShell）

```powershell
netsh advfirewall firewall add rule name="SegmentCuring-8090" dir=in action=allow protocol=TCP localport=8090 profile=any
```

### 3.4 远程设备安装 Tailscale 并登录

- 下载：<https://tailscale.com/download>（手机在应用商店搜索 Tailscale）
- **必须登录与现场电脑相同的 Tailscale 账号**
- 确认客户端状态为 `Connected`

### 3.5 访问大屏

远程设备浏览器打开：

```
http://<大屏机IP>:8090
```

登录账号 `admin` / `<大屏登录密码>`。

## 4. 验证清单

| 检查项 | 方法 | 预期 |
|---|---|---|
| 设备在线 | 现场电脑执行 `tailscale status` | 列表能看到远程设备且无 `offline` 标记 |
| 端口可达 | 远程设备浏览器打开 `/login` | 返回登录页 |
| 服务健康 | 访问 `http://<大屏机IP>:8090/health` | 返回 JSON，`stale` 为 `false` |
| 实时刷新 | 停留大屏页观察 | 数据每 2 秒更新（WebSocket 正常） |

## 5. 常见问题

| 现象 | 排查 |
|---|---|
| 页面打不开 | ① 两端 Tailscale 是否 `Connected`；② 3.3 防火墙规则是否生效；③ 现场电脑 `netstat -ano | findstr :8090` 确认服务在监听 |
| 手机端时断时续 | iOS 会暂停后台 VPN，使用前确认状态栏 VPN 标志存在，打开 Tailscale App 重连 |
| 约半年后突然连不上 | Tailscale 设备密钥默认 180 天过期。管理后台 <https://login.tailscale.com/admin/machines> 对相关设备执行 **Disable key expiry** |
| 页面能开但数据不刷新 | WebSocket 被中间层断开。本方案为直连不受影响；若改用其它隧道类方案，需验证 `/_blazor` 升级请求返回 `101 Switching Protocols` |

## 6. 安全说明

- 本方案**不暴露公网端口**，仅 tailnet 内设备可达；可进一步在 Tailscale ACL 中限制"仅指定设备可访问 8090"。
- 大屏自身有登录口令保护，请使用强密码，勿沿用示例默认值。
- 不要把 Tailscale 账号凭据、真实 IP、大屏密码写入本仓库或任何代码/配置提交中。
