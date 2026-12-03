# Installation

The distributed TaxBins runtime runs on Linux and uses the CPU. Access to the software repository is required for the downloads. A compute node can be installed offline.

## Check your machine

| Requirement | Check or plan for |
|---|---|
| Platform | Linux x86-64 with glibc 2.38 or newer. Run `uname -sm` and `getconf GNU_LIBC_VERSION`. |
| CPU | x86-64-v3, including AVX2, BMI1 and BMI2. The installer checks support before unpacking the runtime. |
| Command-line tools | Bash, Python 3, GNU tar, zstd and sha256sum. For the online route, install Git and the GitHub CLI (`gh`). |
| Storage | The two runtime downloads total about 435 MB. Allow **55 GB free** when installing the runtime, full index and download cache on one filesystem. The small example supplies its own index. |

## Install the CPU release

Sign in with an account that can open the [private software release](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0-r1). From a shell on the Linux machine, install the versioned checkout.

```bash
gh auth login
gh repo clone fuyucheng514-tech/TaxBins
cd TaxBins
git checkout v1.0.0-r1
bash tools/install-runtime.sh
TB="$PWD/software/TaxBins-1.0.0/bin/taxbins"
"$TB" version
"$TB" doctor
```

The version command reports `1.0.0`. The installer verifies both runtime downloads and relocates the environments into the checkout. Keep that directory in its final location. You can now [run the small example](quickstart.md).

## Install on an offline compute node

On a connected computer, download the tagged **source tarball** and both CPU runtime parts. If running your own samples with the prebuilt index, download its parts on the same connected computer. [Source tarball](https://github.com/fuyucheng514-tech/TaxBins/archive/refs/tags/v1.0.0-r1.tar.gz) · [Runtime release](https://github.com/fuyucheng514-tech/TaxBins/releases/tag/v1.0.0) · [Offline index installation](databases.md#install-offline)

```bash
gh release download v1.0.0 --repo fuyucheng514-tech/TaxBins \
  --pattern 'taxbins-linux-x86_64-runtime.tar.zst.part*' --dir runtime-parts
```

Copy the tarball and `runtime-parts/` to the Linux machine. Extract the tarball. Run the installer from its top-level directory using the path to the copied parts.

```bash
bash tools/install-runtime.sh /path/to/runtime-parts
bash tools/run-example.sh
```

## Optional command on your PATH

From the checkout root, install the command link for your user account. Add the directory to your shell profile if you want it available in future sessions.

```bash
software/TaxBins-1.0.0/bin/taxbins install
export PATH="$HOME/.local/bin:$PATH"
taxbins version
```
