# Install eksctl on Windows (Without Chocolatey)

## Option 1: Download Binary Directly (Easiest)

1. **Download eksctl:**
   - Go to: https://github.com/weaveworks/eksctl/releases/latest
   - Download: `eksctl_Windows_amd64.zip` (or the latest Windows release)

2. **Extract:**
   - Extract the zip file
   - You'll get `eksctl.exe`

3. **Add to PATH:**
   - Option A: Copy `eksctl.exe` to a folder already in PATH (e.g., `C:\Windows\System32`)
   - Option B: Create a folder like `C:\tools\eksctl`, put `eksctl.exe` there, and add `C:\tools\eksctl` to your PATH

4. **Verify:**
   ```powershell
   eksctl version
   ```

## Option 2: Install Chocolatey First (Then Use It)

If you want to use Chocolatey for future package management:

1. **Install Chocolatey:**
   - Open PowerShell as Administrator
   - Run:
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

2. **Then install eksctl:**
   ```powershell
   choco install eksctl
   ```

## Option 3: Using Scoop (Alternative Package Manager)

If you have Scoop installed:

```powershell
scoop install eksctl
```

## Quick Test After Installation

```powershell
eksctl version
aws --version
kubectl version --client
```

All three should show version numbers.
