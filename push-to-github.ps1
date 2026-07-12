# NEXMEX Frontend - Push to GitHub Script
# Run this script after creating the GitHub repository

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  NEXMEX Frontend - GitHub Push Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if git is initialized
if (-not (Test-Path ".git")) {
    Write-Host "❌ Error: Not a git repository!" -ForegroundColor Red
    Write-Host "Run 'git init' first." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Git repository found" -ForegroundColor Green
Write-Host ""

# Get GitHub username
$username = Read-Host "Enter your GitHub username [piyushkatariya-2296]"
if ([string]::IsNullOrWhiteSpace($username)) {
    $username = "piyushkatariya-2296"
}

# Get repository name
$repoName = Read-Host "Enter repository name [NEXMEX-Frontend]"
if ([string]::IsNullOrWhiteSpace($repoName)) {
    $repoName = "NEXMEX-Frontend"
}

$remoteUrl = "https://github.com/$username/$repoName.git"

Write-Host ""
Write-Host "📍 Repository URL: $remoteUrl" -ForegroundColor Cyan
Write-Host ""

# Check if remote already exists
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "⚠️  Remote 'origin' already exists: $existingRemote" -ForegroundColor Yellow
    $removeRemote = Read-Host "Remove existing remote and add new one? [y/N]"
    if ($removeRemote -eq 'y' -or $removeRemote -eq 'Y') {
        git remote remove origin
        Write-Host "✅ Removed existing remote" -ForegroundColor Green
    } else {
        Write-Host "❌ Aborted" -ForegroundColor Red
        exit 1
    }
}

# Add remote
Write-Host "📡 Adding remote..." -ForegroundColor Cyan
git remote add origin $remoteUrl

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Remote added successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to add remote" -ForegroundColor Red
    exit 1
}

# Rename branch to main
Write-Host ""
Write-Host "🌿 Renaming branch to 'main'..." -ForegroundColor Cyan
git branch -M main

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Branch renamed to 'main'" -ForegroundColor Green
} else {
    Write-Host "⚠️  Warning: Could not rename branch" -ForegroundColor Yellow
}

# Confirm push
Write-Host ""
Write-Host "Ready to push to: $remoteUrl" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  Make sure you have:" -ForegroundColor Yellow
Write-Host "   1. Created the repository on GitHub" -ForegroundColor Yellow
Write-Host "   2. Your Personal Access Token ready (not password)" -ForegroundColor Yellow
Write-Host ""
$confirmPush = Read-Host "Push to GitHub now? [y/N]"

if ($confirmPush -eq 'y' -or $confirmPush -eq 'Y') {
    Write-Host ""
    Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Cyan
    Write-Host ""
    
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "  ✅ SUCCESS!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Your code is now on GitHub! 🎉" -ForegroundColor Green
        Write-Host ""
        Write-Host "View it at: https://github.com/$username/$repoName" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Yellow
        Write-Host "  1. Visit your repository" -ForegroundColor White
        Write-Host "  2. Add topics: nextjs, react, typescript" -ForegroundColor White
        Write-Host "  3. Deploy to Vercel (see DEPLOYMENT_GUIDE.md)" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "❌ Push failed!" -ForegroundColor Red
        Write-Host ""
        Write-Host "Common issues:" -ForegroundColor Yellow
        Write-Host "  • Authentication: Use Personal Access Token, not password" -ForegroundColor White
        Write-Host "    Get one: https://github.com/settings/tokens" -ForegroundColor Cyan
        Write-Host "  • Repository doesn't exist: Create it first at https://github.com/new" -ForegroundColor White
        Write-Host "  • Wrong URL: Check your username and repository name" -ForegroundColor White
        Write-Host ""
    }
} else {
    Write-Host ""
    Write-Host "ℹ️  Push cancelled. Remote is configured." -ForegroundColor Cyan
    Write-Host "Run this when ready: git push -u origin main" -ForegroundColor Yellow
    Write-Host ""
}
