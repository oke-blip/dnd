#!/bin/sh
export FILTER_BRANCH_SQUELCH_WARNING=1
git filter-branch --force --index-filter "git rm --cached --ignore-unmatch \"Player's Handbook_chocr.html\"" --prune-empty HEAD
