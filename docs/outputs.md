# Outputs and verification

For a refinement run with `--out siteA-refined --name siteA`, open `siteA-refined/siteA/`.

| Output | What it contains |
|---|---|
| `siteA.membership.tsv` | Final contig-to-bin assignments, with the header `contig` and `bin` |
| `bins/*.fa` | One nucleotide FASTA per nonempty assigned bin when `--write-bins` is supplied |
| `siteA.binning` | Assignments in the CAMI/AMBER binning format |
| `run.json` | Run settings, input contig count, bin counts, export count and stage timings |

Contig identifiers in the membership table match the per-sample FASTA written by M4. The sample prefix helps distinguish contigs with the same original name across assemblies.

## Check the final partition

From the software checkout, run the checker on the per-sample M4 FASTA, the **final** membership table, and the directory of exported bins. The paths below correspond to the single-sample workflow. [Single-sample binning](single-sample.md)

```bash
python3 tools/verify_bins.py --fasta siteA-m4/inputs/siteA/contigs.fa \
  --membership siteA-refined/siteA/siteA.membership.tsv \
  --bins siteA-refined/siteA/bins
```

The check compares the bin name, contig identifier and nucleotide sequence of each export with the corresponding assignment and input. To also require that every input identifier occurs in the final membership table, add `--require-all`.

## Locate intermediate assignments

`PREPARED_ONLY.json` in the M4 output identifies the prepared directories. Each sample's prepared directory contains `native/membership.tsv` with the initial M4 assignments. Use the membership file in the M4R output when analysing the final bins.

The 2,000 bp threshold applies to input contigs. FASTA export retains all nonempty assigned bins. Genome completeness and contamination require a separate downstream quality assessment.
