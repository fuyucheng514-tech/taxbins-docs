# Multi-sample binning

Use this workflow when each sample has its own assembly and you want to use coverage across the libraries. Each assembly keeps its own output bins.

## Prepare a common mapping reference

For the example below, the assemblies are `assemblies/siteA.fa` and `assemblies/siteB.fa`. Prefix every contig in the combined mapping FASTA with its owning sample and two underscores, such as `siteA__contig001`. This Bash command builds the combined FASTA from unprefixed input headers.

```bash
for sample in siteA siteB; do
  awk -v owner="$sample" '/^>/ {print ">" owner "__" substr($1, 2); next} {print}' \
    "assemblies/$sample.fa"
done > combined.fa
```

Map the reads from each library separately against `combined.fa`. Coordinate-sort and index each resulting BAM. Use the original per-sample FASTAs in the sample sheet. TaxBins adds the same prefixes when it ingests them. All BAM headers must use the same reference dictionary, including contig order.

## Write the sample sheet and run

Use the same sample IDs as the prefixes in `combined.fa`. In this example, the `assemblies/` and `alignments/` directories are next to `samples.tsv`. The command creates a tab-separated file with one row per sample. Install the [reference index](databases.md) before binning.

```bash
printf 'sample\tfasta\tbam\nsiteA\tassemblies/siteA.fa\talignments/siteA-to-combined.bam\nsiteB\tassemblies/siteB.fa\talignments/siteB-to-combined.bam\n' > samples.tsv
./taxbins validate --check-bam --mode multi --samples samples.tsv
./taxbins bin --mode multi --samples samples.tsv -o cohort -t 8
```

Check `cohort/summary.tsv` for two rows. The two FASTA sets are under `cohort/refined/siteA/bins/` and `cohort/refined/siteB/bins/`. Each assembly needs at least 17 retained contigs of 2,000 bp or longer.

If each library was aligned solely to its own assembly, [bin each sample separately](single-sample.md) or realign to the shared mapping reference first.

## Existing JSON workflows

Save the following as `cohort.json` for the same inputs.

```json
{
  "samples": [
    {"sample": "siteA", "fasta": "assemblies/siteA.fa",
     "bams": {"SR": "alignments/siteA-to-combined.bam"}},
    {"sample": "siteB", "fasta": "assemblies/siteB.fa",
     "bams": {"SR": "alignments/siteB-to-combined.bam"}}
  ]
}
```

```bash
./taxbins bin --mode multi --manifest cohort.json -o cohort-from-json -t 8
```

[Check a sample sheet](inputs.md) · [Read the outputs](outputs.md)
