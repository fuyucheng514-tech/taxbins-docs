# Troubleshooting

Find the message or step where you stopped. After fixing an input or installation issue, use a new output directory for the next binning run.

## The server check stopped {#server-check}

| What you see | What to do |
|---|---|
| `Missing: zstd` or another tool name | Install the named tool or ask your server administrator to provide it. |
| `Python 3.9+ required` | Use an environment where `python3` starts Python 3.9 or later. |
| `Linux x86-64 required` | Select a Linux x86-64 machine for the packaged runtime. |
| `glibc 2.38+ required` | Choose a Linux environment with glibc 2.38 or newer. |
| `Cannot confirm x86-64-v3 support` | Ask the administrator to check the CPU features available to this node or virtual machine. |

Repeat the [server check](install.md#host-requirements). When the last line says `Host checks passed`, continue with your installation.

## GitHub reports 404 or cannot find a release

On the computer downloading the files, open a terminal and check which account the GitHub CLI is using and whether it can read the release.

```bash
gh auth status &&
gh release view v1.0.0-r3 -R fuyucheng514-tech/TaxBins
```

You should see the signed-in account and release v1.0.0-r3. If you can only open the public guide, ask the repository owner for read access or for the [ZIP and checksum file](install.md#verify-and-install-the-complete-zip).

## A download stopped or a checksum failed

**The connection dropped during the full download.** If `get-taxbins.py` and `SHA256SUMS.txt` are already in the download folder, run the following there. The helper checks and reuses completed files in `.taxbins-cache/`.

```bash
grep -Fx 'aeba311644ab88a103439c2c963bd90de732f2de18ff995ec271d00c4489fc08  get-taxbins.py' SHA256SUMS.txt | sha256sum -c - &&
python3 -I get-taxbins.py complete &&
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c -
```

When you see `TaxBins-1.0.0-r3-complete.zip: OK`, [unpack the ZIP](install.md#verify-and-install-the-complete-zip). If either download file is missing, start [A1](install.md#complete-offline-zip) in an empty directory.

**A file failed verification.** For a part named in `Incorrect SHA-256`, move that file out of the cache and resume the download. For a ZIP or helper that failed its checksum, download a fresh copy and the matching `SHA256SUMS.txt` from the same release.

## Runtime or reference missing

From `TaxBins/`, use `./taxbins doctor` to check the CPU tools.

- If the runtime is missing, run `bash setup.sh --demo` in the unpacked demo or complete package. Look for `Ready.`
- If the full GTDB index is missing, [restore it from the complete package](databases.md#restore-the-frozen-gtdb-r232-index). The demo ZIP contains a small index for the example.
- If the index is elsewhere, add `--db` and the [index directory](databases.md#place-the-index-on-another-disk) to `./taxbins bin`.

## BAM error or unexpected number of assemblies

For a single sample, open `TaxBins/`, replace the paths and check the files without running the model.

```bash
./taxbins validate --check-bam -i S01.fa -b S01.bam --sample S01
```

You should see `File, BAM quickcheck and reference dictionary checks passed.` If the command reports a file or alignment error, check the following.

- Keep a BAI or CSI beside each coordinate-sorted BAM. Use the FASTA that you used for mapping.
- For multiple BAMs, match the reference names, lengths and order. Use [co-assembly](co-assembly.md) for a pool and [single-sample mode](single-sample.md) for two technologies from one sample.
- For [separate assemblies with shared coverage](multi-sample.md), use original per-sample FASTAs and align every library to the same prefixed reference.
- Resolve paths in TSV and JSON relative to the file containing them. Resolve direct command arguments relative to your working directory.

## Ambiguous contig identifier

Within one assembly, TaxBins compares the part of each contig ID after the last `__`. For example, `left__42` and `right__42` both end in `42`. Give each contig a unique suffix. If you change the FASTA identifiers, regenerate the corresponding alignments and indexes.

## Too few eligible contigs

Check the number of contigs at least 2,000 bp long in **each assembly**. The model needs at least 17 to find 16 neighbours per retained contig.

## A run stopped after creating outputs

In `TaxBins/`, replace `bins` with your output directory. If the run created a log and receipt, use these commands to see the last messages and the recorded status.

```bash
tail -n 30 bins/taxbins.log &&
cat bins/receipt.json
```

Look for `failed_step` if the status is `incomplete`. If the status is `complete`, [open your results](outputs.md). For help with a failed step, share the software version, command and error message with local sample names and paths removed.
