"""Publish only a fully tested copy. No profile discovery or package manager."""
import datetime, json, re, shutil, zipfile
from pathlib import Path
from stage import ROOT,TEMP,NAME,VERSION,PACKAGE,check,sha,FILES

OUT=ROOT/'output'
def read_json(path):
    return json.loads(path.read_text(encoding='utf8'))

def files(folder):
    for p in sorted(folder.rglob('*')):
        if p.is_file():
            assert not p.is_symlink() and p.resolve().is_relative_to(folder.resolve())
            yield p

def zipped(dst,items):
    table={}
    for file,name in items:
        assert name not in table and not name.startswith('/') and '..' not in Path(name).parts
        table[name]=file
    with zipfile.ZipFile(dst,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for name,file in sorted(table.items()):
            z.write(file,name)
    with zipfile.ZipFile(dst) as z:
        assert z.testzip() is None
        assert sorted(z.namelist())==sorted(table)
        for name,file in table.items():
            assert z.read(name)==file.read_bytes(),name
    print(dst.name,len(table),'members',sha(dst))

def report(meta,watch,preview):
    results='\n'.join('| '+c['label']+' | '+str(c['elapsed'])+' ms |' for c in watch['checkpoints'])
    return f"""# 推一下 {PACKAGE['version']} · 隔离测试报告

**解包回归 {meta['total']} 项全部通过，任务计时另经 6 分 45 秒实测。** 测试使用隔离宿主、合成会话和模拟模型，未操作日常使用的 DSH 窗口。

## 验收对象

- 时间为 {datetime.date.today().isoformat()}，Windows、Node {meta['node']}、DSH {meta['dsh']} 随附组件、Chromium {meta['browser']}。
- 测试包为 `{NAME}`，共 {len(FILES)} 个文件。SHA-256 为 `{meta['sha256']}`。
- [动效预览](预览.html) 使用临时浏览器录制的无声 WebP，{preview['frames']} 帧，{preview['duration_ms']/1000:.3f} 秒。浏览器外层输入框是模拟环境，选择器和处理条来自被测插件。
- 浏览器回归和录屏使用解包版。实时时钟验收使用同一份源构建，逐项核对 6 个实际运行的 JS 文件哈希。

## 验收结果

| 项目 | 通过 | 主要覆盖范围 |
| --- | --- | --- |
| [基础链路](tests/smoke.txt) | 1 | 首次人工请求加四次自动轮，达到测试配置的轮数上限后停止 |
| [客户端加载](tests/loader.test.txt) | 5 | 原生模块加载器、Cordis、配置插槽、选择器回退、团队网关注入、两会话开关、服务撤回与重载 |
| [默认值存储](tests/settings.test.txt) | 8 | 保存及冷启动、存储异常、并发冲突、任务隔离、预选条件、进度与中途插话 |
| [会话与控制](tests/host.test.txt) | 30 | 默认关闭、本人消息、取消和失败、目标工具、用量估算、无进展、暂停恢复、并行会话、版本和权限 |
| [会话重开和补丁](tests/restart.test.txt) | 2 | 只使用临时 JSONL 目录。重新加载后保留目标与档位，插件关闭，未发起调用。DSH 清单和补丁解析通过 |
| [浏览器交互](tests/ui.test.txt) | 27 | 按钮定位、三档动效、提交次数、协作权限及写回、颜色、跨阶段连续计时与复位、双会话、窄屏、暗色与减少动态效果 |
| [连续操作与定位](tests/anchor-stress.txt) | 3 | Max 下连续开关 8 次、另一会话状态隔离、设备像素比 1.25 下的紧凑模式、计时出现和消失时按钮间距不变 |
| [持续与散点](tests/rail.test.txt) | 6 | 直接选档、同档退出、手动轮不被中断、慢拖、按键、减少动态效果与失败不重播 |
| [插件设置页](tests/settings-ui.txt) | 7 | 九项参数、表单校验、会话单独设置和还原、原档恢复、初始值与冲突重读 |
| [桌面主题](tests/corners.txt) | 2 | 实际 DSH 圆角样式下，普通与持续模式圆形控件均采用 round，其他控件保持原始曲率 |
| 合计 | **{meta['total']}** | 失败 0，跳过 0 |

测试时缩短了若干上限，默认发布设置以插件的 `cordis.patch.yml` 为准。测试进程各自创建 Cordis 宿主和本机回环服务，模拟模型直接提供合成的回复、用量、错误或工具调用。浏览器侧使用 DSH 随附的 React、SlotCore、ModelDirectory，通过测试桥接至临时宿主的真实团队服务和模型选择对象。

## 1.1.1 变更验证

- **[Max 散点](preview/22-max-burst.png)** 在选择落定后散开，14 个浅紫色小点形成一圈，约半秒消失。测试采样 60 ms 和 [255 ms](preview/23-max-fade.png) 两帧，比较半径和透明度。只拖动预览、重复选择、提交失败及系统要求减少动态效果时不触发。
- **[持续条](preview/09-persistent.png)** 左、中、右分别直接切 Low、High、Max。退出时先停止后续自动轮，再切换选中的档位。若目标正处于手动轮，允许其正常收尾。
- **[圆钮与轨道](preview/native-shape-1.1.1.png)** 在 1.0.1 复现了 DSH 全局 `superellipse(1.5)` 将 50% 半径画成圆角方形。修复后在同一主题下由 Chromium 计算为 `superellipse(1)`，即圆弧。对照控件仍为宿主曲率。另检查 [持续模式圆钮](preview/native-shape-persistent-1.1.1.png) 和外部强制覆盖样式。
- **[插件页默认设置](preview/25-defaults.png)** 通过 DSH 的 `plugins.bundle.config` 按包名挂载。页面外框为隔离夹具，配置控件使用解包后的实际代码。测试了 [窄屏](preview/27-defaults-compact.png) 和 [深色](preview/26-defaults-dark.png)。独立临时目录中的 DSH 原生存储经关闭和重新打开后恢复全部设置，未发送模型请求。
- **行为边界**。推理强度初始跟随当前档位。仅用户主动保存默认开启后才会为新空白主会话预选 ∞。进度小结是给模型的要求，测试验证了提示和中途插话处理，不保证模型一定按阶段输出。重启后手动恢复、原生权限始终保留。

## 继续验证以前的修复

- 旧版 1.0.0 通过 `ctx.get` 探测到团队服务，但保存时缺少 `remote.agentTeams` 的注入声明。加载测试 35 在原版上复现了同一错误。修复版通过 DSH 自带的 Cordis、Typert、Remote 网关和团队描述符，验证两个会话的开关参数。传输止于本地测试对象。测试 36 覆盖团队服务缺席、延迟挂载、移除和恢复。
- [模型弹窗](preview/03-max.png) 对齐按钮右侧，向上间隔 8 像素。实测多行输入、整栏平移、模型列表、关闭确认、用量面板和 [窄窗口](preview/20-narrow.png)。窗口边缘空间不足时面板向内收，短窗口可以滚动。
- [计时中打开选择器](preview/14-processing-picker.png) 仍以按钮为准。弹窗可能暂时盖住部分输入区或计时文字，收起后即可看到完整时间。计时不因弹窗开合重置。

## 任务计时实测

使用真实经过时间，未加速浏览器时钟。第一个请求保持处理中，经过多次状态订阅续期。到 6 分钟 45 秒仍只有最初一次模拟请求。放行后模型调用原生目标工具完成该轮，处理条消失。下一条手动请求从 0 秒重新开始，完成后再次隐藏。表格记录首次观察到对应秒数时的实际经过时间，包含浏览器采样延迟。

| 处理条显示 | 实际经过 |
| --- | --- |
{results}

[查看 6 分 45 秒截图](preview/21-duration.png) · [查看计时数据](tests/duration.json) · [查看验收汇总](tests/result.json)

## 使用边界

隔离验收未在日常 DSH 窗口点击开关，未验证实际账户、真实收费、真实团队任务效果、第三方扩展组合以及未来版本兼容性。金额按已知用量作参考估算，无法保证请求结束时不超出。重复保护识别重复返回，无法替代具体验收。插件关闭或重启后不会主动接管其他目标。

[阅读使用说明](plugin/README.md)
"""

def publish():
    stage=read_json(TEMP/'stage.json')
    assert re.fullmatch(r'release-[a-z0-9_-]+',stage['dir'])
    base=TEMP/stage['dir']
    archive=base/NAME
    assert base.resolve().is_relative_to(TEMP.resolve()) and stage['archive']==NAME
    assert sha(archive)==stage['sha256']
    check(base/'unpacked')
    logs=base/'tests'
    meta=read_json(logs/'result.json')
    assert meta['sha256']==sha(archive) and meta['total']==91
    assert all(not row['failed'] and not row['skipped'] for row in meta['rows'])
    watch=read_json(TEMP/'duration.json')
    assert watch['hiddenAfterEnd'] and watch['restartedAtZero'] and watch['calls']==6
    assert watch['checkpoints'][-1]['label']=='6分钟 45秒'
    assert 405000<=watch['checkpoints'][-1]['elapsed']<406000
    assert sorted(watch['files'])==sorted(f for f in FILES if f.endswith('.js'))
    for name,digest in watch['files'].items():
        assert sha(base/'unpacked'/name)==digest,name
    preview=read_json(TEMP/'preview.json')
    assert preview['bytes']==(TEMP/'Tuiyixia-preview.webp').stat().st_size
    shots=sorted(TEMP.glob('[0-9][0-9]-*.png'))
    assert len(shots)==27 and [int(f.name[:2]) for f in shots]==list(range(1,28))
    for stem in ['native-shape-','native-shape-persistent-']:
        shot=TEMP/(stem+PACKAGE['version']+'.png')
        assert shot.is_file()
        shots.append(shot)
    OUT.mkdir(exist_ok=True)
    out=OUT/VERSION
    assert OUT.resolve().is_relative_to(ROOT.resolve())
    assert not any((OUT/(VERSION+suffix)).exists() for suffix in ['','.zip','_source.zip'])
    out.mkdir()
    shutil.copytree(base/'unpacked',out/'plugin')
    check(out/'plugin')
    shutil.copy2(archive,out/NAME)
    assert sha(out/NAME)==meta['sha256']
    shutil.copytree(logs,out/'tests')
    for filename in ['duration.json','preview.json']:
        shutil.copy2(TEMP/filename,out/'tests'/filename)
    (out/'preview').mkdir()
    for shot in [*shots,TEMP/'Tuiyixia-preview.webp']:
        shutil.copy2(shot,out/'preview'/shot.name)
    shutil.copy2(ROOT/'scripts/gallery.html',out/'预览.html')
    (out/'隔离测试报告.md').write_text(report(meta,watch,preview),encoding='utf8')
    items=list(files(out))
    checksum=''.join(sha(f)+'  '+f.relative_to(out).as_posix()+'\n' for f in items)
    (out/'SHA256SUMS.txt').write_text(checksum,encoding='utf8',newline='\n')
    for line in checksum.splitlines():
        digest,name=line.split('  ',1)
        assert sha(out/name)==digest
    zipped(OUT/(VERSION+'.zip'),[(p,p.relative_to(OUT).as_posix()) for p in files(out)])
    sources=[ROOT/p for p in ('LICENSE','plugin/LICENSE','README.md','DEVELOPMENT.md','docs/max.png','docs/slider.webp','.gitignore','.gitattributes')]
    for folder in ['plugin','ui','scripts','qa']:
        for file in files(ROOT/folder):
            if file.suffix in {'.py','.css','.js','.html','.mjs','.md','.json','.yml','.svg'} and file.name not in {'check-view.mjs','clock-check.mjs'}:
                sources.append(file)
    zipped(OUT/(VERSION+'_source.zip'),[(p,'Tuiyixia/'+p.relative_to(ROOT).as_posix()) for p in sources])
    print('Published',out,'with',len(items),'verified files plus SHA256SUMS.txt')
if __name__=='__main__':
    publish()
