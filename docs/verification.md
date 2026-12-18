# 回归测试

[返回文档目录](README.md) · [查看自动检查配置](../.github/workflows/checks.yml)

测试使用模拟记录和行情响应。请在独立源码副本中执行，不要设置账户凭据或导入日常数据。

## 手机记账与汇率

在仓库根目录运行。自动检查使用 Node.js 22 和 Python 3.11。

```sh
python3 手机记账/test_sync_server_security.py
node 手机记账/voice-ledger-stable/report-periods.test.js
node 手机记账/voice-ledger-stable/voice-entry.test.js
node 手机记账/voice-ledger-stable/detail-voice-search.test.js
node 手机记账/voice-ledger-stable/service-worker.test.js
node tests/longbridge-rates.test.js
node tests/special-ledger.test.js
```

接收器测试使用模拟请求，逐项检查离线清单、旧书签和首页链接。离线脚本检查缓存更新、断网回退和识别资源复用。真实手机上的麦克风、相机、证书信任和离线重开仍需单独验证。

## 只读网关

建议先创建并激活 Python 虚拟环境。下面的测试会在本机回环地址临时监听，使用模拟响应验证接口约定。

```sh
python3 -m pip install -r requirements-longbridge.txt
python3 -m unittest discover -s tests -p 'test_*.py'
```

通过本地检查只能说明示例与接口约定一致。实际行情权限、持仓和在线返回值均未使用个人账户验证。
