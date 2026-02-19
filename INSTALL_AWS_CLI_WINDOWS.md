# Install AWS CLI on Windows

## Option 1: MSI Installer (Recommended - Easiest)

1. **Download:**
   - Go to: https://awscli.amazonaws.com/AWSCLIV2.msi
   - Or search "AWS CLI MSI installer" in your browser

2. **Install:**
   - Run the downloaded `.msi` file
   - Follow the installation wizard (defaults are fine)
   - It will automatically add AWS CLI to your PATH

3. **Verify:**
   ```powershell
   aws --version
   ```
   Should show: `aws-cli/2.x.x Python/3.x.x Windows/x.x.x`

## Option 2: Using pip (If you have Python)

```powershell
pip install awscli
```

## Option 3: Using Chocolatey (If you install Chocolatey)

```powershell
choco install awscli
```

## After Installation

1. **Configure AWS CLI:**
   ```powershell
   aws configure
   ```

2. **Enter:**
   - **AWS Access Key ID:** (from your AWS account)
   - **AWS Secret Access Key:** (from your AWS account)
   - **Default region:** `us-east-1` (or your preferred region)
   - **Default output format:** `json`

3. **Get your AWS credentials:**
   - Go to AWS Console → IAM → Users → Your User → Security Credentials
   - Click "Create access key"
   - Choose "Command Line Interface (CLI)"
   - Download or copy the Access Key ID and Secret Access Key

4. **Verify:**
   ```powershell
   aws sts get-caller-identity
   ```
   Should show your AWS account ID and user ARN.
