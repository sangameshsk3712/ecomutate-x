#!/usr/bin/env bash
# ==============================================================================
# ECOMUTATE-X: 1-CLICK GITHUB PUBLISHING SCRIPT
# Run this script to push the entire verified codebase to your GitHub profile.
# ==============================================================================

set -e

echo "EcoMutate-X GitHub Publishing Utility"
echo "-------------------------------------"

if [ -z "$1" ]; then
    echo "Usage: ./push_to_github.sh <your-github-username-or-repo-url>"
    echo "Example: ./push_to_github.sh shivkumar-khatge"
    echo "Or:      ./push_to_github.sh https://github.com/shivkumar-khatge/ecomutate-x.git"
    exit 1
fi

TARGET="$1"

if [[ "$TARGET" == http* ]] || [[ "$TARGET" == git@* ]]; then
    REPO_URL="$TARGET"
else
    REPO_URL="https://github.com/${TARGET}/ecomutate-x.git"
fi

echo "Connecting remote origin to: $REPO_URL"

if [ ! -d ".git" ]; then
    git init -b main
    git add -A
    git commit -m "Initial EcoMutate-X commit"
fi

git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"

echo "Pushing EcoMutate-X codebase to GitHub main branch..."
git push -u origin main

echo ""
echo "SUCCESS! EcoMutate-X is now live on your GitHub repository:"
echo "$REPO_URL"
