<p class="tb-version">中文教程 &nbsp; / &nbsp; v1.0.0-r3</p>

# TaxBins 中文入门

TaxBins 以组装好的 FASTA 和已比对的 BAM 为输入，输出每条 contig 的分箱归属和每个非空分箱的 FASTA。第一次使用建议先跑演示，确认安装成功后再准备真实数据。

[获取软件](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3){: .tb-primary } [命令速查](commands.md){: .tb-secondary } [English](index.md){: .tb-textlink }

## 1. 选择安装方式

请在 Bash 中完整复制每个命令块。校验需要本版 `SHA256SUMS.txt` 中的对应记录和匹配的文件。失败时请先处理错误，再继续下一步。

网页公开可读。下载软件和数据库需要私有仓库的读取权限。分析主机可以离线使用，无需登录实验室服务器。运行软件需要 Linux x86-64-v3、glibc 2.38 及以上、Python 3.9 及以上，需安装 Bash、GNU 工具、tar 和 zstd。[核对运行环境](install.md#host-requirements)

### 试跑演示

在 [GitHub 发行页](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) 下载 `TaxBins-1.0.0-r3-demo.zip` 和 `SHA256SUMS.txt`，放入空目录。演示包约 466 MB，建议预留 5 GB 空间。运行以下命令后继续第 2 节。

```bash
grep -Fx '44d1d0211e050a2bde40d5aca9dd43093488467b5c25e05960a1af3c958c5305  TaxBins-1.0.0-r3-demo.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir demo-r3 &&
unzip -q TaxBins-1.0.0-r3-demo.zip -d demo-r3 &&
cd demo-r3/TaxBins
```

### 获取带 GTDB R232 参考库的完整版

以下下载和校验命令适用于联网的 Linux 环境。需要 Python 3.9 及以上、[GitHub CLI](https://cli.github.com/) 和支持硬链接及大文件的文件系统。在空目录运行以下命令。

```bash
gh auth login &&
gh release download v1.0.0-r3 -R fuyucheng514-tech/TaxBins \
  -p get-taxbins.py -p SHA256SUMS.txt &&
grep -Fx 'aeba311644ab88a103439c2c963bd90de732f2de18ff995ec271d00c4489fc08  get-taxbins.py' SHA256SUMS.txt | sha256sum -c - &&
python3 -I get-taxbins.py complete &&
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c -
```

下载工具逐个核对文件，生成 **16.36 GB** 的完整 ZIP。中断后在原目录再次运行 `python3 get-taxbins.py complete`，已校验通过的文件会复用。下载和缓存共需约 35 GB 空间。把 ZIP 和校验文件一起带到分析主机，安装时预留至少 75 GB。如果在同一块盘保留缓存、压缩包和安装目录，建议预留 95 GB，另加样本和结果所需空间。

```bash
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir complete-r3 &&
unzip -q TaxBins-1.0.0-r3-complete.zip -d complete-r3 &&
cd complete-r3/TaxBins
```

### 直接克隆仓库

如果使用联网 Linux 主机，也可以用 Git 和 GitHub CLI 直接克隆。以下命令只获取演示所需的依赖。

```bash
gh auth login &&
gh repo clone fuyucheng514-tech/TaxBins -- --branch v1.0.0-r3 --depth 1 &&
cd TaxBins &&
python3 tools/get-taxbins.py demo --assets-only
```

克隆后处于固定版本的检出状态，Git 可能会提示 `detached HEAD`，可以正常运行。要在第 3 节使用原参考库时，先在同一目录运行 `python3 tools/get-taxbins.py complete --assets-only`。已经解压完整版的用户可直接安装。

## 2. 用包内数据跑通第一次分箱

演示版和完整版都可以运行下面的命令。每次使用新输出目录。

```bash
bash setup.sh --demo &&
./taxbins demo tutorial
```

示例生成 36 条人工 contig 和一个已建索引的 BAM，用 3 个模拟参考基因组做分箱。然后用常规命令再跑一次，核对输出。

```bash
./taxbins validate --check-bam -i tutorial/input/assembly.fa -b tutorial/input/reads.bam &&
./taxbins bin -i tutorial/input/assembly.fa -b tutorial/input/reads.bam \
  --sample demo --db tutorial/demo-index -o result -t 4 &&
cmp tutorial/refined/demo/demo.membership.tsv result/refined/demo/demo.membership.tsv &&
cat result/summary.tsv
```

`cmp` 无输出且退出码为 0 表示两份分配表完全相同。预期汇总如下。

| 样本 | contig 数 | 分箱数 | FASTA 目录 | 分配表 |
|---|---:|---:|---|---|
| demo | 36 | 3 | `refined/demo/bins` | `refined/demo/demo.membership.tsv` |

## 3. 真实数据先选参考库

如果使用原参考库，请先按第 1 节解压完整版，或在克隆的仓库中下载完整依赖。演示 ZIP 只带示例索引。安装程序会校验 78 个压缩分片，还原约 33.2 GB 的参考库。第二条命令会核对全部 45 个索引文件。

```bash
bash setup.sh --study &&
./taxbins db verify
```

要把参考库装到其他磁盘，请先看[指定索引位置](databases.md#place-the-index-on-another-disk)。安装、校验和分箱需要使用相同的 `--db` 路径。

自建库需要支持 Rust 2021 的 rustc 和链接器。参考表以制表符分隔，列名依次为 `accession`、`species`、`path`。用 `./taxbins db build -i references.tsv -o reference-index -t 8` 建库，正式运行时加 `--db reference-index`。演示索引只适用于随附示例。[完整建库说明](databases.md)

## 4. 按组装方式选一条命令

以下命令假设已装好默认参考库。把文件名换成自己的文件，BAM 需按坐标排序并在旁边放好 BAI 或 CSI。每个组装至少有 17 条长度达到 2,000 bp 的 contig，供模型计算 16 个近邻。最终分箱没有总长度下限。

### 一份样本，一个组装

```bash
./taxbins bin -i contigs.fa -b reads.bam -o bins -t 8
```

`-i` 是组装 FASTA，`-b` 是比对到该组装的 BAM，`-o` 是新的输出目录，`-t` 是请求的线程数，默认 4。要自定义样本名可加 `--sample siteA`。同一份样本有短读和长读两条通道时，使用下面的写法。

```bash
./taxbins bin --mode single -i hybrid.fa -b short.bam long.bam -o hybrid -t 8
```

### 多个样本，共用一个共组装

把各样本分别比对到同一份共组装 FASTA，按顺序列出所有 BAM，输出一套分箱。

```bash
./taxbins bin --mode coassembly -i pooled.fa -b A.bam B.bam -o pooled -t 8
```

### 多个样本，各自组装、共享覆盖度

每个样本保留自己的 FASTA。比对前给 contig 加上 `siteA__`、`siteB__` 等样本前缀，合并成统一的比对参考，然后把每个文库分别比对到这个参考。所有 BAM 中的参考序列名、长度和顺序必须一致。各样本只比对到自己组装的 BAM 不能直接用于此模式。

下方命令会生成制表符分隔的 `samples.tsv`。如果文件已存在，先核对内容，确认无误后只执行后面的验证和分箱命令。相对路径以表格所在目录为起点。多通道写法见[输入示例](inputs.md)。

```bash
(set -C; [[ ! -e samples.tsv && ! -L samples.tsv ]] && printf 'sample\tfasta\tbam\nsiteA\tsiteA.fa\tA.bam\nsiteB\tsiteB.fa\tB.bam\n' > samples.tsv)
```

```bash
./taxbins validate --check-bam --mode multi --samples samples.tsv &&
./taxbins bin --mode multi --samples samples.tsv -o cohort -t 8
```

## 5. 验收与排错

**覆盖度通道顺序。** v1.0.0-r3 按样本顺序和 JSON 中各 `bams` 对象的键顺序读取通道。重新导出 JSON 时不要开启键排序。多文库建议用 TSV 逐行指定顺序，运行后在结果目录的 `inputs.json` 中核对。

- `./taxbins bin --help` 可查看输入选项、示例和输出位置。旧版 `./taxbins run --manifest samples.json --mode single --out siteA-results --threads 8` 仍可使用。
- `validate` 核对名称、FASTA、BAM 与索引路径。在 Linux 上加 `--check-bam` 还能检查 BAM 头、参考序列及文件末端标记。它不会逐条扫描所有 reads。
- `bin` 将汇总表写到标准输出，进度信息走标准错误。`-q` 可关闭进度显示。汇总表同时保存在输出目录的 `summary.tsv` 中。
- 先看 `receipt.json` 中的 `status` 是否为 `complete`。单样本默认的分箱在 `bins/refined/sample/bins/`，分配表在 `bins/refined/sample/sample.membership.tsv`。程序核对最终分配表和导出的 FASTA。HQ 数量需要另做质量评估。
- 失败时查看 `taxbins.log`，修正后使用新的输出目录。`inputs.json` 和日志可能包含样本名及本机绝对路径，请勿随代码提交。

[检查输出](outputs.md) · [排查错误](troubleshooting.md) · [查看完整参数](commands.md)
