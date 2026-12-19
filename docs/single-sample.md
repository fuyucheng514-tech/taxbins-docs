# Single-sample binning

Use this workflow when all reads come from one sample, including a sample sequenced with both short and long reads. Run the examples from `TaxBins/` after installing the [reference index](databases.md).

## Check the inputs and run

For sample `S01`, the assembly is `S01.fa`. Map the reads to that assembly, sort the alignments by coordinate and index the BAM. Keep `S01.bam.bai` or `S01.bam.csi` next to `S01.bam`.

Replace the two input paths in **both** commands. The second runs only if the first succeeds. Choose an unused output directory for `-o`.

```bash
./taxbins validate --check-bam -i S01.fa -b S01.bam --sample S01 &&
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

If you already ran the [homepage example](index.md#bin-your-own-sample), [inspect its results](outputs.md) or choose a new output directory. For a custom index, add `--db /path/to/index` to `bin`.

## Multiple channels from one sample

For a hybrid assembly, map the short reads and long reads separately to the **same hybrid FASTA**. Keep one sorted, indexed BAM per technology. Use `--mode single` with both BAMs.

```bash
./taxbins bin --mode single --sample S01 -i S01.hybrid.fa \
  -b S01.short.bam S01.long.bam -o hybrid -t 8
```

## Read the output

| Run | Summary | Bin FASTAs |
|---|---|---|
| One BAM | `bins/summary.tsv` | `bins/refined/S01/bins/` |
| Two technologies | `hybrid/summary.tsv` | `hybrid/refined/S01/bins/` |

The assignment table for the first run is `bins/refined/S01/S01.membership.tsv`. Each row links one retained contig to its bin. [Verify exported sequences](outputs.md#verify-the-exported-sequences)

## Existing JSON workflows

In this separate example for `siteA`, file paths are relative to `samples.json`. Save the following manifest in the project directory.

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
