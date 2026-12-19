# Troubleshooting

Start with the command that failed. A completed run has `"status": "complete"` in `receipt.json`. After an error, keep the failed directory and choose a fresh output path for the retry.

## GitHub reports 404 or cannot find a release

Sign in with an account that has read access to the private software repository. Access to these documentation pages is independent of access to the software.

```bash
gh auth status &&
gh release view v1.0.0-r3 -R fuyucheng514-tech/TaxBins
```

If the account lacks access, ask the repository owner for read permission. Do not include tokens or confidential paths in an issue report.

## A download stopped or a checksum failed

Repeat the same download command in its original directory. The helper verifies existing files before reusing them. On a checksum mismatch, keep the suspect file separately and obtain a fresh copy of that part. Use an ordinary local filesystem with hard-link support. Allow space for the ZIP and cache. [Installation options](install.md)

## Runtime or reference missing

Run `bash setup.sh --demo` from a demo or complete extraction. For a clone, download the required assets first. Once the runtime is installed, check it with `./taxbins doctor`. Use `./taxbins db verify` for the frozen index. Supply `--db DIR` on every run using a [custom reference](databases.md).

## BAM error or unexpected number of assemblies

```bash
./taxbins validate --check-bam -i contigs.fa -b reads.bam
```

- Keep a BAI or CSI beside each coordinate-sorted BAM.
- Match the reference names, lengths and order across BAMs.
- Use `--mode coassembly` with at least two BAMs mapped to the pooled FASTA. Use `--mode single` for multiple channels of the same sample.
- For `--mode multi`, use original per-sample FASTAs and align every library to the [same prefixed reference](multi-sample.md#prepare-a-common-mapping-reference).
- Resolve TSV and JSON paths relative to the file containing them. Resolve direct file arguments relative to your working directory.

## Ambiguous contig identifier

Within one assembly, TaxBins compares the part of each contig ID after the last `__`. For example, `left__42` and `right__42` both end in `42`. Use distinct suffixes within the assembly. If you change the FASTA identifiers, regenerate the corresponding alignments and indexes.

## Too few eligible contigs

Each assembly needs at least 17 contigs of 2,000 bp or longer. This permits 16 neighbours per retained contig. The size rule applies before binning. Every nonempty assigned bin is exported.

## A run stopped after creating outputs

Inspect the last messages and the recorded status in the output directory. Change `bins` to the directory you used.

```bash
tail -n 30 bins/taxbins.log &&
cat bins/receipt.json
```

For a support request, include the software version, command and relevant error after removing local identifiers. [Check the expected files](outputs.md)
