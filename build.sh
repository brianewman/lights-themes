#!/bin/sh
# Builds out/lights-themes.rpm (noarch pure Sailfish QML app + theme pack). Needs Docker.
set -e
cd "$(dirname "$0")"
V=${VERSION:-3.1.4}
mkdir -p out
IMAGE=${IMAGE:-callback-builder}
docker image inspect "$IMAGE" >/dev/null 2>&1 || IMAGE=fedora:41
docker run --rm -v "$PWD:/src:ro" -v "$PWD/out:/out" "$IMAGE" sh -ec '
  command -v rpmbuild >/dev/null || dnf -qy install rpm-build >/dev/null
  rpmbuild --quiet -bb --define "ver $0" --define "src /src" --define "_binary_payload w9.gzdio" --define "_build_id_links none" /src/rpm/lights-themes.spec
  cp /root/rpmbuild/RPMS/noarch/*.rpm /out/lights-themes.rpm' "$V"
ls -l out/lights-themes.rpm
