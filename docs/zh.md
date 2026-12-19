<p class="tb-version">中文使用手册 &nbsp; / &nbsp; v1.0.0-r3</p>

# TaxBins 中文入门

TaxBins 根据分类信息、测序覆盖度和序列组成，把宏基因组组装得到的 contig 分到不同的箱中，每个箱输出一个 FASTA 文件。

[第一次安装](#install-zh){: .tb-primary } [用自己的样本](#modes-zh){: .tb-secondary } [试跑演示](#demo-zh){: .tb-textlink } [English](index.md){: .tb-textlink }

## 已经装好？用一个样本开始 {#own-zh}

在装好 GTDB R232 参考库的 `TaxBins/` 目录里，把 `S01.fa` 和 `S01.bam` 换成自己的文件路径，`S01` 换成样本名。如果文件在其他目录，可以直接填绝对路径。

```bash
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

**结果在哪？** 打开 `bins/summary.tsv` 看分箱数。每个箱的序列放在 `bins/refined/S01/bins/`，每条 contig 的归属记录在 `bins/refined/S01/S01.membership.tsv`。

| 参数 | 该填什么 |
|---|---|
| `-i S01.fa` | 组装好的 FASTA。至少有 17 条 contig 长度达到 2,000 bp。 |
| `-b S01.bam` | 把 reads 比对到这份 FASTA 后按坐标排序的 BAM。程序会自动读取旁边的 `S01.bam.bai` 或 `S01.bam.csi`。 |
| `--sample S01` | 样本名。改成 `LB` 后，结果就放在 `bins/refined/LB/bins/`。 |
| `-o bins` | 用来保存结果的新目录，由程序创建。第二次跑可换成 `bins2`。 |
| `-t 8` | 使用 8 个 CPU 线程，按服务器分配的线程数修改。 |

手里只有 FASTQ 时，先组装，再将 reads 比对回组装序列，把得到的 BAM 按坐标排序并建立索引。有多个 BAM 时，[按组装方式选命令](#modes-zh)。

## 1. 第一次安装 {#install-zh}

第一次用这台服务器，先做下面的环境检查。**检查通过后，按自己的情况选一条路线。**

| 我现在有什么？ | 检查后从哪里开始？ |
|---|---|
| 已收到完整版 ZIP 和 `SHA256SUMS.txt` | [A2 解压](#extract-zh) → [A3 安装](#db-zh) → [跑自己的样本](#modes-zh) |
| 想跑自己的样本，还没有安装包 | [A1 下载完整版](#full-zh)，再做 A2、A3 |
| 只想看软件能不能跑 | [B 下载演示版](#demo-zip-zh) → [跑演示数据](#demo-zh) |
| 想用 Git 管理源码 | [C 从 Git 安装](#git-zh) |

### 检查这台服务器能不能运行 TaxBins {#host-zh}

登录准备跑分箱的 Linux 服务器，在任意目录打开 Bash 终端，复制下面整段命令，粘贴到终端并按回车。这一步检查 CPU 是否支持 x86-64-v3、Python 是否达到 3.9、glibc 是否达到 2.38，以及常用工具是否装齐。它不会安装软件。

```bash
(
  set -eu -o pipefail
  for tool in bash python3 zstd tar sha256sum unzip grep sed awk cmp \
              cat head stat dirname readlink getconf uname chmod mktemp ln; do
    command -v "$tool" >/dev/null || { echo "Missing: $tool" >&2; exit 1; }
  done
  python3 -I -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else "Python 3.9+ required")'
  [[ $(uname -s) == Linux && $(uname -m) == x86_64 ]] || { echo "Linux x86-64 required" >&2; exit 1; }
  getconf GNU_LIBC_VERSION | awk '$1=="glibc" {split($2,v,"[.]"); ok=(v[1]+0>2 || (v[1]+0==2 && v[2]+0>=38))} END {exit !ok}' ||
    { echo "glibc 2.38+ required" >&2; exit 1; }
  LC_ALL=C /lib64/ld-linux-x86-64.so.2 --help | grep -E 'x86-64-v3[[:space:]]+\(supported' ||
    { echo "Cannot confirm x86-64-v3 support" >&2; exit 1; }
  echo "Host checks passed"
)
```

**看到 `Host checks passed` 就通过了。** 如果显示 `Missing: zstd`，说明缺少解压工具 `zstd`，装好它再检查一次。其他提示见[环境检查报错](#errors-zh)。

安装目录需要能写入文件、运行程序、创建软链接和保存超过 4 GB 的文件。软件使用 CPU。样本和输出所需的空间另计。检查通过后，选择 [A 完整版](#full-zh)、[B 演示版](#demo-zip-zh) 或 [C 从 Git 安装](#git-zh)。

### A1. 下载带 GTDB R232 参考库的完整版 {#full-zh}

**已经有完整 ZIP 和校验文件，直接到 [A2](#extract-zh)。** 分析服务器可以离线，只有负责下载的电脑需要登录 GitHub。

在能联网的 Linux 电脑上准备一个空目录。需要能访问[私有发行页](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3)的账号、[GitHub 命令行工具 gh](https://cli.github.com/)、Python 3.9 及以上，以及支持硬链接的磁盘。下载和缓存共预留 35 GB。若下载、缓存、安装都在同一块盘，合计预留 95 GB。

在空目录运行下面这段，按提示登录。程序会下载并核对各个分片，合成一个 16.36 GB 的安装包。

```bash
gh auth login &&
gh release download v1.0.0-r3 -R fuyucheng514-tech/TaxBins \
  -p get-taxbins.py -p SHA256SUMS.txt &&
