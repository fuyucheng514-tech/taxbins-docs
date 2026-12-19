# Single-sample binning

Use this page for one sample. Choose [one BAM](#check-the-inputs-and-run) or [short and long reads together](#multiple-channels-from-one-sample). Both give you one set of bins.

Open `TaxBins/` after [installing the reference index](install.md#complete-offline-zip). For a [custom index](databases.md#build-an-index-from-your-own-genomes), add `--db /path/to/index` to `./taxbins bin`.

## 1. Check the inputs and run {#check-the-inputs-and-run}

For sample `S01`, prepare these three files.

| File | What it contains |
|---|---|
| `S01.fa` | The assembly. At least 17 contigs must be 2,000 bp or longer. |
| `S01.bam` | Reads aligned to `S01.fa` and sorted by coordinate. |
| `S01.bam.bai` or `S01.bam.csi` | The BAM index. Keep it beside the BAM. TaxBins finds it automatically. |

Replace the sample name and paths in **both lines**. The first command checks your inputs. If they pass, the second creates `bins/` and runs binning with eight CPU threads. If you ran the [homepage command](index.md#bin-your-own-sample) already, [open its results](outputs.md) or change `-o bins` to `-o bins2`.

```bash
./taxbins validate --check-bam -i S01.fa -b S01.bam --sample S01 &&
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

**Look for a row labelled `S01`** in `bins/summary.tsv`. The `bins` column gives the number of bins. Open `bins/refined/S01/bins/` for the sequences.

## Alternative for a hybrid assembly {#multiple-channels-from-one-sample}

Map short and long reads separately to **the same hybrid assembly**. Sort and index both BAMs. In `TaxBins/`, replace `S01.hybrid.fa` and the two BAM paths. Use `--mode single` because both libraries come from one sample.

```bash
./taxbins bin --mode single --sample S01 -i S01.hybrid.fa \
  -b S01.short.bam S01.long.bam -o hybrid -t 8
```

Open `hybrid/summary.tsv`. Both BAMs contribute to one set of bins in `hybrid/refined/S01/bins/`.

## Read the output

To look up a contig, open `bins/refined/S01/S01.membership.tsv` for the first example or `hybrid/refined/S01/S01.membership.tsv` for the hybrid run. Each row links one retained contig to its bin. [Read the other output files](outputs.md)

## If you already use JSON {#existing-json-workflows}

You can use a file to supply the paths instead of typing them on the command line. For this separate example, save the following as `samples.json` in `TaxBins/`. Replace `siteA` and the two paths. Paths start at the folder holding the JSON file.

```json
{
  "samples": [
    {"sample": "siteA", "fasta": "assemblies/siteA.fa",
     "bams": {"SR": "alignments/siteA.sorted.bam"}}
  ]
}
```

Run this command in the same folder.

```bash
./taxbins bin --manifest samples.json --mode single -o siteA-results -t 8
```

Find the sequences in `siteA-results/refined/siteA/bins/`.
