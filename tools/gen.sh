set -e
mkdir -p android/app/src/main/assets android/app/src/main/java/com/turboarena/game android/app/src/main/res/values
cp index.html game.js android/app/src/main/assets/
curl -L https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js -o android/app/src/main/assets/three.module.js
cd android
cat > settings.gradle <<'X'
pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = "TurboArena"
include ':app'
X
cat > build.gradle <<'X'
plugins { id 'com.android.application' version '8.2.2' apply false }
X
printf 'android.useAndroidX=true\norg.gradle.jvmargs=-Xmx2g\n' > gradle.properties
cat > app/build.gradle <<'X'
plugins { id 'com.android.application' }
android {
  namespace 'com.turboarena.game'
  compileSdk 34
  defaultConfig {
    applicationId 'com.turboarena.game'; minSdk 24; targetSdk 34; versionCode 1; versionName '1.0'
    buildConfigField 'String', 'TA_NATIVE_HASH', '"' + (System.getenv('TA_NATIVE_HASH') ?: 'dev') + '"'
    buildConfigField 'String', 'TA_BUILD_ID', '"' + (System.getenv('GITHUB_SHA') ?: 'dev') + '"'
  }
  buildFeatures { buildConfig true }
  compileOptions { sourceCompatibility JavaVersion.VERSION_17; targetCompatibility JavaVersion.VERSION_17 }
}
dependencies { implementation 'androidx.webkit:webkit:1.9.0'; implementation 'androidx.appcompat:appcompat:1.6.1' }
X
cat > app/src/main/AndroidManifest.xml <<'X'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <uses-permission android:name="android.permission.INTERNET" />
  <application android:label="Turbo Arena" android:theme="@style/AppTheme" android:hardwareAccelerated="true">
    <activity android:name=".MainActivity" android:exported="true" android:screenOrientation="sensorLandscape" android:configChanges="orientation|screenSize|keyboardHidden">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
    </activity>
  </application>
</manifest>
X
cat > app/src/main/res/values/styles.xml <<'X'
<resources><style name="AppTheme" parent="Theme.AppCompat.NoActionBar"><item name="android:windowFullscreen">true</item><item name="android:windowBackground">@android:color/black</item></style></resources>
X
cat > app/src/main/java/com/turboarena/game/MainActivity.java <<'X'
package com.turboarena.game;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.ProgressDialog;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.graphics.Color;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import android.content.Intent;
import android.net.Uri;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

