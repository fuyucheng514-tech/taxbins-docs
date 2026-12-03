# Single-sample binning

Use this workflow for an independently assembled metagenome. The BAM is aligned to that assembly. You will get one set of bins for the sample.

## Prepare the files

Place `assemblies/siteA.fa` and `alignments/siteA.sorted.bam` in your project and keep its BAM index beside it. Save the JSON below in `samples.json`.

```json
{
  "samples": [
    {"sample": "siteA", "fasta": "assemblies/siteA.fa",
     "bams": {"SR": "alignments/siteA.sorted.bam"}}
  ]
}
```

## Run M4 and M4R

These commands assume the software checkout is your working directory, `samples.json` is there, and the [released index](databases.md) is installed at its default location. Choose fresh output directories. For a custom index, add `--config /path/to/runtime_config.json` to M4.

```bash
TB="$PWD/software/TaxBins-1.0.0/bin/taxbins"

"$TB" m4 --manifest samples.json --mode single --threads 16 \
  --out siteA-m4 --stop-after-prepared

"$TB" m4r --prep siteA-m4/prepared/siteA \
  --fasta siteA-m4/inputs/siteA/contigs.fa --name siteA \
  --out siteA-refined --threads 8 --write-bins
```

## Check the bins

Use the FASTA produced by M4 for the sample. It uses the same identifiers as the final membership table.

```bash
python3 tools/verify_bins.py --fasta siteA-m4/inputs/siteA/contigs.fa \
  --membership siteA-refined/siteA/siteA.membership.tsv \
  --bins siteA-refined/siteA/bins
```

The final genome FASTAs are under `siteA-refined/siteA/bins/`. [Output files](outputs.md)
