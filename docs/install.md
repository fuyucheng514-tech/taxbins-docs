# Install TaxBins

**First time on this server?** [Check the server](#host-requirements) once, then follow just one route below. [中文安装步骤](zh.md#install-zh)

| What you want to do | Where to start | Free space |
|---|---|---|
| Run your own samples with GTDB R232 | **A.** [Download the complete ZIP](#complete-offline-zip) or [use a ZIP you already have](#verify-and-install-the-complete-zip) | 75 GB for installation, 95 GB if you also keep the download cache |
| Try the example with no data of your own | **B.** [Get the demo ZIP](#demo-zip) | 5 GB |
| Work with the source in Git | **C.** [Clone the release](#git-checkout) | Depends on the index you choose |

Choose the **complete** or **demo** ZIP for a ready-to-install CPU package. The source-only download leaves out the runtime. For an offline server, bring the ZIP and `SHA256SUMS.txt` together. Only the computer downloading files from [GitHub](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3) needs an account with access to the private release.

## 1. Check the server {#host-requirements}

Open a Bash terminal on the Linux server where you will run TaxBins. **Copy this whole block once.** You can run it in any directory. It checks for x86-64-v3 CPU support, Python 3.9+, glibc 2.38+ and the tools used below. It installs nothing.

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

**Look for `Host checks passed`.** Continue to [A for your samples](#complete-offline-zip), [B for the example](#demo-zip) or [C for Git](#git-checkout). If you see `Missing: zstd`, for example, install `zstd` and repeat the check. [Other messages](troubleshooting.md#server-check)

Choose a writable installation folder on a disk that allows executables, symbolic links and files larger than 4 GB. Allow extra space for your sample files and results.

## A. Run your own samples with GTDB R232 {#complete-offline-zip}

**Already have `TaxBins-1.0.0-r3-complete.zip` and `SHA256SUMS.txt`?** [Go straight to A2](#verify-and-install-the-complete-zip). You can skip the demo and Git sections.

### A1. Download the software and database

On a Linux computer with internet access, open an empty directory. You need Python 3.9+, the [GitHub CLI](https://cli.github.com/), a disk with hard-link support and 35 GB for the ZIP and download cache. Sign in when prompted. The command downloads the parts, checks them and assembles one ZIP.

```bash
gh auth login &&
gh release download v1.0.0-r3 -R fuyucheng514-tech/TaxBins \
  -p get-taxbins.py -p SHA256SUMS.txt &&
grep -Fx 'aeba311644ab88a103439c2c963bd90de732f2de18ff995ec271d00c4489fc08  get-taxbins.py' SHA256SUMS.txt | sha256sum -c - &&
python3 -I get-taxbins.py complete &&
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c -
```

Look for **`TaxBins-1.0.0-r3-complete.zip: OK`**. You now have a 16.36 GB archive. If you downloaded it elsewhere, copy the ZIP and `SHA256SUMS.txt` to the same folder on the analysis server. [Resume an interrupted download](troubleshooting.md#a-download-stopped-or-a-checksum-failed)

### A2. Check and unpack the complete ZIP {#verify-and-install-the-complete-zip}

On the analysis server, open the folder containing both files. This block checks the ZIP against the release checksum, extracts it with `unzip` and takes you into the software directory. The archive is larger than 4 GB, so `unzip` needs ZIP64 support.

```bash
grep -Fx '2ca4866f06062d92ceb7a4cebee4aadf0d2a18592bfb35f8a34b5abde86d8943  TaxBins-1.0.0-r3-complete.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir complete-r3 &&
unzip -q TaxBins-1.0.0-r3-complete.zip -d complete-r3 &&
cd complete-r3/TaxBins &&
pwd
```

**Look for** `TaxBins-1.0.0-r3-complete.zip: OK` followed by a path ending in `complete-r3/TaxBins`. Stay in that terminal for A3. To store the database on a different disk, [use the separate disk instructions](databases.md#place-the-index-on-another-disk) instead of A3.

### A3. Install the software and restore the index {#install-index}

From `complete-r3/TaxBins/`, run both lines. The first installs the runtime and restores the bundled GTDB R232 index. The second checks the 45 installed files. Both work offline.

```bash
bash setup.sh --study &&
./taxbins db verify
```

**Installation is complete when you see `Verified all 45 frozen index files in` followed by the index path.** The index occupies 33.21 GB. You can now use it for all your samples.

[Run one sample](single-sample.md){: .tb-primary } [Choose a multi-sample workflow](index.md#choose-a-workflow){: .tb-secondary }

## B. Try TaxBins with the demo data {#demo-zip}

Choose this option to try TaxBins without downloading GTDB. From the [release page](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r3), download these two files into an empty directory on your server.

- `TaxBins-1.0.0-r3-demo.zip` (466 MB) contains the program and the example.
- `SHA256SUMS.txt` contains the checksum used to check the download.

Open the directory holding both downloads. This block checks the ZIP, extracts it and enters the software directory. If your copy came in an `optional/` folder, use the demo command in the accompanying offline guide instead.

```bash
grep -Fx '44d1d0211e050a2bde40d5aca9dd43093488467b5c25e05960a1af3c958c5305  TaxBins-1.0.0-r3-demo.zip' SHA256SUMS.txt | sha256sum -c - &&
mkdir demo-r3 &&
unzip -q TaxBins-1.0.0-r3-demo.zip -d demo-r3 &&
cd demo-r3/TaxBins &&
pwd
```

**Look for** `TaxBins-1.0.0-r3-demo.zip: OK` followed by a path ending in `demo-r3/TaxBins`. Stay there and [run the example](quickstart.md). You should get three bins. To use your own samples later, [install the complete ZIP](#complete-offline-zip) or [build a custom index](databases.md#build-an-index-from-your-own-genomes).

## C. Install from Git {#git-checkout}

Choose this option if you want a Git working copy of the release source. On an online Linux server with Git and [GitHub CLI](https://cli.github.com/), open the directory where you want to create `TaxBins/`. Sign in with an account that has repository access.

```bash
gh auth login &&
gh repo clone fuyucheng514-tech/TaxBins -- --branch v1.0.0-r3 --depth 1 &&
cd TaxBins &&
pwd
```

The last line shows your new `TaxBins/` directory. Stay there and choose **one** of the following two downloads.

### Use the release database

Download the runtime and the GTDB R232 files, then install and check the database.

```bash
python3 tools/get-taxbins.py complete --assets-only &&
bash setup.sh --study &&
./taxbins db verify
```

When you see `Verified all 45 frozen index files in`, [choose a workflow](index.md#choose-a-workflow).

### Use the demo or build your own index

Download and install just the runtime in the same directory.

```bash
python3 tools/get-taxbins.py demo --assets-only &&
bash setup.sh --demo
```

When you see `Ready.`, [run the example](quickstart.md) or [build your own reference](databases.md#build-an-index-from-your-own-genomes).
