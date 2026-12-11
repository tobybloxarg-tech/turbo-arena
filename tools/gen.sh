set -e
mkdir -p android/app/src/main/assets android/app/src/main/java/com/turboarena/game android/app/src/main/res/values android/app/src/main/res/mipmap-nodpi
cp index.html game.js android/app/src/main/assets/
cp turbo-arena-icon.webp android/app/src/main/res/mipmap-nodpi/ic_launcher.webp
curl -L https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js -o android/app/src/main/assets/three.module.js
cd android
cat > settings.gradle <<'X'
pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = "TurboArena"
include ':app', ':launcher'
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
  <queries><package android:name="com.turboarena.launcher" /></queries>
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
  <uses-permission android:name="android.permission.CHANGE_WIFI_MULTICAST_STATE" />
  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
  <application android:label="Turbo Arena" android:icon="@mipmap/ic_launcher" android:theme="@style/AppTheme" android:hardwareAccelerated="true">
    <activity android:name=".MainActivity" android:exported="true" android:screenOrientation="sensorLandscape" android:configChanges="orientation|screenSize|keyboardHidden">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
    </activity>
  </application>
</manifest>
X
cat > app/src/main/res/values/styles.xml <<'X'
<resources><style name="AppTheme" parent="Theme.AppCompat.NoActionBar"><item name="android:windowFullscreen">true</item><item name="android:windowBackground">@android:color/black</item></style></resources>
X
mkdir -p launcher/src/main/java/com/turboarena/launcher launcher/src/main/res/values launcher/src/main/res/drawable-nodpi launcher/src/main/res/mipmap-nodpi
cat > launcher/build.gradle <<'X'
plugins { id 'com.android.application' }
android {
  namespace 'com.turboarena.launcher'
  compileSdk 34
  defaultConfig { applicationId 'com.turboarena.launcher'; minSdk 24; targetSdk 34; versionCode 1; versionName '1.0' }
  compileOptions { sourceCompatibility JavaVersion.VERSION_17; targetCompatibility JavaVersion.VERSION_17 }
}
X
cat > launcher/src/main/AndroidManifest.xml <<'X'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <queries><package android:name="com.turboarena.game" /></queries>
  <uses-permission android:name="android.permission.INTERNET" />
  <application android:label="Turbo Arena Launcher" android:icon="@mipmap/ic_launcher" android:theme="@style/LauncherTheme" android:usesCleartextTraffic="false">
    <activity android:name=".LauncherActivity" android:exported="true" android:screenOrientation="sensorLandscape">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
    </activity>
  </application>
</manifest>
X
cp ../turbo-arena-icon.webp launcher/src/main/res/drawable-nodpi/arena_photo.webp
cp ../turbo-arena-icon.webp launcher/src/main/res/mipmap-nodpi/ic_launcher.webp
cat > launcher/src/main/res/values/styles.xml <<'X'
<resources><style name="LauncherTheme" parent="android:style/Theme.Material.Light.NoActionBar"><item name="android:fontFamily">sans</item><item name="android:colorAccent">#39d9ff</item><item name="android:statusBarColor">#06101c</item><item name="android:navigationBarColor">#06101c</item><item name="android:windowLightStatusBar">false</item></style></resources>
X
cat > launcher/src/main/java/com/turboarena/launcher/LauncherActivity.java <<'X'
package com.turboarena.launcher;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.ImageView;

