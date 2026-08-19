# Windows Blue Screen of Death (BSOD) Error Recovery

## Category
Endpoint Hardware & OS

## Service
Windows OS

## Symptoms
- System crashes unexpectedly with stop code error
- Automatic Repair loop on boot

## Resolution Steps
1. Boot system into Safe Mode via Advanced Startup options.
2. Uninstall recently installed device drivers or software updates.
3. Run `sfc /scannow` and `chkdsk /f` via Administrator Command Prompt.
4. Export minidump logs from `C:\Windows\Minidump` for IT Tier 2 analysis.
