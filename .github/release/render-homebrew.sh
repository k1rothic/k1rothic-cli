#!/usr/bin/env bash
# render-homebrew.sh <sign-macos dir> <build-archives dir> <tap dir>: writes Formula k1rothic-v2.rb with the
# hashes of the signed macOS and the Linux archives.
. "$(dirname "$0")/lib.sh"

macos=$1 archives=$2 tap=$3
sum() { sha256 "$1" | cut -c1-64; }
base="https://opencode.ai/files/bin/$K1ROTHIC_VERSION"
cat > "$tap/k1rothic-v2.rb" <<FORMULA
# typed: false
# frozen_string_literal: true

class K1rothicV2 < Formula
  desc "K1rothic V2 - the AI coding agent for the terminal"
  homepage "https://github.com/k1rothic/k1rothic-cli"
  version "$K1ROTHIC_VERSION"
  license "MIT"

  depends_on "ripgrep"
  conflicts_with "k1rothic", because: "both install an k1rothic binary"

  on_macos do
    if Hardware::CPU.arm?
      url "$base/k1rothic-darwin-arm64.zip"
      sha256 "$(sum "$macos/k1rothic-darwin-arm64.zip")"
    else
      url "$base/k1rothic-darwin-x64-baseline.zip"
      sha256 "$(sum "$macos/k1rothic-darwin-x64-baseline.zip")"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "$base/k1rothic-linux-arm64.tar.gz"
      sha256 "$(sum "$archives/k1rothic-linux-arm64.tar.gz")"
    else
      url "$base/k1rothic-linux-x64-baseline.tar.gz"
      sha256 "$(sum "$archives/k1rothic-linux-x64-baseline.tar.gz")"
    end
  end

  def install
    bin.install "k1rothic"
  end
end
FORMULA
cat "$tap/k1rothic-v2.rb"
