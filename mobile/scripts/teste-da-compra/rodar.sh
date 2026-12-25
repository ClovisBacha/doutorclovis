#!/bin/zsh
# TESTE DA COMPRA DO MÃE ESPERTA PLUS, no simulador, com a App Store simulada
# (StoreKit Test): ninguém é cobrado e nada sai para a Apple. Abre o app de
# verdade (Release, com a chave ligada) e compra o anual e o vitalício, restaura
# sem ter nada, recebe uma recusa e um reembolso.
#
# O alvo de teste entra numa CÓPIA do projeto do iPhone (`ios-teste/`, fora do
# git): o `ios/` que vai para a loja não é tocado. Os preços de `Plus.storekit`
# imitam os do App Store Connect: mudou lá, muda aqui.
#
# Uso, de dentro de mobile/:   ./scripts/teste-da-compra/rodar.sh [UDID do simulador]
set -euo pipefail
cd "$(dirname "$0")/../.."
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
AQUI="$PWD/scripts/teste-da-compra"
SAIDA="${TMPDIR:-/tmp}/teste-da-compra"
ALVO="${1:-$(xcrun simctl list devices booted | grep -oE '[0-9A-F-]{36}' | head -1)}"
[ -n "$ALVO" ] || { echo "Ligue um simulador antes."; exit 1; }
mkdir -p "$SAIDA"; rm -rf ios-teste "$SAIDA/r.xcresult"
cp -Rc ios ios-teste
# O app nunca fica parado (o céu, a Bolha), e o teste da Apple espera até um
# minuto por toque para ele "descansar". Com "Reduzir movimento" ligado no
# simulador, o app para, e o teste anda. No fim, volta como estava.
ANTES=$(xcrun simctl spawn "$ALVO" defaults read com.apple.Accessibility ReduceMotionEnabled 2>/dev/null || true)
desfazer() {
  rm -rf ios-teste
  if [ -n "$ANTES" ]; then xcrun simctl spawn "$ALVO" defaults write com.apple.Accessibility ReduceMotionEnabled -bool "$([ "$ANTES" = 1 ] && echo true || echo false)"
  else xcrun simctl spawn "$ALVO" defaults delete com.apple.Accessibility ReduceMotionEnabled 2>/dev/null || true; fi
}
trap desfazer EXIT
xcrun simctl spawn "$ALVO" defaults write com.apple.Accessibility ReduceMotionEnabled -bool true
POD=$(readlink -f "$(which pod)")
GEM_HOME=$(dirname "$(dirname "$POD")")/libexec "$(ls /opt/homebrew/opt/ruby/bin/ruby 2>/dev/null || which ruby)" \
  "$AQUI/alvo.rb" ios-teste "$AQUI"
(cd ios-teste && xcodebuild test -collect-test-diagnostics never -workspace ./*.xcworkspace -scheme Compra -configuration Release \
  -destination "platform=iOS Simulator,id=$ALVO" -derivedDataPath "$SAIDA/dd" \
  -resultBundlePath "$SAIDA/r.xcresult" > "$SAIDA/teste.log" 2>&1) || true
grep -E "error:|Test Case.*(passed|failed)|\*\* " "$SAIDA/teste.log"
