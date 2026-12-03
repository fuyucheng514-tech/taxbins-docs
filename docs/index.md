# Metagenomic binning with TaxBins

TaxBins groups assembled metagenomic contigs into genome bins. Give it a contig FASTA and reads aligned to the assembly in BAM format. It writes a contig-to-bin table and a FASTA file for each nonempty assigned bin.

[Install TaxBins](install.md){: .tb-primary } [Run the example](quickstart.md){: .tb-secondary } [中文入门](zh.md){: .tb-textlink }

## Choose a workflow

| What you have | How to run TaxBins | What you get |
|---|---|---|
| One assembly and reads aligned to it | [Single-sample binning](single-sample.md) | Bins for that assembly |
| Several independently assembled samples and coverage across libraries | [Multi-sample binning](multi-sample.md) | A separate set of bins for each assembly |
| One assembly made by pooling samples, with one alignment per library | [Pooled co-assembly](co-assembly.md) | One set of bins for the pooled assembly |

## Your first run

The small example includes artificial contigs, alignments and a matching reference index. It lets you test the software before downloading the full database. Run the example from an installed TaxBins checkout.

```bash
bash tools/run-example.sh
```

The final check should report `Verified 36 assigned contigs in 3 bins`. For your own assemblies, install the prebuilt GTDB R232 index or build one from your reference genomes. [Run and inspect the example](quickstart.md) · [Get or build an index](databases.md)

## Access the software

This guide documents **TaxBins 1.0.0**, distribution **v1.0.0-r1**, for Linux x86-64-v3. The software, CPU runtime and prebuilt index require a GitHub account with read access to the software repository. The documentation is open to everyone. [Software release](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r1) · [Installation requirements](install.md)
