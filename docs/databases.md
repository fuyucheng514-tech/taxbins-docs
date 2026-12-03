# Reference databases

The small tutorial includes a matching artificial index. For a metagenome, use the prebuilt **GTDB R232** index or make an index from your own reference genomes. The two approaches use the same M4 entry point.

## Download the released index

Run these commands from the software checkout after installing the CPU runtime. The download uses your GitHub login and requires read access to the private software repository. [Reference release](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/gtdb-r232-index-v1)

```bash
gh auth status
bash tools/fetch-study-index.sh
```

| Download | Installed index | Free space to allow |
|---|---|---|
| 15.67 GB in 78 parts | 33.21 GB in 45 files | 55 GB for the software, cache and installed index on the same filesystem |

The installer verifies each downloaded part, restores the index and checks the 45 files against their recorded SHA-256 values. A repeated invocation reuses completed, verified downloads. Use the verification command to recheck an installed index.

```bash
bash tools/fetch-study-index.sh --verify-only
```

## Install offline

On a computer signed in to GitHub, collect all the parts in one directory.

```bash
gh release download gtdb-r232-index-v1 --repo fuyucheng514-tech/TaxBins \
  --pattern 'taxbins-gtdb-r232-v1.tar.zst.part*' --dir index-parts
```

Copy `index-parts/` to the offline Linux machine. Run the installer in the software checkout and give it the path to the copied directory.

```bash
bash tools/fetch-study-index.sh --parts-dir /path/to/index-parts
```

## Put the index on a different disk

The standard location is `software/TaxBins-1.0.0/m4/data/reference_db/m4_transpose/`. To choose another disk and cache directory, install the index there, then create a new configuration file. Pass that file to M4 with `--config my-index.json`.

```bash
bash tools/fetch-study-index.sh --dest /data/taxbins/r232 \
  --cache-dir /data/taxbins/downloads
software/TaxBins-1.0.0/pyenv/bin/python tools/build_reference.py \
  --use-index /data/taxbins/r232 --config my-index.json
```

## Build from your own reference genomes

Provide one nucleotide FASTA per reference species, with a unique accession and species label for each entry. Plain and gzip-compressed FASTAs are accepted. Use a tab-separated `references.tsv` with this header and one row per genome. Relative FASTA paths resolve from the manifest directory.

```text
accession	species	path
ref_001	Reference species A	refs/a.fna.gz
ref_002	Reference species B	refs/b.fna.gz
```

Install a Rust compiler with 2021-edition support and gzip. Use the Python interpreter included with the software. The output directory must be new.

```bash
software/TaxBins-1.0.0/pyenv/bin/python tools/build_reference.py \
  --manifest references.tsv --out reference-index --threads 8
```

Run M4 with `--config reference-index/runtime_config.json`. To try the build with generated data, first [run the small example](quickstart.md), then use `taxbins-example/input/references.tsv` as the manifest.

For upstream taxonomy and reference genome downloads, consult the GTDB release records. GTDB data files are distributed under CC BY-SA 4.0. [GTDB release 232](https://data.gtdb.ecogenomic.org/releases/release232/) · [GTDB downloads](https://gtdb.ecogenomic.org/downloads)
