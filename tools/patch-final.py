"""Final wiring: installer runs runtime\\autostart.ps1 after install; Android 1.0.0."""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]


def patch_installer() -> None:
    p = ROOT / "installer" / "Setup.cs"
    s = p.read_text(encoding="utf-8")
    if "RunAutostart" in s:
        print("installer: already patched")
        return
    call_anchor = "                TryStartRelay(targetDir);"
    if call_anchor not in s:
        print("installer: call anchor missing")
        return
    s = s.replace(call_anchor, call_anchor + "\n                RunAutostart(targetDir);", 1)

    method_anchor = "        public static void TryStartRelay(string targetDir)"
    if method_anchor not in s:
        print("installer: method anchor missing")
        return
    method = (
        "        /// <summary>安装完成后运行 runtime\\autostart.ps1（起中继 + 固定域名隧道）。</summary>\n"
        "        public static void RunAutostart(string targetDir)\n"
        "        {\n"
        "            try\n"
        "            {\n"
        "                string script = Path.Combine(targetDir, \"runtime\", \"autostart.ps1\");\n"
        "                if (!File.Exists(script)) return;\n"
        "                var psi = new ProcessStartInfo(\"powershell.exe\",\n"
        "                    \"-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \" + (char)34 + script + (char)34)\n"
        "                {\n"
        "                    UseShellExecute = false,\n"
        "                    CreateNoWindow = true,\n"
        "                    WorkingDirectory = Path.Combine(targetDir, \"runtime\"),\n"
        "                };\n"
        "                Process.Start(psi);\n"
        "                Log(\"autostart launched\");\n"
        "            }\n"
        "            catch (Exception ex) { Log(\"autostart failed: \" + ex.Message); }\n"
        "        }\n\n"
    )
    s = s.replace(method_anchor, method + method_anchor, 1)
    p.write_text(s, encoding="utf-8", newline="\n")
    print("installer: RunAutostart added")


def bump_android() -> None:
    p = ROOT / "apps" / "android" / "app" / "build.gradle.kts"
    s = p.read_text(encoding="utf-8")
    s = re.sub(r'versionName = "[^"]*"', 'versionName = "1.0.0"', s, count=1)
    s = re.sub(r"versionCode = \d+", "versionCode = 14", s, count=1)
    p.write_text(s, encoding="utf-8", newline="\n")

    p = ROOT / "apps/android/app/src/main/java/cn/excalibur/monitor/ui/screens/SettingsScreen.kt"
    s = p.read_text(encoding="utf-8")
    s = s.replace('"1.0-RC5"', '"1.0.0"', 1)
    p.write_text(s, encoding="utf-8", newline="\n")
    print("android: 1.0.0 / code 14")


if __name__ == "__main__":
    patch_installer()
    bump_android()
