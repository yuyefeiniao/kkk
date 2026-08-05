# 龙胆护主

一个零依赖、原创的竖屏 Canvas 塔防学习项目。项目保留赵云护送阿斗的历史题材，但不包含任何第三方游戏源码或美术资源。

## 本地运行

```bash
node scripts/serve.js
```

浏览器打开：

```text
http://127.0.0.1:4173
```

也可以使用：

```bash
cmd /c npm run serve
```

## 操作方式

- 点击“开始护送”选择关卡。
- 点击战场圆形营地，再选择弓塔、枪营或军鼓。
- 点击已有防御单位可以升级或出售。
- 点击右下角“龙胆突袭”释放赵云技能。
- 通关后使用功勋在“军帐科技”中升级永久能力。

## 数值调整

编辑 `data` 目录中的 JSON 后执行：

```bash
node scripts/build-config.js
```

## 测试

```bash
node --test
```

## 文档

- `docs/analysis.md`：已确认信息、玩法假设和原创范围。
- `docs/design.md`：完整玩法策划。
- `docs/balance.md`：配置表与平衡说明。
