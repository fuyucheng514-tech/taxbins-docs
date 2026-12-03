# Prepare inputs

Start with assembled contigs in nucleotide FASTA format and coordinate-sorted BAM files containing reads aligned to the appropriate assembly reference. Index the BAMs beside their data files. TaxBins reads these paths from a JSON manifest.

## FASTA and BAM conventions

- Use a single, unique identifier before the first space in each FASTA header. The raw-input workflow retains contigs of at least **2,000 bp**.
- Use distinct sample names such as `siteA` and `siteB`. Letters, digits, dots, underscores and hyphens are accepted. Reserve the double underscore (`__`) for separating the sample name from the contig name.
- For each BAM, the reference names and lengths must agree with the assembly used for mapping. In multi-sample mode all BAMs must also agree on the ordering of the reference sequences.
- Manifest paths may be absolute or relative to the directory containing the JSON file. Command-line output paths are relative to your working directory.

## An input manifest

In this single-sample example, place `samples.json` beside the `assemblies/` and `alignments/` directories and save the JSON shown below.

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

A short-read and a long-read library can be separate coverage channels for the same assembly. Use a separate name for each channel, for example `"bams": {"SR": "siteA.sr.bam", "LR": "siteA.lr.bam"}`.

## Select the mapping reference

| Assembly design | Reference used for mapping | Manifest example |
|---|---|---|
| A single independent assembly | That assembly | [One sample](single-sample.md) |
| Several independent assemblies with shared coverage | One combined FASTA with a sample prefix on each contig | [Independent assemblies](multi-sample.md) |
| One pooled co-assembly | That pooled FASTA, with each library mapped separately | [One pooled assembly](co-assembly.md) |

If you use SAMtools to prepare alignments, `samtools sort -o sorted.bam input.bam` sorts by coordinate, `samtools index sorted.bam` creates the index, and `samtools quickcheck -v sorted.bam` checks for basic file-format errors. A successful format check alone does not establish agreement with the FASTA. TaxBins also checks contig identifiers and lengths.
