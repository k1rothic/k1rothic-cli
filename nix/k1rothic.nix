{
  lib,
  stdenvNoCC,
  callPackage,
  bun,
  nodejs,
  sysctl,
  makeBinaryWrapper,
  models-dev,
  ripgrep,
  wayland,
  installShellFiles,
  versionCheckHook,
  writableTmpDirAsHomeHook,
  node_modules ? callPackage ./node_modules.nix { },
}:
stdenvNoCC.mkDerivation (finalAttrs: {
  pname = "k1rothic";
  inherit (node_modules) version src;
  inherit node_modules;

  nativeBuildInputs = [
    bun
    nodejs # for patchShebangs node_modules
    installShellFiles
    makeBinaryWrapper
    models-dev
    writableTmpDirAsHomeHook
  ];

  postPatch = ''
    # NOTE: Relax Bun version check to be a warning instead of an error
    substituteInPlace packages/script/src/index.ts \
      --replace-fail 'throw new Error(`This script requires bun@''${expectedBunVersionRange}' \
                     'console.warn(`Warning: This script requires bun@''${expectedBunVersionRange}'
  '';

  configurePhase = ''
    runHook preConfigure

    cp -R ${finalAttrs.node_modules}/. .
    patchShebangs node_modules
    patchShebangs packages/*/node_modules

    runHook postConfigure
  '';

  env.MODELS_DEV_API_JSON = "${models-dev}/dist/_api.json";
  env.K1ROTHIC_DISABLE_MODELS_FETCH = true;
  env.K1ROTHIC_VERSION = finalAttrs.version;
  env.K1ROTHIC_CHANNEL = "prod";
  env.NODE_OPTIONS = "--max-old-space-size=4096";

  buildPhase = ''
    runHook preBuild

    cd ./packages/cli
    bun --bun ./script/build.ts --single --skip-install

    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall

    install -Dm755 dist/cli-*/bin/k1rothic $out/bin/k1rothic

    # OpenTUI dlopens Wayland for clipboard images.
    wrapProgram $out/bin/k1rothic \
      --prefix PATH : ${
        lib.makeBinPath (
          [
            ripgrep
          ]
          # bun runs sysctl to detect if running on rosetta2
          ++ lib.optional stdenvNoCC.hostPlatform.isDarwin sysctl
        )
      } ${lib.optionalString stdenvNoCC.hostPlatform.isLinux ''
        --prefix LD_LIBRARY_PATH : ${lib.makeLibraryPath [ wayland ]}
      ''}

    ln -s k1rothic $out/bin/k1rothic2

    runHook postInstall
  '';

  postInstall = lib.optionalString (stdenvNoCC.buildPlatform.canExecute stdenvNoCC.hostPlatform) ''
    # v2 dropped the `completion` subcommand; --completions is the global flag.
    # --completions also accepts sh, which emits the same script as bash.
    # staged to files, substitute below rejects anything that is not a regular file
    $out/bin/k1rothic --completions bash > k1rothic.bash
    $out/bin/k1rothic --completions zsh > _k1rothic
    $out/bin/k1rothic --completions fish > k1rothic.fish

    installShellCompletion --cmd k1rothic \
      --bash k1rothic.bash \
      --fish k1rothic.fish \
      --zsh _k1rothic

    # K1ROTHIC_CLI_NAME is a build-time define, so the k1rothic2 copies are
    # renamed rather than regenerated. --replace-fail is a global literal
    # substitution, so any lowercase k1rothic that later appears in a
    # description or help text ships as k1rothic2 in the k1rothic2 copy.
    substitute k1rothic.bash k1rothic2.bash --replace-fail k1rothic k1rothic2
    substitute _k1rothic _k1rothic2 --replace-fail k1rothic k1rothic2
    substitute k1rothic.fish k1rothic2.fish --replace-fail k1rothic k1rothic2

    installShellCompletion --cmd k1rothic2 \
      --bash k1rothic2.bash \
      --fish k1rothic2.fish \
      --zsh _k1rothic2
  '';

  nativeInstallCheckInputs = [
    versionCheckHook
    writableTmpDirAsHomeHook
  ];
  doInstallCheck = true;
  versionCheckKeepEnvironment = [ "HOME" "K1ROTHIC_DISABLE_MODELS_FETCH" ];
  versionCheckProgramArg = "--version";

  passthru = {
    env = finalAttrs.env;
  };

  meta = {
    description = "The open source coding agent";
    homepage = "https://opencode.ai";
    license = lib.licenses.mit;
    mainProgram = "k1rothic";
    inherit (node_modules.meta) platforms;
  };
})
