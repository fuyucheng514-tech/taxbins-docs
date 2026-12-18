# TaxBins documentation

**TaxBins v1.0.0-r3** · [Single-sample](docs/single-sample.md) · [Multi-sample](docs/multi-sample.md) · [Co-assembly](docs/co-assembly.md) · [Commands](docs/commands.md)

The [TaxBins user guide](https://fuyucheng514-tech.github.io/taxbins-docs/) covers installation, input preparation, reference databases, binning and output verification. The guide is public. Downloads require read access to the [TaxBins software repository](https://github.com/fuyucheng514-tech/TaxBins).

[Installation](docs/install.md) · [Quick start](docs/quickstart.md) · [中文入门](docs/zh.md)

## Maintain the guide

Edit the Markdown under `docs/` and update `mkdocs.yml` when adding a page. To preview locally, run the following in a Python virtual environment.

```bash
python -m pip install -r requirements.txt &&
python -m mkdocs serve
```

Run `python -m mkdocs build --strict` to check the navigation and internal links. A push to `main` builds the guide and deploys it with GitHub Pages. This repository contains the public documentation and its website configuration.
