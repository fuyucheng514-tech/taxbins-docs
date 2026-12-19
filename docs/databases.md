# Reference databases

TaxBins uses the reference index to look up taxonomic matches. Map your reads to your **sample assembly** when preparing BAMs.

| What do you have? | What to do |
|---|---|
| The installer already reported `Verified all 45 frozen index files` | [Run your samples](index.md#choose-a-workflow). TaxBins finds the default index automatically. |
| The complete ZIP, unpacked | [Restore GTDB R232](#restore-the-frozen-gtdb-r232-index) or [use a different disk](#place-the-index-on-another-disk). |
| A Git clone | [Download the reference files](#fetch-assets) first. |
| Your own reference genomes | [Build a custom index](#build-an-index-from-your-own-genomes). |

## Restore GTDB R232 {#restore-the-frozen-gtdb-r232-index}

In `complete-r3/TaxBins/`, run these two lines to install the CPU tools and restore the bundled database offline. The 78 compressed parts total 15.67 GB. Setup checks the parts and restores 33.21 GB of index files.

```bash
bash setup.sh --study &&
./taxbins db verify
```

**Look for `Verified all 45 frozen index files in` and the database path.** You can now [bin your own sample](single-sample.md) without adding `--db`. To resume an interrupted installation, run the same block again from that directory.

### Download files for a Git clone only {#fetch-assets}

If you cloned the private repository, open the cloned `TaxBins/` folder on a connected machine with GitHub CLI access. Download the runtime and the reference parts once.

```bash
python3 tools/get-taxbins.py complete --assets-only
```

When you see `Next: bash setup.sh --study`, the files are in `assets/runtime/` and `assets/index/`. Choose the [default installation](#restore-the-frozen-gtdb-r232-index) or a [separate disk](#place-the-index-on-another-disk).

## Place the index on another disk

From the unpacked complete package or a clone with the files above, choose a new directory on the larger disk. Replace both occurrences of `/data/taxbins/r232` with its path. Here `--demo` installs the runtime alone. The next two lines install and check the full GTDB R232 index on the other disk.

```bash
bash setup.sh --demo &&
./taxbins db install --db /data/taxbins/r232 &&
./taxbins db verify --db /data/taxbins/r232
```

The message `Verified all 45 frozen index files in` should show your chosen path. To run a sample, put that same path after `--db`. Replace the input paths and sample name as in the [single-sample example](single-sample.md).

```bash
./taxbins bin -i S01.fa -b S01.bam --sample S01 -o bins -t 8 \
  --db /data/taxbins/r232
```

Your bins are in `bins/refined/S01/bins/`. Reuse the same `--db` path for future samples.

## Build an index from your own genomes

Use this option when you want to choose which genomes TaxBins searches. The [demo package](install.md#demo-zip) provides the runtime. If you have only unpacked the ZIP, run `bash setup.sh --demo` in `TaxBins/` and wait for `Ready.` You also need `rustc` with Rust 2021 support and a system linker.

### 1. List your reference genomes

Prepare one nucleotide FASTA per species, plain or gzip-compressed. From `TaxBins/`, use this example to create a tab-separated file named `references.tsv`.

```bash
(set -C; [[ ! -e references.tsv && ! -L references.tsv ]] && printf 'accession\tspecies\tpath\nref_001\tReference species A\trefs/a.fna.gz\nref_002\tReference species B\trefs/b.fna\n' > references.tsv)
```

Open the file and replace the examples with your own rows. Keep the header. Use a unique `accession` and `species` for each row. The `path` column points to a FASTA relative to `references.tsv` or to an absolute path.

### 2. Build the index once

From the same directory, choose a new output name for the index and set the number of threads.

```bash
./taxbins db build -i references.tsv -o reference-index -t 8
```

Look for your reference species count and the path to `reference-index/runtime_config.json`. The builder checks the index metadata. The separate `db verify` command is for the packaged GTDB R232 files.

### 3. Use your index

Replace `S01.fa`, `S01.bam` and `S01` with the sample paths and name. Give `--db` the **directory** produced in step 2.

```bash
./taxbins bin -i S01.fa -b S01.bam --sample S01 -o custom-run -t 8 \
  --db reference-index
```

Open `custom-run/summary.tsv` for the count and `custom-run/refined/S01/bins/` for the sequences.

[Choose another workflow](index.md#choose-a-workflow) · [Find a missing index](troubleshooting.md#runtime-or-reference-missing)