grep -Fx 'aeba311644ab88a103439c2c963bd90de732f2de18ff995ec271d00c4489fc08  get-taxbins.py' SHA256SUMS.txt | sha256sum -c - &&
python3 -I get-taxbins.py complete &&
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c -
```

**看到 `TaxBins-1.0.0-r3-complete.zip: OK` 就下载好了。** 如果在另一台电脑下载，把下面两个文件一起传到分析服务器的同一目录。

- `TaxBins-1.0.0-r3-complete.zip` 包含软件、运行环境和参考库。
- `SHA256SUMS.txt` 用于核对传输后的文件是否完整。

### A2. 解压完整版 {#extract-zh}

进入存放这两个文件的目录。只把 ZIP 和校验文件传到服务器安装时，预留 75 GB。使用支持 ZIP64 的 `unzip`。

下面的命令先校验 ZIP，再创建 `complete-r3/` 并解压，最后进入软件目录并显示当前位置。

```bash
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir complete-r3 &&
unzip -q TaxBins-1.0.0-r3-complete.zip -d complete-r3 &&
cd complete-r3/TaxBins &&
pwd
```

**先看 `TaxBins-1.0.0-r3-complete.zip: OK`，再看最后一行路径是否以 `complete-r3/TaxBins` 结尾。** 留在这个终端，接着做 A3。如果参考库要单独放到另一块硬盘，改走[指定磁盘安装](#disk-zh)。

### A3. 安装软件和参考库 {#db-zh}

在刚进入的 `complete-r3/TaxBins/` 目录运行。第一行安装运行环境，把随包提供的 78 个分片还原成约 33.21 GB 的参考库。第二行逐个核对还原出的 45 个文件。全程可离线完成。

```bash
bash setup.sh --study &&
./taxbins db verify
```

**看到 `Verified all 45 frozen index files in` 和参考库路径，就装好了。** 以后每个样本都能复用这个库。现在直接去跑自己的样本，跳过 B、C 和演示。

[跑一个样本](#single-zh){: .tb-primary } [多个样本怎么选](#modes-zh){: .tb-secondary }

### B. 下载并解压演示版 {#demo-zip-zh}

只想先试跑时选这一条，预留 5 GB。从 [GitHub 发行页](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) 下载 `TaxBins-1.0.0-r3-demo.zip`（466 MB）和 `SHA256SUMS.txt`，放进同一个空目录。如果演示包在随附的 `optional/` 子目录里，按随包说明中的演示命令解压即可。

下面的命令检查下载是否完整，解压演示包并进入软件目录。

```bash
grep -Fx '44d1d0211e050a2bde40d5aca9dd43093488467b5c25e05960a1af3c958c5305  TaxBins-1.0.0-r3-demo.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir demo-r3 &&
unzip -q TaxBins-1.0.0-r3-demo.zip -d demo-r3 &&
cd demo-r3/TaxBins &&
pwd
```

**看到 `TaxBins-1.0.0-r3-demo.zip: OK` 和以 `demo-r3/TaxBins` 结尾的路径**，直接去[第 2 节运行演示](#demo-zh)。演示用的是小型模拟参考库。换成自己的数据时，选[完整版](#full-zh)或[自建库](#custom-zh)。

### C. 从 Git 安装 {#git-zh}

需要保留源码版本记录时选这一条。在已装 Git 和 [GitHub CLI](https://cli.github.com/) 的联网 Linux 电脑上，进入准备放软件的目录。用有仓库权限的账号登录，下载 v1.0.0-r3 源码。

```bash
gh auth login &&
gh repo clone fuyucheng514-tech/TaxBins -- --branch v1.0.0-r3 --depth 1 &&
cd TaxBins &&
pwd
```

最后一行是新建的 `TaxBins/` 路径。留在这个目录，按用途选下面一段。

**跑自己的样本**，在刚进入的 `TaxBins/` 目录下载运行环境和 GTDB R232，安装并核对参考库。

```bash
python3 tools/get-taxbins.py complete --assets-only &&
bash setup.sh --study &&
./taxbins db verify
```

看到 `Verified all 45 frozen index files in` 后，[选择分箱模式](#modes-zh)。

**只跑演示或自建参考库**，下载并安装运行环境。

```bash
python3 tools/get-taxbins.py demo --assets-only &&
bash setup.sh --demo
```

看到 `Ready.` 后，[运行演示](#demo-zh)或[自建参考库](#custom-zh)。

## 2. 用包内数据试跑 {#demo-zh}

目标是从 36 条模拟 contig 得到 3 个箱。在解压后的 `demo-r3/TaxBins/` 或 `complete-r3/TaxBins/` 运行。下面三行依次准备运行环境、显示版本、生成示例并完成分箱。程序会创建 `tutorial/`。

```bash
bash setup.sh --demo &&
./taxbins --version &&
./taxbins demo tutorial
```

**看到 `Example passed. FASTAs: refined/demo/bins/` 就试跑成功了。** 三个箱的 FASTA 在 `tutorial/refined/demo/bins/`。只想试跑，到这里就可以了。

### 想看自己的样本以后怎么跑？

留在 `TaxBins/` 目录，用刚生成的 FASTA、BAM 和演示索引再跑一次。第一行检查输入，第二条命令把分箱结果写到新的 `result/` 目录。

```bash
./taxbins validate --check-bam -i tutorial/input/assembly.fa -b tutorial/input/reads.bam &&
./taxbins bin -i tutorial/input/assembly.fa -b tutorial/input/reads.bam \
  --sample demo --db tutorial/demo-index -o result -t 4
