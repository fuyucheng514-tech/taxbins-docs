# Prepare your input files

Start with one **FASTA** per assembly, a coordinate-sorted **BAM** per library and a **BAI or CSI** index beside each BAM. You can pass these files directly or list them in a sample sheet.

| If you have | Use | Example |
|---|---|---|
| One assembly, one BAM | File paths | [One sample](single-sample.md#check-the-inputs-and-run) |
| One assembly, two sequencing technologies | File paths with `--mode single` | [Hybrid data](single-sample.md#multiple-channels-from-one-sample) |
| Independent assemblies with shared coverage | One row per sample | [Create `samples.tsv`](#multiple-assemblies) |
| One pooled assembly | One BAM per library | [Use file paths](co-assembly.md) or [create `pool.tsv`](#named-channels-in-one-assembly) |

## Contig requirements

Use a nucleotide FASTA, plain or compressed with a `.gz` suffix. Each assembly needs at least 17 contigs of 2,000 bp or longer to find 16 neighbours per contig. TaxBins exports every nonempty bin regardless of total bin length.

The first word after `>` is the contig ID. Within one assembly, give each contig a distinct ending after the last `__`. For example, `left__42` and `right__42` both end in `42`.

## One assembly

For `S01.fa`, use a BAM mapped to that same FASTA. For example, place `S01.bam.bai` next to `S01.bam`. From `TaxBins/`, replace both paths and check the files before running the model.

```bash
./taxbins validate --check-bam -i S01.fa -b S01.bam --sample S01
```

**Look for** `File, BAM quickcheck and reference dictionary checks passed.` The check reads the BAM header, reference names and lengths, sort declaration and end markers. It does not compare the reference bases. [Run the sample](single-sample.md)

## Multiple assemblies

This example uses two original FASTAs and two BAMs mapped to [one combined reference](multi-sample.md#prepare-a-common-mapping-reference). In `TaxBins/`, replace the example names and paths, then create a tab-separated sheet. If you already have `samples.tsv`, go straight to the check below.

```bash
(set -C; [[ ! -e samples.tsv && ! -L samples.tsv ]] && printf 'sample\tfasta\tbam\nsiteA\tassemblies/siteA.fa\talignments/siteA-to-combined.bam\nsiteB\tassemblies/siteB.fa\talignments/siteB-to-combined.bam\n' > samples.tsv)
```

Open `samples.tsv`. You should see three columns, `sample`, `fasta` and `bam`, and a row for each sample. Check the table and alignments from the same directory.

```bash
./taxbins validate --mode multi --samples samples.tsv --check-bam
```

When you see `checks passed.`, [run the multi-sample command](multi-sample.md#bin-cohort).

## Named channels in one assembly

A channel is one library's coverage along the assembly. To give each library a name, add a fourth column, `channel`. Repeat the same sample and FASTA on each row. In `TaxBins/`, create `pool.tsv` for two libraries mapped to `pooled.fa`.

```bash
(set -C; [[ ! -e pool.tsv && ! -L pool.tsv ]] && printf 'sample\tfasta\tbam\tchannel\npool\tpooled.fa\tA.bam\tsiteA\npool\tpooled.fa\tB.bam\tsiteB\n' > pool.tsv)
```

The two rows have the same sample name, `pool`, and different channels, `siteA` and `siteB`. [Run this sheet in co-assembly mode](co-assembly.md#name-each-library).

## File paths and names

- For `-i` and `-b`, paths start in the directory where you run the command. For TSV or JSON, paths start in the folder holding the file. Absolute paths work in either case.
- Use UTF-8 for input tables. Start sample and channel names with a letter or digit. Use up to 120 characters from `A–Z`, `a–z`, `0–9`, `_`, `.` and `-`. Avoid a final underscore or two consecutive underscores. The default TSV channel is `SR`.
- List the BAMs in the order you want their coverage used. They must share the reference names, lengths and order. Check the resulting order in `inputs.json`.

## JSON for existing workflows

If your workflow uses JSON, supply `--manifest` instead of `--samples`. In v1.0.0-r3, sample order and the order of keys in each `bams` object set the coverage order. Keep key sorting turned off when saving. For the examples below, put each JSON file in `TaxBins/` alongside `assemblies/` and `alignments/`.

### One sample

Save as `samples.json`. Replace `siteA` and the two file paths.

```json
{
  "samples": [
    {
      "sample": "siteA",
      "fasta": "assemblies/siteA.fa",
      "bams": {"SR": "alignments/siteA.sorted.bam"}
    }
  ]
}
```

[Run `samples.json`](single-sample.md#existing-json-workflows). For a hybrid assembly, list both alignments in `bams`, for example `{"SR": "siteA.sr.bam", "LR": "siteA.lr.bam"}`.

### Coverage across samples

Save as `cohort.json`. Use each sample's original assembly and the BAM mapped to `combined.fa`.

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

[Run `cohort.json`](multi-sample.md#existing-json-workflows) to get separate bins for each sample.

### One pooled assembly

Save as `pooled.json`. Give each library a channel under the same assembly.

```json
{
  "samples": [
    {"sample": "pool", "fasta": "assemblies/pooled.fa",
     "bams": {"siteA": "alignments/siteA-to-pool.bam",
              "siteB": "alignments/siteB-to-pool.bam"}}
  ]
}
```

[Run `pooled.json`](co-assembly.md#existing-json-workflows) to get one set of bins.
