# Install TaxBins

[Release v1.0.0-r3](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) requires GitHub read access. The analysis computer can be offline. Choose **one** route, then run the [worked example](quickstart.md).

| Goal | Obtain | Space to allow |
|---|---|---|
| Try the example or build a custom index | Demo ZIP, 466 MB | 5 GB for the demo |
| Use the frozen GTDB R232 index | Complete ZIP, 16.36 GB | 75 GB including ZIP and restored reference |
| Keep a Git checkout | Clone the tag and download its assets | 5 GB for demo or 75 GB for complete |

Budget extra space for your inputs and outputs. The code-only ZIP and GitHub source downloads require separate runtime files.

## Host requirements

Use Linux x86-64-v3, glibc 2.38 or newer, Python 3.9+, Bash, GNU coreutils, grep, sed, GNU tar and zstd. Use a writable filesystem that supports executables, symbolic links and files over 4 GB. The packaged runtime uses the CPU. Keep the installed directory in place.

```bash
uname -m
getconf GNU_LIBC_VERSION
LC_ALL=C /lib64/ld-linux-x86-64.so.2 --help | grep x86-64-v3
python3 --version
command -v zstd tar sha256sum
```

Check that the loader reports x86-64-v3 support. Use a ZIP64-capable extractor for the complete ZIP.

## Demo ZIP

Sign in and download `TaxBins-1.0.0-r3-demo.zip` and `SHA256SUMS.txt` from the [release page](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) to an empty folder. Verify the ZIP and enter the extracted directory.

```bash
sha256sum --ignore-missing -c SHA256SUMS.txt
unzip -q TaxBins-1.0.0-r3-demo.zip
cd TaxBins
```

Continue with the [three-step demo](quickstart.md). The small example uses its own synthetic index.

## Complete offline ZIP

On a connected Linux machine, install the [GitHub CLI](https://cli.github.com/) and Python 3.9+. In an empty directory on a filesystem supporting hard links and large files, run the following commands.

```bash
gh auth login
gh release download v1.0.0-r3 -R fuyucheng514-tech/TaxBins \
  -p get-taxbins.py -p SHA256SUMS.txt
sha256sum --ignore-missing -c SHA256SUMS.txt
python3 get-taxbins.py complete
sha256sum --ignore-missing -c SHA256SUMS.txt
```

The downloader checks each file and builds `TaxBins-1.0.0-r3-complete.zip`. If the transfer stops, rerun `python3 get-taxbins.py complete` in the same directory. Finished files in `.taxbins-cache/` are verified and reused. Allow 35 GB for the ZIP and cache, or 95 GB if you keep both and install on the same disk.

Transfer the ZIP and `SHA256SUMS.txt` to the analysis host. In the destination directory, verify and extract the archive.

```bash
sha256sum --ignore-missing -c SHA256SUMS.txt
unzip -q TaxBins-1.0.0-r3-complete.zip
cd TaxBins
bash setup.sh --study
./taxbins db verify
```

The last command checks 45 index files. For a separate database volume, follow [Reference databases](databases.md#place-the-index-on-another-disk) before running `setup.sh --study`.

## Git checkout

On a connected Linux host with Git and the GitHub CLI, check out the release tag. Run the helper from the root of that checkout.

```bash
gh auth login
gh repo clone fuyucheng514-tech/TaxBins -- --branch v1.0.0-r3 --depth 1
cd TaxBins
python3 tools/get-taxbins.py demo --assets-only
bash setup.sh --demo
./taxbins doctor
```

Checking out the release tag may produce a `detached HEAD` message. It is safe to run the tagged version in this state. Use [the example](quickstart.md) to check the installation. To add the original reference, run these commands in the same checkout.

```bash
python3 tools/get-taxbins.py complete --assets-only
bash setup.sh --study
./taxbins db verify
```

`--assets-only` puts verified downloads under `assets/` without building a ZIP. Repeating setup reuses an existing runtime. For a [custom reference](databases.md#build-an-index-from-your-own-genomes), the demo assets are sufficient.
