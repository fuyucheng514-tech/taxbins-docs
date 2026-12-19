# Command reference

Run from a TaxBins **v1.0.0-r3** installation. Examples use `./taxbins`. If the installation directory is on your PATH, you can use `taxbins` from any directory.

```bash
./taxbins --version &&
./taxbins --help &&
./taxbins bin --help &&
./taxbins db --help
```

## Common flags

| Short | Long | Meaning |
|---|---|---|
| `-i` | `--fasta` | One assembled FASTA for `bin` or `validate`. In `db build` use `-i` or `--references` for a reference table. |
| `-b` | `--bam` | List BAM files in the order you want the coverage channels to appear. Each BAM needs a BAI or CSI index. |
| `-o` | `--outdir` | A new directory. `bin` also accepts the older spelling `--out`. |
| `-t` | `--threads` | Number of CPU threads to request. The default is 4 for `bin`. |
| `-q` | `--quiet` | Suppress progress. Keep the summary and log. |
| `-h` | `--help` | Show examples and accepted options. |

## Which input should I use?

| Input | Option |
|---|---|
| One assembly and alignments | `-i contigs.fa -b reads.bam` |
| One assembly with several alignments | Use `--mode single` for the same sample or `--mode coassembly` for pooled libraries |
| Independent assemblies with a common mapping reference | `--mode multi --samples samples.tsv` |
| Existing JSON manifest | `--manifest samples.json`, with the matching `--mode` |

Use only one of `-i`, `--samples` and `--manifest`. Add `--db DIR` if you use a custom index. [Prepare the files](inputs.md) · [Read outputs](outputs.md)

## Existing workflows

A previous JSON manifest works with the current `bin` command. The `run` command keeps its human-readable completion message. The new `bin` command writes TSV to standard output. These examples use separate output directories.

```bash
./taxbins run --manifest samples.json --mode single --out previous --threads 4 &&
./taxbins bin --manifest samples.json --mode single -o current -t 4
```

Use `db verify` to check the frozen index. `verify-index` remains available as an alias.

## taxbins bin

```text
usage: taxbins bin [-h] (-i FASTA | --samples TSV | --manifest JSON) [-b BAM [BAM ...]]
                   [--sample ID] [--mode {single,coassembly,multi}] -o DIR [-t N] [-q]
                   [--db DIR | --config JSON]

bin and verify every assigned contig

optional arguments:
  -h, --help            show this help message and exit

assembly and coverage:
  -i FASTA, --fasta FASTA
                        one assembled FASTA (.fa, .fna or .gz), requires -b
  --samples TSV         tab-separated sample, fasta, bam and optional channel
  --manifest JSON       existing TaxBins JSON manifest
  -b BAM [BAM ...], --bam BAM [BAM ...]
                        indexed, coordinate-sorted BAM(s) mapped to -i
  --sample ID           name for -i (default: sample, or pool in coassembly mode)
  --mode {single,coassembly,multi}
                        single (default), one pooled assembly, or independent assemblies
                        with shared coverage

output and computation:
  -o DIR, --outdir DIR, --out DIR
                        new output directory, never overwritten
  -t N, --threads N     requested threads (default: 4)
  -q, --quiet           suppress progress, keep the log and TSV

reference:
  --db DIR              index directory (default: installed R232)
  --config JSON         advanced reference configuration

Examples
  taxbins bin -i contigs.fa -b reads.bam -o out -t 8
  taxbins bin --mode coassembly -i pooled.fa -b A.bam B.bam -o pooled
  taxbins bin --mode multi --samples samples.tsv -o cohort
  taxbins bin --manifest samples.json -o out --db my-index

Use --mode single for multiple channels from one sample.
Multi-sample BAMs must use the same sample__contig reference.
Each assembly needs at least 17 retained contigs of 2,000 bp or more.
All nonempty bins are exported, regardless of total bin length.

Outputs relative to DIR
  summary.tsv                    also written to stdout by bin
  refined/<sample>/bins/         one FASTA per nonempty bin
  refined/<sample>/*.membership.tsv
  inputs.json, receipt.json, taxbins.log
```

## taxbins validate

```text
usage: taxbins validate [-h] (-i FASTA | --samples TSV | --manifest JSON)
                        [-b BAM [BAM ...]] [--sample ID]
                        [--mode {single,coassembly,multi}] [--check-bam]

check sample names, FASTA records and BAM/index paths without running the model

optional arguments:
  -h, --help            show this help message and exit
  --check-bam           also check BAM headers, reference lengths and end markers with
                        bundled samtools on Linux

assembly and coverage:
  -i FASTA, --fasta FASTA
                        one assembled FASTA (.fa, .fna or .gz), requires -b
  --samples TSV         tab-separated sample, fasta, bam and optional channel
  --manifest JSON       existing TaxBins JSON manifest
  -b BAM [BAM ...], --bam BAM [BAM ...]
                        indexed, coordinate-sorted BAM(s) mapped to -i
  --sample ID           name for -i (default: sample, or pool in coassembly mode)
  --mode {single,coassembly,multi}
                        single (default), one pooled assembly, or independent assemblies
                        with shared coverage

BAM headers and reference dictionaries are checked during binning.
Example: taxbins validate -i contigs.fa -b reads.bam
```

## taxbins demo

```text
usage: taxbins demo [-h] [DIR]

run the bundled example on three synthetic references

positional arguments:
  DIR         new example directory (default: taxbins-example)

optional arguments:
  -h, --help  show this help message and exit
```

## taxbins db

```text
usage: taxbins db [-h] ACTION ...

install, verify or build a reference database

optional arguments:
  -h, --help  show this help message and exit

database actions:
  ACTION
    install   restore the bundled R232 index offline
    verify    verify all 45 installed R232 files
    build     create an index from your own reference FASTAs

Examples
  taxbins db install
  taxbins db verify
  taxbins db build -i references.tsv -o my-index -t 4
```

## taxbins db install

```text
usage: taxbins db install [-h] [--db DIR]

restore the bundled R232 index offline

optional arguments:
  -h, --help  show this help message and exit
  --db DIR    R232 index directory (default: packaged path)
```

## taxbins db verify

```text
usage: taxbins db verify [-h] [--db DIR]

verify all 45 installed R232 files

optional arguments:
  -h, --help  show this help message and exit
  --db DIR    R232 index directory (default: packaged path)
```

## taxbins db build

```text
usage: taxbins db build [-h] -i TSV -o DIR [-t N]

Build a custom index from a TSV with accession, species and path. Requires rustc.

optional arguments:
  -h, --help            show this help message and exit
  -i TSV, --references TSV
                        reference table
  -o DIR, --outdir DIR  new index directory
  -t N, --threads N     threads (default: 4)
```

## taxbins doctor

```text
usage: taxbins doctor [-h]

check the CPU runtime and bundled tools

optional arguments:
  -h, --help  show this help message and exit
```
