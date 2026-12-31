#!/bin/sh
# Plays every show once without installing:   curl -fsSL https://ascii-anything.devayana.dev/try | sh
# The program goes to a temporary folder and is deleted afterwards.
set -eu
main() {
  url=${SOURCE:-https://ascii-anything.devayana.dev/ascii-anything-linux-x64}; dir=${PREFIX:-$HOME/.local}/bin
  sha=0fac1773cf13ffc2111c6c3a59e0b3f5d7fe33b8a798f2932eb3841c82d8db17
  case "$(uname -s) $(uname -m)" in "Linux x86_64") ;; *) echo "ASCII Anything runs on 64-bit Intel or AMD Linux and on Windows so far. Mac and ARM are not ready yet." >&2; exit 1 ;; esac
  tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT; trap 'exit 1' INT TERM
  echo "Fetching ASCII Anything..."
  curl -fsSL "$url" -o "$tmp/a" || { echo "Could not download $url" >&2; exit 1; }
  if [ "$(sha256sum "$tmp/a" | cut -d' ' -f1)" != "$sha" ]; then echo "The download does not match its checksum, so it was not used. Please try again." >&2; exit 1; fi
  chmod 755 "$tmp/a"
  if [ "${1:-}" = run ]; then "$tmp/a" tour </dev/tty; echo "Liked it? Keep it:  curl -fsSL https://ascii-anything.devayana.dev/install | sh"; return; fi
  mkdir -p "$dir"; mv "$tmp/a" "$dir/ascii-anything"
  echo "Installed $("$dir/ascii-anything" --version) in $dir"; echo
  case ":$PATH:" in *":$dir:"*) p=ascii-anything ;; *) p="$dir/ascii-anything"; echo "To type just ascii-anything, add this to your shell's startup file:"; echo "  export PATH=\"$dir:\$PATH\""; echo ;; esac
  echo "Try these now:"; echo "  $p new-year"; echo "  $p tour"
  command -v ffmpeg >/dev/null 2>&1 || { echo; echo "To play your own videos and pictures, add ffmpeg, for example:  sudo apt install ffmpeg"; }
}
main run
