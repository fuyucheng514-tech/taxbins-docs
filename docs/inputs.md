# Input files and sample sheets

[Commands by assembly design](index.md#choose-a-workflow) · [Worked example](quickstart.md)

Provide an assembled nucleotide FASTA and coordinate-sorted BAM alignments. Keep a BAI or CSI beside every BAM. Input FASTAs may be gzip-compressed with a `.gz` suffix. The first word of each FASTA header is the contig ID. Within one assembly the part after the last `__` must also be unique. Each BAM must use the correct reference names and lengths. All channels must share the same reference dictionary and order.

Direct paths passed to `-i` and `-b` start at the working directory. Entries in a TSV or JSON file start at the directory containing that file. Absolute paths work with all three interfaces. Use explicit BAM names in the intended order.

## Contig requirements

Each assembly needs at least 17 contigs of 2,000 bp or longer for the 16-neighbour calculation. The final export includes every nonempty assigned bin, with no minimum total bin length. Run genome quality assessment separately.

## One assembly

Use `./taxbins bin -i contigs.fa -b reads.bam -o bins`. Add `--sample siteA` to label the output. For a pooled assembly add `--mode coassembly` and supply one BAM per library. For multiple channels of one sample select `--mode single`. To name channels explicitly, use the four-column form below.

## Multiple assemblies

Use a fresh file name for each sheet. The examples refuse to overwrite existing files.

Use the following command to write `samples.tsv` with tab separators. Replace the example paths with your file names. Each sample has one assembly. The FASTAs belong to individual samples, while each BAM uses the **combined** mapping reference. Prefix contigs before mapping, for example `siteA__ctg1` and `siteB__ctg1`.

```bash
(set -C; [[ ! -e samples.tsv && ! -L samples.tsv ]] && printf 'sample\tfasta\tbam\nsiteA\tsiteA.fa\tA.bam\nsiteB\tsiteB.fa\tB.bam\n' > samples.tsv)
```

Use `./taxbins validate --mode multi --samples samples.tsv --check-bam`. The optional Linux check reads BAM headers with the bundled samtools, checks declared coordinate order, compares ordered reference dictionaries and tests end markers. It checks eligible contig names and lengths. It does not verify nucleotide identity or rebuild indexes. Use the same FASTA that was used for mapping.

## Named channels in one assembly

One row describes one BAM. Repeat the sample ID with the same FASTA path and a distinct channel for each additional library. Without a `channel` column the channel name is `SR`. Use `--mode coassembly --samples pool.tsv` with the following sheet.

```bash
(set -C; [[ ! -e pool.tsv && ! -L pool.tsv ]] && printf 'sample\tfasta\tbam\tchannel\npool\tpooled.fa\tA.bam\tsiteA\npool\tpooled.fa\tB.bam\tsiteB\n' > pool.tsv)
```

In TSV and JSON, the first appearance of each sample sets its order. Within a sample, the row or key order sets its channel order. Use UTF-8 text. Specify only one of `-i`, `--samples` and `--manifest`. Use `-b` and `--sample` only with `-i`.

## JSON for existing workflows

**Coverage channel order.** The order of samples and of keys within each JSON `bams` object determines channel order in v1.0.0-r3. Some JSON tools sort keys on export. Keep the original manifest or use TSV rows to specify the order explicitly. Check `inputs.json` in the run directory before comparing analyses. The receipt records hashes and may display keys in a different order.

Save a file such as `samples.json` next to the FASTA and BAM, or supply absolute paths. Use unique contig identifiers. Sample and channel names must match `[A-Za-z0-9][A-Za-z0-9_.-]{0,119}`, with no trailing underscore and no double underscores. In a combined reference, `siteA__contig001` identifies `contig001` from sample `siteA`.

```json
{
  "samples": [
    {
      "sample": "siteA",
      "fasta": "assemblies/siteA.fa",
      "bams": {"SR": "alignments/siteA.sorted.bam"}
    }
  ]
}
```

For a hybrid assembly, short- and long-read alignments can occupy separate channels, for example `"bams": {"SR": "siteA.sr.bam", "LR": "siteA.lr.bam"}`. Use a BAI or CSI index beside each coordinate-sorted BAM. Validation checks the manifest, FASTAs and file availability. Execution reads the actual alignments. The BAM headers must identify the FASTA contigs and their exact lengths.

### Coverage across samples

For independent assemblies with shared coverage, prefix contigs by owner before constructing the common mapping reference, for example `siteA__contig001` and `siteB__contig001`. Align each library to that same combined reference. All BAM headers must have the same reference names, lengths and order. Give each sample its own entry under `samples` with its owner FASTA and corresponding BAM channels.

Save this two-assembly manifest as `cohort.json`. Each BAM contains alignments from one library to the combined reference.

```json
{
  "samples": [
    {"sample": "siteA", "fasta": "assemblies/siteA.fa",
     "bams": {"SR": "alignments/siteA-to-combined.bam"}},
    {"sample": "siteB", "fasta": "assemblies/siteB.fa",
     "bams": {"SR": "alignments/siteB-to-combined.bam"}}
  ]
}
```

### One pooled assembly

For a pooled co-assembly, use one entry for the pooled FASTA and a distinct channel for each contributing library. All channels must align to that pooled assembly. Save the following as `pooled.json` and use `--mode coassembly` in the unified workflow to retain coverage across libraries. [Choose a binning mode](index.md#choose-a-workflow)

```json
{
  "samples": [
    {"sample": "pool", "fasta": "assemblies/pooled.fa",
     "bams": {"siteA": "alignments/siteA-to-pool.bam",
              "siteB": "alignments/siteB-to-pool.bam"}}
  ]
}
```
