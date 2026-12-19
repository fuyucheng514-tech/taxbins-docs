# Multi-sample binning

Use this workflow for **separate assemblies**. Each library must be mapped to the same combined set of contigs. TaxBins uses coverage across libraries and returns one set of bins per assembly.

- Already mapped every library to the combined reference? [Start with the sample sheet](#write-the-sample-sheet-and-run).
- Mapped each library only to its own assembly? [Bin each sample separately](single-sample.md) or start at step 1 to share coverage.
- Assembled the reads together? Use [co-assembly](co-assembly.md).

## 1. Make one FASTA for mapping {#prepare-a-common-mapping-reference}

In `TaxBins/`, put the original assemblies in `assemblies/siteA.fa` and `assemblies/siteB.fa`. Use plain, uncompressed FASTAs with unique contig IDs within each file. An ID can occur in both samples.

Replace `siteA siteB` in the loop with your file names without `.fa`. For example, for `assemblies/LB.fa` and `assemblies/JA.fa` use `LB JA`. The following block creates `combined.fa` on a disk that supports hard links. It leaves your original assemblies in place.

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

**Check `combined.fa`.** A contig called `contig001` in both files now has two IDs, `siteA__contig001` and `siteB__contig001`. If you already have `combined.fa`, the command leaves it unchanged.

## 2. Map each library to the combined FASTA {#map-libraries}

Use your read aligner to map each library to `combined.fa` separately. Sort each BAM by coordinate and create its BAI or CSI index. Use the same reference names, lengths and order in every BAM.

| Library | FASTA for mapping | Sorted and indexed alignment |
|---|---|---|
| siteA | `combined.fa` | `alignments/siteA-to-combined.bam` |
| siteB | `combined.fa` | `alignments/siteB-to-combined.bam` |

## 3. Create the sample sheet {#write-the-sample-sheet-and-run}

From `TaxBins/`, create `samples.tsv` using the **original FASTA for each sample** and its BAM from step 2. Use the sample IDs from step 1. If you already have the sheet, [go to step 4](#bin-cohort).

```bash
(set -C; [[ ! -e samples.tsv && ! -L samples.tsv ]] && printf 'sample\tfasta\tbam\nsiteA\tassemblies/siteA.fa\talignments/siteA-to-combined.bam\nsiteB\tassemblies/siteB.fa\talignments/siteB-to-combined.bam\n' > samples.tsv)
```

Open `samples.tsv`. You should see a header and two sample rows. Check that the paths start from the folder containing `samples.tsv`. Add one row per additional sample using tabs.

## 4. Check the sheet and run {#bin-cohort}

With the [reference index installed](install.md#complete-offline-zip), run these lines from `TaxBins/`. Each assembly needs at least 17 contigs of 2,000 bp or longer. The first command checks the input files and BAM headers. The second creates `cohort/`.

```bash
./taxbins validate --check-bam --mode multi --samples samples.tsv &&
./taxbins bin --mode multi --samples samples.tsv -o cohort -t 8
```

**Expect two sample rows** in `cohort/summary.tsv`. Look for one set of FASTAs in `cohort/refined/siteA/bins/` and another in `cohort/refined/siteB/bins/`.

## If you already use JSON {#existing-json-workflows}

Instead of steps 3 and 4, save this as `cohort.json` in `TaxBins/`, with the paths from steps 1 and 2.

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

Run this command from the folder containing `cohort.json`.

```bash
./taxbins bin --mode multi --manifest cohort.json -o cohort-from-json -t 8
```

The two sample rows are in `cohort-from-json/summary.tsv`.

[Check a sample sheet](inputs.md) · [Read the outputs](outputs.md)
