# GitHub SSH Setup Guide

A comprehensive guide to set up SSH authentication for GitHub and configure the `CRE_Analytics_Abacus` repository to use SSH instead of HTTPS.

---

## Table of Contents

1. [Step 1: Generate SSH Keys](#step-1-generate-ssh-keys)
   - [Windows](#windows)
   - [macOS](#macos)
   - [Linux](#linux)
2. [Step 2: Add SSH Key to GitHub Account](#step-2-add-ssh-key-to-github-account)
3. [Step 3: Configure Git for SSH](#step-3-configure-git-for-ssh)
4. [Step 4: Test SSH Connection](#step-4-test-ssh-connection)

---

## Step 1: Generate SSH Keys

SSH keys are a secure way to authenticate with GitHub without storing your password. You'll need to generate a public/private key pair on your local machine.

### Windows

#### Option A: Using Git Bash (Recommended)

1. **Open Git Bash**
   - Right-click on your desktop or in a folder
   - Select "Git Bash Here" or open Git Bash from the Start menu

2. **Generate SSH Key Pair**
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```
   - Replace `your_email@example.com` with the email associated with your GitHub account
   - If you're using an older system that doesn't support Ed25519, use:
     ```bash
     ssh-keygen -t rsa -b 4096 -C "your_email@example.com"
     ```

3. **Set the Key Location**
   - When prompted: `Enter file in which to save the key (/c/Users/YourUsername/.ssh/id_ed25519):`
   - Press **Enter** to accept the default location or specify a custom path

4. **Set a Passphrase (Optional)**
   - When prompted: `Enter passphrase (empty for no passphrase):`
   - Enter a strong passphrase for extra security, or press **Enter** to skip
   - If you set a passphrase, you'll need to enter it each time you use the key

5. **Verify Key Creation**
   ```bash
   ls -la ~/.ssh/
   ```
   - You should see `id_ed25519` (private key) and `id_ed25519.pub` (public key)

#### Option B: Using Windows PowerShell (Windows 10+)

1. **Open PowerShell as Administrator**
   - Press `Win + X` and select "Windows PowerShell (Admin)"

2. **Generate SSH Key Pair**
   ```powershell
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```

3. **Follow the same prompts as Git Bash** (steps 3-5 above)

4. **View Your Public Key**
   ```powershell
   Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub
   ```

---

### macOS

1. **Open Terminal**
   - Press `Cmd + Space`, type "Terminal", and press Enter

2. **Generate SSH Key Pair**
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```
   - Replace `your_email@example.com` with your GitHub email

3. **Set the Key Location**
   - When prompted: `Enter file in which to save the key (/Users/YourUsername/.ssh/id_ed25519):`
   - Press **Enter** to accept the default location

4. **Set a Passphrase (Optional)**
   - When prompted: `Enter passphrase (empty for no passphrase):`
   - Enter a passphrase or press **Enter** to skip

5. **Add Key to SSH Agent** (Optional but Recommended)
   ```bash
   eval "$(ssh-agent -s)"
   ssh-add ~/.ssh/id_ed25519
   ```
   - If you set a passphrase, this allows you to enter it once per session instead of for each git operation

6. **View Your Public Key**
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

---

### Linux

1. **Open Terminal**
   - Press `Ctrl + Alt + T` or search for "Terminal" in your application menu

2. **Generate SSH Key Pair**
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   ```
   - Replace `your_email@example.com` with your GitHub email

3. **Set the Key Location**
   - When prompted: `Enter file in which to save the key (/home/username/.ssh/id_ed25519):`
   - Press **Enter** to accept the default location

4. **Set a Passphrase (Optional)**
   - When prompted: `Enter passphrase (empty for no passphrase):`
   - Enter a passphrase or press **Enter** to skip

5. **Add Key to SSH Agent** (Optional but Recommended)
   ```bash
   eval "$(ssh-agent -s)"
   ssh-add ~/.ssh/id_ed25519
   ```

6. **View Your Public Key**
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

---

## Step 2: Add SSH Key to GitHub Account

Now you need to add your public SSH key to your GitHub account. This allows GitHub to recognize your machine as trusted.

### Instructions

1. **Copy Your Public Key**
   
   **Windows (Git Bash):**
   ```bash
   cat ~/.ssh/id_ed25519.pub | clip
   ```
   
   **macOS:**
   ```bash
   cat ~/.ssh/id_ed25519.pub | pbcopy
   ```
   
   **Linux:**
   ```bash
   cat ~/.ssh/id_ed25519.pub | xclip -selection clipboard
   ```
   - If `xclip` is not installed, use: `cat ~/.ssh/id_ed25519.pub` and manually copy the output

2. **Log In to GitHub**
   - Go to https://github.com and log in to your account (JKamgang)

3. **Navigate to SSH Keys Settings**
   - Click your profile icon (top-right corner)
   - Select **Settings**
   - Click **SSH and GPG keys** (in the left sidebar)

4. **Add a New SSH Key**
   - Click the **New SSH key** button
   - **Title**: Enter a descriptive name for this key (e.g., "My Laptop SSH Key")
   - **Key type**: Select "Authentication Key"
   - **Key**: Paste your public key (the content you copied in step 1)

5. **Confirm and Save**
   - Click **Add SSH key**
   - You may be prompted to enter your GitHub password to confirm

---

## Step 3: Configure Git for SSH

If you've already cloned the `CRE_Analytics_Abacus` repository using HTTPS, you need to update its remote URL to use SSH. If you're cloning for the first time, use the SSH URL.

### For Existing Repositories (Cloned with HTTPS)

1. **Navigate to Your Repository**
   ```bash
   cd /path/to/CRE_Analytics_Abacus
   ```

2. **Check Current Remote URL**
   ```bash
   git remote -v
   ```
   - You should see something like: `https://github.com/JKamgang/CRE_Analytics_Abacus.git`

3. **Update Remote URL to SSH**
   ```bash
   git remote set-url origin git@github.com:JKamgang/CRE_Analytics_Abacus.git
   ```

4. **Verify the Change**
   ```bash
   git remote -v
   ```
   - You should now see: `git@github.com:JKamgang/CRE_Analytics_Abacus.git`

### For New Repository Clones

1. **Clone Using SSH**
   ```bash
   git clone git@github.com:JKamgang/CRE_Analytics_Abacus.git
   ```

### Global Git Configuration (Optional)

If you want to configure SSH for all your Git repositories globally, you can set a default SSH key:

1. **Create or Edit SSH Config**
   
   Create a file at `~/.ssh/config` with the following content:
   ```
   Host github.com
       HostName github.com
       User git
       IdentityFile ~/.ssh/id_ed25519
       AddKeysToAgent yes
       IdentitiesOnly yes
   ```

2. **Set Permissions**
   ```bash
   chmod 600 ~/.ssh/config
   ```

---

## Step 4: Test SSH Connection

Before performing any git operations, verify that your SSH connection to GitHub is working correctly.

### Test SSH Connection

1. **Open Terminal/Command Prompt**

2. **Test the Connection**
   ```bash
   ssh -T git@github.com
   ```

3. **Expected Output**
   - If successful, you'll see:
     ```
     Hi JKamgang! You've successfully authenticated, but GitHub does not provide shell access.
     ```

4. **If Connection Fails**
   
   **Common Issues and Solutions:**
   
   - **"Permission denied (publickey)"**
     - Verify your SSH key exists: `ls -la ~/.ssh/id_ed25519`
     - Check that the public key is added to GitHub (Step 2)
     - Ensure SSH agent is running and has your key loaded:
       ```bash
       ssh-add ~/.ssh/id_ed25519
       ```
   
   - **"Could not resolve hostname"**
     - Check your internet connection
     - Verify GitHub's servers are accessible: `ping github.com`
   
   - **"Timeout"**
     - Check your firewall/network settings
     - Some networks may block SSH (port 22); GitHub offers HTTPS as an alternative
   
   - **"WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!"**
     - This is usually safe when upgrading SSH or GitHub's infrastructure
     - Remove the old key and reconnect:
       ```bash
       ssh-keyscan -H github.com >> ~/.ssh/known_hosts
       ssh -T git@github.com
       ```

### Test Git with Your Repository

Once the SSH connection is verified, test a git operation:

```bash
cd /path/to/CRE_Analytics_Abacus
git pull
```

If successful, you've completed the SSH setup!

---

## Troubleshooting Summary

| Problem | Solution |
|---------|----------|
| SSH key not found | Verify file exists at `~/.ssh/id_ed25519` |
| Permission denied | Check if public key is added to GitHub account |
| Key passphrase forgotten | Delete the key pair and regenerate a new one |
| SSH agent not working | Run `eval "$(ssh-agent -s)"` and `ssh-add ~/.ssh/id_ed25519` |
| Git still using HTTPS | Verify remote URL: `git remote -v` and update with `git remote set-url origin ...` |

---

## Security Best Practices

1. **Never share your private key** (`id_ed25519`) with anyone
2. **Keep your private key safe** on your local machine
3. **Use a strong passphrase** to protect your private key
4. **Regularly review** your SSH keys in GitHub settings
5. **Delete old SSH keys** from GitHub once you stop using them
6. **Don't commit private keys** to repositories
7. **Add private keys to `.gitignore`** if they exist in your project

---

## Additional Resources

- [GitHub SSH Documentation](https://docs.github.com/en/authentication/connecting-to-github-with-ssh)
- [Generating a new SSH key and adding it to the ssh-agent](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent)
- [SSH.com - SSH Key Types](https://www.ssh.com/academy/ssh/public-key-authentication)

---

## Summary

You've now completed the GitHub SSH setup! Here's what you've done:

✅ Generated SSH key pair on your local machine  
✅ Added the public key to your GitHub account (JKamgang)  
✅ Configured the `CRE_Analytics_Abacus` repository to use SSH  
✅ Tested the SSH connection to GitHub  

You can now securely interact with your GitHub repositories using SSH authentication without entering your password every time.

