#!/bin/sh
# Installs ASCII Anything: https://github.com/devayanadev/ascii-anything
#   curl -fsSL https://devayana.dev/install.sh | sh
# Builds it from source and puts one program in ~/.local/bin (change with PREFIX=/some/where).
# Never uses sudo. To remove it: rm ~/.local/bin/ascii-anything
set -eu

main() {
  src=${SOURCE:-https://github.com/devayanadev/ascii-anything/archive/refs/heads/main.tar.gz}
  prefix=${PREFIX:-$HOME/.local}
  say() { printf '%s\n' "$@"; }
  has() { command -v "$1" >/dev/null 2>&1; }

  case $(uname -s) in
    Linux|Darwin) ;;
    *) say "ASCII Anything runs on Linux, or on Windows inside WSL." >&2; exit 1 ;;
  esac

  missing=
  for tool in cc make ffmpeg tar curl; do has "$tool" || missing="$missing $tool"; done
  if has cc && ! printf '#include <zlib.h>\nint main(void){return !zlibVersion();}\n' | cc -x c - -o /dev/null -lz 2>/dev/null; then
    missing="$missing zlib"
  fi
  if [ -n "$missing" ]; then
    say "Missing:$missing" "Install them, then run this again:" >&2
    if has apt-get; then say "  sudo apt install build-essential zlib1g-dev ffmpeg curl"
    elif has dnf; then say "  sudo dnf install gcc make zlib-devel ffmpeg-free curl tar"
    elif has pacman; then say "  sudo pacman -S --needed base-devel zlib ffmpeg curl"
    elif has brew; then say "  xcode-select --install; brew install ffmpeg"
    else say "  a C compiler, make, zlib headers, ffmpeg, curl and tar"
    fi >&2
    exit 1
  fi

  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  trap 'exit 1' INT TERM
  say "Fetching ASCII Anything..."
  curl -fsSL "$src" -o "$tmp/src.tar.gz" || { say "Could not download $src" >&2; exit 1; }
  mkdir "$tmp/src"
  tar -xzf "$tmp/src.tar.gz" -C "$tmp/src" --strip-components=1
  say "Building..."
  make -s -C "$tmp/src" install PREFIX="$prefix"

  say "" "Installed $("$prefix/bin/ascii-anything" --version) in $prefix/bin"
  case ":$PATH:" in
    *":$prefix/bin:"*) say "Try it:  ascii-anything --demo" ;;
    *) say "Try it:  $prefix/bin/ascii-anything --demo" "" \
           "To type just ascii-anything, add this line to your shell's startup file:" \
           "  export PATH=\"$prefix/bin:\$PATH\"" ;;
  esac
}

main "$@"   # last line on purpose: a half-downloaded script does nothing
