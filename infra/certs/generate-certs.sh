#!/bin/sh
set -eu

if [ -s /certs/ca-cert.pem ]; then
  certificates_present=true
  for service in user-service social-service habit-service stats-service; do
    if [ ! -s "/certs/${service}-cert.pem" ] || [ ! -s "/certs/${service}-key.pem" ]; then
      certificates_present=false
      break
    fi
  done
  if [ "$certificates_present" = true ]; then
    printf 'Local gRPC certificates already exist.\n'
    exit 0
  fi
fi

openssl req -x509 -newkey rsa:4096 -nodes -sha256 \
  -keyout /certs/ca-key.pem \
  -out /certs/ca-cert.pem \
  -days 3650 \
  -subj "/CN=Habit Tracker Local CA"

for service in user-service social-service habit-service stats-service; do
  openssl req -new -newkey rsa:2048 -nodes \
    -keyout "/certs/${service}-key.pem" \
    -out "/tmp/${service}.csr" \
    -subj "/CN=${service}"

  printf 'subjectAltName=DNS:%s,DNS:localhost,IP:127.0.0.1\n' "$service" \
    > "/tmp/${service}.ext"

  openssl x509 -req -sha256 \
    -in "/tmp/${service}.csr" \
    -CA /certs/ca-cert.pem \
    -CAkey /certs/ca-key.pem \
    -CAcreateserial \
    -out "/certs/${service}-cert.pem" \
    -days 825 \
    -extfile "/tmp/${service}.ext"
done

rm -f /certs/ca-key.pem /certs/ca-cert.srl
printf 'Generated local gRPC certificates.\n'
