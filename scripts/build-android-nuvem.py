"""Build do app Android (rodar no nexa-render: tar -czf job.tgz stage.py input; input/ = repo.tgz, keystore.env, upload-keystore.jks, version)
 do CAA Neuro na nuvem (Cloudflare Containers).
Saída em out/: caa-neuro-release.aab (Google Play), caa-neuro-release.apk (instalar direto),
upload-keystore.jks (chave de envio, gerada na 1ª vez), build.log."""
import os, subprocess, sys, tarfile, pathlib, shutil

J = pathlib.Path.cwd()
SRC = J / "src"
OUT = J / "out"
OUT.mkdir(exist_ok=True)
TOOLS = pathlib.Path("/opt/android-build")
TOOLS.mkdir(parents=True, exist_ok=True)
JDK = TOOLS / "jdk"
SDK = TOOLS / "sdk"


def sh(cmd, cwd=SRC, env=None, quiet=False):
    print(f"$ {cmd}", flush=True)
    e = dict(os.environ, CI="1", JAVA_HOME=str(JDK), ANDROID_HOME=str(SDK), ANDROID_SDK_ROOT=str(SDK), **(env or {}))
    e["PATH"] = f"{JDK}/bin:{SDK}/cmdline-tools/latest/bin:{SDK}/platform-tools:/usr/local/bin:" + e.get("PATH", "")
    with open(OUT / "build.log", "a") as log:
        log.write(f"\n$ {cmd}\n")
        log.flush()
        r = subprocess.run(cmd, shell=True, cwd=cwd, env=e, stdout=log, stderr=subprocess.STDOUT)
    if r.returncode != 0:
        print(f"FALHOU rc={r.returncode}: {cmd}", flush=True)
        print((OUT / "build.log").read_text()[-4000:], flush=True)
        sys.exit(r.returncode)


kenv = dict(
    line.split("=", 1) for line in (J / "input" / "keystore.env").read_text().split("\n") if "=" in line
)

# 1) JDK 21 + Android SDK 36 (cache na instância)
if not (JDK / "bin" / "java").exists():
    sh(
        "curl -fsSL -o /tmp/jdk.tgz 'https://api.adoptium.net/v3/binary/latest/21/ga/linux/x64/jdk/hotspot/normal/eclipse' "
        f"&& mkdir -p {JDK} && tar -xzf /tmp/jdk.tgz -C {JDK} --strip-components=1 && rm /tmp/jdk.tgz",
        cwd=J,
    )
if not (SDK / "cmdline-tools" / "latest" / "bin" / "sdkmanager").exists():
    sh(
        "curl -fsSL -o /tmp/clt.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip "
        f"&& mkdir -p {SDK}/cmdline-tools && cd {SDK}/cmdline-tools && python3 -c \"import zipfile;zipfile.ZipFile('/tmp/clt.zip').extractall('.')\" "
        "&& mv cmdline-tools latest && chmod +x latest/bin/* && rm /tmp/clt.zip",
        cwd=J,
    )
sh("yes | sdkmanager --licenses > /dev/null", cwd=J)
sh("sdkmanager 'platforms;android-36' 'build-tools;36.0.0' 'platform-tools' > /dev/null", cwd=J)
sh("java -version", cwd=J)

# 2) Código
if SRC.exists():
    shutil.rmtree(SRC)
SRC.mkdir()
with tarfile.open(J / "input" / "repo.tgz") as t:
    t.extractall(SRC)

sh("npm ci --ignore-scripts --no-audit --no-fund")
sh("npx cap sync android", env={"CAPACITOR_SERVER_URL": "https://caaneuro.online"})

# 3) Chave de envio do Google Play
ks_in = J / "input" / "upload-keystore.jks"
ks = SRC / "android" / "upload-keystore.jks"
if ks_in.exists():
    shutil.copy(ks_in, ks)
else:
    sh(
        f"keytool -genkeypair -v -keystore {ks} -alias {kenv['KEY_ALIAS']} -keyalg RSA -keysize 2048 -validity 10000 "
        "-storepass:env STORE_PASSWORD -keypass:env KEY_PASSWORD "
        "-dname 'CN=CAA Neuro, OU=App, O=CAA Neuro, L=Sao Paulo, ST=SP, C=BR'",
        cwd=J,
        env={"STORE_PASSWORD": kenv["STORE_PASSWORD"], "KEY_PASSWORD": kenv["KEY_PASSWORD"]},
    )
(SRC / "android" / "keystore.properties").write_text(
    f"storeFile=upload-keystore.jks\nstorePassword={kenv['STORE_PASSWORD']}\n"
    f"keyAlias={kenv['KEY_ALIAS']}\nkeyPassword={kenv['KEY_PASSWORD']}\n"
)
shutil.copy(ks, OUT / "upload-keystore.jks")

# 4) Build
ver = {"CAA_VERSION_CODE": os.environ.get("CAA_VERSION_CODE", "1"), "CAA_VERSION_NAME": os.environ.get("CAA_VERSION_NAME", "1.0.0")}
vc = (J / "input" / "version").read_text().split() if (J / "input" / "version").exists() else []
if len(vc) == 2:
    ver = {"CAA_VERSION_CODE": vc[0], "CAA_VERSION_NAME": vc[1]}
sh("chmod +x gradlew && ./gradlew --no-daemon -q bundleRelease assembleRelease", cwd=SRC / "android", env=ver)

aab = next((SRC / "android/app/build/outputs/bundle/release").glob("*.aab"))
apk = next((SRC / "android/app/build/outputs/apk/release").glob("*.apk"))
shutil.copy(aab, OUT / "caa-neuro-release.aab")
shutil.copy(apk, OUT / "caa-neuro-release.apk")
sh(f"{SDK}/build-tools/36.0.0/apksigner verify --print-certs {OUT/'caa-neuro-release.apk'} > {OUT/'apk-cert.txt'}", cwd=J)
sh(f"jarsigner -verify {OUT/'caa-neuro-release.aab'} > {OUT/'aab-verify.txt'}", cwd=J)
sh(f"{SDK}/build-tools/36.0.0/aapt2 dump badging {OUT/'caa-neuro-release.apk'} | head -5 > {OUT/'badging.txt'}", cwd=J)
print("OK", aab.stat().st_size, apk.stat().st_size, flush=True)
