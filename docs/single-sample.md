# Single-sample binning

Use one assembly with alignments from the same sample. Start in the installed directory with a [reference database](databases.md). The FASTA and coordinate-sorted BAM must describe the same contigs. Keep the BAM index next to the BAM.

## Check the inputs and run

The default sample label is `sample`. Use `--sample` when you want your own label in file names and bin IDs. The short and long options below have the same meaning.

```bash
./taxbins validate --check-bam -i contigs.fa -b reads.bam &&
./taxbins bin -i contigs.fa -b reads.bam -o bins -t 8
```

```bash
./taxbins bin --fasta contigs.fa --bam reads.bam --outdir sample-run --threads 8
```

## Multiple channels from one sample

For one sample sequenced with two technologies, keep the BAMs as separate channels aligned to that one assembly.

```bash
./taxbins bin --mode single --sample siteA -i siteA.fa \
  -b siteA.sr.bam siteA.lr.bam -o hybrid -t 8
```

## Read the output

For the first command, see `bins/summary.tsv` and `bins/refined/sample/bins/`. The hybrid example uses the label `siteA` and outputs to `hybrid/refined/siteA/bins/`. [Verify assignments and exports](outputs.md)

## Existing JSON workflows

This alternative uses paths relative to `samples.json`. Save the following manifest in the project directory.

```json
{
  "samples": [
    {"sample": "siteA", "fasta": "assemblies/siteA.fa",
     "bams": {"SR": "alignments/siteA.sorted.bam"}}
  ]
}
```

```bash
./taxbins bin --manifest samples.json --mode single -o siteA-results -t 8
```
