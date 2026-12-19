<p class="tb-version">User guide &nbsp; / &nbsp; v1.0.0-r3</p>

# TaxBins

TaxBins groups metagenomic contigs into genome bins using taxonomic matches, read coverage and sequence composition.

[Install TaxBins](install.md){: .tb-primary } [Choose a workflow](#choose-a-workflow){: .tb-secondary } [Try the demo](quickstart.md){: .tb-textlink } [中文教程](zh.md){: .tb-textlink }

## Bin your own sample

With the [GTDB R232 index](databases.md) installed, run this from `TaxBins/`. **Replace `S01.fa` and `S01.bam` with your file paths** and `S01` with your sample ID.

```bash
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

**Find your bins** in `bins/refined/S01/bins/`. Open `bins/summary.tsv` for the bin count. The assignment table is `bins/refined/S01/S01.membership.tsv`.

| In the command | What to use |
|---|---|
| `-i S01.fa` | Your assembled contigs. At least 17 must be 2,000 bp or longer. |
| `-b S01.bam` | Reads mapped to that exact assembly and sorted by coordinate. Keep `S01.bam.bai` or `S01.bam.csi` beside the BAM. TaxBins finds the index automatically. |
| `--sample S01` | A label for your sample. Changing it also changes the folder under `refined/`. |
| `-o bins` | A new output directory that TaxBins will create. Choose a different name for each run. |
| `-t 8` | Number of CPU threads to request. |

Starting with FASTQ files? Assemble the reads, map each library back to the assembly, then sort and index the BAM. If you already have the FASTA and BAM, you can start with the command above.

[Check the inputs first](single-sample.md#check-the-inputs-and-run) · [Use a custom index](databases.md#build-an-index-from-your-own-genomes) · [Read the results](outputs.md)

## Choose a workflow

| What did you assemble? | Where did you map the reads? | Workflow |
|---|---|---|
| One sample | To its assembly, with one BAM or separate short- and long-read BAMs | [Single sample](single-sample.md) |
| Each sample separately | Every library to the same combined set of contigs | [Multi-sample](multi-sample.md) |
| Multiple samples together | Each library separately to the pooled assembly | [Co-assembly](co-assembly.md) |

If each sample has a BAM mapped only to its own assembly, run single-sample binning for each sample. To use coverage across samples, [prepare a common mapping reference](multi-sample.md#prepare-a-common-mapping-reference) first.

## Try it before installing the full index

The [466 MB demo](quickstart.md) includes an artificial assembly, alignments and a small reference for that example. For your own data, install the complete reference or [build your own index](databases.md#build-an-index-from-your-own-genomes).

[GitHub downloads](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) require access to the private repository. If you already have the ZIP and checksum file, you can [install offline](install.md) without a GitHub login on the analysis computer.
