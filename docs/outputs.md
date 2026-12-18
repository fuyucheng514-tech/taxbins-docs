# Outputs and verification

Start with `summary.tsv` in the directory named by `-o`. This example uses `./taxbins bin -i contigs.fa -b reads.bam -o bins -t 8`. The default sample name is `sample`.

```text
bins/
├── summary.tsv
├── receipt.json
├── inputs.json
├── taxbins.log
├── initial/
└── refined/sample/
    ├── bins/
    ├── sample.membership.tsv
    ├── sample.binning
    └── run.json
```

| File | Use |
|---|---|
| `summary.tsv` | One row per assembly with sample ID, retained contigs, bin count, FASTA directory and membership file. Paths start at the output root. |
| `receipt.json` | Confirm `"status": "complete"` and verified outputs. Record the version, mode, input and reference hashes and settings. |
| `inputs.json` | Normalized input manifest. Local absolute paths are recorded here and in some logs. Keep the run directory private. |
| `taxbins.log` | Combined stage logs. On failure inspect the tail and the failed step in the receipt. |
| `reference.json` | Local configuration created when `--db` is supplied. |
| `initial/` | Input FASTAs used for refinement and intermediate assignments. |

`bin` writes the summary to stdout and progress to stderr. Use `-q` to keep just the summary on screen. The following example uses `bins/` throughout. Start with a new directory. If you already completed this example, skip to the verification step. `run` retains its earlier human-readable completion message.

```bash
./taxbins bin -i contigs.fa -b reads.bam -o bins -t 8 -q &&
cat bins/summary.tsv
```

Zero exit status indicates success. Invalid syntax usually exits 2. A failed input or runtime check exits nonzero. A failed run may leave partial outputs. Keep the log, correct the cause and choose a fresh directory.

## Files from refinement

| File within `<out>/refined/<name>/` | Contents |
|---|---|
| `<name>.membership.tsv` | Final contig identifier and assigned bin, one row per retained contig. |
| `bins/*.fa` | Nucleotide sequences for each assigned bin in the standard workflow. |
| `<name>.binning` | Assignments in the CAMI/AMBER binning format. |
| `run.json` | Run settings, number of contigs, initial and final bin counts, export count and stage times. |

## Verify the exported sequences

The `bin` workflow checks each FASTA against the final partition and the retained input sequences. To repeat the check on the single-sample run above, use the exact input FASTA prepared for refinement.

```bash
python3 tools/verify_bins.py --fasta bins/initial/inputs/sample/contigs.fa \
  --membership bins/refined/sample/sample.membership.tsv \
  --bins bins/refined/sample/bins --require-all
```

`--require-all` checks that every retained contig is present in the membership table. Every nonempty assigned bin is exported. Run any completeness and contamination assessment separately.

[Resolve an error](troubleshooting.md) · [Command reference](commands.md)
