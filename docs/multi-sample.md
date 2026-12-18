# Multi-sample binning

Use this workflow when each sample has its own assembly and you want to use coverage across the libraries. Each assembly keeps its own output bins.

## Prepare a common mapping reference

For the example below, the assemblies are `assemblies/siteA.fa` and `assemblies/siteB.fa`. Prefix every contig in the combined mapping FASTA with its owning sample and two underscores, such as `siteA__contig001`. Use plain FASTAs with unprefixed headers. Both must be readable and contain nonempty records with distinct IDs. This command checks both files before publishing `combined.fa`. Existing files are preserved. Use a local filesystem with hard links.

```bash
(
  set -eu -o pipefail
  tmp=$(mktemp ./combined.fa.XXXXXX)
  trap 'rm -f -- "$tmp"' EXIT
  for sample in siteA siteB; do
    file="assemblies/$sample.fa"
    [[ -s "$file" && -r "$file" ]] || { echo "Missing or empty: $file" >&2; exit 1; }
    awk -v owner="$sample" '
      /^>/ {
        id=substr($1, 2)
        if (length(id)==0 || seen[id]++ || (records && !seq)) exit 1
        records++; seq=0
        print ">" owner "__" id
        next
      }
      NF { if (!records) exit 1; seq=1; print }
      END { if (!records || !seq) exit 1 }
    ' "$file" || { echo "Cannot merge $file" >&2; exit 1; }
  done > "$tmp"
  ln -T -- "$tmp" combined.fa
)
```

Map the reads from each library separately against `combined.fa`. Coordinate-sort and index each resulting BAM. Use the original per-sample FASTAs in the sample sheet. TaxBins adds the same prefixes when it ingests them. All BAM headers must use the same reference dictionary, including contig order.

## Write the sample sheet and run

Use the same sample IDs as the prefixes in `combined.fa`. In this example, the `assemblies/` and `alignments/` directories are next to `samples.tsv`. The command creates a new tab-separated file with one row per sample. If `samples.tsv` already exists, inspect it and run only the last two commands once it is ready. Install the [reference index](databases.md) before binning.

```bash
(set -C; [[ ! -e samples.tsv && ! -L samples.tsv ]] && printf 'sample\tfasta\tbam\nsiteA\tassemblies/siteA.fa\talignments/siteA-to-combined.bam\nsiteB\tassemblies/siteB.fa\talignments/siteB-to-combined.bam\n' > samples.tsv) &&
./taxbins validate --check-bam --mode multi --samples samples.tsv &&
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
