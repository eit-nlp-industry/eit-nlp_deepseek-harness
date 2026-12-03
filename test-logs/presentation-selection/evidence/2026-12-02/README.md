# Archived evidence for additional runs and human reviews

English | [中文](README.zh.md)

Archived on 2026-12-02. This directory stores the complete evidence for 10 additional cases and the original files of five manually completed Excel workbooks. Files retain their original bytes; answers and screenshots are unchanged and are not rescored.

| File | Contents |
|---|---|
| [extension-E01-E10-runtime.zip](extension-E01-E10-runtime.zip) | 940 files: 40 formal runs, five excluded attempts caused by environment failures, 45 raw Sessions, inputs and operation scripts, initial materials and state updates, render metadata, DOM, screenshots, metrics, and scoring snapshots; environment investigation records are also retained |
| [human-review-originals.zip](human-review-originals.zip) | Five completed original Excel workbooks stored separately under R1–R5 with their original filenames, plus seven existing analysis records for matching review results |
| [manifest.json](manifest.json) | SHA-256 hashes, byte counts, source locations, and workbook mappings for both ZIP archives and every member |
| [verify.py](verify.py) | Read-only verification of archives, member hashes, run locations, and original workbook integrity, without extracting archives or running historical scripts |

The runtime archive contains 126 screenshots, including 118 formal-run screenshots. The remainder belong to excluded attempts and environment investigation and must not count as formal samples. The five environment failures are retained but excluded from the 40 formal results. Human reviews cover 10 questions and 20 fixed outputs from the original 44 cases; they are not additional runs.

The Excel originals retain a visibility-labeling problem in the original evidence pages: some log text was included as assistant conversation although the actual frontend did not display it. The files remain unchanged. The summary report inside the human-review archive records this issue and its limits on score comparisons. Keep original evidence separate from revised interpretations.

## Verification

Run this command in this directory with Python available:

```sh
python verify.py
```

Verification requires no WeChat, desktop, or original execution server. Original paths in the manifest record collection sources; they are neither extraction destinations nor execution instructions.

## View extracted contents

From the archive root `test-logs/presentation-selection`, extract into the ignored `.expanded` directory:

```powershell
Expand-Archive -LiteralPath './evidence/2026-12-02/extension-E01-E10-runtime.zip' -DestinationPath './.expanded/2026-12-02' -Force
Expand-Archive -LiteralPath './evidence/2026-12-02/human-review-originals.zip' -DestinationPath './.expanded/2026-12-02' -Force
```

Runtime files appear under `.expanded/2026-12-02/extension-E01-E10/`; original human-review workbooks appear under `.expanded/2026-12-02/human-review-2026-12-02/original-workbooks/R1/` through `R5/`. Existing local extracted directories remain in place and are excluded by Git ignore rules to prevent duplicate commits.

This directory is an independent addition and leaves the older v0.5 evidence archive and manifest unchanged. Readable reports and scores are maintained separately under v0.6/v0.7; reports and scores inside the ZIP archives remain snapshots of the evidence at collection time.
