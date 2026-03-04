#!/usr/bin/env bash
# Resets Cursor + Git GitHub credentials so you can sign in again with a valid PAT.
# Run from project root: ./scripts/fix-cursor-git-credentials.sh

set -e
CURSOR_DIR="${HOME}/.cursor"
BACKUP_DIR="${CURSOR_DIR}/auth-backup-$(date +%Y%m%d-%H%M%S)"

echo "=== Fixing Cursor Git / GitHub credentials ==="
echo ""

if [[ -d "${CURSOR_DIR}" ]]; then
  mkdir -p "${BACKUP_DIR}"
  for f in github_tokens.json auth-state.bin; do
    if [[ -f "${CURSOR_DIR}/${f}" ]]; then
      cp "${CURSOR_DIR}/${f}" "${BACKUP_DIR}/" && rm "${CURSOR_DIR}/${f}" && echo "Cleared and backed up: ${CURSOR_DIR}/${f}"
    fi
  done
  if [[ -z "$(ls -A "${BACKUP_DIR}" 2>/dev/null)" ]]; then
    rmdir "${BACKUP_DIR}" 2>/dev/null || true
  fi
else
  echo "No ${CURSOR_DIR} found; skipping Cursor auth files."
fi

echo "Clearing GitHub credentials from macOS Keychain..."
printf "host=github.com\nprotocol=https\n" | git credential-osxkeychain erase 2>/dev/null || true
echo ""

echo "Done. Next steps:"
echo "  1. Quit Cursor completely (Cmd+Q) and reopen it."
echo "  2. When Cursor or Git asks for GitHub login, use:"
echo "     - Username: your GitHub username"
echo "     - Password: a Personal Access Token (create at https://github.com/settings/tokens)"
echo "     Use a classic token with scope 'repo' (and 'workflow' if you use Actions)."
echo "  3. Or in Cursor: Command Palette (Cmd+Shift+P) → 'Sign Out of GitHub', then sign in again."
echo ""
