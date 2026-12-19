# Pooled co-assembly

Use this workflow when reads from several libraries were assembled together into **one FASTA**. Map each library separately to that assembly. Keep one sorted, indexed BAM per library.

For example, replace `pooled.fa` with the shared assembly and `A.bam` and `B.bam` with the two alignments. For more libraries, list the remaining BAMs after `B.bam` in both commands.

## Bin the pooled assembly

Choose a new output directory. Install the [reference database](databases.md) first or specify `--db DIR` on the binning command.

```bash
./taxbins validate --mode coassembly --check-bam -i pooled.fa -b A.bam B.bam &&
./taxbins bin --mode coassembly -i pooled.fa -b A.bam B.bam -o pooled -t 8
```

Supply at least two BAMs with the same reference names, lengths and order. Their order defines the coverage channels. Use `--sample` to replace the default name `pool`.

The result is a **single** collection in `pooled/refined/pool/bins/` with one membership table. If each sample has its own assembly, choose [multi-sample binning](multi-sample.md).

## Name each library

Use the [four-column sample sheet](inputs.md#named-channels-in-one-assembly) to assign readable channel names.

```bash
./taxbins bin --mode coassembly --samples pool.tsv -o pool-from-sheet -t 8
```

## Existing JSON workflows

Save the following as `pooled.json`. The example uses a single pooled FASTA and two library channels.

```json
{
  "samples": [
    {"sample": "pool", "fasta": "assemblies/pooled.fa",
     "bams": {
       "siteA": "alignments/siteA-to-pool.bam",
       "siteB": "alignments/siteB-to-pool.bam"
     }}
  ]
}
```

```bash
./taxbins bin --mode coassembly --manifest pooled.json -o pool-from-json -t 8
```
