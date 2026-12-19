<p class="tb-version">中文教程 &nbsp; / &nbsp; v1.0.0-r3</p>

# TaxBins 中文入门

TaxBins 结合分类信息、测序覆盖度和序列组成，把宏基因组组装得到的 contig 归入不同的分箱。

[安装与下载](#install-zh){: .tb-primary } [试跑演示](#demo-zh){: .tb-secondary } [English](index.md){: .tb-textlink }

## 用自己的样本跑分箱

已安装默认 GTDB R232 索引时，在 `TaxBins/` 目录下运行。**把 `S01.fa`、`S01.bam` 换成自己的文件路径，`S01` 换成样本名。**

```bash
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

**结果去哪找？** 打开 `bins/summary.tsv` 看分箱数。每个非空分箱的 FASTA 都在 `bins/refined/S01/bins/`，保留下来的 contig 各自归入哪个箱，见 `bins/refined/S01/S01.membership.tsv`。

| 参数 | 该填什么 |
|---|---|
| `-i S01.fa` | 组装好的 FASTA。至少有 17 条 contig 长度达到 2,000 bp。 |
| `-b S01.bam` | 将 reads 比对到这份 FASTA 后按坐标排序的 BAM。把 `S01.bam.bai` 或 `S01.bam.csi` 放在同一目录，程序会自动查找。 |
| `--sample S01` | 样本名，决定 `refined/` 下的子目录名。 |
| `-o bins` | 程序将创建的输出目录。重跑时请换一个尚不存在的目录名。 |
| `-t 8` | 申请使用的 CPU 线程数。 |

如果手里只有 FASTQ，先组装，再把各文库的 reads 比对到组装序列，按坐标排序并建立 BAM 索引。

有多个 BAM 时，[按组装方式选命令](#modes-zh)。只有演示包时，先[准备真实数据使用的参考库](#db-zh)。

## 1. 选择安装方式 {#install-zh}

下面三种安装方式任选一种。请在 Bash 中完整复制所选方式的命令块。校验需要本版 `SHA256SUMS.txt` 中的对应记录和匹配的文件。失败时请先处理错误，再继续下一步。

从 GitHub 下载需要私有仓库读取权限。已经收到压缩包和校验文件的用户可以跳过下载，直接校验并解压。分析主机可以离线使用，无需登录实验室服务器。运行软件需要 Linux x86-64-v3、glibc 2.38 及以上、Python 3.9 及以上，需安装 Bash、GNU 工具、tar 和 zstd。[核对运行环境](install.md#host-requirements)

### 试跑演示

在 [GitHub 发行页](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) 下载 `TaxBins-1.0.0-r3-demo.zip` 和 `SHA256SUMS.txt`，放入空目录。演示包约 466 MB，建议预留 5 GB 空间。运行以下命令后继续第 2 节。

```bash
grep -Fx '44d1d0211e050a2bde40d5aca9dd43093488467b5c25e05960a1af3c958c5305  TaxBins-1.0.0-r3-demo.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir demo-r3 &&
unzip -q TaxBins-1.0.0-r3-demo.zip -d demo-r3 &&
cd demo-r3/TaxBins
```

### 获取带 GTDB R232 参考库的完整版

已经拿到完整 ZIP 和校验文件时，跳过下载，直接执行下方的解压命令。自行下载时请使用联网的 Linux 环境。需要 Python 3.9 及以上、[GitHub CLI](https://cli.github.com/) 和支持硬链接及大文件的文件系统。在空目录运行以下命令。

```bash
gh auth login &&
gh release download v1.0.0-r3 -R fuyucheng514-tech/TaxBins \
  -p get-taxbins.py -p SHA256SUMS.txt &&
grep -Fx 'aeba311644ab88a103439c2c963bd90de732f2de18ff995ec271d00c4489fc08  get-taxbins.py' SHA256SUMS.txt | sha256sum -c - &&
python3 -I get-taxbins.py complete &&
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c -
```

下载工具逐个核对文件，生成 **16.36 GB** 的完整 ZIP。如果下载中断，在原目录重新校验下载工具，再运行 `python3 -I get-taxbins.py complete`，已校验通过的文件会复用。下载和缓存共需约 35 GB 空间。把 ZIP 和校验文件一起带到分析主机，安装时预留至少 75 GB。如果在同一块盘保留缓存、压缩包和安装目录，建议预留 95 GB，另加样本和结果所需空间。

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

## 2. 用包内数据跑通第一次分箱 {#demo-zh}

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

`cmp` 无输出且退出码为 0 表示两份分配表完全相同。下表中的 3 个分箱仅适用于这份演示数据。

| 样本 | contig 数 | 分箱数 | FASTA 目录 | 分配表 |
|---|---:|---:|---|---|
| demo | 36 | 3 | `refined/demo/bins` | `refined/demo/demo.membership.tsv` |

## 3. 真实数据先选参考库 {#db-zh}

如果使用原参考库，请先按第 1 节解压完整版，或在克隆的仓库中下载完整依赖。演示 ZIP 只带示例索引。安装程序会校验 78 个压缩分片，还原约 33.2 GB 的参考库。第二条命令会核对全部 45 个索引文件。

```bash
bash setup.sh --study &&
./taxbins db verify
```

要把参考库装到其他磁盘，请先看[指定索引位置](databases.md#place-the-index-on-another-disk)。安装、校验和分箱需要使用相同的 `--db` 路径。

自建库需要支持 Rust 2021 的 rustc 和链接器。参考表以制表符分隔，列名依次为 `accession`、`species`、`path`。用 `./taxbins db build -i references.tsv -o reference-index -t 8` 建库，正式运行时加 `--db reference-index`。演示索引只适用于随附示例。[完整建库说明](databases.md)

## 4. 按组装方式选一条命令 {#modes-zh}

以下命令假设已装好默认参考库。同一份组装内，contig 名称最后一个 `__` 后面的部分不能重复。把文件名换成自己的文件，BAM 需按坐标排序并在旁边放好 BAI 或 CSI。每份组装至少有 17 条长度达到 2,000 bp 的 contig，供模型计算 16 个近邻。最终分箱没有总长度下限。

### 单样本分箱

单个 BAM 可直接运行页首示例。也可以先检查输入，检查通过后再分箱。两个命令里的路径都要替换。

```bash
./taxbins validate --check-bam -i S01.fa -b S01.bam --sample S01 &&
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

同一样本同时有短读和长读时，先将两类 reads 分别比对到同一份混合组装，再把两个 BAM 一起交给 `--mode single`。

```bash
./taxbins bin --mode single --sample S01 -i S01.hybrid.fa \
  -b S01.short.bam S01.long.bam -o hybrid -t 8
```

混合组装示例的分箱位于 `hybrid/refined/S01/bins/`。

### 多个样本一起组装

将每个文库的 reads 分别比对到同一份共组装 FASTA。把 `pooled.fa` 换成这份组装，`A.bam` 和 `B.bam` 换成各文库的 BAM。更多 BAM 按顺序接在 `B.bam` 后面。

```bash
./taxbins bin --mode coassembly -i pooled.fa -b A.bam B.bam -o pooled -t 8
```

共组装示例只生成一套分箱，见 `pooled/refined/pool/bins/`。

### 多个样本，各自组装、共享覆盖度

如果每个样本的 reads 只比对到了各自的组装，可以分别做单样本分箱。要共享覆盖度，请保留原始 FASTA，在副本中给 contig 加上 `siteA__`、`siteB__` 等样本前缀，[合并成统一的比对参考](multi-sample.md#prepare-a-common-mapping-reference)，再将每个文库分别比对到这份参考。所有 BAM 的参考序列名、长度和顺序必须一致。表格中填写各样本的原始 FASTA。

下方命令会生成制表符分隔的 `samples.tsv`。如果文件已存在，先核对内容，确认无误后只执行后面的验证和分箱命令。相对路径以表格所在目录为起点。多通道写法见[输入示例](inputs.md)。

```bash
(set -C; [[ ! -e samples.tsv && ! -L samples.tsv ]] && printf 'sample\tfasta\tbam\nsiteA\tsiteA.fa\tA.bam\nsiteB\tsiteB.fa\tB.bam\n' > samples.tsv)
```

```bash
./taxbins validate --check-bam --mode multi --samples samples.tsv &&
./taxbins bin --mode multi --samples samples.tsv -o cohort -t 8
```

多样本示例生成两套分箱，见 `cohort/refined/siteA/bins/` 和 `cohort/refined/siteB/bins/`。

## 5. 检查输出与排错

**覆盖度通道顺序。** v1.0.0-r3 按样本顺序和 JSON 中各 `bams` 对象的键顺序读取通道。重新导出 JSON 时不要开启键排序。多文库建议用 TSV 逐行指定顺序，运行后在结果目录的 `inputs.json` 中核对。

- `./taxbins bin --help` 可查看输入选项、示例和输出位置。旧版 `./taxbins run --manifest samples.json --mode single --out siteA-results --threads 8` 仍可使用。
- `validate` 核对名称、FASTA、BAM 与索引路径。在 Linux 上加 `--check-bam` 还会检查 BAM 头中的参考序列名称、长度、顺序、排序声明和文件末端标记。请确认 BAM 确实来自这份组装，程序不会逐碱基核对参考序列。
- `bin` 将汇总表写到标准输出，进度信息走标准错误。`-q` 可关闭进度显示。汇总表同时保存在输出目录的 `summary.tsv` 中。
- 先看 `receipt.json` 中的 `status` 是否为 `complete`。页首示例的样本名是 `S01`。省略 `--sample` 时，单样本的默认名称为 `sample`。程序核对最终分配表和导出的 FASTA。HQ 数量需要另做质量评估。
- 失败时查看 `taxbins.log`，修正后使用新的输出目录。`inputs.json` 和日志可能包含样本名及本机绝对路径，请勿随代码提交。

[检查输出](outputs.md) · [排查错误](troubleshooting.md) · [查看完整参数](commands.md)