public class MainActivity extends Activity {
  private WebView web;
  private TextView status;
  private final ExecutorService worker = Executors.newSingleThreadExecutor();
  private static final String MANIFEST = "https://github.com/tobybloxarg-tech/turbo-arena/releases/download/latest/update.json";
  private static final String APK = "https://github.com/tobybloxarg-tech/turbo-arena/releases/download/latest/TurboArena.apk";
  private static final String RAW = "https://raw.githubusercontent.com/tobybloxarg-tech/turbo-arena/";

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    if (!BuildConfig.TA_BUILD_ID.equals(getPreferences(MODE_PRIVATE).getString("baseBuild", ""))) {
      getPreferences(MODE_PRIVATE).edit().remove("gameVersion").putString("baseBuild", BuildConfig.TA_BUILD_ID).commit();
    }
    FrameLayout root = new FrameLayout(this);
    web = new WebView(this);
    root.addView(web, new FrameLayout.LayoutParams(-1, -1));
    status = new TextView(this);
    status.setText("Revisando actualizaciones…");
    status.setTextColor(Color.WHITE); status.setTextSize(14); status.setGravity(Gravity.CENTER);
    status.setPadding(22, 12, 22, 12); status.setBackgroundColor(0xdd10182b);
    FrameLayout.LayoutParams sp = new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.CENTER_HORIZONTAL);
    sp.topMargin = 14; root.addView(status, sp);
    setContentView(root);

    final WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
      .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
    WebSettings settings = web.getSettings();
    settings.setJavaScriptEnabled(true); settings.setMediaPlaybackRequiresUserGesture(false);
    settings.setDomStorageEnabled(true); settings.setCacheMode(WebSettings.LOAD_DEFAULT);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        String path = request.getUrl().getPath();
        if ("https".equals(request.getUrl().getScheme()) && "appassets.androidplatform.net".equals(request.getUrl().getHost()) && ("/assets/index.html".equals(path) || "/assets/game.js".equals(path))) {
          String active = getPreferences(MODE_PRIVATE).getString("gameVersion", "");
          File cached = new File(new File(new File(getFilesDir(), "updates"), active), path.endsWith("index.html") ? "index.html" : "game.js");
          if (cached.isFile()) {
            try {
              String mime = path.endsWith("index.html") ? "text/html" : "application/javascript";
              return new WebResourceResponse(mime, "UTF-8", 200, "OK", null, new FileInputStream(cached));
            } catch (Exception ignored) { }
          }
        }
        return assets.shouldInterceptRequest(request.getUrl());
      }
    });
    web.loadUrl("https://appassets.androidplatform.net/assets/index.html");
    checkForUpdate();
  }

  private void checkForUpdate() {
    worker.execute(() -> {
      try {
        JSONObject data = new JSONObject(new String(download(MANIFEST, 20000), StandardCharsets.UTF_8));
        String sha = data.getString("commit");
        String nativeHash = data.getString("native_sha256");
        String htmlHash = data.getString("html_sha256");
        String jsHash = data.getString("js_sha256");
        if (!sha.matches("[a-f0-9]{40}") || !nativeHash.matches("[a-f0-9]{64}") || !htmlHash.matches("[a-f0-9]{64}") || !jsHash.matches("[a-f0-9]{64}")) throw new Exception("Manifiesto inválido");
        String installed = getPreferences(MODE_PRIVATE).getString("gameVersion", BuildConfig.TA_BUILD_ID);
        runOnUiThread(() -> {
          if (isFinishing() || isDestroyed()) return;
          status.setVisibility(View.GONE);
          if (!sha.equals(installed)) {
            if (!nativeHash.equals(BuildConfig.TA_NATIVE_HASH)) {
              new AlertDialog.Builder(this).setTitle("Actualización disponible")
                .setMessage("Esta actualización necesita una nueva versión de la app. Android te pedirá confirmar su instalación.")
                .setPositiveButton("Descargar", (d, w) -> startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(APK))))
                .setNegativeButton("Ahora no", (d, w) -> { }).show();
            } else {
              new AlertDialog.Builder(this).setTitle("Actualización disponible")
                .setMessage("Hay una versión nueva del juego. ¿Querés actualizar ahora?")
                .setPositiveButton("Actualizar", (d, w) -> downloadUpdate(sha, htmlHash, jsHash))
                .setNegativeButton("Ahora no", (d, w) -> { }).show();
            }
          }
        });
      } catch (Exception e) { runOnUiThread(() -> { status.setText("No se pudo revisar: podés jugar igual"); status.postDelayed(() -> status.setVisibility(View.GONE), 2500); }); }
    });
  }

  private void downloadUpdate(String sha, String htmlHash, String jsHash) {
    ProgressDialog progress = new ProgressDialog(this);
    progress.setMessage("Actualizando el juego…"); progress.setCancelable(false); progress.show();
    worker.execute(() -> {
      try {
        byte[] html = download(RAW + sha + "/index.html", 1200000);
        byte[] js = download(RAW + sha + "/game.js", 2500000);
        String page = new String(html, StandardCharsets.UTF_8);
        String script = new String(js, StandardCharsets.UTF_8);
        if (!page.contains("game.js") || !script.contains("WebGLRenderer") || !sha256(html).equals(htmlHash) || !sha256(js).equals(jsHash)) throw new Exception("Los archivos no coinciden con la actualización publicada.");
        File dir = new File(new File(getFilesDir(), "updates"), sha); if (!dir.exists() && !dir.mkdirs()) throw new Exception("No se pudo guardar la actualización.");
        writeAtomic(new File(dir, "index.html"), html); writeAtomic(new File(dir, "game.js"), js);
        if (!getPreferences(MODE_PRIVATE).edit().putString("gameVersion", sha).commit()) throw new Exception("No se pudo activar la actualización.");
        runOnUiThread(() -> { progress.dismiss(); web.clearCache(true); web.loadUrl("https://appassets.androidplatform.net/assets/index.html"); });
      } catch (Exception e) {
        runOnUiThread(() -> { progress.dismiss(); new AlertDialog.Builder(this).setMessage("No se pudo descargar la actualización. Probá de nuevo cuando tengas conexión.").setPositiveButton("OK", null).show(); });
      }
    });
  }

  private byte[] download(String address, int limit) throws Exception {
    HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
    c.setConnectTimeout(15000); c.setReadTimeout(20000); c.setRequestProperty("User-Agent", "TurboArena-Android");
    try { if (c.getResponseCode() != 200) throw new Exception("Descarga fallida"); return readLimited(c.getInputStream(), limit); }
    finally { c.disconnect(); }
  }
  private byte[] readLimited(InputStream in, int max) throws Exception {
    try (InputStream src = in; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
      byte[] buf = new byte[8192]; int n, total = 0;
      while ((n = src.read(buf)) != -1) { total += n; if (total > max) throw new Exception("Archivo demasiado grande"); out.write(buf, 0, n); }
      return out.toByteArray();
    }
  }
  private String sha256(byte[] bytes) throws Exception {
    byte[] digest = MessageDigest.getInstance("SHA-256").digest(bytes);
    StringBuilder out = new StringBuilder();
    for (byte b : digest) out.append(String.format(java.util.Locale.US, "%02x", b & 0xff));
    return out.toString();
  }
  private void writeAtomic(File target, byte[] data) throws Exception {
    File temp = new File(target.getAbsolutePath() + ".tmp");
    try (FileOutputStream out = new FileOutputStream(temp)) { out.write(data); out.getFD().sync(); }
    if (target.exists() && !target.delete()) throw new Exception("No se pudo reemplazar el archivo");
    if (!temp.renameTo(target)) throw new Exception("No se pudo guardar el archivo");
  }
  @Override public void onBackPressed() { if (web != null && web.canGoBack()) web.goBack(); else finish(); }
  @Override protected void onDestroy() { worker.shutdownNow(); if (web != null) web.destroy(); super.onDestroy(); }
}
X
