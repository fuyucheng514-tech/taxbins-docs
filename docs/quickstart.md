# Run the bundled example

[Installation](install.md) · [中文教程](zh.md) · [Use your own samples](index.md#choose-a-workflow)

Everything in this example runs locally with the **demo** or **complete** archive. Start in a fresh `TaxBins/` directory. For a clone, [fetch the demo assets](install.md#git-checkout) first. The output names below must be unused. Use the same shell for the steps.

## 1. Make the example

```bash
bash setup.sh --demo &&
./taxbins --version &&
./taxbins demo tutorial
```

The demo creates an artificial assembly, an indexed BAM and a three-genome index. TaxBins assigns contigs to bins, refines those assignments and checks the exported sequences against the final table. You should see 36 assigned contigs and 3 bins.

## 2. Run the file-based command on those inputs

```bash
./taxbins validate --check-bam -i tutorial/input/assembly.fa -b tutorial/input/reads.bam &&
./taxbins bin -i tutorial/input/assembly.fa -b tutorial/input/reads.bam \
  --sample demo --db tutorial/demo-index -o result -t 4
```

`--sample demo` chooses the output label. `--db` points at this example's small reference. The screen shows progress and a tab-separated result. The same result is saved to `result/summary.tsv`.

| Sample | Contigs | Bins | Bin directory | Membership |
|---|---:|---:|---|---|
| demo | 36 | 3 | `refined/demo/bins` | `refined/demo/demo.membership.tsv` |

## 3. Verify the result

If the comparison fails, stop and inspect both assignments. The summary and directory listing run only after a match.

```bash
cmp tutorial/refined/demo/demo.membership.tsv result/refined/demo/demo.membership.tsv &&
cat result/summary.tsv &&
ls result/refined/demo/bins/
```

A silent `cmp` with exit code 0 means both routes produced identical assignments. Paths in the summary start at `result/`. The completed run has `"status": "complete"` in `result/receipt.json`. The bin count measures software output only.

## 4. Move to your own assembly

Keep the software installation. Replace the artificial inputs and the demo index before running your own sample.

1. **Reference.** With the [GTDB R232 index installed](databases.md#restore-the-frozen-gtdb-r232-index) in its default location, omit `--db` to use it. With the demo ZIP, [install the full reference](install.md#complete-offline-zip) or [build a custom index](databases.md#build-an-index-from-your-own-genomes) and pass its directory with `--db`.
2. **Assembly and alignments.** Replace `S01.fa` and `S01.bam` with your assembly and the coordinate-sorted BAM mapped to it. Keep the BAM index next to the BAM.
3. **Output.** Replace `S01` with your sample ID. Choose a new output directory for `-o`.

```bash
./taxbins bin -i S01.fa -b S01.bam \
  --sample S01 -o bins -t 8
```

Open `bins/summary.tsv`. The number of bins depends on your data. The three-bin expectation applies only to the bundled example.

[Choose a workflow](index.md#choose-a-workflow) · [Check the output](outputs.md)
