# Install TaxBins 1.0.1

**Start with the [server check](#host-requirements).** Then choose the row that matches what you have. [中文安装步骤](zh.md#install-zh)

| What you have | Next step |
|---|---|
| `TaxBins-1.0.1.zip` | [A2. Unpack the ZIP](#verify-and-install-the-complete-zip) and [A3. Install](#install-index). No sign-in or network needed. |
| GitHub access and a sample to analyse | [A1. Download the ZIP](#complete-offline-zip), then continue to A2 and A3. |
| GitHub access and just want to try the example | [B. Install the runtime only](#demo-zip). Allow 5 GB. |
| A copy of the source from Git | [C. Install from source](#git-checkout). |

## 1. Check the server {#host-requirements}

Open a Bash terminal on the Linux server where you will run TaxBins. Copy the following block into any directory. It checks for x86-64-v3 CPU support, Python 3.9+, glibc 2.38+ and the tools used below. It installs nothing.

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

**Look for `Host checks passed`.** If the message says `Missing: zstd`, install `zstd` and repeat the check. [Other messages](troubleshooting.md#server-check)

Choose a writable folder on a disk that supports executable files, symbolic links and files larger than 4 GB. Reserve 75 GB for installation including the ZIP, or 95 GB if you keep the download cache on the same disk. Allow extra space for your data and results.

## A1. Download the ZIP {#complete-offline-zip}

**Already have `TaxBins-1.0.1.zip`?** [Skip to A2](#verify-and-install-the-complete-zip).

On a connected Linux computer, open an empty directory. Use Python 3.9+, the [GitHub CLI](https://cli.github.com/) and an account with access to the [private release](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.1). Allow 35 GB on a disk with hard-link support for the ZIP and cache.

Sign in when prompted. The following commands fetch and check the download tool (`.pyz`), then assemble the offline package from the runtime and reference files.

```bash
gh auth login &&
gh release download v1.0.1 -R fuyucheng514-tech/TaxBins \
  -p TaxBins-1.0.1.pyz -p SHA256SUMS.txt &&
grep -Fx '8be63cab7fdccaaf9f98c37621cc2a9bd6539a29275e67cf339be9c6e9f1a7bb  TaxBins-1.0.1.pyz' SHA256SUMS.txt | sha256sum -c - &&
python3 -I TaxBins-1.0.1.pyz
```

**Look for `Verified` followed by a path ending in `TaxBins-1.0.1.zip`.** If the analysis server is offline, transfer just that 16.14 GB ZIP. [Resume an interrupted download](troubleshooting.md#a-download-stopped-or-a-checksum-failed)

## A2. Check and extract the ZIP {#verify-and-install-the-complete-zip}

On the analysis server, open the folder containing `TaxBins-1.0.1.zip`. Use an empty installation location with no existing `TaxBins/` folder. This block checks the file against its release checksum, extracts it with ZIP64-capable `unzip` and enters the software directory.

```bash
echo 'd4fb66061409ad8d1961e584e311707b7b81b6acd68a536c0a6b1d2b3fa7ba2d  TaxBins-1.0.1.zip' | sha256sum -c - &&
unzip -q TaxBins-1.0.1.zip &&
cd TaxBins &&
pwd
```

**Look for `TaxBins-1.0.1.zip: OK` followed by a path ending in `/TaxBins`.** Stay in this terminal for A3. To put the index on a different disk, follow the [separate disk instructions](databases.md#place-the-index-on-another-disk) instead of A3.

## A3. Install the software and restore GTDB R232 {#install-index}

In `TaxBins/`, the first line installs the CPU runtime and restores the bundled index. The second checks the 45 installed files. Both work offline.

```bash
bash setup.sh --study &&
./taxbins db verify
```

**Installation is complete when you see `Verified all 45 frozen index files in` followed by the index path.** You can reuse this 33.21 GB index for all samples. No further installation is needed.

[Run one sample](single-sample.md){: .tb-primary } [Choose a workflow](index.md#choose-a-workflow){: .tb-secondary } [Run the example](quickstart.md){: .tb-textlink }

## B. Try the example without downloading GTDB {#demo-zip}

If you already installed the ZIP, [run the example directly](quickstart.md). Otherwise, use Git and the [GitHub CLI](https://cli.github.com/) on a connected Linux server with access to the private repository. In a new folder, sign in and get the source.

```bash
gh auth login &&
gh repo clone fuyucheng514-tech/TaxBins -- --branch v1.0.1 --depth 1 &&
cd TaxBins &&
pwd
```

When the path ends in `/TaxBins`, stay in that folder. Download the two runtime files and install the CPU tools.

```bash
python3 -I tools/fetch.py --runtime-only &&
bash setup.sh --demo
```

When you see `Ready.`, [run the example](quickstart.md) to get three bins from 36 synthetic contigs. To use GTDB later, continue with C in the same checkout.

## C. Install GTDB R232 in a Git checkout {#git-checkout}

Open the folder with `setup.sh` in your TaxBins 1.0.1 checkout. If you need a checkout, run the first command block in [B](#demo-zip). Sign in to GitHub CLI with repository access. These commands fetch the remaining files into `assets/`, install the software and check the index.

```bash
python3 -I tools/fetch.py &&
bash setup.sh --study &&
./taxbins db verify
```

When you see `Verified all 45 frozen index files in`, [choose your workflow](index.md#choose-a-workflow).
