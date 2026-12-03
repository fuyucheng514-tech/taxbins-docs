# Pooled co-assembly

Use this workflow when reads from several libraries have already been assembled together into **one** FASTA. Keep the abundance information from each library by mapping it separately to the pooled assembly.

## Write the manifest

In `pooled.json`, make one sample entry for the shared assembly. Give each library its own BAM channel. Coordinate-sort and index the BAMs. This manifest has two library channels.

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

## Use the multi-sample preparation mode

The M4 option for the pooled workflow is `--mode multi`. The single assembly entry named `pool` determines the output grouping. Run the commands from the software checkout after installing the database. [Reference databases](databases.md)

```bash
TB="$PWD/software/TaxBins-1.0.0/bin/taxbins"
"$TB" m4 --manifest pooled.json --mode multi --threads 32 \
  --out pooled-m4 --stop-after-prepared

"$TB" m4r --prep pooled-m4/prepared/pool \
  --fasta pooled-m4/inputs/pool/contigs.fa --name pool \
  --out pooled-refined --threads 8 --write-bins

python3 tools/verify_bins.py --fasta pooled-m4/inputs/pool/contigs.fa \
  --membership pooled-refined/pool/pool.membership.tsv \
  --bins pooled-refined/pool/bins
```

The final membership table and the single set of bin FASTAs are under `pooled-refined/pool/`. For separately assembled samples, use the [multi-sample workflow](multi-sample.md).
