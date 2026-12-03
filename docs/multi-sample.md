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

Map the reads from each library separately against `combined.fa`. Coordinate-sort and index each resulting BAM. Use the original per-sample FASTAs in the manifest. TaxBins adds the same prefixes when it ingests them. All BAM headers must use the same reference dictionary, including contig order.

## Write the manifest

Save this example as `cohort.json`. Each BAM contains one library mapped to the combined reference.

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

## Prepare once and refine each sample

Run from the software checkout with the [reference index](databases.md) installed. Supply a new output directory for M4.

```bash
TB="$PWD/software/TaxBins-1.0.0/bin/taxbins"
"$TB" m4 --manifest cohort.json --mode multi --threads 32 \
  --out cohort-m4 --stop-after-prepared

for sample in siteA siteB; do
  "$TB" m4r --prep "cohort-m4/prepared/$sample" \
    --fasta "cohort-m4/inputs/$sample/contigs.fa" --name "$sample" \
    --out cohort-refined --threads 8 --write-bins
  python3 tools/verify_bins.py --fasta "cohort-m4/inputs/$sample/contigs.fa" \
    --membership "cohort-refined/$sample/$sample.membership.tsv" \
    --bins "cohort-refined/$sample/bins"
done
```

The two FASTA sets are under `cohort-refined/siteA/bins/` and `cohort-refined/siteB/bins/`. Each sample has its own final membership table.
