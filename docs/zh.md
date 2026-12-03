# TaxBins 中文入门

TaxBins 的输入是已经组装好的 contig FASTA 和比对到组装的 BAM。输出包括每条 contig 的最终分箱归属，以及各个 bin 的 FASTA。本站公开提供使用说明。软件下载和正式参考库需要 GitHub 私有软件仓库的读取权限。

## 安装并跑通小示例

在 Linux x86-64-v3 机器上操作，需要 glibc 2.38 或更新版本、Bash、Python 3、GNU tar、zstd 和 sha256sum。在线下载还需 Git 和 GitHub CLI。先确认所用 GitHub 账号能打开软件仓库。[安装要求](install.md) · [私有软件版本](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r1)

```bash
gh auth login
gh repo clone fuyucheng514-tech/TaxBins
cd TaxBins
git checkout v1.0.0-r1
bash tools/install-runtime.sh
bash tools/run-example.sh
```

小示例自带人工参考库。成功时会看到 `Verified 36 assigned contigs in 3 bins`。在 `taxbins-example/refined/demo/bins/` 可以看到导出的 FASTA，在同级目录的 `demo.membership.tsv` 可以查看归属。

## 下载 33.2 GB 的正式库

有 GitHub 仓库读取权限即可从联网机器下载。78 个分卷共 15.67 GB，还原后是 33.21 GB。软件、下载缓存和正式库放在同一块磁盘时，建议预留 55 GB。脚本会核对分卷和还原后 45 个文件的 SHA-256。

```bash
bash tools/fetch-study-index.sh
bash tools/fetch-study-index.sh --verify-only
```

下载中断后重跑第一条命令，会复用已校验的完整分卷。计算节点离线时，可将分卷复制过去，再运行 `bash tools/fetch-study-index.sh --parts-dir /path/to/index-parts`。也可以从自己的参考基因组 FASTA 建库。[自建库与离线安装](databases.md)

## 根据组装方式选择命令

| 你的数据 | 准备方式 | 输出 |
|---|---|---|
| 一个独立组装 | 一份 FASTA 和比对到它的 BAM，用 `--mode single` | [一套分箱](single-sample.md) |
| 多个样本分别组装，共用覆盖度信息 | 每个样本各有一份 FASTA，各文库均比对到带样本前缀的共同参考，用 `--mode multi` | [每个样本单独一套分箱](multi-sample.md) |
| 多个样本合并组装 | 一份 pooled FASTA，每个文库单独比对到它，在一条样本记录里列出各 BAM，用 `--mode multi` | [整个共组装一套分箱](co-assembly.md) |

## 用自己的样本分箱

把自己的文件路径填入 `samples.json`。相对路径从 JSON 所在目录解析；样本名要和后续命令中的 `siteA` 一致。[输入文件说明](inputs.md)

```json
{
  "samples": [
    {"sample": "siteA", "fasta": "assemblies/siteA.fa",
     "bams": {"SR": "alignments/siteA.sorted.bam"}}
  ]
}
```

在软件仓库根目录运行。下面的命令使用默认位置的正式参考库。

```bash
TB="$PWD/software/TaxBins-1.0.0/bin/taxbins"
"$TB" m4 --manifest samples.json --mode single --threads 16 \
  --out siteA-m4 --stop-after-prepared
"$TB" m4r --prep siteA-m4/prepared/siteA \
  --fasta siteA-m4/inputs/siteA/contigs.fa --name siteA \
  --out siteA-refined --threads 8 --write-bins
python3 tools/verify_bins.py --fasta siteA-m4/inputs/siteA/contigs.fa \
  --membership siteA-refined/siteA/siteA.membership.tsv \
  --bins siteA-refined/siteA/bins
```

M4 在这条流程里保留至少 2,000 bp 的输入 contig。M4R 按最终归属导出所有非空的 bin。每个文件的内容和常见报错可在对应页面查到。[输出与核验](outputs.md) · [常见问题](troubleshooting.md)
