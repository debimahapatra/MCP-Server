# How to Get AWS Access Key ID and Secret Access Key

## Step-by-Step Guide

### Step 1: Sign in to AWS Console

1. Go to: **https://console.aws.amazon.com/**
2. Sign in with your AWS account

---

### Step 2: Navigate to IAM

1. In the top search bar, type **"IAM"** and click on **IAM** (Identity and Access Management)
2. Or go directly to: **https://console.aws.amazon.com/iam/**

---

### Step 3: Create or Select a User

**Option A: Use Your Root Account (Not Recommended for Production)**
- Click on your username (top right) → **Security Credentials**
- Scroll to **Access Keys** → **Create access key**
- ⚠️ **Warning:** Root account keys have full access. Use IAM users for better security.

**Option B: Create an IAM User (Recommended)**

1. In IAM, click **Users** (left sidebar)
2. Click **Create user**
3. **User name:** e.g., `mcp-server-admin` or `eks-admin`
4. Click **Next**

---

### Step 4: Set Permissions

1. **Set permissions:** Choose one:
   - **Option 1:** Attach policies directly
     - Click **Attach policies directly**
     - Search and select:
       - `AmazonEKSClusterPolicy`
       - `AmazonEKSNodePolicy`
       - `AmazonEC2FullAccess` (or more restrictive if preferred)
       - `IAMFullAccess` (needed for eksctl to create roles)
   - **Option 2:** Add user to group (if you have groups)
   - **Option 3:** Copy permissions from existing user

2. Click **Next** → **Create user**

---

### Step 5: Create Access Key

1. Click on the **user** you just created (or your root account)
2. Go to **Security credentials** tab
3. Scroll to **Access keys** section
4. Click **Create access key**

---

### Step 6: Choose Use Case

1. Select **Command Line Interface (CLI)**
2. Check the confirmation box
3. Click **Next**
4. (Optional) Add description: e.g., "For MCP Server EKS cluster"
5. Click **Create access key**

---

### Step 7: Save Your Credentials

**⚠️ IMPORTANT: Save these immediately!**

You'll see:
- **Access key ID:** e.g., `AKIAIOSFODNN7EXAMPLE`
- **Secret access key:** e.g., `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY`

**Options to save:**
- **Download .csv file** (recommended - click the download button)
- **Copy to clipboard** (click the copy icons)
- **Show** (click to reveal the secret key)

**⚠️ You can only see the Secret Access Key ONCE!** If you lose it, you'll need to create a new access key.

---

### Step 8: Configure AWS CLI

Now run in your terminal:

```powershell
aws configure
```

Enter:
1. **AWS Access Key ID:** Paste your Access Key ID
2. **AWS Secret Access Key:** Paste your Secret Access Key
3. **Default region name:** `us-east-1` (or your preferred region)
4. **Default output format:** `json`

---

### Step 9: Verify Configuration

```powershell
aws sts get-caller-identity
```

Should return:
```json
{
    "UserId": "AIDA...",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/your-username"
}
```

---

## Troubleshooting

**"Access Denied" when creating cluster:**
- Ensure your IAM user has these policies:
  - `AmazonEKSClusterPolicy`
  - `AmazonEC2FullAccess`
  - `IAMFullAccess`
  - Or use `AdministratorAccess` for testing (not recommended for production)

**"Invalid credentials":**
- Double-check you copied the full Access Key ID and Secret Access Key
- Ensure no extra spaces when pasting
- Try `aws configure` again

**Can't find IAM:**
- Make sure you're signed in to AWS Console
- Check you have permissions to access IAM (if using an organization account)

---

## Security Best Practices

1. ✅ **Use IAM users** instead of root account keys
2. ✅ **Limit permissions** - only grant what's needed
3. ✅ **Rotate keys** regularly (every 90 days)
4. ✅ **Don't commit keys** to git or share them
5. ✅ **Delete unused keys** from IAM console
6. ✅ **Use AWS profiles** for multiple accounts: `aws configure --profile myprofile`
