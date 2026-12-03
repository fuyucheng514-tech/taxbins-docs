# Command reference

The examples use the executable inside the installed Linux checkout. To call it `taxbins` from any directory, install the optional [command link](install.md#optional-command-on-your-path).

```bash
TB="$PWD/software/TaxBins-1.0.0/bin/taxbins"
"$TB" help
"$TB" m4 --help
"$TB" m4r --help
```

## Installed commands

| Command | Purpose |
|---|---|
| `taxbins version` | Print the installed software version |
| `taxbins doctor` | Inspect the runtime, executables, model files and default index location |
| `taxbins demo [new-directory]` | Run the packaged demonstration |
| `taxbins m4` | Prepare data from the sample manifest and alignments |
| `taxbins m4r` | Refine one prepared sample and write results |
| `taxbins bin -f FASTA -p PREP -o OUT --name NAME` | Refine an existing prepared directory and export bin FASTAs |

## M4 options

| Option | Usage |
|---|---|
| `--manifest FILE` | JSON manifest with sample names, FASTAs and BAM channels |
| `--mode single` | Prepare a single sample using its own alignment channels |
| `--mode multi` | Share coverage across libraries. For co-assembly, supply one pooled sample entry |
| `--out DIR` | Write M4 output to a new directory |
| `--threads N` | Thread budget for the M4 run |
| `--stop-after-prepared` | Finish after preparing the inputs required by M4R |
| `--config FILE` | Use a configuration pointing to an alternate reference index |

## M4R options

| Option | Usage |
|---|---|
| `--prep DIR` | Prepared directory for the sample |
| `--fasta FILE` | Corresponding FASTA from the M4 output |
| `--out DIR` and `--name NAME` | Write the result under `DIR/NAME/` |
| `--write-bins` | Export the assigned bins as FASTAs |
| `--threads N` | Set the thread count for marker searching |
| `--preset ct_m30` | Default refinement preset in the unified command |
| `--speed fast --batch 64` | Default scoring settings in the unified command |
| `--speed exact --batch 0` | Re-evaluate contigs on each pass and disable batching |

## Installation and database helpers

```bash
bash tools/install-runtime.sh
bash tools/run-example.sh
bash tools/fetch-study-index.sh --help
bash tools/fetch-study-index.sh --verify-only
```

The runtime and full index are separate downloads. See the [database guide](databases.md) for offline installation, alternate locations and custom reference builds.
