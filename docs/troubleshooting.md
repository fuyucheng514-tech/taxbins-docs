# Troubleshooting

## The software or database release returns 404

The guide is public, but release assets require read access to the software repository. Check the active GitHub login on the downloading machine. If access is missing, the repository owner must grant permission.

```bash
gh auth status
gh repo view fuyucheng514-tech/TaxBins
```

Use distribution tag `v1.0.0-r1` for the checkout, `v1.0.0` for the two runtime parts, and `gtdb-r232-index-v1` for the reference parts. [Installation](install.md) · [Reference downloads](databases.md)

## A download stopped or a checksum failed

Run `bash tools/fetch-study-index.sh` again. The installer reuses complete, verified parts. On an offline machine, obtain a new copy of the named failing part before retrying `--parts-dir`. Compare the installed database with its manifest using `--verify-only`.

## The installer reports a CPU or glibc mismatch

Check `uname -sm` and `getconf GNU_LIBC_VERSION` on the machine that will run TaxBins. The distributed CPU binaries require Linux x86-64-v3 and glibc 2.38 or newer. The install check examines the host before unpacking the runtime.

## The example works but M4 cannot find my reference

The example uses its own small index. Install the released index for your own metagenomes, or pass `--config` to M4 for a custom index. If you moved an index, generate a new configuration pointing at its current location. [Alternate index location](databases.md#put-the-index-on-a-different-disk)

## FASTA and BAM references do not match

Check contig names and lengths against the reference used to align the reads. In multi-sample runs with independent assemblies, map all libraries to the same combined FASTA with identifiers of the form `sample__contig`. Keep the ordering of reference sequences identical across the BAM headers. [Input conventions](inputs.md) · [Multi-sample preparation](multi-sample.md)

## A small assembly fails during preparation or refinement

M4 retains contigs of at least 2,000 bp. If no contig meets that limit, check that the correct assembly FASTA was supplied. If M4R reports `selected index k out of range`, check the retained contig count for that sample. The 16-neighbour step needs at least 17 retained contigs to have 16 distinct neighbours per contig. Use the [bundled example](quickstart.md) to check the installation independently.

## I see assignments but no FASTA bins

Supply `--write-bins` to `taxbins m4r` and inspect `<out>/<name>/bins/`. To repeat the run, use a fresh output location. The [output guide](outputs.md) shows how to compare the exported FASTAs with the membership table.

## Where can I ask a usage question?

Use the [documentation issue tracker](https://github.com/fuyucheng514-tech/taxbins-docs/issues) for questions about this guide. Issues are public. When reporting an error, include the software version and error message with a minimal artificial example.
