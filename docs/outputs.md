# Find your results

The [single-sample example](single-sample.md) uses `-o bins` and `--sample S01`. Replace these names in the paths below if you used different ones.

| What do you want to know? | Where to look |
|---|---|
| How many bins did I get? | The `bins` column in `bins/summary.tsv`. |
| Where are the sequences? | One `.fa` file per nonempty bin in `bins/refined/S01/bins/`. |
| Which bin contains a contig? | Find its ID in `bins/refined/S01/S01.membership.tsv`. |
| Did the run finish? | Look for `"status": "complete"` and `"verified": true` for each assembly in `bins/receipt.json`. |

The count includes all nonempty bins. To count high-quality bins, assess completeness and contamination separately.

## Read the summary

If the run is already complete, open the terminal in `TaxBins/` and print its summary.

```bash
cat bins/summary.tsv
```

Expect one row per assembly. The first three columns show the sample ID, retained contig count and bin count. The last two give the directory of FASTAs and the assignment file, both relative to `bins/`.

### Optional quiet run

If you have not run the sample yet, use `-q` to hide progress messages. Replace the input paths and choose a new output directory. This example shows the saved summary when the run finishes.

```bash
./taxbins bin -i S01.fa -b S01.bam --sample S01 -o bins -t 8 -q > /dev/null &&
cat bins/summary.tsv
```

Look for the `S01` row. Stage details are in `bins/taxbins.log`.

## Files from refinement

The single-sample example creates the following files and directories.

```text
bins/
├── summary.tsv
├── receipt.json
├── inputs.json
├── taxbins.log
├── initial/
└── refined/S01/
    ├── bins/
    ├── S01.membership.tsv
    ├── S01.binning
    └── run.json
```

| File | What you can find there |
|---|---|
| `inputs.json` | Sample names, input paths and coverage channel order. |
| `taxbins.log` | Messages from each stage. [Find a failed step](troubleshooting.md#a-run-stopped-after-creating-outputs). |
| `reference.json` | The local reference configuration when you specify `--db`. |
| `initial/` | Intermediate assignments and the input sequences used for refinement. |
| `refined/S01/S01.binning` | Contig assignments in CAMI/AMBER format. |
| `refined/S01/run.json` | Settings, initial and final counts, exported bins and stage times. |

## Verify the exported sequences

TaxBins checks each exported FASTA during binning. To repeat this check from `TaxBins/`, use the FASTA that TaxBins prepared for refinement, the final membership table and the directory of exported bins.

```bash
python3 tools/verify_bins.py --fasta bins/initial/inputs/S01/contigs.fa \
  --membership bins/refined/S01/S01.membership.tsv \
  --bins bins/refined/S01/bins --require-all
```

**Look for `Verified … assigned contigs in … bins`.** The two counts should match the `contigs` and `bins` columns in the sample's summary. `--require-all` checks that every retained contig has an assignment.

[Resolve an error](troubleshooting.md) · [Command reference](commands.md)