public class LauncherActivity extends Activity {
  private static final String GAME = "com.turboarena.game";
  private static final String GAME_APK = "https://github.com/tobybloxarg-tech/turbo-arena/releases/download/latest/TurboArena.apk";

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().getDecorView().setSystemUiVisibility(0);
    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setGravity(Gravity.CENTER);
    root.setPadding(32, 24, 32, 24);
    root.setBackgroundColor(Color.rgb(5, 15, 29));
    TextView title = new TextView(this);
    title.setText("TURBO ARENA"); title.setTextColor(Color.WHITE); title.setTextSize(32);
    title.setTypeface(Typeface.DEFAULT, Typeface.BOLD); title.setGravity(Gravity.CENTER);
    ImageView photo = new ImageView(this);
    photo.setImageResource(R.drawable.arena_photo);
    photo.setScaleType(ImageView.ScaleType.FIT_CENTER);
    int photoPx = Math.round(90 * getResources().getDisplayMetrics().density);
    LinearLayout.LayoutParams photoSize = new LinearLayout.LayoutParams(photoPx, photoPx);
    TextView subtitle = new TextView(this);
    subtitle.setText("LAUNCHER OFICIAL"); subtitle.setTextColor(Color.rgb(91, 225, 255)); subtitle.setTextSize(15);
    subtitle.setGravity(Gravity.CENTER); subtitle.setPadding(0, 10, 0, 30);
    Button play = new Button(this); play.setText("INICIAR JUEGO"); play.setTextSize(18);
    play.setOnClickListener(v -> launchGame());
    root.addView(photo, photoSize); root.addView(title); root.addView(subtitle); root.addView(play, new LinearLayout.LayoutParams(-2, -2));
    setContentView(root);
  }

  private void launchGame() {
    Intent game = getPackageManager().getLaunchIntentForPackage(GAME);
    if (game != null) {
      game.putExtra("com.turboarena.launcher.START_GAME", true);
      game.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
      startActivity(game); return;
    }
    new AlertDialog.Builder(this).setTitle("Instalá Turbo Arena")
      .setMessage("Todavía no está instalado el juego. Descargalo e instalalo para poder iniciarlo desde este launcher.")
      .setCancelable(false)
      .setPositiveButton("Descargar juego", (d, w) -> startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(GAME_APK))))
      .setNegativeButton("Cancelar", null).show();
  }
}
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
import android.webkit.JavascriptInterface;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Handler;
import android.os.Looper;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.util.LinkedHashMap;
import java.util.Map;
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
  private boolean waitingForLauncher = false;
  private AlertDialog launcherDialog;
  private final ExecutorService worker = Executors.newSingleThreadExecutor();
  private final LanBridge lan = new LanBridge();
  private static final String MANIFEST = "https://github.com/tobybloxarg-tech/turbo-arena/releases/download/latest/update.json";
  private static final String APK = "https://github.com/tobybloxarg-tech/turbo-arena/releases/download/latest/TurboArena.apk";
  private static final String RAW = "https://raw.githubusercontent.com/tobybloxarg-tech/turbo-arena/";

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    if (!isLauncherInstalled()) {
      waitingForLauncher = true;
      showLauncherRequired();
      return;
    }
    if (getIntent() == null || !getIntent().getBooleanExtra("com.turboarena.launcher.START_GAME", false)) {
      android.widget.Toast.makeText(this, "Abrí Turbo Arena desde el launcher", android.widget.Toast.LENGTH_LONG).show();
      finish();
      return;
    }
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
    web.addJavascriptInterface(lan, "LanBridge");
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

  @Override protected void onResume() {
    super.onResume();
    if (waitingForLauncher) {
      if (isLauncherInstalled()) { waitingForLauncher = false; recreate(); }
      else if (launcherDialog == null || !launcherDialog.isShowing()) showLauncherRequired();
    }
  }

  private void showLauncherRequired() {
    launcherDialog = new AlertDialog.Builder(this).setTitle("Necesitás Turbo Arena Launcher")
      .setMessage("Para iniciar Turbo Arena tenés que instalar el launcher. Android te va a pedir confirmar la descarga e instalación.")
      .setCancelable(false)
      .setPositiveButton("Descargar launcher", (d, w) -> {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://github.com/tobybloxarg-tech/turbo-arena/releases/download/latest/Launcher.apk"))); }
        catch (Exception e) { showLauncherRequired(); }
      })
      .setNegativeButton("Salir", (d, w) -> finish()).show();
  }

  private boolean isLauncherInstalled() {
    try { getPackageManager().getPackageInfo("com.turboarena.launcher", 0); return true; }
    catch (Exception e) { return false; }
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
  private final class LanBridge {
    private NsdManager nsd;
    private NsdManager manager() { if (nsd == null) nsd = (NsdManager)MainActivity.this.getSystemService(NSD_SERVICE); return nsd; }
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Map<String, InetSocketAddress> rooms = new LinkedHashMap<>();
    private NsdManager.DiscoveryListener discovery;
    private NsdManager.RegistrationListener registration;
    private WifiManager.MulticastLock multicast;
    private volatile ServerSocket server;
    private volatile Socket peer;
    private volatile Socket client;
    private volatile OutputStream peerOut, clientOut;
    private volatile boolean running = false, hosting = false;
    private String ownService = "";

    private void emit(String value) {
      String quoted = JSONObject.quote(value);
      runOnUiThread(() -> { if (web != null && !isFinishing()) web.evaluateJavascript("window.onLanEvent && window.onLanEvent(" + quoted + ")", null); });
    }
    private void emitObj(JSONObject value) { emit(value.toString()); }
    private void emitType(String type) { try { emitObj(new JSONObject().put("type", type)); } catch(Exception ignored) { } }
    private void error(String message) { try { emitObj(new JSONObject().put("type", "error").put("message", message)); } catch(Exception ignored) {} }
    private void acquireMulticast() {
      try {
        WifiManager wifi = (WifiManager)getApplicationContext().getSystemService(WIFI_SERVICE);
        if (wifi != null) { multicast = wifi.createMulticastLock("TurboArenaLAN"); multicast.setReferenceCounted(false); multicast.acquire(); }
      } catch(Exception ignored) { }
    }
    private void releaseMulticast() { try { if (multicast != null && multicast.isHeld()) multicast.release(); } catch(Exception ignored) {} multicast = null; }

    @JavascriptInterface public void discover() {
      stopDiscovery(); rooms.clear(); acquireMulticast();
      if (manager() == null) { error("El descubrimiento LAN no está disponible en este Android."); return; }
      discovery = new NsdManager.DiscoveryListener() {
        @Override public void onDiscoveryStarted(String type) { sendRooms(); }
        @Override public void onServiceFound(NsdServiceInfo info) {
          if (!info.getServiceType().startsWith("_turboarena._tcp") || info.getServiceName().equals(ownService)) return;
          try {
            manager().resolveService(info, new NsdManager.ResolveListener() {
              @Override public void onResolveFailed(NsdServiceInfo i, int code) { }
              @Override public void onServiceResolved(NsdServiceInfo resolved) {
                synchronized(rooms) { rooms.put(resolved.getServiceName(), new InetSocketAddress(resolved.getHost(), resolved.getPort())); }
                sendRooms();
              }
            });
          } catch(Exception ignored) { }
        }
        @Override public void onServiceLost(NsdServiceInfo info) { synchronized(rooms) { rooms.remove(info.getServiceName()); } sendRooms(); }
        @Override public void onDiscoveryStopped(String type) { }
        @Override public void onStartDiscoveryFailed(String type, int code) { stopDiscovery(); error("No se pudo buscar partidas. Revisá que ambos celulares estén en la misma Wi‑Fi."); }
        @Override public void onStopDiscoveryFailed(String type, int code) { }
      };
      try { manager().discoverServices("_turboarena._tcp.", NsdManager.PROTOCOL_DNS_SD, discovery); NsdManager.DiscoveryListener scan = discovery; main.postDelayed(() -> { if (discovery == scan) stopDiscovery(); }, 7000); }
      catch(Exception e) { stopDiscovery(); error("No se pudo iniciar la búsqueda LAN."); }
    }
    private void sendRooms() {
      try {
        org.json.JSONArray array = new org.json.JSONArray();
        synchronized(rooms) {
          for (Map.Entry<String, InetSocketAddress> item : rooms.entrySet()) {
            String service = item.getKey();
            if (!service.startsWith("TurboArena-")) continue;
            String name = service.substring("TurboArena-".length());
            int dash = name.lastIndexOf('-'); if (dash > 0) name = name.substring(0, dash);
            array.put(new JSONObject().put("id", service).put("name", name.replace('-', ' ')));
          }
        }
        emitObj(new JSONObject().put("type", "rooms").put("rooms", array));
      } catch(Exception ignored) { }
    }
    private void stopDiscovery() {
      if (discovery != null && manager() != null) { try { manager().stopServiceDiscovery(discovery); } catch(Exception ignored) {} discovery = null; }
      releaseMulticast();
    }

    @JavascriptInterface public void startHost(String roomName) {
      stop(); hosting = true; running = true; acquireMulticast();
      String clean = roomName == null ? "Jugador" : roomName.replaceAll("[^A-Za-z0-9 _-]", "").trim();
      if (clean.isEmpty()) clean = "Jugador"; if (clean.length() > 20) clean = clean.substring(0, 20);
      ownService = "TurboArena-" + clean.replace(' ', '-') + "-" + Integer.toHexString((int)(System.nanoTime() & 0xffff));
      new Thread(() -> {
        try {
          server = new ServerSocket(0); server.setReuseAddress(true); final int port = server.getLocalPort();
          runOnUiThread(() -> {
            try {
              NsdServiceInfo info = new NsdServiceInfo(); info.setServiceName(ownService); info.setServiceType("_turboarena._tcp."); info.setPort(port);
              registration = new NsdManager.RegistrationListener() {
                @Override public void onServiceRegistered(NsdServiceInfo registered) { ownService = registered.getServiceName(); emitType("hostReady"); }
                @Override public void onRegistrationFailed(NsdServiceInfo i, int code) { error("No se pudo publicar la partida en esta Wi‑Fi."); }
                @Override public void onServiceUnregistered(NsdServiceInfo i) { }
                @Override public void onUnregistrationFailed(NsdServiceInfo i, int code) { }
              };
              manager().registerService(info, NsdManager.PROTOCOL_DNS_SD, registration);
            } catch(Exception e) { error("No se pudo anunciar la partida LAN."); }
          });
          while (running && !server.isClosed()) {
            Socket incoming = server.accept(); incoming.setTcpNoDelay(true);
            if (!running) { incoming.close(); break; }
            if (peer != null && peer.isConnected()) { incoming.close(); continue; }
            peer = incoming; peerOut = peer.getOutputStream();
            emitType("peerJoined");
            readPeer(peer, true);
          }
        } catch(Exception e) { if (running) error("Se cerró la sala LAN."); }
      }, "TurboArena-LAN-host").start();
    }
    @JavascriptInterface public void joinRoom(String serviceName) {
      stopDiscovery();
      final InetSocketAddress address;
      synchronized(rooms) { address = rooms.get(serviceName); }
      if (address == null) { error("La sala ya no aparece. Actualizá la lista e intentá de nuevo."); return; }
      running = true; hosting = false; acquireMulticast();
      new Thread(() -> {
        try {
          Socket s = new Socket(); s.connect(address, 8000); s.setTcpNoDelay(true); client = s; clientOut = s.getOutputStream();
          emitType("connected"); readPeer(s, false);
        } catch(Exception e) { if (running) error("No se pudo conectar. Revisá que sigan en la misma Wi‑Fi."); }
      }, "TurboArena-LAN-join").start();
    }
    private void readPeer(Socket socket, boolean fromHost) {
      try (BufferedReader reader = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8))) {
        String line;
        while (running && (line = reader.readLine()) != null) {
          if (line.length() > 64000) continue;
          try { JSONObject message = new JSONObject(line); emitObj(new JSONObject().put("type", "message").put("data", message)); } catch(Exception ignored) { }
        }
      } catch(Exception ignored) { }
      finally {
        try { socket.close(); } catch(Exception ignored) { }
        if (fromHost && peer == socket) { peer = null; peerOut = null; }
        if (!fromHost && client == socket) { client = null; clientOut = null; }
        if (running) emitType("disconnected");
      }
    }
    @JavascriptInterface public void send(String text) {
      if (text == null || text.length() > 64000) return;
      try {
        byte[] bytes = (text + "\n").getBytes(StandardCharsets.UTF_8);
        if (hosting) { OutputStream out = peerOut; if (out != null) synchronized(out) { out.write(bytes); out.flush(); } }
        else { OutputStream out = clientOut; if (out != null) synchronized(out) { out.write(bytes); out.flush(); } }
      } catch(Exception e) { emitType("disconnected"); }
    }
    @JavascriptInterface public void stop() {
      running = false; stopDiscovery();
      if (registration != null && manager() != null) { try { manager().unregisterService(registration); } catch(Exception ignored) {} registration = null; }
      try { if (peer != null) peer.close(); } catch(Exception ignored) { }
      try { if (client != null) client.close(); } catch(Exception ignored) { }
      try { if (server != null) server.close(); } catch(Exception ignored) { }
      peer = null; client = null; peerOut = null; clientOut = null; server = null; hosting = false; ownService = "";
    }
  }

  @Override public void onBackPressed() { if (web != null && web.canGoBack()) web.goBack(); else finish(); }
  @Override protected void onDestroy() { worker.shutdownNow(); if (web != null) web.destroy(); lan.stop(); super.onDestroy(); }
}
X