```

`result/summary.tsv` 中的 `demo` 这一行应显示 36 条 contig、3 个箱。下面的命令核对两次的 contig 归属，并列出输出文件。

```bash
cmp tutorial/refined/demo/demo.membership.tsv result/refined/demo/demo.membership.tsv &&
cat result/summary.tsv &&
ls result/refined/demo/bins/
```

两次归属一致时，`cmp` 不打印文字，屏幕会直接显示汇总表和三个 FASTA 文件名。换自己的数据时，使用[完整参考库](#full-zh)或[自建库](#custom-zh)，按下节替换输入文件。

## 3. 按组装方式跑自己的样本 {#modes-zh}

在 `TaxBins/` 目录运行。下面的命令默认使用 A3 安装的参考库。把示例路径换成自己的文件，为每个 BAM 准备同目录下的 BAI 或 CSI 索引。

| 组装方式 | 每份 reads 比对到哪里？ | 看哪一段？ |
|---|---|---|
| 一个样本一份组装 | 自己的组装 | [单样本](#single-zh) |
| 一个样本有短读和长读 | 同一份混合组装 | [混合组装](#hybrid-zh) |
| 多个样本一起组装 | 各文库分别比对到同一份共组装 | [共组装](#pool-zh) |
| 各样本独立组装，想共享覆盖度 | 各文库分别比对到所有组装合并的参考序列 | [多样本](#multi-zh) |

### 单样本 {#single-zh}

在两条命令中都换好 `S01.fa`、`S01.bam` 和样本名 `S01`。第一条命令检查文件、BAM 头和索引路径，通过后自动开始分箱。

```bash
./taxbins validate --check-bam -i S01.fa -b S01.bam --sample S01 &&
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

