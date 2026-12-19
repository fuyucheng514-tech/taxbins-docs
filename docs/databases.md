# Reference databases

TaxBins uses a reference index to look up taxonomic matches. The BAM files must still be mapped to your assembly. The synthetic demo uses its own small reference. For real assemblies, choose the frozen GTDB R232 index or build an index from your own reference FASTAs.

## Restore the frozen GTDB R232 index

In a tagged Git checkout, fetch the assets once with a GitHub account that can read the software repository. The [complete offline ZIP](install.md#complete-offline-zip) already includes them, so skip this download if you extracted that ZIP.

```bash
python3 tools/get-taxbins.py complete --assets-only
```

To use the default location in either installation, run the following commands from `TaxBins/`.

```bash
bash setup.sh --study &&
./taxbins db verify
```

The 78 compressed parts total **15.67 GB**. Setup checks their SHA-256 digests, restores the index and verifies **45 files totalling 33.21 GB**. You can repeat setup if installation stops. Use the same checkout and keep the verified parts. The installed index works offline.

## Place the index on another disk

With the complete assets present, run `bash setup.sh --demo` to install only the runtime. Choose a new directory on the larger volume. Use that same directory for installation, verification and analysis.

```bash
./taxbins db install --db /data/taxbins/r232 &&
./taxbins db verify --db /data/taxbins/r232 &&
./taxbins bin -i contigs.fa -b reads.bam -o siteA --db /data/taxbins/r232 -t 8
```

For the default location, omit `--db`. `db verify` checks the exact frozen R232 release. A custom database has different hashes.

## Build an index from your own genomes

For a new build, install rustc with Rust 2021 support and a system linker. The frozen-index installer does not compile Rust. Supply one nucleotide FASTA per reference species. Each accession and species label must be unique. Create a new `references.tsv` with actual tabs. The command writes a header and two reference rows. It stops if the file already exists. The builder accepts plain and gzip-compressed FASTAs and resolves paths relative to the manifest.

```bash
(set -C; [[ ! -e references.tsv && ! -L references.tsv ]] && printf 'accession\tspecies\tpath\nref_001\tReference species A\trefs/a.fna.gz\nref_002\tReference species B\trefs/b.fna\n' > references.tsv)
```

```bash
./taxbins db build -i references.tsv -o reference-index -t 8 &&
./taxbins bin -i contigs.fa -b reads.bam -o custom-run --db reference-index -t 8
```

The builder writes both index layouts and tests the metadata against the reference bitmaps. Record your manifest and its checksums for reproducibility.

[Return to the workflow guide](index.md#choose-a-workflow) · [Troubleshoot a missing index](troubleshooting.md)
