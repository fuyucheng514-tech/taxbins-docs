<p class="tb-version">User guide &nbsp; / &nbsp; v1.0.0-r3</p>

# TaxBins

Recover genome bins from assembled contigs and mapped reads. Supply a FASTA and one or more indexed BAMs. TaxBins writes a membership table and a FASTA file for each nonempty bin.

[Install TaxBins](install.md){: .tb-primary } [Run the example](quickstart.md){: .tb-secondary } [中文教程](zh.md){: .tb-textlink }

## Bin a sample

With the [reference index](databases.md) installed, run from the `TaxBins/` directory. Use a new output path.

```bash
./taxbins bin -i contigs.fa -b reads.bam -o bins -t 8
```

Find the FASTAs in `bins/refined/sample/bins/`. Open `bins/summary.tsv` for the bin count and the location of the membership table. [Read the results](outputs.md)

## Choose a workflow

| Assembly design | Input | Output |
|---|---|---|
| [Single sample](single-sample.md) | One FASTA and one or more BAMs from that sample | One set of bins |
| [Multiple assemblies](multi-sample.md) | One FASTA per sample, BAMs mapped to a combined reference | One set per sample |
| [Pooled co-assembly](co-assembly.md) | One pooled FASTA, one BAM per library | One shared set |

For multiple BAMs, choose the mode explicitly. [Prepare FASTA, BAM and sample sheets](inputs.md) · [Look up flags](commands.md)

## Try it before installing the full index

The **466 MB demo** includes a CPU runtime and a synthetic example. The [quick start](quickstart.md) checks that both the demo and an explicit file-based command assign the same 36 contigs to 3 bins.

[Software downloads](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) require repository read access. Once the appropriate archive is on your Linux machine, installation and binning work offline. [Troubleshooting](troubleshooting.md)