打开 `bins/summary.tsv` 看分箱数，序列在 `bins/refined/S01/bins/`。如果已经跑过页首示例，可以直接[查看结果](#outputs-zh)。

### 同一样本的短读和长读 {#hybrid-zh}

将短读和长读分别比对到 `S01.hybrid.fa`，得到两个按坐标排序的 BAM。两份数据属于同一样本，选 `--mode single`。

```bash
./taxbins bin --mode single --sample S01 -i S01.hybrid.fa \
  -b S01.short.bam S01.long.bam -o hybrid -t 8
```

结果只有一套，放在 `hybrid/refined/S01/bins/`。

### 多个样本一起组装 {#pool-zh}

用 `pooled.fa` 作为共组装。每个文库单独比对到它，保留各自的 BAM。文库多于两个时，在两条命令的 `B.bam` 后面依次追加文件名。

```bash
./taxbins validate --mode coassembly --check-bam -i pooled.fa -b A.bam B.bam &&
./taxbins bin --mode coassembly -i pooled.fa -b A.bam B.bam -o pooled -t 8
```

`pooled/summary.tsv` 有一行样本结果，所有箱都在 `pooled/refined/pool/bins/`。

### 各样本独立组装，共享覆盖度 {#multi-zh}

如果每个样本的 reads 只比对到了自己的组装，可以分别做[单样本分箱](#single-zh)。共享覆盖度需要让每个文库的 reads 都比对到同一份合并参考。

**第一步，合并比对用的参考序列。** 在 `TaxBins/` 下准备 `assemblies/siteA.fa` 和 `assemblies/siteB.fa` 两份未压缩的原始组装。使用还没加样本前缀的原始 contig 名。把代码里的 `siteA siteB` 换成实际样本名。已有按下面规则合并的参考和比对结果，可以直接[写样本表](#sheet-zh)。

```bash
(
  set -eu -o pipefail
  tmp=$(mktemp ./combined.fa.XXXXXX)
  trap 'rm -f -- "$tmp"' EXIT
  for sample in siteA siteB; do
    file="assemblies/$sample.fa"
    [[ -s "$file" && -r "$file" ]] || { echo "Missing or empty: $file" >&2; exit 1; }
    awk -v owner="$sample" '
      /^>/ {
        id=substr($1, 2)
        if (length(id)==0 || seen[id]++ || (records && !seq)) exit 1
        records++; seq=0
        print ">" owner "__" id
        next
      }
      NF { if (!records) exit 1; seq=1; print }
      END { if (!records || !seq) exit 1 }
    ' "$file" || { echo "Cannot merge $file" >&2; exit 1; }
  done > "$tmp"
  ln -T -- "$tmp" combined.fa
)
```

当前目录会出现 `combined.fa`，其中的序列名带有 `siteA__` 或 `siteB__` 前缀。两份原始 FASTA 保持不变。

**第二步，分别比对。** 用自己的比对工具将 A、B 两个文库的 reads 各自比对到 `combined.fa`，按坐标排序并建索引。本例把两个 BAM 放在 `alignments/` 下，命名为 `siteA-to-combined.bam` 和 `siteB-to-combined.bam`。

#### 第三步，写样本表 {#sheet-zh}

在 `TaxBins/` 下运行，生成 `samples.tsv`。每行填样本名、该样本原始 FASTA 和比对到合并参考的 BAM。表内相对路径从表格所在目录算起。已有样本表时直接用下一段。

```bash
(set -C; [[ ! -e samples.tsv && ! -L samples.tsv ]] && printf 'sample\tfasta\tbam\nsiteA\tassemblies/siteA.fa\talignments/siteA-to-combined.bam\nsiteB\tassemblies/siteB.fa\talignments/siteB-to-combined.bam\n' > samples.tsv)
```

打开 `samples.tsv`，应有一行表头和两行样本。核对路径后，在同一目录检查样本表并分箱。

```bash
./taxbins validate --check-bam --mode multi --samples samples.tsv &&
./taxbins bin --mode multi --samples samples.tsv -o cohort -t 8
```

`cohort/summary.tsv` 应有两行样本结果，两套分箱分别在 `cohort/refined/siteA/bins/` 和 `cohort/refined/siteB/bins/`。

## 4. 查看分箱结果 {#outputs-zh}

以单样本 `S01` 为例。如果你更改了 `-o` 或 `--sample`，把下面的 `bins` 或 `S01` 换成对应名称。

| 我想看什么？ | 打开哪个文件？ |
|---|---|
| 一共分了几个箱 | `bins/summary.tsv` 的 `bins` 列 |
| 每个箱的序列 | `bins/refined/S01/bins/` 里的 `.fa` 文件 |
| 每条 contig 分到了哪个箱 | `bins/refined/S01/S01.membership.tsv` |
| 任务是否完成 | `bins/receipt.json` 的 `status` 应为 `complete` |
| 样本和 BAM 的顺序 | `bins/inputs.json` |
| 运行到哪一步出错 | `bins/taxbins.log` 的最后几行 |

分箱数包括所有非空箱。要统计高质量箱，还需要评估完整度和污染率。

## 5. 其他参考库位置和自建库

### 把 GTDB R232 放在另一块盘 {#disk-zh}

解压完整版后，在 `complete-r3/TaxBins/` 里运行。把两处 `/data/taxbins/r232` 换成大容量磁盘上的同一个新目录。第一行只装运行环境，后两行在指定位置安装并检查索引。

```bash
bash setup.sh --demo &&
./taxbins db install --db /data/taxbins/r232 &&
./taxbins db verify --db /data/taxbins/r232
```

看到 `Verified all 45 frozen index files in` 和指定目录后，在每次 `./taxbins bin` 命令末尾加 `--db /data/taxbins/r232`，路径换成刚才的安装位置。

### 用自己的参考基因组建库 {#custom-zh}

如果只解压了演示包，先在 `TaxBins/` 中运行 `bash setup.sh --demo`，等到显示 `Ready.`。建库还需要支持 Rust 2021 的 `rustc` 和系统链接器。每个参考物种准备一份核酸 FASTA。在 `TaxBins/` 下，用下面的命令生成 `references.tsv`，再将示例编号、物种名和路径改成自己的。每个编号和物种名只用一次。

```bash
(set -C; [[ ! -e references.tsv && ! -L references.tsv ]] && printf 'accession\tspecies\tpath\nref_001\tReference species A\trefs/a.fna.gz\nref_002\tReference species B\trefs/b.fna\n' > references.tsv)
```

表里每行对应一个物种，可以填绝对路径，也可以填相对于表格所在目录的路径。填好后，从同一目录建库。

```bash
./taxbins db build -i references.tsv -o reference-index -t 8
```

看到 `reference-index/runtime_config.json` 的路径后，在分箱命令末尾加 `--db reference-index` 即可。

## 6. 看懂常见报错 {#errors-zh}

| 屏幕提示或现象 | 怎么处理 |
|---|---|
| `Missing:` 后面跟着工具名 | 安装提示中的工具，再执行[服务器检查](#host-zh)。 |
| `Python 3.9+ required` | 让 `python3` 指向 3.9 或更高版本。 |
| `glibc 2.38+ required` 或 `Cannot confirm x86-64-v3 support` | 请管理员确认节点支持 x86-64-v3，系统使用 glibc 2.38 或更高版本。 |
| GitHub 显示 404 | 登录有私库读取权限的账号，或使用收到的 ZIP 和校验文件离线安装。 |
| ZIP 校验失败 | 重新获取同一版本的 ZIP 和校验文件，在新目录解压。 |
| BAM 检查失败 | 核对组装版本、序列名、长度、顺序、坐标排序和索引。 |
| contig 数量不足 | 每份组装至少要有 17 条长度达到 2,000 bp 的 contig。 |
| 输出目录已存在 | 用 `-o` 换一个新目录名，例如 `bins2`。 |

[完整参数](commands.md) · [更多排错示例](troubleshooting.md) · [英文使用手册](index.md)
