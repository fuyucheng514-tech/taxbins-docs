<p class="tb-version">User guide &nbsp; / &nbsp; v1.0.0-r3</p>

# TaxBins

TaxBins groups metagenomic contigs into genome bins using taxonomic matches, read coverage and sequence composition. It writes one FASTA file per bin.

[Install TaxBins](install.md){: .tb-primary } [Choose a workflow](#choose-a-workflow){: .tb-secondary } [Try the demo](install.md#demo-zip){: .tb-textlink } [中文教程](zh.md){: .tb-textlink }

## Bin your own sample

**First time on this server?** [Check the server and install the complete package](install.md#host-requirements). If you received the complete ZIP, go from the server check to [unpacking it](install.md#verify-and-install-the-complete-zip).

With the GTDB R232 index installed, open `TaxBins/`. Replace `S01.fa` and `S01.bam` with your file paths and `S01` with your sample ID. You can use absolute paths to keep the data where they are.

```bash
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

**Find your bins** in `bins/refined/S01/bins/`. Open `bins/summary.tsv` for the count and `bins/refined/S01/S01.membership.tsv` to see which contig went into which bin.

| In the command | What to use |
|---|---|
| `-i S01.fa` | Your assembly, with at least 17 contigs of 2,000 bp or longer. |
| `-b S01.bam` | Reads mapped to that assembly and sorted by coordinate. TaxBins finds `S01.bam.bai` or `S01.bam.csi` beside the BAM. |
| `--sample S01` | Your sample ID. For example, `--sample LB` puts the FASTAs in `bins/refined/LB/bins/`. |
| `-o bins` | A new directory for results. For a second run, try `-o bins2`. |
| `-t 8` | Number of CPU threads to use. |

Starting with FASTQ files? Assemble the reads, map each library back to the assembly, then sort and index the BAM.

[Check the inputs first](single-sample.md#check-the-inputs-and-run) · [Use your own reference genomes](databases.md#build-an-index-from-your-own-genomes) · [Read the results](outputs.md)

## Choose a workflow

| What did you assemble? | Where did you map each library? | What to run |
|---|---|---|
| One sample | Its own assembly | [Single sample](single-sample.md) |
| Short and long reads from one sample | Both to the same hybrid assembly | [Single sample with two BAMs](single-sample.md#multiple-channels-from-one-sample) |
| Each sample separately | All libraries to the same combined set of contigs | [Multi-sample](multi-sample.md) |
| Multiple samples together | Each library separately to the pooled assembly | [Co-assembly](co-assembly.md) |

If each sample has a BAM mapped only to its own assembly, run single-sample binning for each sample. To use coverage across samples, [prepare a common mapping reference](multi-sample.md#prepare-a-common-mapping-reference) first.

## Try it before installing the full index

The [466 MB demo](install.md#demo-zip) includes everything needed to [produce three bins from 36 synthetic contigs](quickstart.md). For your own data, use the complete package or a [custom index](databases.md#build-an-index-from-your-own-genomes).

[GitHub downloads](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) require read access to the private repository. With the ZIP and checksum file, you can [install offline](install.md) without a GitHub account on the server.
