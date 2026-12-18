# From a clean install to verified bins

[Installation](install.md) · [中文教程](zh.md) · [Use your own samples](index.md#choose-a-workflow)

Everything in this example runs locally with the **demo** or **complete** archive. Start in a fresh `TaxBins/` directory. For a clone, [fetch the demo assets](install.md#git-checkout) first. The output names below must be unused. Use the same shell for the steps.

## 1. Make the example

```bash
bash setup.sh --demo &&
./taxbins --version &&
./taxbins demo tutorial
```

The demo creates an artificial assembly, an indexed BAM and a three-genome index. It runs both stages and checks every exported sequence. You should see 36 assigned contigs and 3 bins.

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

For a Git checkout, [fetch the complete assets](install.md#git-checkout) first. From the complete edition or a checkout with all assets, install the R232 index with `bash setup.sh --study`. Replace the input names below with your files. Drop the demo database option to select the installed index. The [reference guide](databases.md) describes using a separate disk or a custom index.

```bash
./taxbins bin -i contigs.fa -b reads.bam -o bins -t 8
```

[Other assembly designs](index.md#choose-a-workflow) · [Output files and errors](outputs.md) · [All flags](commands.md)
