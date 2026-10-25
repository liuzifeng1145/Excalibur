# 数据源：让温度、风扇、电压真正可用

Excαlibur 的采集是**分层**的：能拿到越靠前的数据源，读数越全、可信度越高；拿不到就自动降级，并且**绝不把过期数据混进实时指标**。

| 优先级 | 数据源 | 读取方式 | 需要什么 |
| --- | --- | --- | --- |
| 1 | AIDA64 Extreme | 共享内存 `AIDA64_SensorValues`（XML 片段）；回退读取 `HKCU\Software\FinalWire\AIDA64\SensorValues` | 开启「外部应用程序 → 启用共享内存」 |
| 2 | HWiNFO64 | 共享内存 `Global\HWiNFO_SENS_SM2`（头驱动解析） | 开启「Sensors → Shared Memory Support」，保持传感器窗口 |
| 3 | Excαlibur Native | WMI + PDH + NVML + 注册表 | 无（始终可用） |

## AIDA64（推荐，字段最全）

1. 打开 AIDA64 Extreme → **文件 → 设置 → 硬件监视 → 外部应用程序**。
2. 勾选 **启用共享内存**。
3. 在同一页的传感器列表里，勾选你关心的项（建议全选：`CPU Clock`、`CPU Utilization`、`CPU Package`、`CC-1-*`、`GPU1*`、`Fan*`、`+12V`、`Package Power` 等）。
4. 保持 AIDA64 在后台运行（可以最小化）。

Excαlibur 会立刻在「数据源」页把 AIDA64 标成 **运行中**，并把 `source: aida64` 写进每个读数。若 AIDA64 被关闭，状态变为 **已过期**，这些值不再参与指标计算。

> 从 AIDA64 8.x 起共享内存默认只导出你勾选的项；勾选越多，传感器页越完整。

## HWiNFO64

1. 打开 HWiNFO64，进入 **Sensors** 窗口。
2. 窗口底部/设置里勾选 **Shared Memory Support**。
3. 让 Sensors 窗口保持打开（可最小化）——关闭窗口后共享内存会消失。

免费版对共享内存有 12 小时限制，到时会自动关闭；重新勾选即可。

## 内置原生引擎（兜底）

不需要任何第三方软件，提供：

* CPU：总占用、每核心占用、当前频率（`Processor Information` 计数器）
* 内存：已用/可用/缓存、容量、类型、速率、插槽
* 显卡：占用、温度、显存、功耗、频率、风扇（NVML，`nvml.dll` 由驱动安装）
* 磁盘：容量、读/写速率
* 网络：上/下行速率、累计流量、网卡明细
* 进程：CPU / 内存 Top 10（2 秒采样）
* 电池：电量、供电状态

**拿不到**：CPU/主板/内存/硬盘温度（Windows 不向用户态暴露 MSR，需要内核驱动）。这正是为什么建议装 AIDA64 或 HWiNFO——它们是这些读数的唯一可靠来源。

## 验证数据源是否真的在工作

```powershell
# 打印数据源状态与传感器数量
.\Excalibur.Agent.exe --selftest

# 输出一份完整 snapshot + tick，检查 metrics.sources
.\Excalibur.Agent.exe --dump
```

`metrics.sources` 会给出每个关键指标的来源，例如：

```json
{"primary":"aida64","cpu.temp":"aida64","gpu.temp":"aida64","cpu.load":"aida64"}
```

没有 AIDA64/HWiNFO 时会是 `"primary":"native"`。

## 没有装 AIDA64/HWiNFO 也能自测解析器

仓库带了合成共享内存夹具，可在任意机器上验证两个解析器：

```powershell
python tools\fixtures.py 60          # 在后台创建两个共享内存块（60 秒）
.\Excalibur.Agent.exe --selftest     # 应看到 aida64 / hwinfo 均为 Live
```

夹具会写入 CPU 温度 61 °C、GPU 热点 62 °C、风扇 1520 RPM 等已知值，`--dump` 的 `metrics` 应与之一致——这就是端到端校验。
