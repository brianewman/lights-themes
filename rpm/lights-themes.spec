Name:       callback-lights-themes
Version:    %{ver}
Release:    1
Summary:    Front screen themes and theme picker app for Callback Lights
License:    MIT
URL:        https://github.com/brianewman/lights-themes
BuildArch:  noarch

%define debug_package %{nil}
%define __os_install_post %{nil}

%description
Standalone Sailfish OS theme picker app and data-only JSON theme pack (14 Dots color
palettes + Clean, Terminal, Digital, C64, LCARS + animated Waka-Waka, Aquarium,
Castaway, and Orbital) for Callback Lights. Also discovers
user-created .json themes in ~/.local/share/callback-lights/themes/ and
~/android_storage/LightsThemes/.

%install
install -d %{buildroot}/usr/share/lights-themes/qml
install -m644 %{src}/qml/* %{buildroot}/usr/share/lights-themes/qml/
install -d %{buildroot}/usr/share/callback-lights-themes/themes
install -m644 %{src}/themes/* %{buildroot}/usr/share/callback-lights-themes/themes/
install -Dm644 %{src}/lights-themes.desktop %{buildroot}/usr/share/applications/lights-themes.desktop
for s in 86 108 128 172; do
  install -Dm644 %{src}/icons/$s.png %{buildroot}/usr/share/icons/hicolor/${s}x$s/apps/lights-themes.png
done

%postun
# If fully uninstalled and Lights was pointing to one of our bundled themes, fall back to built-in Dots.
if [ "$1" = 0 ]; then
  runuser -u defaultuser -- env HOME=/home/defaultuser DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/100000/dbus/user_bus_socket /bin/sh -c '
    P=$(dconf read /apps/lights-themes/path 2>/dev/null)
    case "$P" in *callback-lights-themes/themes/*) dconf write /apps/lights-themes/path "\"\"" ;; esac' || :
fi

%files
%dir /usr/share/lights-themes
/usr/share/lights-themes/qml
%dir /usr/share/callback-lights-themes
/usr/share/callback-lights-themes/themes
/usr/share/applications/lights-themes.desktop
/usr/share/icons/hicolor/*/apps/lights-themes.png
