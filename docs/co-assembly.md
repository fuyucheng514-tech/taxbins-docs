# Pooled co-assembly

Use this workflow when you assembled multiple samples together into **one FASTA**. The result is one set of bins. If you assembled each sample separately, use [multi-sample binning](multi-sample.md).

## Bin the pooled assembly

Open `TaxBins/` after [installing the reference index](install.md#complete-offline-zip). For this example you need three inputs.

| File | What to use |
|---|---|
| `pooled.fa` | The assembly of the combined reads. |
| `A.bam` | Reads from library A mapped to `pooled.fa`. |
| `B.bam` | Reads from library B mapped to the same `pooled.fa`. |

Sort each BAM by coordinate and keep its BAI or CSI beside it. Replace the paths in **both commands**. List at least two BAMs. Add any extra libraries after `B.bam` in the same order on both lines.

```bash
./taxbins validate --mode coassembly --check-bam -i pooled.fa -b A.bam B.bam &&
./taxbins bin --mode coassembly -i pooled.fa -b A.bam B.bam -o pooled -t 8
```

**Look for one row named `pool`** in `pooled/summary.tsv`. Open `pooled/refined/pool/bins/` for the sequences. To change the default name, add `--sample Lake01` to both commands. The FASTAs will then be in `pooled/refined/Lake01/bins/`.

## Give libraries names in a sample sheet {#name-each-library}

Use this alternative if you want names such as `siteA` and `siteB` for the coverage channels. [Create `pool.tsv`](inputs.md#named-channels-in-one-assembly) in `TaxBins/` and run the following command there.

```bash
./taxbins bin --mode coassembly --samples pool.tsv -o pool-from-sheet -t 8
```

Open `pool-from-sheet/summary.tsv` for the pooled result and `pool-from-sheet/inputs.json` for the library names.

## If you already use JSON {#existing-json-workflows}

For the same workflow with files in `assemblies/` and `alignments/`, save this as `pooled.json` in `TaxBins/`. Enter one FASTA and one BAM per library.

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

Run the following command from the folder containing `pooled.json`.

```bash
./taxbins bin --mode coassembly --manifest pooled.json -o pool-from-json -t 8
```

You will find a single collection of bin FASTAs under `pool-from-json/refined/pool/bins/`.
