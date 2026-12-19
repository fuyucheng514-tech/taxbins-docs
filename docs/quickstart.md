# Run the example

Run the built-in example to recover **three bins from 36 synthetic contigs**. You can do this offline without supplying a FASTA, BAM or full GTDB index.

[Install just the runtime](install.md#demo-zip) · [中文示例](zh.md#demo-zh) · [Skip to my own sample](single-sample.md)

## 1. Run the demo {#1-make-the-example}

Open the `TaxBins/` directory from the ZIP or Git checkout. Copy the whole block. It sets up the CPU tools, prints the software version and creates the example in a new folder called `tutorial/`.

```bash
bash setup.sh --demo &&
./taxbins --version &&
./taxbins demo tutorial
```

Look for **`Example passed. FASTAs: refined/demo/bins/`**. Look in `tutorial/refined/demo/bins/` for the three FASTA files. You can finish here. Steps 2 and 3 show how the same example works with the command you will use for your own data.

## 2. Run the same files with `taxbins bin` {#2-run-the-file-based-command-on-those-inputs}

Stay in `TaxBins/`. Step 1 created the assembly (`-i`), mapped reads (`-b`) and small example index (`--db`). The first command checks the inputs. The second writes the bins to a new folder, `result/`.

```bash
./taxbins validate --check-bam -i tutorial/input/assembly.fa -b tutorial/input/reads.bam &&
./taxbins bin -i tutorial/input/assembly.fa -b tutorial/input/reads.bam \
  --sample demo --db tutorial/demo-index -o result -t 4
```

Open `result/summary.tsv`. The row for `demo` should show **36 contigs and 3 bins**. Paths in this table start inside `result/`.

## 3. Compare the two runs {#3-verify-the-result}

From `TaxBins/`, compare the assignments for all 36 contigs, print the summary and list the exported files.

```bash
cmp tutorial/refined/demo/demo.membership.tsv result/refined/demo/demo.membership.tsv &&
cat result/summary.tsv &&
ls result/refined/demo/bins/
```

**If the tables match**, `cmp` stays silent and you see the summary and three FASTA filenames. If it reports a difference, check that both runs used the files from the same `tutorial/` directory.

## 4. Switch to your sample {#4-move-to-your-own-assembly}

With the [full GTDB R232 index](install.md#complete-offline-zip) installed, open `TaxBins/`. Replace `S01.fa` and `S01.bam` with your assembly and the sorted, indexed BAM mapped to it. Replace `S01` with your sample ID. TaxBins finds the installed index automatically.

```bash
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

Open `bins/summary.tsv` for your bin count and `bins/refined/S01/bins/` for the sequences. For a [custom index](databases.md#build-an-index-from-your-own-genomes), add `--db reference-index` to the command.

[Choose a workflow](index.md#choose-a-workflow) · [Read the results](outputs.md)
