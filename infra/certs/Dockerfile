FROM alpine:3.22

RUN apk add --no-cache openssl

COPY generate-certs.sh /generate-certs.sh

ENTRYPOINT ["sh", "/generate-certs.sh"]
