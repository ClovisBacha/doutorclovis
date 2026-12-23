#!/usr/bin/env bash
# A cadeia de certificados DE MENTIRA dos testes da função `sementinhas`: a mesma
# forma da Apple (raiz e intermediário P-384, folha P-256, os OIDs dela), com
# chaves nossas. Uso: cadeia-de-teste.sh <pasta>
set -euo pipefail
cd "$1"
chave() { openssl ecparam -name "$2" -genkey -noout -out "$1.key" 2>/dev/null; }
cert() { # nome, emissor, extensões
  openssl req -new -key "$1.key" -subj "/CN=$1 de teste" -out "$1.csr" 2>/dev/null
  printf '%b' "$3" > "$1.ext"
  openssl x509 -req -in "$1.csr" -CA "$2.pem" -CAkey "$2.key" -set_serial "$RANDOM" \
    -days 3650 "-$4" -extfile "$1.ext" -out "$1.pem" 2>/dev/null
}
chave raiz secp384r1
printf '[req]\ndistinguished_name=dn\n[dn]\n[v3]\nbasicConstraints=critical,CA:TRUE\n' > raiz.cnf
openssl req -x509 -new -key raiz.key -sha384 -days 3650 -subj "/CN=raiz de teste" \
  -config raiz.cnf -extensions v3 -out raiz.pem 2>/dev/null
chave meio secp384r1
cert meio raiz 'basicConstraints=critical,CA:TRUE\n1.2.840.113635.100.6.2.1=DER:0500\n' sha384
chave folha prime256v1
cert folha meio 'basicConstraints=critical,CA:FALSE\n1.2.840.113635.100.6.11.1=DER:0500\n' sha256
# Uma folha sem o sinal da App Store, e uma assinada pela própria raiz de outro.
chave comum prime256v1
cert comum meio 'basicConstraints=critical,CA:FALSE\n' sha256
for n in raiz meio folha comum; do openssl x509 -in $n.pem -outform DER -out $n.der; done
for n in folha comum; do openssl pkcs8 -topk8 -nocrypt -in $n.key -outform DER -out $n.p8; done
