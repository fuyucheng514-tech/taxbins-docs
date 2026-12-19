# Install TaxBins

[Release v1.0.0-r3](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) is available to readers of the private GitHub repository. If you received an archive and its checksum file directly, skip the download and start with verification. The analysis computer can be offline. Choose **one** route, then run the [worked example](quickstart.md).

| Goal | Obtain | Space to allow |
|---|---|---|
| Try the example or build a custom index | Demo ZIP, 466 MB | 5 GB for the demo |
| Use the frozen GTDB R232 index | Complete ZIP, 16.36 GB | 75 GB including ZIP and restored reference |
| Keep a Git checkout | Clone the tag and download its assets | 5 GB for demo or 75 GB for complete |

Budget extra space for your inputs and outputs. The code-only ZIP and GitHub source downloads require separate runtime files.

## Host requirements

Run each block in Bash. If any step fails, correct the cause before continuing. The checks below cover the ZIP tutorial and the example workflows. A Git checkout also needs Git and GitHub CLI.

Use Linux x86-64-v3, glibc 2.38 or newer, Python 3.9+, Bash, GNU coreutils, grep, sed, GNU tar and zstd. Use a writable filesystem that supports executables, symbolic links and files over 4 GB. The packaged runtime uses the CPU. Keep the installed directory in place.

```bash
(
  set -eu -o pipefail
  for tool in bash python3 zstd tar sha256sum unzip grep sed awk cmp \
              cat head stat dirname readlink getconf uname chmod mktemp ln; do
    command -v "$tool" >/dev/null || { echo "Missing: $tool" >&2; exit 1; }
  done
  python3 -I -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else "Python 3.9+ required")'
  [[ $(uname -s) == Linux && $(uname -m) == x86_64 ]] || { echo "Linux x86-64 required" >&2; exit 1; }
  getconf GNU_LIBC_VERSION | awk '$1=="glibc" {split($2,v,"[.]"); ok=(v[1]+0>2 || (v[1]+0==2 && v[2]+0>=38))} END {exit !ok}' ||
    { echo "glibc 2.38+ required" >&2; exit 1; }
  LC_ALL=C /lib64/ld-linux-x86-64.so.2 --help | grep -E 'x86-64-v3[[:space:]]+\(supported' ||
    { echo "Cannot confirm x86-64-v3 support" >&2; exit 1; }
  echo "Host checks passed"
)
```

A successful check ends with `Host checks passed`. Use a ZIP64-capable extractor for the complete ZIP.

## Demo ZIP

Sign in and download `TaxBins-1.0.0-r3-demo.zip` and `SHA256SUMS.txt` from the [release page](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) to an empty folder. Verify the ZIP and enter the extracted directory. Each check requires the exact v1.0.0-r3 entry in `SHA256SUMS.txt` and a matching file. Make sure the entire block succeeds before proceeding.

```bash
grep -Fx '44d1d0211e050a2bde40d5aca9dd43093488467b5c25e05960a1af3c958c5305  TaxBins-1.0.0-r3-demo.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir demo-r3 &&
unzip -q TaxBins-1.0.0-r3-demo.zip -d demo-r3 &&
cd demo-r3/TaxBins
```

Continue with the [bundled example](quickstart.md). The small example uses its own synthetic index.

## Complete offline ZIP

Already have the complete ZIP and `SHA256SUMS.txt`? [Skip to verification and installation](#verify-and-install-the-complete-zip).

On a connected Linux machine, install the [GitHub CLI](https://cli.github.com/) and Python 3.9+. In an empty directory on a filesystem supporting hard links and large files, run the following commands.

```bash
gh auth login &&
gh release download v1.0.0-r3 -R fuyucheng514-tech/TaxBins \
  -p get-taxbins.py -p SHA256SUMS.txt &&
grep -Fx 'aeba311644ab88a103439c2c963bd90de732f2de18ff995ec271d00c4489fc08  get-taxbins.py' SHA256SUMS.txt | sha256sum -c - &&
python3 -I get-taxbins.py complete &&
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c -
```

The downloader checks each file and builds `TaxBins-1.0.0-r3-complete.zip`. If the transfer stops, verify the helper again in the same directory, then rerun `python3 -I get-taxbins.py complete`. Finished files in `.taxbins-cache/` are verified and reused. Allow 35 GB for the ZIP and cache, or 95 GB if you keep both and install on the same disk.

## Verify and install the complete ZIP

Transfer the ZIP and the matching `SHA256SUMS.txt` to the analysis host. In the destination directory, verify and extract the archive. For a database on a separate disk, use the first block only and then follow [the separate disk instructions](databases.md#place-the-index-on-another-disk).

```bash
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir complete-r3 &&
unzip -q TaxBins-1.0.0-r3-complete.zip -d complete-r3 &&
cd complete-r3/TaxBins
```

For the default location, run this block **only after extraction succeeds**, from the extracted `TaxBins/` directory.

```bash
bash setup.sh --study &&
./taxbins db verify
```

The last command checks all 45 index files.

## Git checkout

On a connected Linux host with Git and the GitHub CLI, check out the release tag. Run the helper from the root of that checkout.

```bash
gh auth login &&
gh repo clone fuyucheng514-tech/TaxBins -- --branch v1.0.0-r3 --depth 1 &&
cd TaxBins &&
python3 tools/get-taxbins.py demo --assets-only &&
bash setup.sh --demo &&
./taxbins doctor
```

Checking out the release tag may produce a `detached HEAD` message. It is safe to run the tagged version in this state. Use [the example](quickstart.md) to check the installation. To install the frozen GTDB R232 index, run these commands in the same checkout.

```bash
python3 tools/get-taxbins.py complete --assets-only &&
bash setup.sh --study &&
./taxbins db verify
```

`--assets-only` puts verified downloads under `assets/` without building a ZIP. Repeating setup reuses an existing runtime. For a [custom reference](databases.md#build-an-index-from-your-own-genomes), the demo assets are sufficient.
